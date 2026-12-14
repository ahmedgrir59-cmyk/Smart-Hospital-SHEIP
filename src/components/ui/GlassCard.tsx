import React from 'react';
import { cn } from '@/utils/cn';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, title, subtitle, action }) => (
  <div className={cn('rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-lg', className)}>
    {(title || action) && (
      <div className="flex items-start justify-between px-6 pt-5 pb-2">
        <div><h3 className="text-lg font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}</div>
        {action}
      </div>
    )}
    <div className="px-6 pb-6">{children}</div>
  </div>
);
