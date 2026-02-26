// 应用配置类型定义
export interface ReminderConfig {
  interval: number; // 提醒间隔（分钟）
  startTime: string; // 开始时间 "09:00"
  endTime: string; // 结束时间 "22:00"
  enabled: boolean; // 是否启用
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

export const defaultConfig: AppConfig = {
  reminder: {
    interval: 30,
    startTime: "09:00",
    endTime: "22:00",
    enabled: true,
  },
  channels: {
    system: { enabled: true },
    wechat: { enabled: false, webhook: "" },
    feishu: { enabled: false, webhook: "", secret: "" },
  },
  todayCount: 0,
  lastResetDate: new Date().toDateString(),
  firstRun: true,
};

// IPC 通信类型
export type IpcChannels = {
  "get-config": () => AppConfig;
  "set-config": (config: Partial<AppConfig>) => void;
  "test-notification": () => void;
  "reset-count": () => void;
  "trigger-reminder": () => void;
};
