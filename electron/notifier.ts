import { Notification, shell } from "electron";
import axios from "axios";
import type { ChannelConfig } from "./types.js";
import crypto from "crypto";

// 安全日志输出（防止 EPIPE 错误）
function safeLog(message: string): void {
  try {
    console.log(message);
  } catch {
    // 忽略 EPIPE 错误
  }
}

function safeError(message: string, error?: unknown): void {
  try {
    if (error) {
      console.error(message, error);
    } else {
      console.error(message);
    }
  } catch {
    // 忽略 EPIPE 错误
  }
}

// 系统通知
export async function sendSystemNotification(title: string, body: string): Promise<void> {
  // 检查是否支持通知
  if (!Notification.isSupported()) {
    safeError("系统不支持通知");
    return;
  }

  const notification = new Notification({
    title,
    body,
    silent: false,
    sound: "default",
  });

  notification.on("click", () => {
    safeLog("通知被点击");
  });

  notification.on("failed", (e) => {
    safeError("通知发送失败:", e);
  });

  notification.on("show", () => {
    safeLog("通知已显示");
  });

  notification.show();
  safeLog(`系统通知已发送: ${title} - ${body}`);
}

// 企业微信机器人通知
export async function sendWechatNotification(
  webhook: string,
  title: string,
  content: string
): Promise<boolean> {
  if (!webhook) {
    safeError("企业微信 Webhook 未配置");
    return false;
  }

  try {
    await axios.post(webhook, {
      msgtype: "markdown",
      markdown: {
        content: `### ${title}\n\n${content}\n\n> 时间：${new Date().toLocaleString("zh-CN")}`,
      },
    });
    safeLog("企业微信通知发送成功");
    return true;
  } catch (error) {
    safeError("企业微信通知发送失败:", error);
    return false;
  }
}

// 飞书机器人通知
export async function sendFeishuNotification(
  webhook: string,
  secret: string | undefined,
  title: string,
  content: string
): Promise<boolean> {
  if (!webhook) {
    safeError("飞书 Webhook 未配置");
    return false;
  }

  try {
    let params: Record<string, string> = {};

    // 如果有签名密钥，生成签名
    if (secret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const stringToSign = `${timestamp}\n${secret}`;
      const hmac = crypto.createHmac("sha256", stringToSign);
      const signature = hmac.update("").digest("base64");
      params = {
        timestamp: timestamp.toString(),
        sign: signature,
      };
    }

    const url = new URL(webhook);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    await axios.post(url.toString(), {
      msg_type: "interactive",
      card: {
        header: {
          title: {
            tag: "plain_text",
            content: title,
          },
          template: "blue",
        },
        elements: [
          {
            tag: "markdown",
            content: `${content}\n\n⏰ ${new Date().toLocaleString("zh-CN")}`,
          },
        ],
      },
    });
    safeLog("飞书通知发送成功");
    return true;
  } catch (error) {
    safeError("飞书通知发送失败:", error);
    return false;
  }
}

// 发送所有启用的通知
export async function sendAllNotifications(
  channels: ChannelConfig,
  title: string,
  content: string
): Promise<void> {
  safeLog("开始发送通知, channels: " + JSON.stringify(channels));
  const promises: Promise<void>[] = [];

  if (channels.system.enabled) {
    promises.push(sendSystemNotification(title, content));
  }

  if (channels.wechat.enabled && channels.wechat.webhook) {
    promises.push(
      sendWechatNotification(channels.wechat.webhook, title, content).then(() => {})
    );
  }

  if (channels.feishu.enabled && channels.feishu.webhook) {
    promises.push(
      sendFeishuNotification(
        channels.feishu.webhook,
        channels.feishu.secret,
        title,
        content
      ).then(() => {})
    );
  }

  await Promise.allSettled(promises);
  safeLog("所有通知发送完成");
}
