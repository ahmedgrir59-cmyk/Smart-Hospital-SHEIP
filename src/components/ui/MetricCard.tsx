import React from 'react';
import { cn } from '@/utils/cn';
interface MetricCardProps { label: string; value: string | number; accent?: 'cyan' | 'purple' | 'green' | 'orange' | 'red'; }
const accents = { cyan: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/20', purple: 'from-purple-500/20 to-indigo-500/10 border-purple-500/20', green: 'from-emerald-500/20 to-green-500/10 border-emerald-500/20', orange: 'from-orange-500/20 to-amber-500/10 border-orange-500/20', red: 'from-red-500/20 to-rose-500/10 border-red-500/20' };
export const MetricCard: React.FC<MetricCardProps> = ({ label, value, accent = 'cyan' }) => (
  <div className={cn('relative overflow-hidden rounded-xl border bg-gradient-to-br p-5 transition-all duration-300 hover:scale-[1.02]', accents[accent])}>
    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</p>
    <p className="text-3xl font-bold text-white mt-2">{value}</p>
  </div>
);
