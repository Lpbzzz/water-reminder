import { app, BrowserWindow, ipcMain, nativeTheme, Notification, screen } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import { createTray } from "./tray.js";
import { startScheduler, stopScheduler, triggerNow, getNextReminderCountdown, resetCountdown, startCountdownPush, stopCountdownPush } from "./scheduler.js";
import { getConfig, setConfig, resetCount } from "./store.js";
import { sendAllNotifications, sendSystemNotification } from "./notifier.js";
import type { AppConfig } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;
let floatingWindow: BrowserWindow | null = null;
let isFloatingMode = false;
// 统一的窗口中心点坐标（两个窗口共用这个位置）
let windowCenterPosition: { x: number; y: number } | null = null;

// 动画参数
const ANIMATION_DURATION = 250;
const FLOATING_SIZE = { width: 100, height: 100 };
const MAIN_SIZE = { width: 380, height: 600 };

// 创建主窗口
function createWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: MAIN_SIZE.width,
    height: MAIN_SIZE.height,
    show: false,
    frame: false,
    transparent: true,
    vibrancy: "under-window",
    visualEffectState: "active",
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
// 90720630000
  // 开发模式
  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  // 开发模式快捷键：Command+R 强制刷新
  if (process.env.NODE_ENV === "development") {
    mainWindow.webContents.on("before-input-event", (event, input) => {
      if (input.key === "r" && (input.meta || input.control)) {
        mainWindow?.webContents.reload();
        event.preventDefault();
      }
    });
  }

  // 监听主窗口移动，更新统一中心点位置
  mainWindow.on("move", () => {
    if (mainWindow) {
      const bounds = mainWindow.getBounds();
      windowCenterPosition = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };
    }
  });

  // 监听主窗口显示，更新统一中心点位置
  mainWindow.on("show", () => {
    if (mainWindow) {
      const bounds = mainWindow.getBounds();
      windowCenterPosition = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  return mainWindow;
}

// 创建悬浮球窗口
function createFloatingWindow(): BrowserWindow | null {
  if (floatingWindow) {
    return floatingWindow;
  }

  const { workAreaSize } = screen.getPrimaryDisplay();
  
  floatingWindow = new BrowserWindow({
    width: FLOATING_SIZE.width,
    height: FLOATING_SIZE.height,
    x: workAreaSize.width - FLOATING_SIZE.width - 20,
    y: workAreaSize.height - FLOATING_SIZE.height - 60,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 开发模式
  if (process.env.NODE_ENV === "development") {
    floatingWindow.loadURL("http://localhost:5173#floating");
  } else {
    floatingWindow.loadFile(path.join(__dirname, "../dist/index.html"), { hash: "floating" });
  }

  // 监听悬浮球移动，更新统一中心点位置
  floatingWindow.on("move", () => {
    if (floatingWindow) {
      const bounds = floatingWindow.getBounds();
      windowCenterPosition = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };
    }
  });

  floatingWindow.on("closed", () => {
    floatingWindow = null;
  });

  // 设置悬浮球在所有桌面可见
  floatingWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  return floatingWindow;
}

// 获取窗口中心位置
function getWindowCenterPosition(width: number, height: number): { x: number; y: number } {
  const { workAreaSize } = screen.getPrimaryDisplay();
  return {
    x: Math.round((workAreaSize.width - width) / 2),
    y: Math.round((workAreaSize.height - height) / 2),
  };
}

// 获取悬浮球位置（右下角）
function getFloatingPosition(): { x: number; y: number } {
  const { workAreaSize } = screen.getPrimaryDisplay();
  return {
    x: workAreaSize.width - FLOATING_SIZE.width - 20,
    y: workAreaSize.height - FLOATING_SIZE.height - 60,
  };
}

// 切换到悬浮球模式（带动画）
async function switchToFloatingMode(): Promise<void> {
  if (isFloatingMode || !mainWindow) return;

  const mainBounds = mainWindow.getBounds();

  // 保存主窗口中心点作为统一位置
  windowCenterPosition = {
    x: mainBounds.x + mainBounds.width / 2,
    y: mainBounds.y + mainBounds.height / 2,
  };

  isFloatingMode = true;

  const { workAreaSize } = screen.getPrimaryDisplay();

  // 计算悬浮球位置（基于中心点）
  const floatingPos = {
    x: Math.round(windowCenterPosition.x - FLOATING_SIZE.width / 2),
    y: Math.round(windowCenterPosition.y - FLOATING_SIZE.height / 2),
  };

  // 确保悬浮球位置在屏幕内
  const clampedFloatingPos = {
    x: Math.max(0, Math.min(floatingPos.x, workAreaSize.width - FLOATING_SIZE.width)),
    y: Math.max(0, Math.min(floatingPos.y, workAreaSize.height - FLOATING_SIZE.height)),
  };

  // 更新中心点位置（如果悬浮球位置被调整）
  windowCenterPosition = {
    x: clampedFloatingPos.x + FLOATING_SIZE.width / 2,
    y: clampedFloatingPos.y + FLOATING_SIZE.height / 2,
  };

  // 创建悬浮球窗口（如果不存在）
  if (!floatingWindow) {
    createFloatingWindow();
  }

  // 等待悬浮球窗口内容加载完成
  await new Promise<void>((resolve) => {
    if (floatingWindow?.webContents.isLoading()) {
      floatingWindow.webContents.once('did-finish-load', () => resolve());
    } else {
      resolve();
    }
  });

  // 设置悬浮球位置，先透明显示
  floatingWindow?.setPosition(clampedFloatingPos.x, clampedFloatingPos.y);
  floatingWindow?.setOpacity(0);
  floatingWindow?.show();

  // 主窗口淡出，然后缩小到悬浮球位置
  animateWindowShrink(mainWindow, floatingWindow!, {
    targetX: windowCenterPosition.x,
    targetY: windowCenterPosition.y,
  }, () => {
    mainWindow?.hide();
    mainWindow?.setSize(MAIN_SIZE.width, MAIN_SIZE.height);
    mainWindow?.setOpacity(1);
  });
}

// 交叉淡入淡出动画
function animateCrossFade(
  fromWin: BrowserWindow,
  toWin: BrowserWindow,
  duration: number,
  onComplete?: () => void
): void {
  const startTime = Date.now();

  function step() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // easeOutQuart
    const eased = 1 - Math.pow(1 - progress, 4);

    try {
      fromWin.setOpacity(1 - eased);
      toWin.setOpacity(eased);
    } catch {
      return;
    }

    if (progress < 1) {
      setImmediate(step);
    } else {
      onComplete?.();
    }
  }

  step();
}

// 窗口收缩动画：主窗口缩小并淡出到悬浮球位置
function animateWindowShrink(
  fromWin: BrowserWindow,
  toWin: BrowserWindow,
  target: { targetX: number; targetY: number },
  onComplete?: () => void
): void {
  const fromBounds = fromWin.getBounds();
  const startTime = Date.now();
  const duration = 250;

  // 确保目标窗口初始透明
  toWin.setOpacity(0);

  function step() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // easeOutQuart - 快速收缩效果
    const eased = 1 - Math.pow(1 - progress, 4);

    // 计算当前位置和大小：从原始大小收缩到悬浮球大小
    const currentWidth = Math.round(fromBounds.width - (fromBounds.width - FLOATING_SIZE.width) * eased);
    const currentHeight = Math.round(fromBounds.height - (fromBounds.height - FLOATING_SIZE.height) * eased);

    // 计算位置：保持中心点向目标位置移动
    const fromCenterX = fromBounds.x + fromBounds.width / 2;
    const fromCenterY = fromBounds.y + fromBounds.height / 2;
    const currentCenterX = fromCenterX + (target.targetX - fromCenterX) * eased;
    const currentCenterY = fromCenterY + (target.targetY - fromCenterY) * eased;
    const currentX = Math.round(currentCenterX - currentWidth / 2);
    const currentY = Math.round(currentCenterY - currentHeight / 2);

    try {
      // 淡出效果
      fromWin.setOpacity(1 - eased);
      toWin.setOpacity(eased);

      fromWin.setBounds({
        x: currentX,
        y: currentY,
        width: currentWidth,
        height: currentHeight,
      });
    } catch {
      return;
    }

    if (progress < 1) {
      setImmediate(step);
    } else {
      onComplete?.();
    }
  }

  step();
}

// 切换到主窗口模式（带动画）
function switchToMainWindow(): void {
  if (!isFloatingMode || !floatingWindow || !mainWindow) {
    return;
  }
  isFloatingMode = false;

  const floatingBounds = floatingWindow.getBounds();

  // 使用悬浮球的中心点作为统一位置（如果拖动过悬浮球）
  const floatingCenter = {
    x: floatingBounds.x + floatingBounds.width / 2,
    y: floatingBounds.y + floatingBounds.height / 2,
  };

  // 更新统一中心点位置
  windowCenterPosition = { ...floatingCenter };

  // 计算主窗口目标位置（基于中心点）
  const mainTargetPos = {
    x: Math.round(windowCenterPosition.x - MAIN_SIZE.width / 2),
    y: Math.round(windowCenterPosition.y - MAIN_SIZE.height / 2),
  };

  // 设置主窗口初始状态：小尺寸、居中在悬浮球位置、透明
  mainWindow?.setPosition(
    Math.round(floatingCenter.x - FLOATING_SIZE.width / 2),
    Math.round(floatingCenter.y - FLOATING_SIZE.height / 2)
  );
  mainWindow?.setSize(FLOATING_SIZE.width, FLOATING_SIZE.height);
  mainWindow?.setOpacity(0);
  mainWindow?.show();

  // 悬浮球淡出 + 主窗口展开并淡入（从悬浮球中心展开到最终位置）
  animateWindowExpandFromCenter(floatingWindow!, mainWindow!, floatingCenter, mainTargetPos, () => {
    floatingWindow?.hide();
    mainWindow?.focus();
  });
}

// 窗口淡入动画
function animateFadeIn(win: BrowserWindow, duration: number, onComplete?: () => void): void {
  const startTime = Date.now();

  function step() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // easeOutQuart
    const eased = 1 - Math.pow(1 - progress, 4);
    
    try {
      win.setOpacity(eased);
    } catch {
      return;
    }

    if (progress < 1) {
      setImmediate(step);
    } else {
      onComplete?.();
    }
  }

  step();
}

