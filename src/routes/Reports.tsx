import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageTransition } from '@/components/layout/PageTransition';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MetricCard } from '@/components/ui/MetricCard';
import { auditLogs } from '@/data/auditLogs';
import { actionLabel, demoString, routePathLabel, statusLabel } from '@/utils/labels';
import { FileText, Search, Play, CheckCircle, AlertCircle, Clock, Eye, Brain, Zap, BarChart3, Truck } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [sevFilter, setSevFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const [hospitalFilter, setHospitalFilter] = useState('all');
  const [routeFilter, setRouteFilter] = useState('all');
  const [reviewFilter, setReviewFilter] = useState('all');
  const [selectedCase, setSelectedCase] = useState<string | null>(null);

  const hospitals = [...new Set(auditLogs.map((l) => l.hospital))];
  const routePaths = [...new Set(auditLogs.map((l) => l.routePath))];

  const filtered = auditLogs.filter((log) => {
    const ms = !search || log.patient.toLowerCase().includes(search.toLowerCase()) || log.hospital.toLowerCase().includes(search.toLowerCase());
    const mv = sevFilter === 'all' || log.severity === sevFilter;
    const mo = outcomeFilter === 'all' || log.outcome === outcomeFilter;
    const mh = hospitalFilter === 'all' || log.hospital === hospitalFilter;
    const mr = routeFilter === 'all' || log.routePath === routeFilter;
    const mrv = reviewFilter === 'all' ? true : reviewFilter === 'human' ? log.humanReview : !log.humanReview;
    return ms && mv && mo && mh && mr && mrv;
  });

  const total = auditLogs.length;
  const success = auditLogs.filter((l) => l.outcome === 'success').length;
  const reviews = auditLogs.filter((l) => l.humanReview).length;
  const rate = total > 0 ? Math.round((success / total) * 100) : 0;
  const replayCase = selectedCase ? auditLogs.find((l) => l.id === selectedCase) : null;

  const stepIcons: Record<string, React.ReactNode> = { Observe: <Eye size={16} />, Reason: <Brain size={16} />, Act: <Zap size={16} />, Dispatch: <Truck size={16} />, Monitor: <BarChart3 size={16} /> };
  const stepKey: Record<string, string> = { Observe: 'aiConsole.observe', Reason: 'aiConsole.reason', Act: 'aiConsole.act', Dispatch: 'aiConsole.dispatch', Monitor: 'aiConsole.monitor' };
  const sv: Record<string, 'error' | 'warning' | 'info' | 'neutral'> = { critical: 'error', high: 'warning', moderate: 'info', low: 'neutral' };
  const ov: Record<string, 'success' | 'error' | 'warning'> = { success: 'success', failure: 'error', pending: 'warning' };

  const SelectField: React.FC<{ value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }> = ({ value, onChange, options }) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500/50 appearance-none cursor-pointer">
      {options.map((o) => (<option key={o.value} value={o.value} className="bg-[#0a0e27]">{o.label}</option>))}
    </select>
  );

  return (
    <PageTransition>
      <div className="pt-20 md:pt-24 pb-12 px-4 lg:px-8 max-w-[1480px] mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2"><FileText size={28} className="text-cyan-400" /><h1 className="text-3xl lg:text-4xl font-bold text-white">{t('reports.title')}</h1></div>
          <p className="text-slate-400">{t('reports.subtitle')}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard label={t('reports.totalCases')} value={total} accent="cyan" />
          <MetricCard label={t('reports.successfulOutcomes')} value={success} accent="green" />
          <MetricCard label={t('reports.humanReviews')} value={reviews} accent="orange" />
          <MetricCard label={t('reports.successRate')} value={`${rate}%`} accent="purple" />
        </div>

        <GlassCard className="mb-6">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('reports.searchCases')} className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-colors" />
            </div>
            <SelectField value={sevFilter} onChange={setSevFilter} options={[{ value: 'all', label: t('reports.allSeverities') }, { value: 'critical', label: t('labels.critical') }, { value: 'high', label: t('labels.high') }, { value: 'moderate', label: t('labels.moderate') }, { value: 'low', label: t('labels.low') }]} />
            <SelectField value={hospitalFilter} onChange={setHospitalFilter} options={[{ value: 'all', label: t('reports.allHospitals') }, ...hospitals.map((h) => ({ value: h, label: h }))]} />
            <SelectField value={routeFilter} onChange={setRouteFilter} options={[{ value: 'all', label: t('reports.allRoutes') }, ...routePaths.map((r) => ({ value: r, label: routePathLabel(t, r) }))]} />
            <SelectField value={outcomeFilter} onChange={setOutcomeFilter} options={[{ value: 'all', label: t('reports.allOutcomes') }, { value: 'success', label: t('labels.success') }, { value: 'failure', label: t('labels.failure') }, { value: 'pending', label: t('labels.pending') }]} />
            <SelectField value={reviewFilter} onChange={setReviewFilter} options={[{ value: 'all', label: t('reports.allReviews') }, { value: 'human', label: t('reports.humanReview') }, { value: 'auto', label: t('labels.auto') }]} />
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <GlassCard title={t('reports.caseHistory')} subtitle={`${filtered.length} ${t('reports.casesFound')}`}>
              <div className="space-y-3">
                {filtered.map((log) => (
                  <div key={log.id} className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:bg-white/10 ${selectedCase === log.id ? 'border-cyan-500/40 bg-cyan-500/10' : 'border-white/10 bg-white/5'}`} onClick={() => setSelectedCase(selectedCase === log.id ? null : log.id)}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2"><StatusBadge label={statusLabel(t, log.severity)} variant={sv[log.severity] || 'neutral'} size="sm" /><span className="text-xs text-slate-500">{log.timestamp}</span></div>
                      <div className="flex items-center gap-2"><StatusBadge label={statusLabel(t, log.outcome)} variant={ov[log.outcome] || 'warning'} size="sm" />{log.humanReview && <span className="text-[10px] text-yellow-400 flex items-center gap-1"><AlertCircle size={10} />{t('reports.humanReviewBadge')}</span>}</div>
                    </div>
                    <p className="text-sm text-white font-medium">{log.patient}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{demoString(t, actionLabel(t, log.action))} → {log.hospital}</p>
                    <div className="flex items-center justify-between mt-3">
                      <StatusBadge label={routePathLabel(t, log.routePath)} variant="info" size="sm" />
                      <button onClick={(e) => { e.stopPropagation(); setSelectedCase(selectedCase === log.id ? null : log.id); }} className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"><Play size={12} />{t('common.replay')}</button>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && <p className="text-sm text-slate-500 text-center py-8">{t('reports.noCases')}</p>}
              </div>
            </GlassCard>
          </div>

          <div>
            <GlassCard title={t('reports.replayTitle')}>
              {replayCase ? (
                <div className="space-y-4">
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                    <p className="text-sm text-white font-semibold">{replayCase.patient}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{demoString(t, actionLabel(t, replayCase.action))}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{t('reports.hospital')}: {replayCase.hospital}</p>
                    <div className="flex gap-2 mt-2"><StatusBadge label={routePathLabel(t, replayCase.routePath)} variant="info" size="sm" /><StatusBadge label={statusLabel(t, replayCase.outcome)} variant={ov[replayCase.outcome] || 'warning'} size="sm" /></div>
                  </div>
                  <div className="space-y-2">
                    {replayCase.replaySteps.map((step, i) => (
                      <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1"><div className="w-7 h-7 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">{stepIcons[step.step] || <Clock size={14} />}</div><div><p className="text-sm text-white font-semibold">{stepKey[step.step] ? t(stepKey[step.step]) : step.step}</p><p className="text-[10px] text-slate-500">{step.timestamp}</p></div></div>
                        <p className="text-xs text-slate-400 leading-relaxed">{demoString(t, step.description)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20"><CheckCircle size={16} className="text-emerald-400 shrink-0" /><p className="text-xs text-emerald-300">{t('reports.auditComplete')} — {replayCase.replaySteps.length} {t('reports.stepsLogged')}</p></div>
                </div>
              ) : (
                <div className="text-center py-12"><Play size={32} className="text-slate-600 mx-auto mb-3" /><p className="text-sm text-slate-500">{t('reports.selectCase')}</p></div>
              )}
            </GlassCard>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
