import { IconButton } from '@/components/ui';
import { Input } from '@/components/ui';

interface IntervalControlProps {
  value: number;
  onChange: (delta: number) => void;
}

export function IntervalControl({ value, onChange }: IntervalControlProps) {
  return (
    <div className="flex items-center gap-2">
      <IconButton onClick={() => onChange(-5)}>−</IconButton>
      <span className="w-10 text-center text-lg font-semibold text-gray-700">{value}</span>
      <IconButton onClick={() => onChange(5)}>+</IconButton>
      <span className="text-xs text-gray-500 ml-1">分钟</span>
    </div>
  );
}

interface TimeRangeInputProps {
  startTime: string;
  endTime: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onBlur: () => void;
}

export function TimeRangeInput({ startTime, endTime, onStartChange, onEndChange, onBlur }: TimeRangeInputProps) {
  return (
    <div className="flex items-center gap-1.5">
      <Input maxLength={5} value={startTime} onChange={(e) => onStartChange(e.target.value)} onBlur={onBlur} onClick={(e) => e.stopPropagation()} className="w-14 px-2 py-1.5 text-center text-sm" />
      <span className="text-sm text-gray-400">~</span>
      <Input maxLength={5} value={endTime} onChange={(e) => onEndChange(e.target.value)} onBlur={onBlur} onClick={(e) => e.stopPropagation()} className="w-14 px-2 py-1.5 text-center text-sm" />
    </div>
  );
}