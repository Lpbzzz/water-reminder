import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * 合并 Tailwind CSS 类名
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 格式化倒计时时间
 * @param seconds 秒数
 * @returns 格式化后的时间字符串 "MM:SS"
 */
export function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * 计算进度环的偏移量
 * @param progress 进度百分比 (0-100)
 * @param radius 半径
 * @returns strokeDashoffset 值
 */
export function calculateProgressOffset(progress: number, radius = 40): number {
  const circumference = 2 * Math.PI * radius;
  return circumference - (progress / 100) * circumference;
}

/**
 * 限制数值在指定范围内
 * @param value 当前值
 * @param min 最小值
 * @param max 最大值
 * @returns 限制后的值
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * 计算进度百分比
 * @param current 当前值
 * @param goal 目标值
 * @returns 百分比 (0-100)
 */
export function calculateProgress(current: number, goal: number): number {
  return Math.min((current / goal) * 100, 100);
}
