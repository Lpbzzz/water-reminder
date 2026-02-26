import { useState, useCallback } from 'react';

interface UseActionStateReturn {
  loading: boolean;
  testing: boolean;
  setLoading: (value: boolean) => void;
  setTesting: (value: boolean) => void;
  executeWithLoading: <T>(action: () => Promise<T>) => Promise<T>;
  executeWithTesting: <T>(action: () => Promise<T>) => Promise<T>;
}

/**
 * 操作状态 Hook
 * 用于管理按钮加载状态
 */
export function useActionState(): UseActionStateReturn {
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);

  const executeWithLoading = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    setLoading(true);
    try {
      return await action();
    } finally {
      setLoading(false);
    }
  }, []);

  const executeWithTesting = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    setTesting(true);
    try {
      return await action();
    } finally {
      setTesting(false);
    }
  }, []);

  return {
    loading,
    testing,
    setLoading,
    setTesting,
    executeWithLoading,
    executeWithTesting,
  };
}
