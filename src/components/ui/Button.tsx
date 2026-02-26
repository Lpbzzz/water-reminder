import { forwardRef } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = 'primary', size = 'md', ...props }, ref) => {
  const baseClass = 'inline-flex items-center justify-center font-medium rounded-lg cursor-pointer [-webkit-app-region:no-drag] disabled:opacity-50 disabled:cursor-not-allowed';
  const variantClass = variant === 'primary' ? 'bg-orange-500 text-white hover:bg-orange-600' : variant === 'secondary' ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-transparent text-gray-600 hover:bg-gray-100';
  const sizeClass = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm';
  return <button ref={ref} className={`${baseClass} ${variantClass} ${sizeClass} ${className || ''}`} {...props} />;
});

Button.displayName = 'Button';
