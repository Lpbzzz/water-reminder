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
    <div className="border border-gray-200 bg-white rounded-lg overflow-hidden">
      <div onClick={onToggle} className="flex items-center justify-between px-3 py-2.5 cursor-pointer [-webkit-app-region:no-drag] hover:bg-gray-50">
        <div className="flex items-center gap-2">
          <span>{emoji}</span>
          <span className="text-sm text-gray-700">{name}</span>
        </div>
        <ToggleSwitch enabled={enabled} />
      </div>
      {enabled && children && <div className="px-3 pb-3 pt-2 border-t border-gray-100">{children}</div>}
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
  return <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className="w-full" />;
}
