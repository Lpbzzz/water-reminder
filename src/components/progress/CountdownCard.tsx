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
    <Card className="mx-4 mb-4 p-4 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl text-white">
      <div className="flex items-center justify-center gap-2 mb-3">
        <span>⏳</span>
        <span className="text-sm">下次提醒</span>
      </div>
      <div className="flex items-center justify-center gap-2">
        <div className="text-center">
          <div className="text-4xl font-bold">{mins}</div>
          <div className="text-xs opacity-70">分钟</div>
        </div>
        <span className="text-3xl font-bold opacity-70">:</span>
        <div className="text-center">
          <div className="text-4xl font-bold">{secs}</div>
          <div className="text-xs opacity-70">秒</div>
        </div>
      </div>
      <div className="h-1.5 bg-white/20 rounded-full mt-4 overflow-hidden">
        <div className="h-full bg-white/80 rounded-full" style={{ width: `${progressPercent}%` }} />
      </div>
    </Card>
  );
}