import { contextBridge, ipcRenderer } from "electron";

// 配置类型定义
interface AppConfig {
  reminder: {
    interval: number;
    startTime: string;
    endTime: string;
    enabled: boolean;
  };
  channels: {
    system: { enabled: boolean };
    wechat: { enabled: boolean; webhook: string };
    feishu: { enabled: boolean; webhook: string; secret?: string };
  };
  todayCount: number;
  lastResetDate: string;
  firstRun: boolean;
}

// 暴露给渲染进程的 API
const electronAPI = {
  // 配置管理
  getConfig: (): Promise<AppConfig> => ipcRenderer.invoke("get-config"),
  setConfig: (config: Partial<AppConfig>): Promise<AppConfig> =>
    ipcRenderer.invoke("set-config", config),

  // 通知测试
  testNotification: (): Promise<void> => ipcRenderer.invoke("test-notification"),

  // 计数重置
  resetCount: (): Promise<AppConfig> => ipcRenderer.invoke("reset-count"),

  // 立即提醒
  triggerReminder: (): Promise<void> => ipcRenderer.invoke("trigger-reminder"),

  // 窗口控制
  minimizeWindow: (): Promise<void> => ipcRenderer.invoke("window-minimize"),
  closeWindow: (): Promise<void> => ipcRenderer.invoke("window-close"),

  // 悬浮球切换
  switchToFloating: (): Promise<void> => ipcRenderer.invoke("switch-to-floating"),
  switchToMain: (): Promise<void> => ipcRenderer.invoke("switch-to-main"),
  getFloatingMode: (): Promise<boolean> => ipcRenderer.invoke("get-floating-mode"),

  // 获取倒计时
  getCountdown: (): Promise<number | null> => ipcRenderer.invoke("get-countdown"),
  
  // 重置倒计时
  resetCountdown: (): Promise<void> => ipcRenderer.invoke("reset-countdown"),

  // 设置悬浮球位置
  setFloatingPosition: (x: number, y: number): Promise<void> =>
    ipcRenderer.invoke("set-floating-position", x, y),

  // 监听事件
  onCountUpdated: (callback: (count: number) => void) => {
    ipcRenderer.on("count-updated", (_, count) => callback(count));
  },
  onTriggerReminder: (callback: () => void) => {
    ipcRenderer.on("trigger-reminder", () => callback());
  },
  onUpdateCountdown: (callback: (seconds: number) => void) => {
    ipcRenderer.on("update-countdown", (_, seconds) => callback(seconds));
  },
  onResetHoverState: (callback: () => void) => {
    ipcRenderer.on("reset-hover-state", () => callback());
  },

  // 移除监听
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  },
};

// 暴露到 window.electronAPI
contextBridge.exposeInMainWorld("electronAPI", electronAPI);
