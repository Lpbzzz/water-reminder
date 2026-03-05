import { getConfig, incrementCount } from "./store.js";
import { sendAllNotifications } from "./notifier.js";
import { BrowserWindow } from "electron";

/**
 * 倒计时管理器
 * 集中管理所有倒计时相关逻辑
 */
class CountdownManager {
  private nextReminderTime: Date | null = null;
  private lastReminderTime: Date | null = null;
  private reminderTimer: NodeJS.Timeout | null = null;
  private countdownTimer: NodeJS.Timeout | null = null;

  /**
   * 检查当前时间是否在提醒时间范围内
   */
  private isWithinTimeRange(startTime: string, endTime: string): boolean {
    const now = new Date();
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    return nowMinutes >= startMinutes && nowMinutes <= endMinutes;
  }

  /**
   * 计算下次提醒时间
   */
  private calculateNextReminderTime(): Date | null {
    const config = getConfig();

    if (!config.reminder.enabled) {
      return null;
    }

    const now = new Date();
    const intervalMs = config.reminder.interval * 60 * 1000;

    // 如果有上次提醒时间，基于它计算下次
    if (this.lastReminderTime) {
      const next = new Date(this.lastReminderTime.getTime() + intervalMs);

      if (this.isWithinTimeRange(config.reminder.startTime, config.reminder.endTime)) {
        return next;
      }
    }

    // 否则基于当前时间计算
    if (this.isWithinTimeRange(config.reminder.startTime, config.reminder.endTime)) {
      return new Date(now.getTime() + intervalMs);
    }

    // 不在时间范围内，计算明天开始时间
    const [startHour, startMinute] = config.reminder.startTime.split(":").map(Number);
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(startHour, startMinute, 0, 0);

    return tomorrow;
  }

  /**
   * 获取下次提醒倒计时（秒）
   */
  getRemainingSeconds(): number | null {
    const config = getConfig();

    if (!config.reminder.enabled) {
      return null;
    }

    const now = new Date();

    // 如果 nextReminderTime 不存在，或者已经过期，重新计算
    if (!this.nextReminderTime || this.nextReminderTime.getTime() <= now.getTime()) {
      this.nextReminderTime = this.calculateNextReminderTime();
    }

    if (!this.nextReminderTime) {
      return null;
    }

    const diff = this.nextReminderTime.getTime() - now.getTime();

    // 如果倒计时为负数或过大（超过24小时），返回默认间隔
    if (diff < 0 || diff > 24 * 60 * 60 * 1000) {
      return config.reminder.interval * 60;
    }

    return Math.max(0, Math.floor(diff / 1000));
  }

  /**
   * 重置倒计时，重新计算下次提醒时间
   */
  reset(): number {
    const config = getConfig();
    this.nextReminderTime = null;
    this.lastReminderTime = null;

    // 设置下次提醒时间为当前时间 + 间隔
    const now = new Date();
    this.nextReminderTime = new Date(now.getTime() + config.reminder.interval * 60 * 1000);

    console.log('倒计时已重置，下次提醒时间:', this.nextReminderTime?.toLocaleTimeString());

    return config.reminder.interval * 60;
  }

  /**
   * 更新上次提醒时间并计算下次
   */
  updateAfterReminder(): void {
    this.lastReminderTime = new Date();
    this.nextReminderTime = this.calculateNextReminderTime();
  }

  /**
   * 发送提醒通知
   */
  private async sendReminder(mainWindow: BrowserWindow | null): Promise<void> {
    const config = getConfig();

    if (!config.reminder.enabled) {
      return;
    }

    if (!this.isWithinTimeRange(config.reminder.startTime, config.reminder.endTime)) {
      return;
    }

    const count = incrementCount();

    const title = "💧 该喝水啦！";
    const content = `这是今天的第 ${count} 次提醒，保持健康的饮水习惯！`;

    await sendAllNotifications(config.channels, title, content);

    // 更新下次提醒时间
    this.updateAfterReminder();

    // 通知渲染进程更新计数
    if (mainWindow) {
      mainWindow.webContents.send("count-updated", count);
    }
  }

  /**
   * 启动提醒定时器
   */
  startReminderTimer(mainWindow: BrowserWindow | null): void {
    this.stopReminderTimer();

    const config = getConfig();
    const intervalMs = config.reminder.interval * 60 * 1000;

    // 初始化下次提醒时间
    this.nextReminderTime = this.calculateNextReminderTime();

    this.reminderTimer = setInterval(() => {
      this.sendReminder(mainWindow);
    }, intervalMs);

    console.log(
      `定时器已启动，间隔：${config.reminder.interval} 分钟，时间范围：${config.reminder.startTime} - ${config.reminder.endTime}`
    );
  }

  /**
   * 停止提醒定时器
   */
  stopReminderTimer(): void {
    if (this.reminderTimer) {
      clearInterval(this.reminderTimer);
      this.reminderTimer = null;
      console.log("定时器已停止");
    }
  }

  /**
   * 启动倒计时推送定时器（每秒推送到所有活跃窗口）
   */
  startCountdownPush(
    mainWindow: BrowserWindow | null,
    floatingWindow: BrowserWindow | null
  ): void {
    this.stopCountdownPush();

    this.countdownTimer = setInterval(() => {
      const countdown = this.getRemainingSeconds();
      if (countdown !== null) {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send("update-countdown", countdown);
        }
        if (floatingWindow && !floatingWindow.isDestroyed()) {
          floatingWindow.webContents.send("update-countdown", countdown);
        }
      }
    }, 1000);
  }

  /**
   * 停止倒计时推送定时器
   */
  stopCountdownPush(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  /**
   * 重启提醒定时器
   */
  restartReminderTimer(mainWindow: BrowserWindow | null): void {
    this.stopReminderTimer();
    this.lastReminderTime = null;
    this.startReminderTimer(mainWindow);
  }

  /**
   * 立即触发提醒
   */
  async triggerNow(mainWindow: BrowserWindow | null): Promise<void> {
    await this.sendReminder(mainWindow);
  }
}

// 单例导出
export const countdownManager = new CountdownManager();

// 向后兼容的函数导出
export const startScheduler = (mainWindow: BrowserWindow | null) =>
  countdownManager.startReminderTimer(mainWindow);
export const stopScheduler = () =>
  countdownManager.stopReminderTimer();
export const restartScheduler = (mainWindow: BrowserWindow | null) =>
  countdownManager.restartReminderTimer(mainWindow);
export const triggerNow = (mainWindow: BrowserWindow | null) =>
  countdownManager.triggerNow(mainWindow);
export const getNextReminderCountdown = () =>
  countdownManager.getRemainingSeconds();
export const resetCountdown = () =>
  countdownManager.reset();
export const startCountdownPush = (mainWindow: BrowserWindow | null, floatingWindow: BrowserWindow | null) =>
  countdownManager.startCountdownPush(mainWindow, floatingWindow);
export const stopCountdownPush = () =>
  countdownManager.stopCountdownPush();