// 窗口展开动画：从悬浮球位置展开到主窗口
function animateWindowExpand(
  fromWin: BrowserWindow,
  toWin: BrowserWindow,
  targetPos: { x: number; y: number },
  onComplete?: () => void
): void {
  const startTime = Date.now();
  const duration = 250;

  function step() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // easeOutQuart - 快速展开效果
    const eased = 1 - Math.pow(1 - progress, 4);

    // 计算当前位置和大小（从小尺寸展开到大尺寸）
    const startWidth = FLOATING_SIZE.width;
    const startHeight = FLOATING_SIZE.height;
    const currentWidth = Math.round(startWidth + (MAIN_SIZE.width - startWidth) * eased);
    const currentHeight = Math.round(startHeight + (MAIN_SIZE.height - startHeight) * eased);

    // 计算位置（保持中心对齐）
    const currentX = Math.round(targetPos.x - currentWidth / 2);
    const currentY = Math.round(targetPos.y - currentHeight / 2);

    try {
      // 淡入淡出效果
      fromWin.setOpacity(1 - eased);
      toWin.setOpacity(eased);

      toWin.setBounds({
        x: currentX,
        y: currentY,
        width: currentWidth,
        height: currentHeight,
      });
    } catch {
      return;
    }

    if (progress < 1) {
      setImmediate(step);
    } else {
      onComplete?.();
    }
  }

  step();
}

