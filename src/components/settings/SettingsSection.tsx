import { useState, type ReactNode } from 'react';
import { Card } from '@/components/ui';

interface SettingsSectionProps {
  children: ReactNode;
}

export function SettingsSection({ children }: SettingsSectionProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <Card
      className="mx-4 mb-4 rounded-2xl overflow-hidden transition-shadow duration-150"
      style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border-light)' }}
    >
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3.5 cursor-pointer [-webkit-app-region:no-drag] transition-colors duration-150"
        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 107, 53, 0.05)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">⚙️</span>
          <span className="text-sm font-semibold" style={{ color: 'var(--color-secondary-dark)' }}>设置</span>
        </div>
        <svg
          className="w-4 h-4 transition-transform duration-200"
          style={{ color: 'var(--color-text-muted)', transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <div
        className="overflow-hidden transition-all duration-200 ease-out"
        style={{ maxHeight: expanded ? '800px' : '0', opacity: expanded ? 1 : 0 }}
      >
        <div className="px-4 pb-4" style={{ borderTop: '1px solid var(--color-border-light)' }}>
          {children}
        </div>
      </div>
    </Card>
  );
}