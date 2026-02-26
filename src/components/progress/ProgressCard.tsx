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
    <Card className="m-4 p-4 bg-white rounded-xl shadow">
      <div className="flex items-center gap-5">
        <div className="relative w-24 h-24">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="40" fill="none" stroke="#FED7AA" strokeWidth="8" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="url(#progressGradient)" strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-gray-800">{todayCount}</span>
            <span className="text-xs text-gray-500">杯</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="text-sm text-gray-500 mb-1">今日饮水</div>
          <div className="text-lg font-semibold text-gray-800 mb-2">{todayCount} / {DAILY_GOAL} 杯</div>
          <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
            <div className="h-full bg-orange-500 rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <button onClick={onReset} className="mt-3 px-3 py-1 text-xs text-gray-500 bg-gray-100 rounded hover:bg-gray-200 cursor-pointer [-webkit-app-region:no-drag]">重置</button>
        </div>
      </div>
    </Card>
  );
}