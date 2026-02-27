import { getConfig, incrementCount } from "./store.js";
import { sendAllNotifications } from "./notifier.js";
import { BrowserWindow } from "electron";

let reminderTimer: NodeJS.Timeout | null = null;
let lastReminderTime: Date | null = null;
let nextReminderTime: Date | null = null;

// 检查当前时间是否在提醒时间范围内
function isWithinTimeRange(startTime: string, endTime: string): boolean {
  const now = new Date();
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  return nowMinutes >= startMinutes && nowMinutes <= endMinutes;
}

// 计算下次提醒时间
function calculateNextReminderTime(): Date | null {
  const config = getConfig();
  
  if (!config.reminder.enabled) {
    return null;
  }

  const now = new Date();
  const intervalMs = config.reminder.interval * 60 * 1000;
  
  // 如果有上次提醒时间，基于它计算下次
  if (lastReminderTime) {
    const next = new Date(lastReminderTime.getTime() + intervalMs);
    
    // 检查是否在时间范围内
    if (isWithinTimeRange(config.reminder.startTime, config.reminder.endTime)) {
      return next;
    }
  }
  
  // 否则基于当前时间计算
  if (isWithinTimeRange(config.reminder.startTime, config.reminder.endTime)) {
    return new Date(now.getTime() + intervalMs);
  }
  
  // 不在时间范围内，计算明天开始时间
  const [startHour, startMinute] = config.reminder.startTime.split(":").map(Number);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(startHour, startMinute, 0, 0);
  
  return tomorrow;
}

// 发送提醒通知
async function sendReminder(mainWindow: BrowserWindow | null): Promise<void> {
  const config = getConfig();

  if (!config.reminder.enabled) {
    return;
  }

  if (!isWithinTimeRange(config.reminder.startTime, config.reminder.endTime)) {
    return;
  }

  lastReminderTime = new Date();
  const count = incrementCount();

  const title = "💧 该喝水啦！";
  const content = `这是今天的第 ${count} 次提醒，保持健康的饮水习惯！`;

  await sendAllNotifications(config.channels, title, content);

  // 更新下次提醒时间
  nextReminderTime = calculateNextReminderTime();

  // 通知渲染进程更新计数
  if (mainWindow) {
    mainWindow.webContents.send("count-updated", count);
  }
}

// 获取下次提醒倒计时（秒）
export function getNextReminderCountdown(): number | null {
  const config = getConfig();
  
  if (!config.reminder.enabled) {
    return null;
  }
  
  const now = new Date();
  
  // 如果 nextReminderTime 不存在，或者已经过期，或者超过24小时，重新计算
  if (!nextReminderTime || nextReminderTime.getTime() <= now.getTime()) {
    nextReminderTime = calculateNextReminderTime();
  }
  
  if (!nextReminderTime) {
    return null;
  }
  
  const diff = nextReminderTime.getTime() - now.getTime();
  
  // 如果倒计时仍然为负数或过大（超过24小时），说明时间范围设置有问题，返回默认间隔
  if (diff < 0) {
    // 返回默认间隔作为倒计时
    return config.reminder.interval * 60;
  }
  
  if (diff > 24 * 60 * 60 * 1000) {
    // 超过24小时，返回默认间隔
    return config.reminder.interval * 60;
  }
  
  return Math.max(0, Math.floor(diff / 1000));
}

// 启动定时器
export function startScheduler(mainWindow: BrowserWindow | null): void {
  stopScheduler();

  const config = getConfig();
  const intervalMs = config.reminder.interval * 60 * 1000;

  // 初始化下次提醒时间
  nextReminderTime = calculateNextReminderTime();

  reminderTimer = setInterval(() => {
    sendReminder(mainWindow);
  }, intervalMs);

  console.log(
    `定时器已启动，间隔：${config.reminder.interval} 分钟，时间范围：${config.reminder.startTime} - ${config.reminder.endTime}`
  );
}

// 停止定时器
export function stopScheduler(): void {
  if (reminderTimer) {
    clearInterval(reminderTimer);
    reminderTimer = null;
    console.log("定时器已停止");
  }
}

// 重新启动定时器（配置更新后调用）
export function restartScheduler(mainWindow: BrowserWindow | null): void {
  stopScheduler();
  lastReminderTime = null;
  startScheduler(mainWindow);
}

// 立即触发提醒
export async function triggerNow(mainWindow: BrowserWindow | null): Promise<void> {
  await sendReminder(mainWindow);
}

// 重置倒计时（重新计算下次提醒时间）
export function resetCountdown(): number {
  const config = getConfig();
  nextReminderTime = null;
  lastReminderTime = null;
  
  // 设置下次提醒时间为当前时间 + 间隔
  const now = new Date();
  nextReminderTime = new Date(now.getTime() + config.reminder.interval * 60 * 1000);
  
  console.log('倒计时已重置，下次提醒时间:', nextReminderTime?.toLocaleTimeString());
  
  // 返回完整的间隔时间（秒）
  return config.reminder.interval * 60;
}
