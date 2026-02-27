import { Card } from '@/components/ui';

interface CountdownCardProps {
  countdown: number;
  totalInterval: number;
  onReset?: () => void;
}

export function CountdownCard({ countdown, totalInterval, onReset }: CountdownCardProps) {
  // 将总秒数转换为 分钟 和 秒
  const totalMins = Math.floor(countdown / 60);
  const secs = countdown % 60;
  
  // 如果分钟数很大（超过 interval），说明可能不在时间范围内，显示提示
  const isOutOfRange = totalMins > totalInterval;
  
  // 格式化显示
  const displayMins = isOutOfRange 
    ? Math.floor(totalMins / 60)  // 超过间隔时显示小时
    : totalMins;
  const displaySecs = isOutOfRange 
    ? totalMins % 60              // 超过间隔时显示剩余分钟
    : secs;
  
  const progressPercent = Math.max(0, Math.min(100, 100 - (countdown / (totalInterval * 60)) * 100));

  return (
    <Card
      className="mx-4 mb-4 p-4 rounded-2xl text-white"
      style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #E67E22 100%)', boxShadow: '0 10px 20px rgba(255, 107, 53, 0.25)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">⏳</span>
          <span className="text-sm font-medium opacity-90">
            {isOutOfRange ? '距离下次提醒' : '下次提醒'}
          </span>
        </div>
        {onReset && (
          <button
            onClick={onReset}
            className="text-xs px-2.5 py-1 rounded-lg transition-all duration-150 cursor-pointer hover:bg-white/25 active:scale-90 active:bg-white/35"
            style={{ background: 'rgba(255, 255, 255, 0.1)' }}
            title="重置计时"
          >
            重置
          </button>
        )}
      </div>
      <div className="flex items-center justify-center gap-2">
        <div
          className="text-center rounded-xl px-4 py-2"
          style={{ background: 'rgba(255, 255, 255, 0.2)' }}
        >
          <div className="text-4xl font-bold font-tabular-nums">
            {displayMins.toString().padStart(2, '0')}
          </div>
          <div className="text-xs opacity-70">
            {isOutOfRange ? '小时' : '分钟'}
          </div>
        </div>
        <span className="text-3xl font-bold opacity-60 animate-pulse">:</span>
        <div
          className="text-center rounded-xl px-4 py-2"
          style={{ background: 'rgba(255, 255, 255, 0.2)' }}
        >
          <div className="text-4xl font-bold font-tabular-nums">
            {displaySecs.toString().padStart(2, '0')}
          </div>
          <div className="text-xs opacity-70">
            {isOutOfRange ? '分钟' : '秒'}
          </div>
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