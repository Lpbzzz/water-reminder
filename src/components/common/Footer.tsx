interface FooterProps {
  onTriggerReminder?: () => void;
  onTestNotification?: () => void;
  loading?: boolean;
  testing?: boolean;
}

export function Footer({ onTriggerReminder, onTestNotification, loading = false, testing = false }: FooterProps) {
  return (
    <footer className="flex gap-2 px-4 py-3 bg-white border-t border-gray-100">
      <button onClick={onTriggerReminder} disabled={loading} className="flex-1 h-10 rounded-lg text-sm font-medium bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 cursor-pointer [-webkit-app-region:no-drag] flex items-center justify-center gap-1.5">
        {loading ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            提醒中...
          </>
        ) : (
          <>🔔 立即提醒</>
        )}
      </button>
      <button onClick={onTestNotification} disabled={testing} className="h-10 px-4 rounded-lg text-sm font-medium bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 disabled:opacity-50 cursor-pointer [-webkit-app-region:no-drag]">
        {testing ? '测试中...' : '测试通知'}
      </button>
    </footer>
  );
}