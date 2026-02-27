import { useState, useEffect, useCallback, useRef } from 'react';

// 格式化倒计时
function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function FloatingBall() {
  const [countdown, setCountdown] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, windowX: 0, windowY: 0 });
  const hasDraggedRef = useRef(false);

  // 获取初始倒计时
  useEffect(() => {
    const fetchCountdown = async () => {
      const result = await window.electronAPI?.getCountdown();
      if (result !== null) {
        setCountdown(result);
      }
    };
    fetchCountdown();
  }, []);

  // 监听倒计时更新
  useEffect(() => {
    const handleUpdate = (seconds: number) => {
      setCountdown(seconds);
    };

    window.electronAPI?.onUpdateCountdown?.(handleUpdate);
  }, []);

  // 拖动开始
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    hasDraggedRef.current = false;
    
    dragStartRef.current = {
      x: e.screenX,
      y: e.screenY,
      windowX: window.screenX,
      windowY: window.screenY,
    };
  }, []);

  // 拖动中
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.screenX - dragStartRef.current.x;
    const deltaY = e.screenY - dragStartRef.current.y;
    
    // 如果移动超过 5px，认为是拖动
    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      hasDraggedRef.current = true;
    }
    
    const newX = dragStartRef.current.windowX + deltaX;
    const newY = dragStartRef.current.windowY + deltaY;
    
    // 更新窗口位置
    window.electronAPI?.setFloatingPosition(Math.round(newX), Math.round(newY));
  }, [isDragging]);

  // 拖动结束（点击或释放）
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    
    // 如果没有拖动，则切换到主窗口
    if (!hasDraggedRef.current) {
      window.electronAPI?.switchToMain();
    }
    hasDraggedRef.current = false;
  }, []);

  // 全局鼠标事件
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // 计算进度（假设最大30分钟）
  const progress = Math.max(0, Math.min(100, 100 - (countdown / 1800) * 100));
  const circumference = 2 * Math.PI * 36; // 半径36

  return (
    <div
      className="w-full h-full flex items-center justify-center select-none"
      style={{ 
        background: 'transparent',
        cursor: isDragging ? 'grabbing' : 'pointer',
      }}
      onMouseDown={handleMouseDown}
    >
      {/* 进度环容器 - 比球大 */}
      <div className="relative" style={{ width: '90px', height: '90px' }}>
        {/* SVG 进度环 */}
        <svg 
          className="absolute inset-0 w-full h-full -rotate-90" 
          viewBox="0 0 80 80"
        >
          {/* 背景圆环 - 深色 */}
          <circle
            cx="40"
            cy="40"
            r="36"
            fill="none"
            stroke="rgba(0, 0, 0, 0.15)"
            strokeWidth="6"
          />
          {/* 进度圆环 - 渐变色 */}
          <circle
            cx="40"
            cy="40"
            r="36"
            fill="none"
            stroke="url(#progressGradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            style={{ 
              transition: 'stroke-dashoffset 0.5s ease',
              filter: 'drop-shadow(0 0 4px rgba(255, 107, 53, 0.5))'
            }}
          />
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B35" />
              <stop offset="100%" stopColor="#E67E22" />
            </linearGradient>
          </defs>
        </svg>

        {/* 内部圆形背景 - 实际的球 */}
        <div
          className="absolute rounded-full flex flex-col items-center justify-center"
          style={{
            width: '64px',
            height: '64px',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'linear-gradient(135deg, #FF6B35 0%, #E67E22 100%)',
            boxShadow: '0 4px 16px rgba(255, 107, 53, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.2)',
          }}
        >
          {/* 水滴图标 */}
          <span className="text-white text-xl leading-none drop-shadow-sm">💧</span>
          {/* 倒计时 */}
          <span className="text-white text-xs font-semibold font-tabular-nums drop-shadow-sm mt-0.5">
            {formatCountdown(countdown)}
          </span>
        </div>
      </div>
    </div>
  );
}
