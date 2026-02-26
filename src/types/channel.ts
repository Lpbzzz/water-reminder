/**
 * 通知渠道类型
 */
export type ChannelType = 'system' | 'wechat' | 'feishu';

/**
 * 渠道信息
 */
export interface ChannelInfo {
  type: ChannelType;
  emoji: string;
  name: string;
  hasWebhook: boolean;
  hasSecret?: boolean;
}
