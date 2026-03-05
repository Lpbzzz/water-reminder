import type { AppConfig } from './config';

/**
 * Electron API 类型定义
 */
export interface ElectronAPI {
  /** 获取配置 */
  getConfig: () => Promise<AppConfig>;
  /** 设置配置 */
  setConfig: (config: Partial<AppConfig>) => Promise<AppConfig>;
  /** 测试通知 */
  testNotification: () => Promise<void>;
  /** 重置计数 */
  resetCount: () => Promise<AppConfig>;
  /** 触发提醒 */
  triggerReminder: () => Promise<void>;
  /** 最小化窗口 */
  minimizeWindow: () => Promise<void>;
  /** 关闭窗口 */
  closeWindow: () => Promise<void>;
  /** 切换到悬浮球模式 */
  switchToFloating: () => Promise<void>;
  /** 切换到主窗口模式 */
  switchToMain: () => Promise<void>;
  /** 获取当前是否为悬浮球模式 */
  getFloatingMode: () => Promise<boolean>;
  /** 获取倒计时 */
  getCountdown: () => Promise<number | null>;
  /** 重置倒计时 */
  resetCountdown: () => Promise<void>;
  /** 设置悬浮球位置 */
  setFloatingPosition: (x: number, y: number) => Promise<void>;
  /** 监听计数更新 */
  onCountUpdated: (callback: (count: number) => void) => void;
  /** 监听触发提醒 */
  onTriggerReminder: (callback: () => void) => void;
  /** 监听倒计时更新 */
  onUpdateCountdown: (callback: (seconds: number) => void) => void;
  /** 监听重置 hover 状态（窗口隐藏前） */
  onResetHoverState: (callback: () => void) => void;
  /** 移除所有监听器 */
  removeAllListeners: (channel: string) => void;
}
