import { Card } from '@/components/ui';
import { DAILY_GOAL } from '@/constants';
import { calculateProgress, calculateProgressOffset } from '@/lib/utils';

interface ProgressCardProps {
  todayCount: number;
  onReset: () => void;
  countAnim?: boolean;
}

export function ProgressCard({ todayCount, onReset }: ProgressCardProps) {
  const progress = calculateProgress(todayCount, DAILY_GOAL);
  const circumference = 2 * Math.PI * 40;
  const offset = calculateProgressOffset(progress, 40);

  return (
    <Card
      className="m-4 p-5 rounded-2xl"
      style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border-light)' }}
    >
      <div className="flex items-center gap-5">
        <div className="relative w-24 h-24">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF6B35" />
                <stop offset="100%" stopColor="#E67E22" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="40" fill="none" stroke="#E0E0E0" strokeWidth="8" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="url(#progressGradient)" strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold font-tabular-nums" style={{ color: 'var(--color-text-primary)' }}>{todayCount}</span>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>杯</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="text-sm mb-1" style={{ color: 'var(--color-secondary)' }}>今日饮水</div>
          <div className="text-lg font-semibold font-tabular-nums mb-2" style={{ color: 'var(--color-secondary-dark)' }}>
            {todayCount} / {DAILY_GOAL} 杯
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: '#E0E0E0' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #FF6B35, #E67E22)' }}
            />
          </div>
          <button
            onClick={onReset}
            className="mt-3 px-3 py-1.5 text-xs rounded-lg cursor-pointer [-webkit-app-region:no-drag] transition-all duration-150"
            style={{ background: 'var(--color-bg-elevated)', color: 'var(--color-secondary)', border: '1px solid #E0E0E0' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-primary-light)';
              e.currentTarget.style.borderColor = 'var(--color-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--color-bg-elevated)';
              e.currentTarget.style.borderColor = '#E0E0E0';
            }}
          >
            重置
          </button>
        </div>
      </div>
    </Card>
  );
}