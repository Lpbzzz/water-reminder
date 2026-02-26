/**
 * 提醒配置类型
 */
export interface ReminderConfig {
  /** 提醒间隔（分钟） */
  interval: number;
  /** 开始时间 "09:00" */
  startTime: string;
  /** 结束时间 "22:00" */
  endTime: string;
  /** 是否启用 */
  enabled: boolean;
}

/**
 * 系统渠道配置
 */
export interface SystemChannelConfig {
  enabled: boolean;
}

/**
 * 企业微信渠道配置
 */
export interface WechatChannelConfig {
  enabled: boolean;
  webhook: string;
}

/**
 * 飞书渠道配置
 */
export interface FeishuChannelConfig {
  enabled: boolean;
  webhook: string;
  secret?: string;
}

/**
 * 支持 Webhook 的渠道配置
 */
export type WebhookChannelConfig = WechatChannelConfig | FeishuChannelConfig;

/**
 * 通知渠道配置类型
 */
export interface ChannelConfig {
  system: SystemChannelConfig;
  wechat: WechatChannelConfig;
  feishu: FeishuChannelConfig;
}

/**
 * 应用配置类型
 */
export interface AppConfig {
  reminder: ReminderConfig;
  channels: ChannelConfig;
  todayCount: number;
  lastResetDate: string;
  firstRun: boolean;
}
