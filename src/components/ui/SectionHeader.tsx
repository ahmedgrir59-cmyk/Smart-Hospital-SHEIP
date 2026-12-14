import React from 'react';
import { cn } from '@/utils/cn';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, badge, className }) => (
  <div className={cn('mb-6', className)}>
    <div className="flex items-center gap-3">
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      {badge && (
        <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
          {badge}
        </span>
      )}
    </div>
    {subtitle && <p className="text-slate-400 mt-1">{subtitle}</p>}
  </div>
);
