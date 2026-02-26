import { Card } from '@/components/ui';
import { formatCountdown } from '@/lib/utils';

interface CountdownCardProps {
  countdown: number;
  totalInterval: number;
}

export function CountdownCard({ countdown, totalInterval }: CountdownCardProps) {
  const formattedTime = formatCountdown(countdown);
  const [mins, secs] = formattedTime.split(':');
  const progressPercent = Math.max(0, 100 - (countdown / (totalInterval * 60)) * 100);

  return (
    <Card
      className="mx-4 mb-4 p-4 rounded-2xl text-white"
      style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #E67E22 100%)', boxShadow: '0 10px 20px rgba(255, 107, 53, 0.25)' }}
    >
      <div className="flex items-center justify-center gap-2 mb-3">
        <span className="text-lg">⏳</span>
        <span className="text-sm font-medium opacity-90">下次提醒</span>
      </div>
      <div className="flex items-center justify-center gap-2">
        <div
          className="text-center rounded-xl px-4 py-2"
          style={{ background: 'rgba(255, 255, 255, 0.2)' }}
        >
          <div className="text-4xl font-bold font-tabular-nums">{mins}</div>
          <div className="text-xs opacity-70">分钟</div>
        </div>
        <span className="text-3xl font-bold opacity-60 animate-pulse">:</span>
        <div
          className="text-center rounded-xl px-4 py-2"
          style={{ background: 'rgba(255, 255, 255, 0.2)' }}
        >
          <div className="text-4xl font-bold font-tabular-nums">{secs}</div>
          <div className="text-xs opacity-70">秒</div>
        </div>
      </div>
      <div className="h-1.5 rounded-full mt-4 overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.2)' }}>
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${progressPercent}%`, background: 'rgba(255, 255, 255, 0.8)' }}
        />
      </div>
    </Card>
  );
}