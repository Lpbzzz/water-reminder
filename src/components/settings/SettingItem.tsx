import type { ReactNode } from 'react';

interface SettingItemProps {
  icon: string;
  label: string;
  children: ReactNode;
}

export function SettingItem({ icon, label, children }: SettingItemProps) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 flex items-center justify-center rounded-xl text-sm"
          style={{ background: 'linear-gradient(135deg, #FF6B35, #E67E22)', boxShadow: '0 2px 8px rgba(255, 107, 53, 0.25)' }}
        >
          {icon}
        </div>
        <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{label}</span>
      </div>
      {children}
    </div>
  );
}

export function SettingDivider() {
  return <div className="h-px my-3" style={{ background: 'var(--color-border-light)' }} />;
}

interface SettingGroupTitleProps {
  icon: string;
  title: string;
}

export function SettingGroupTitle({ icon, title }: SettingGroupTitleProps) {
  return (
    <div className="flex items-center gap-1.5 text-xs mb-3 mt-2 font-medium" style={{ color: 'var(--color-text-muted)' }}>
      <span>{icon}</span>
      <span>{title}</span>
    </div>
  );
}