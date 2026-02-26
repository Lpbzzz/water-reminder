import { useState, type ReactNode } from 'react';
import { Card } from '@/components/ui';

interface SettingsSectionProps {
  children: ReactNode;
}

export function SettingsSection({ children }: SettingsSectionProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <Card className="mx-4 mb-4 bg-white rounded-xl shadow overflow-hidden">
      <button type="button" onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer [-webkit-app-region:no-drag]">
        <div className="flex items-center gap-2">
          <span>⚙️</span>
          <span className="text-sm font-medium text-gray-700">设置</span>
        </div>
        <svg className={`w-4 h-4 text-gray-400 ${expanded ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <div className={`overflow-hidden ${expanded ? 'max-h-[600px]' : 'max-h-0'}`}>
        <div className="px-4 pb-4">{children}</div>
      </div>
    </Card>
  );
}