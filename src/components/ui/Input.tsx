import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={`px-3 py-2 text-sm rounded-lg outline-none [-webkit-app-region:no-drag] transition-all duration-150 ${className || ''}`}
      style={{
        border: '1px solid #E0E0E0',
        background: 'var(--color-bg-elevated)'
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-primary)';
        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 107, 53, 0.15)';
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = '#E0E0E0';
        e.currentTarget.style.boxShadow = 'none';
      }}
      placeholder="请输入..."
      {...props}
    />
  );
});

Input.displayName = 'Input';
