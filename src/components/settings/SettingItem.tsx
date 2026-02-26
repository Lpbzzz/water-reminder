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
        <div className="w-8 h-8 flex items-center justify-center bg-orange-500 rounded-lg text-sm">{icon}</div>
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      {children}
    </div>
  );
}

export function SettingDivider() {
  return <div className="h-px bg-gray-100 my-2" />;
}

interface SettingGroupTitleProps {
  icon: string;
  title: string;
}

export function SettingGroupTitle({ icon, title }: SettingGroupTitleProps) {
  return (
    <div className="flex items-center gap-1 text-xs text-gray-400 mb-2 mt-1">
      <span>{icon}</span>
      <span>{title}</span>
    </div>
  );
}