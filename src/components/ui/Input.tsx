import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return <input ref={ref} className={`border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400 [-webkit-app-region:no-drag] ${className || ''}`} {...props} />;
});

Input.displayName = 'Input';
