interface IconButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function IconButton({ children, onClick, className }: IconButtonProps) {
  return (
    <button type="button" onClick={onClick} className={`w-8 h-8 flex items-center justify-center text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer [-webkit-app-region:no-drag] ${className || ''}`}>
      {children}
    </button>
  );
}
