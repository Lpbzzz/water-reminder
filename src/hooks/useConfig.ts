import { useState, useEffect, useCallback, useRef } from 'react';
import type { AppConfig, ChannelType } from '@/types';
import { INTERVAL_MIN, INTERVAL_MAX, INTERVAL_STEP } from '@/constants';
import { clamp } from '@/lib/utils';

interface UseConfigReturn {
  config: AppConfig | null;
  updateConfig: (updates: Partial<AppConfig>) => Promise<void>;
  adjustInterval: (delta: number) => Promise<void>;
  toggleReminder: () => Promise<void>;
  toggleChannel: (channel: ChannelType) => Promise<void>;
  resetCount: () => Promise<void>;
  triggerSuccess: (key: string) => void;
  successAnim: string | null;
  countAnim: boolean;
  loadConfig: () => Promise<void>;
}

export function useConfig(): UseConfigReturn {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [successAnim, setSuccessAnim] = useState<string | null>(null);
  const [countAnim, setCountAnim] = useState(false);
  const prevCountRef = useRef(0);

  // 加载配置
  const loadConfig = useCallback(async () => {
    const cfg = await window.electronAPI?.getConfig();
    if (cfg) {
      setConfig(cfg);
      prevCountRef.current = cfg.todayCount;
    }
  }, []);

  // 初始化加载
  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  // 监听计数更新
  useEffect(() => {
    window.electronAPI?.onCountUpdated((count) => {
      if (config) {
        if (count !== config.todayCount) {
          setCountAnim(true);
          setTimeout(() => setCountAnim(false), 300);
        }
        setConfig({ ...config, todayCount: count });
      }
    });
    return () => window.electronAPI?.removeAllListeners('count-updated');
  }, [config]);

  // 更新配置
  const updateConfig = useCallback(async (updates: Partial<AppConfig>) => {
    if (!config) return;
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    await window.electronAPI?.setConfig(updates);
  }, [config]);

  // 调整间隔时间
  const adjustInterval = useCallback(async (delta: number) => {
    if (!config) return;
    const newValue = clamp(config.reminder.interval + delta, INTERVAL_MIN, INTERVAL_MAX);
    const roundedValue = Math.round(newValue / INTERVAL_STEP) * INTERVAL_STEP;
    await updateConfig({ reminder: { ...config.reminder, interval: roundedValue } });
    triggerSuccess('interval');
  }, [config, updateConfig]);

  // 切换提醒开关
  const toggleReminder = useCallback(async () => {
    if (!config) return;
    await updateConfig({ reminder: { ...config.reminder, enabled: !config.reminder.enabled } });
    triggerSuccess('reminder');
  }, [config, updateConfig]);

  // 切换通知渠道
  const toggleChannel = useCallback(async (channel: ChannelType) => {
    if (!config) return;
    const newChannels = { ...config.channels };
    if (channel === 'system') {
      newChannels.system = { enabled: !newChannels.system.enabled };
    } else if (channel === 'wechat') {
      newChannels.wechat = { ...newChannels.wechat, enabled: !newChannels.wechat.enabled };
    } else {
      newChannels.feishu = { ...newChannels.feishu, enabled: !newChannels.feishu.enabled };
    }
    await updateConfig({ channels: newChannels });
    triggerSuccess(channel);
  }, [config, updateConfig]);

  // 重置计数
  const resetCount = useCallback(async () => {
    const newConfig = await window.electronAPI?.resetCount();
    if (newConfig) {
      setConfig(newConfig);
      triggerSuccess('reset');
    }
  }, []);

  // 触发成功动画
  const triggerSuccess = useCallback((key: string) => {
    setSuccessAnim(key);
    setTimeout(() => setSuccessAnim(null), 300);
  }, []);

  return {
    config,
    updateConfig,
    adjustInterval,
    toggleReminder,
    toggleChannel,
    resetCount,
    triggerSuccess,
    successAnim,
    countAnim,
    loadConfig,
  };
}