import type { ChannelInfo } from '@/types';

/** 今日饮水目标（杯） */
export const DAILY_GOAL = 12;

/** 提醒间隔最小值（分钟） */
export const INTERVAL_MIN = 5;

/** 提醒间隔最大值（分钟） */
export const INTERVAL_MAX = 120;

/** 提醒间隔步长（分钟） */
export const INTERVAL_STEP = 5;

/** 通知渠道配置 */
export const CHANNEL_CONFIGS: ChannelInfo[] = [
  { type: 'system', emoji: '💻', name: '系统通知', hasWebhook: false },
  { type: 'wechat', emoji: '💬', name: '企业微信', hasWebhook: true },
  { type: 'feishu', emoji: '🚀', name: '飞书', hasWebhook: true, hasSecret: true },
];

/** 默认配置 */
export const DEFAULT_CONFIG = {
  reminder: {
    interval: 30,
    startTime: '09:00',
    endTime: '22:00',
    enabled: true,
  },
  channels: {
    system: { enabled: true },
    wechat: { enabled: false, webhook: '' },
    feishu: { enabled: false, webhook: '', secret: '' },
  },
  todayCount: 0,
  lastResetDate: new Date().toDateString(),
  firstRun: true,
} as const;