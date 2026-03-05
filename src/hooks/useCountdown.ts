import { useState, useEffect } from 'react';

interface UseCountdownReturn {
  countdown: number | null;
}

/**
 * 倒计时 Hook
 * 完全依赖后端推送，不再本地倒计时
 */
export function useCountdown(enabled: boolean): UseCountdownReturn {
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setCountdown(null);
      return;
    }

    // 从后端获取初始值
    const fetchInitialCountdown = async () => {
      const remaining = await window.electronAPI?.getCountdown();
      setCountdown(remaining ?? null);
    };

    // 监听从后端推送的倒计时更新
    const handleUpdateCountdown = (seconds: number) => {
      setCountdown(seconds);
    };

    window.electronAPI?.onUpdateCountdown(handleUpdateCountdown);

    fetchInitialCountdown();

    return () => {
      window.electronAPI?.removeAllListeners('update-countdown');
    };
  }, [enabled]);

  return { countdown };
}