// 窗口展开动画：从悬浮球中心展开到主窗口最终位置
function animateWindowExpandFromCenter(
  fromWin: BrowserWindow,
  toWin: BrowserWindow,
  fromCenter: { x: number; y: number },
  finalPos: { x: number; y: number },
  onComplete?: () => void
): void {
  const startTime = Date.now();
  const duration = 250;

  function step() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // easeOutQuart - 快速展开效果
    const eased = 1 - Math.pow(1 - progress, 4);

    // 计算当前位置和大小（从小尺寸展开到大尺寸）
    const currentWidth = Math.round(FLOATING_SIZE.width + (MAIN_SIZE.width - FLOATING_SIZE.width) * eased);
    const currentHeight = Math.round(FLOATING_SIZE.height + (MAIN_SIZE.height - FLOATING_SIZE.height) * eased);

    // 计算中心位置：从悬浮球中心移动到最终位置中心
    const currentCenterX = fromCenter.x + (finalPos.x + MAIN_SIZE.width / 2 - fromCenter.x) * eased;
    const currentCenterY = fromCenter.y + (finalPos.y + MAIN_SIZE.height / 2 - fromCenter.y) * eased;
    const currentX = Math.round(currentCenterX - currentWidth / 2);
    const currentY = Math.round(currentCenterY - currentHeight / 2);

    try {
      // 淡入淡出效果
      fromWin.setOpacity(1 - eased);
      toWin.setOpacity(eased);

      toWin.setBounds({
        x: currentX,
        y: currentY,
        width: currentWidth,
        height: currentHeight,
      });
    } catch {
      return;
    }

    if (progress < 1) {
      setImmediate(step);
    } else {
      onComplete?.();
    }
  }

  step();
}

