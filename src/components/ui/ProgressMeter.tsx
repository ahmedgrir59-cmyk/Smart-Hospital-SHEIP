import React from 'react';
import { cn } from '@/utils/cn';
interface Props { value: number; max?: number; color?: string; label?: string; showValue?: boolean; size?: 'sm' | 'md'; }
export const ProgressMeter: React.FC<Props> = ({ value, max = 100, color = 'bg-cyan-500', label, showValue = true, size = 'md' }) => {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="w-full">
      {(label || showValue) && <div className="flex justify-between items-center mb-1.5">{label && <span className="text-xs text-slate-400">{label}</span>}{showValue && <span className="text-xs text-white font-medium">{value}{max === 100 ? '%' : `/${max}`}</span>}</div>}
      <div className={cn('w-full rounded-full bg-white/10 overflow-hidden', size === 'sm' ? 'h-1.5' : 'h-2.5')}>
        <div className={cn('h-full rounded-full transition-all duration-700 ease-out', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};
