import { app, BrowserWindow, ipcMain, nativeTheme, Notification, screen } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import { createTray } from "./tray.js";
import { startScheduler, stopScheduler, triggerNow, getNextReminderCountdown, resetCountdown } from "./scheduler.js";
import { getConfig, setConfig, resetCount } from "./store.js";
import { sendAllNotifications, sendSystemNotification } from "./notifier.js";
import type { AppConfig } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;
let floatingWindow: BrowserWindow | null = null;
let countdownUpdateTimer: NodeJS.Timeout | null = null;
let isFloatingMode = false;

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
function switchToFloatingMode(): void {
  if (isFloatingMode || !mainWindow) return;
  isFloatingMode = true;

  const { workAreaSize } = screen.getPrimaryDisplay();
  
  // 获取主窗口当前位置和大小
  const mainBounds = mainWindow.getBounds();
  const mainCenter = {
    x: mainBounds.x + mainBounds.width / 2,
    y: mainBounds.y + mainBounds.height / 2,
  };

  // 计算悬浮球位置（基于主窗口中心）
  const floatingPos = {
    x: Math.round(mainCenter.x - FLOATING_SIZE.width / 2),
    y: Math.round(mainCenter.y - FLOATING_SIZE.height / 2),
  };

  // 确保悬浮球位置在屏幕内
  floatingPos.x = Math.max(0, Math.min(floatingPos.x, workAreaSize.width - FLOATING_SIZE.width));
  floatingPos.y = Math.max(0, Math.min(floatingPos.y, workAreaSize.height - FLOATING_SIZE.height));

  // 创建悬浮球窗口（如果不存在）
  if (!floatingWindow) {
    createFloatingWindow();
  }

  // 设置悬浮球初始位置（主窗口中心）
  floatingWindow?.setPosition(floatingPos.x, floatingPos.y);
  
  // 动画：主窗口缩小到悬浮球大小
  animateWindow(mainWindow, mainBounds, {
    x: floatingPos.x,
    y: floatingPos.y,
    width: FLOATING_SIZE.width,
    height: FLOATING_SIZE.height,
  }, () => {
    // 动画完成后
    mainWindow?.hide();
    mainWindow?.setSize(MAIN_SIZE.width, MAIN_SIZE.height);
    
    // 显示悬浮球
    floatingWindow?.show();
    startCountdownUpdate();
  });
}

// 切换到主窗口模式（带动画）
function switchToMainWindow(): void {
  console.log(`switchToMainWindow called, isFloatingMode: ${isFloatingMode}, floatingWindow: ${!!floatingWindow}, mainWindow: ${!!mainWindow}`);
  
  if (!isFloatingMode || !floatingWindow || !mainWindow) {
    console.log('switchToMainWindow aborted: conditions not met');
    return;
  }
  isFloatingMode = false;

  stopCountdownUpdate();

  const floatingBounds = floatingWindow.getBounds();
  const floatingCenter = {
    x: floatingBounds.x + floatingBounds.width / 2,
    y: floatingBounds.y + floatingBounds.height / 2,
  };

  // 计算主窗口位置（基于悬浮球中心）
  const mainPos = {
    x: Math.round(floatingCenter.x - MAIN_SIZE.width / 2),
    y: Math.round(floatingCenter.y - MAIN_SIZE.height / 2),
  };

  // 设置主窗口初始位置和大小（悬浮球位置，悬浮球大小）
  mainWindow?.setPosition(floatingBounds.x, floatingBounds.y);
  mainWindow?.setSize(FLOATING_SIZE.width, FLOATING_SIZE.height);
  
  // 隐藏悬浮球，显示主窗口
  floatingWindow?.hide();
  mainWindow?.show();

  // 动画：主窗口从悬浮球大小放大到正常大小
  animateWindow(mainWindow!, 
    { x: floatingBounds.x, y: floatingBounds.y, width: FLOATING_SIZE.width, height: FLOATING_SIZE.height },
    { x: mainPos.x, y: mainPos.y, width: MAIN_SIZE.width, height: MAIN_SIZE.height },
    () => {
      mainWindow?.focus();
    }
  );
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

// 启动倒计时更新
function startCountdownUpdate(): void {
  stopCountdownUpdate();
  
  countdownUpdateTimer = setInterval(() => {
    const countdown = getNextReminderCountdown();
    if (floatingWindow && countdown !== null) {
      floatingWindow.webContents.send("update-countdown", countdown);
    }
  }, 1000);
}

// 停止倒计时更新
function stopCountdownUpdate(): void {
  if (countdownUpdateTimer) {
    clearInterval(countdownUpdateTimer);
    countdownUpdateTimer = null;
  }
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
  });

  ipcMain.handle("window-minimize", () => {
    mainWindow?.hide();
  });

  ipcMain.handle("window-close", () => {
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
  stopCountdownUpdate();
});

// 禁止多开
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}
