import { useState, useEffect } from 'react';

interface UseCountdownReturn {
  countdown: number | null;
}

/**
 * 倒计时 Hook
 */
export function useCountdown(enabled: boolean): UseCountdownReturn {
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setCountdown(null);
      return;
    }

    const updateCountdown = async () => {
      const remaining = await window.electronAPI?.getCountdown();
      setCountdown(remaining ?? null);
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [enabled]);

  return { countdown };
}
