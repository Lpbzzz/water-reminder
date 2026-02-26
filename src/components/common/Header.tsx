interface HeaderProps {
  onClose: () => void;
}

export function Header({ onClose }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-100 [-webkit-app-region:drag]">
      <div className="flex items-center gap-2">
        <span className="text-lg">💧</span>
        <span className="text-sm font-medium text-gray-700">喝水小助手</span>
      </div>
      <button onClick={onClose} className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded cursor-pointer [-webkit-app-region:no-drag]">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </header>
  );
}
