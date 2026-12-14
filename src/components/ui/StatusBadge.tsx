import React from 'react';
import { cn } from '@/utils/cn';
interface Props { label: string; variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral'; size?: 'sm' | 'md'; }
const v = { success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', warning: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30', error: 'bg-red-500/20 text-red-300 border-red-500/30', info: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30', neutral: 'bg-slate-500/20 text-slate-300 border-slate-500/30' };
export const StatusBadge: React.FC<Props> = ({ label, variant = 'neutral', size = 'md' }) => (
  <span className={cn('inline-flex items-center rounded-full border font-medium', v[variant], size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm')}>{label}</span>
);
