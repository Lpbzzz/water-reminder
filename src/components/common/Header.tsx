interface HeaderProps {
  onClose: () => void;
}

export function Header({ onClose }: HeaderProps) {
  return (
    <header
      className="flex items-center justify-between px-4 py-2.5 border-b [-webkit-app-region:drag]"
      style={{ background: 'var(--color-bg-elevated)', borderColor: 'var(--color-border-light)' }}
    >
      <div className="flex items-center gap-2">
        <span className="text-xl" style={{ color: '#3498DB' }}>💧</span>
        <span className="text-sm font-semibold" style={{ color: 'var(--color-secondary-dark)' }}>喝水小助手</span>
      </div>
      <button
        onClick={onClose}
        className="w-7 h-7 flex items-center justify-center rounded-full cursor-pointer [-webkit-app-region:no-drag] transition-all duration-150"
        style={{ color: 'var(--color-text-muted)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = '#EF4444';
          e.currentTarget.style.background = '#FEF2F2';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--color-text-muted)';
          e.currentTarget.style.background = 'transparent';
        }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </header>
  );
}
