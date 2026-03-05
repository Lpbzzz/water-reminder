import './index.css';

declare global {
  interface Window {
    electronAPI: {
      getConfig: () => Promise<AppConfig>;
      setConfig: (config: Partial<AppConfig>) => Promise<AppConfig>;
      testNotification: () => Promise<void>;
      resetCount: () => Promise<AppConfig>;
      triggerReminder: () => Promise<void>;
      minimizeWindow: () => Promise<void>;
      closeWindow: () => Promise<void>;
      switchToFloating: () => Promise<void>;
      switchToMain: () => Promise<void>;
      getFloatingMode: () => Promise<boolean>;
      getCountdown: () => Promise<number | null>;
      resetCountdown: () => Promise<void>;
      setFloatingPosition: (x: number, y: number) => Promise<void>;
      onCountUpdated: (callback: (count: number) => void) => void;
      onTriggerReminder: (callback: () => void) => void;
      onUpdateCountdown: (callback: (seconds: number) => void) => void;
      onResetHoverState: (callback: () => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  }
}

export interface ReminderConfig {
  interval: number;
  startTime: string;
  endTime: string;
  enabled: boolean;
}

export interface ChannelConfig {
  system: { enabled: boolean };
  wechat: { enabled: boolean; webhook: string };
  feishu: { enabled: boolean; webhook: string; secret?: string };
}

export interface AppConfig {
  reminder: ReminderConfig;
  channels: ChannelConfig;
  todayCount: number;
  lastResetDate: string;
  firstRun: boolean;
}