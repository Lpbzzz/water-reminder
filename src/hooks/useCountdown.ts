import { useState, useEffect, useRef } from 'react';

interface UseCountdownReturn {
  countdown: number | null;
}

/**
 * 倒计时 Hook
 */
export function useCountdown(enabled: boolean): UseCountdownReturn {
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!enabled) {
      setCountdown(null);
      countdownRef.current = null;
      return;
    }

    // 从后端获取初始值
    const fetchInitialCountdown = async () => {
      const remaining = await window.electronAPI?.getCountdown();
      setCountdown(remaining ?? null);
      countdownRef.current = remaining ?? null;
      lastUpdateRef.current = Date.now();
    };

    // 监听从后端推送的倒计时更新（如重置操作）
    const handleUpdateCountdown = (seconds: number) => {
      setCountdown(seconds);
      countdownRef.current = seconds;
      lastUpdateRef.current = Date.now(); // 记录更新时间
    };

    window.electronAPI?.onUpdateCountdown(handleUpdateCountdown);

    fetchInitialCountdown();

    // 前端自己倒计时，确保每满1秒才减1
    const timer = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastUpdateRef.current;
      
      // 只有距离上次更新满1秒才减1
      if (elapsed >= 1000 && countdownRef.current !== null && countdownRef.current > 0) {
        countdownRef.current -= 1;
        setCountdown(countdownRef.current);
        lastUpdateRef.current = now;
      }
    }, 100);

    return () => {
      clearInterval(timer);
      window.electronAPI?.removeAllListeners('update-countdown');
    };
  }, [enabled]);

  return { countdown };
}
