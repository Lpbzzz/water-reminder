import { app, BrowserWindow, ipcMain, nativeTheme, Notification } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import { createTray } from "./tray.js";
import { startScheduler, stopScheduler, triggerNow, getNextReminderCountdown } from "./scheduler.js";
import { getConfig, setConfig, resetCount } from "./store.js";
import { sendAllNotifications, sendSystemNotification } from "./notifier.js";
import type { AppConfig } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;

// 创建主窗口
function createWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 600,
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

  ipcMain.handle("get-countdown", () => {
    return getNextReminderCountdown();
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
});

// 禁止多开
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}
