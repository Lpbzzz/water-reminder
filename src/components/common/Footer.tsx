interface FooterProps {
  onTriggerReminder?: () => void;
  onTestNotification?: () => void;
  loading?: boolean;
  testing?: boolean;
}

export function Footer({ onTriggerReminder, onTestNotification, loading = false, testing = false }: FooterProps) {
  return (
    <footer
      className="flex gap-2 px-4 py-3 border-t"
      style={{ background: 'var(--color-bg-elevated)', borderColor: 'var(--color-border-light)' }}
    >
      <button
        onClick={onTriggerReminder}
        disabled={loading}
        className="flex-1 h-11 rounded-xl text-sm font-semibold text-white cursor-pointer [-webkit-app-region:no-drag] flex items-center justify-center gap-1.5 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)',
          boxShadow: 'var(--shadow-primary)'
        }}
        onMouseEnter={(e) => !loading && (e.currentTarget.style.filter = 'brightness(1.05)')}
        onMouseLeave={(e) => e.currentTarget.style.filter = 'none'}
        onMouseDown={(e) => !loading && (e.currentTarget.style.transform = 'scale(0.98)')}
        onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {loading ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            提醒中...
          </>
        ) : (
          <>🔔 立即提醒</>
        )}
      </button>
      <button
        onClick={onTestNotification}
        disabled={testing}
        className="h-11 px-5 rounded-xl text-sm font-medium cursor-pointer [-webkit-app-region:no-drag] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: 'var(--color-bg-elevated)',
          color: 'var(--color-text-secondary)',
          border: '1px solid #E0E0E0'
        }}
        onMouseEnter={(e) => !testing && (e.currentTarget.style.background = '#F8F8F8')}
        onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-bg-elevated)'}
        onMouseDown={(e) => !testing && (e.currentTarget.style.transform = 'scale(0.98)')}
        onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {testing ? '测试中...' : '测试通知'}
      </button>
    </footer>
  );
}