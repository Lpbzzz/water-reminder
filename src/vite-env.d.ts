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
      getCountdown: () => Promise<number | null>;
      onCountUpdated: (callback: (count: number) => void) => void;
      onTriggerReminder: (callback: () => void) => void;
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