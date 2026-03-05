import { useState, useEffect } from 'react';

interface HeaderProps {
  onClose: () => void;
  onSwitchToFloating?: () => void;
}

export function Header({ onClose, onSwitchToFloating }: HeaderProps) {
  const [closeButtonHover, setCloseButtonHover] = useState(false);

  // 监听重置 hover 状态的消息（窗口隐藏前调用）
  useEffect(() => {
    const handler = () => {
      setCloseButtonHover(false);
    };
    window.electronAPI?.onResetHoverState?.(handler);
    return () => {
      window.electronAPI?.removeAllListeners?.('reset-hover-state');
    };
  }, []);

  return (
    <header
      className="flex items-center justify-between px-4 py-2.5 border-b [-webkit-app-region:drag]"
      style={{ background: 'var(--color-bg-elevated)', borderColor: 'var(--color-border-light)' }}
    >
      <div className="flex items-center gap-2">
        <span className="text-xl" style={{ color: '#3498DB' }}>💧</span>
        <span className="text-sm font-semibold" style={{ color: 'var(--color-secondary-dark)' }}>喝水小助手</span>
      </div>
      <div className="flex items-center gap-1 [-webkit-app-region:no-drag]">
        {/* 切换到悬浮球按钮 */}
        <button
          onClick={onSwitchToFloating}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-150 hover:bg-black/5 active:scale-95 cursor-pointer"
          title="切换到悬浮球"
        >
          <svg className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="3" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v2m0 10v2m-7-7h2m10 0h2" />
          </svg>
        </button>
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className={`w-7 h-7 flex items-center justify-center rounded-full cursor-pointer transition-all duration-150 cursor-pointer ${
            closeButtonHover ? 'text-[#EF4444] bg-[#FEF2F2]' : 'text-[--color-text-muted] bg-transparent'
          }`}
          onMouseEnter={() => setCloseButtonHover(true)}
          onMouseLeave={() => setCloseButtonHover(false)}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
