import React from 'react';
import { useTranslation } from 'react-i18next';
import { PageTransition } from '@/components/layout/PageTransition';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressMeter } from '@/components/ui/ProgressMeter';
import { MetricCard } from '@/components/ui/MetricCard';
import { adminMetrics, regions, systemHealth, adminAlerts } from '@/data/adminMetrics';
import { hospitals } from '@/data/hospitals';
import { statusLabel } from '@/utils/labels';
import { AlertTriangle, Truck, Building2, MapPin, Server } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { t } = useTranslation();
  const pressureColor: Record<string, string> = { low: 'bg-emerald-500', medium: 'bg-yellow-500', high: 'bg-orange-500', critical: 'bg-red-500' };
  const erLabel = (p: string) => statusLabel(t, p);
  const erV = (p: string): 'error' | 'warning' | 'success' => p === 'critical' ? 'error' : p === 'high' ? 'warning' : 'success';
  const healthV: Record<string, 'success' | 'warning' | 'error'> = { healthy: 'success', degraded: 'warning', down: 'error' };

  return (
    <PageTransition>
      <div className="pt-20 md:pt-24 pb-12 px-4 lg:px-8 max-w-[1480px] mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2"><Server size={28} className="text-cyan-400" /><h1 className="text-3xl lg:text-4xl font-bold text-white">{t('admin.title')}</h1></div>
          <p className="text-slate-400">{t('admin.subtitle')}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <MetricCard label={t('admin.kpiPatients')} value={adminMetrics.totalPatientsToday.toLocaleString()} accent="cyan" />
          <MetricCard label={t('admin.kpiResponse')} value={`${adminMetrics.avgResponseTime} min`} accent="green" />
          <MetricCard label={t('admin.kpiAmbulances')} value={`${adminMetrics.activeAmbulances}/${adminMetrics.totalAmbulances}`} accent="purple" />
          <MetricCard label={t('admin.kpiUptime')} value={`${adminMetrics.systemUptime}%`} accent="green" />
          <MetricCard label={t('admin.kpiAccuracy')} value={`${adminMetrics.aiAccuracyToday}%`} accent="cyan" />
          <MetricCard label={t('admin.kpiReviews')} value={adminMetrics.humanReviews.toString()} accent="orange" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <GlassCard title={t('admin.capacityTitle')}>
              <div className="space-y-4">
                {hospitals.map((h) => (
                  <div key={h.id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2"><Building2 size={16} className="text-cyan-400" /><span className="text-white font-medium text-sm">{h.name}</span></div>
                      <div className="flex items-center gap-2"><StatusBadge label={erLabel(h.erPressure)} variant={erV(h.erPressure)} size="sm" /><StatusBadge label={statusLabel(t, h.status)} variant={h.status === 'online' ? 'success' : 'warning'} size="sm" /></div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <ProgressMeter value={h.crowding} label={t('admin.erPressure')} color={pressureColor[h.erPressure]} />
                      <ProgressMeter value={(h.icuAvailable / h.icuTotal) * 100} label={t('admin.icu')} color="bg-blue-500" />
                      <ProgressMeter value={((h.bedsTotal - h.bedsAvailable) / h.bedsTotal) * 100} label={t('admin.beds')} color="bg-purple-500" />
                      <div><p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{t('admin.forecast')}</p><StatusBadge label={statusLabel(t, h.forecastTrend)} variant={h.forecastTrend === 'rising' ? 'warning' : h.forecastTrend === 'declining' ? 'success' : 'neutral'} size="sm" /></div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          <div className="space-y-6">
            <GlassCard title={t('admin.fleetTitle')}>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"><div className="flex items-center gap-2"><Truck size={16} className="text-cyan-400" /><span className="text-sm text-slate-300">{t('admin.active')}</span></div><span className="text-lg font-bold text-white">{adminMetrics.activeAmbulances}</span></div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"><div className="flex items-center gap-2"><Truck size={16} className="text-slate-400" /><span className="text-sm text-slate-300">{t('admin.total')}</span></div><span className="text-lg font-bold text-white">{adminMetrics.totalAmbulances}</span></div>
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-slate-400 mb-2">{t('admin.perHospital')}</p>
                  {hospitals.map((h) => (<div key={h.id} className="flex justify-between text-xs py-1"><span className="text-slate-300 truncate max-w-[160px]">{h.name}</span><span className="text-white font-medium">{Math.floor(adminMetrics.activeAmbulances / hospitals.length)}</span></div>))}
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20"><div className="flex items-center gap-2"><AlertTriangle size={16} className="text-red-400" /><span className="text-sm text-red-300">{t('admin.unavailable')}</span></div><span className="text-lg font-bold text-red-400">{adminMetrics.totalAmbulances - adminMetrics.activeAmbulances}</span></div>
              </div>
            </GlassCard>

            <GlassCard title={t('admin.healthTitle')}>
              <div className="space-y-2">
                {systemHealth.map((s) => (
                  <div key={s.name} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                    <div><p className="text-sm text-white">{s.name}</p><p className="text-xs text-slate-400">{t('admin.latency')}: {s.latency}</p></div>
                    <div className="text-right"><StatusBadge label={statusLabel(t, s.status)} variant={healthV[s.status]} size="sm" /><p className="text-[10px] text-slate-500 mt-1">{s.uptime}%</p></div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <GlassCard title={t('admin.regionalTitle')}>
            <div className="space-y-3">
              {regions.map((r) => (
                <div key={r.name} className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between mb-2"><div className="flex items-center gap-2"><MapPin size={14} className="text-cyan-400" /><span className="text-sm text-white font-medium">{r.name}</span></div><span className={`text-sm font-bold ${r.avgLoad > 70 ? 'text-red-400' : r.avgLoad > 50 ? 'text-yellow-400' : 'text-emerald-400'}`}>{r.avgLoad}%</span></div>
                  <ProgressMeter value={r.avgLoad} color={r.avgLoad > 70 ? 'bg-red-500' : r.avgLoad > 50 ? 'bg-yellow-500' : 'bg-emerald-500'} size="sm" showValue={false} />
                  <div className="flex gap-4 mt-2 text-[10px] text-slate-500"><span>{r.hospitals} {t('admin.hospitals')}</span><span>{r.ambulances} {t('admin.ambulances')}</span></div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard title={t('admin.demandTitle')}>
            <div className="space-y-4">
              {[{ p: t('admin.morning'), d: 72, tr: 'rising' as const }, { p: t('admin.afternoon'), d: 58, tr: 'stable' as const }, { p: t('admin.night'), d: 35, tr: 'declining' as const }].map((dd, i) => (
                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between mb-2"><span className="text-sm text-white font-medium">{dd.p}</span><StatusBadge label={statusLabel(t, dd.tr)} variant={dd.tr === 'rising' ? 'error' : dd.tr === 'stable' ? 'warning' : 'success'} size="sm" /></div>
                  <ProgressMeter value={dd.d} color={dd.d > 60 ? 'bg-red-500' : dd.d > 40 ? 'bg-yellow-500' : 'bg-emerald-500'} />
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard title={t('admin.alertsTitle')}>
            <div className="space-y-2">
              {adminAlerts.map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                  <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${a.severity === 'critical' ? 'bg-red-500 animate-pulse' : a.severity === 'warning' ? 'bg-yellow-500' : 'bg-cyan-500'}`} />
                  <div className="flex-1"><p className="text-sm text-slate-200">{a.message}</p><p className="text-[10px] text-slate-500 mt-0.5">{a.time}</p></div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
};
