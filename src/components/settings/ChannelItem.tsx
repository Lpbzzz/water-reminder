import type { ReactNode } from 'react';
import { ToggleSwitch, Input } from '@/components/ui';

interface ChannelItemProps {
  type: string;
  emoji: string;
  name: string;
  enabled: boolean;
  onToggle: () => void;
  children?: ReactNode;
}

export function ChannelItem({ emoji, name, enabled, onToggle, children }: ChannelItemProps) {
  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-150"
      style={{
        background: enabled ? 'var(--color-primary-light)' : 'rgba(0, 0, 0, 0.02)'
      }}
    >
      <div
        onClick={onToggle}
        className="flex items-center justify-between px-3 py-3 cursor-pointer [-webkit-app-region:no-drag] transition-colors duration-150"
        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.03)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{emoji}</span>
          <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{name}</span>
        </div>
        <ToggleSwitch enabled={enabled} />
      </div>
      {enabled && children && (
        <div className="px-3 pb-3 pt-2" style={{ borderTop: '1px solid var(--color-border-light)', background: 'rgba(255, 255, 255, 0.5)' }}>
          {children}
        </div>
      )}
    </div>
  );
}

interface WebhookInputProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function WebhookInput({ value, placeholder, onChange, onBlur }: WebhookInputProps) {
  return (
    <Input
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      className="w-full"
    />
  );
}