// 窗口动画
function animateWindow(
  win: BrowserWindow,
  from: { x: number; y: number; width: number; height: number },
  to: { x: number; y: number; width: number; height: number },
  onComplete?: () => void
): void {
  const startTime = Date.now();
  const duration = ANIMATION_DURATION;

  function step() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // 使用 easeOutQuart 缓动函数（更快速结束）
    const eased = 1 - Math.pow(1 - progress, 4);

    const currentX = Math.round(from.x + (to.x - from.x) * eased);
    const currentY = Math.round(from.y + (to.y - from.y) * eased);
    const currentWidth = Math.round(from.width + (to.width - from.width) * eased);
    const currentHeight = Math.round(from.height + (to.height - from.height) * eased);

    try {
      win.setBounds({
        x: currentX,
        y: currentY,
        width: currentWidth,
        height: currentHeight,
      });
    } catch {
      // 窗口可能已关闭
      return;
    }

    if (progress < 1) {
      setImmediate(step);
    } else {
      onComplete?.();
    }
  }

  step();
}

// 获取当前模式
function getFloatingMode(): boolean {
  return isFloatingMode;
}

// 设置 IPC 处理器
function setupIpcHandlers(): void {
  ipcMain.handle("get-config", () => {
    return getConfig();
  });

  ipcMain.handle("set-config", (_, config) => {
    const newConfig = setConfig(config);
    // 如果提醒配置变更，重启定时器
    if (config.reminder) {
      startScheduler(mainWindow);
    }
    return newConfig;
  });

  ipcMain.handle("test-notification", async () => {
    const config = getConfig();
    await sendAllNotifications(
      config.channels,
      "🧪 测试通知",
      "这是一条测试通知，如果看到这条消息说明通知配置正确！"
    );
  });

  ipcMain.handle("reset-count", () => {
    resetCount();
    return getConfig();
  });

  ipcMain.handle("trigger-reminder", async () => {
    await triggerNow(mainWindow);
    // 重置倒计时
    const newCountdown = resetCountdown();
    mainWindow?.webContents.send("update-countdown", newCountdown);
    floatingWindow?.webContents.send("update-countdown", newCountdown);
  });

  ipcMain.handle("window-minimize", () => {
    // 隐藏前重置鼠标状态，避免 hover 样式残留
    mainWindow?.webContents.send("reset-hover-state");
    mainWindow?.hide();
  });

  ipcMain.handle("window-close", () => {
    // 隐藏前重置鼠标状态，避免 hover 样式残留
    mainWindow?.webContents.send("reset-hover-state");
    mainWindow?.hide();
  });

  ipcMain.handle("switch-to-floating", () => {
    switchToFloatingMode();
  });

  ipcMain.handle("switch-to-main", () => {
    switchToMainWindow();
  });

  ipcMain.handle("get-floating-mode", () => {
    return getFloatingMode();
  });

  // 重置倒计时
  ipcMain.handle("reset-countdown", () => {
    const newCountdown = resetCountdown();
    // 立即推送新的倒计时到前端
    mainWindow?.webContents.send("update-countdown", newCountdown);
    floatingWindow?.webContents.send("update-countdown", newCountdown);
  });

  ipcMain.handle("get-countdown", () => {
    return getNextReminderCountdown();
  });

  ipcMain.handle("set-floating-position", (_, x: number, y: number) => {
    floatingWindow?.setPosition(x, y);
    // 更新统一的中心点位置
    windowCenterPosition = {
      x: x + FLOATING_SIZE.width / 2,
      y: y + FLOATING_SIZE.height / 2,
    };
  });
}

// 应用启动
app.whenReady().then(async () => {
  // 请求通知权限 (macOS)
  if (process.platform === "darwin") {
    // 检查并请求通知权限
    const hasPermission = Notification.isSupported();
    if (hasPermission) {
      console.log("系统通知已支持");
    }
  }

  // 隐藏 Dock 图标
  if (process.platform === "darwin" && app.dock) {
    app.dock.hide();
  }

  createWindow();
  createFloatingWindow(); // 预创建悬浮球窗口
  createTray(mainWindow);
  setupIpcHandlers();
  startScheduler(mainWindow);
  // 启动倒计时推送（每秒推送到所有活跃窗口）
  startCountdownPush(mainWindow, floatingWindow);

  // 首次运行提示
  const config = getConfig();
  if (config.firstRun) {
    setTimeout(() => {
      sendSystemNotification(
        "💧 欢迎使用喝水小助手",
        "点击托盘图标进行设置，开启您的健康饮水之旅！"
      );
      setConfig({ firstRun: false });
    }, 2000);
  }
});

// macOS 激活应用
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 所有窗口关闭时退出（macOS 除外）
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// 退出前清理
app.on("before-quit", () => {
  stopScheduler();
  stopCountdownPush();
});

// 禁止多开
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}
