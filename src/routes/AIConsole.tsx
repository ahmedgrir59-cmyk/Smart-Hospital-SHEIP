import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Brain, Radar, Eye, Zap, TrendingUp, Shield, BarChart3, Layers, Target, Cpu, ArrowRight } from 'lucide-react';
import { PageTransition } from '@/components/layout/PageTransition';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressMeter } from '@/components/ui/ProgressMeter';
import { useAppStore } from '@/store/useAppStore';
import { actionLabel, confidenceLabel, demoString, routePathLabel, scenarioLabel, statusLabel } from '@/utils/labels';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const ReActTimeline: React.FC<{ score: number }> = ({ score }) => {
  const { t } = useTranslation();
  const steps = [
    { icon: <Eye size={20} />, k: 'aiConsole.observe', d: t('aiConsole.observeDesc'), ok: true },
    { icon: <Brain size={20} />, k: 'aiConsole.reason', d: t('aiConsole.reasonDesc'), ok: true },
    { icon: <Zap size={20} />, k: 'aiConsole.act', d: t('aiConsole.actDesc'), ok: score > 0.5 },
    { icon: <TruckIcon size={20} />, k: 'aiConsole.dispatch', d: t('aiConsole.dispatchDesc'), ok: score > 0.7 },
    { icon: <BarChart3 size={20} />, k: 'aiConsole.monitor', d: t('aiConsole.monitorDesc'), ok: false },
  ];
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-0 justify-between">
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <div className={`flex flex-col items-center text-center p-4 rounded-xl border w-full sm:w-auto transition-all ${s.ok ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300' : 'bg-white/5 border-white/10 text-slate-500'}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 ${s.ok ? 'bg-cyan-500/20' : 'bg-white/5'}`}>{s.icon}</div>
            <p className="text-sm font-semibold text-white">{t(s.k)}</p>
            <p className="text-xs text-slate-400 mt-1 max-w-[140px]">{s.d}</p>
          </div>
          {i < steps.length - 1 && <ArrowRight className="hidden sm:block text-slate-600 shrink-0" size={24} />}
        </React.Fragment>
      ))}
    </div>
  );
};

function TruckIcon(props: { size: number }) {
  return (<svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.43-4.35A1 1 0 0 0 17.56 9H14v9" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>);
}

export const AIConsolePage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedScenario, allScenarios, selectScenario } = useAppStore();

  useEffect(() => {
    if (!selectedScenario) {
      selectScenario('s1');
    }
  }, [selectedScenario, selectScenario]);

  const scenario = selectedScenario || allScenarios[0];
  const sig = scenario.technicalSignals;
  const rp = (key: string) => t(key);

  const routingPaths = [
    { name: rp('routingPaths.directDispatch'), cond: rp('routingPaths.directDispatchCondition'), act: rp('routingPaths.directDispatchAction'), on: scenario.routingPath === 'Direct Dispatch' },
    { name: rp('routingPaths.shapRecheck'), cond: rp('routingPaths.shapRecheckCondition'), act: rp('routingPaths.shapRecheckAction'), on: scenario.routingPath === 'SHAP Re-check' },
    { name: rp('routingPaths.borderlineRag'), cond: rp('routingPaths.borderlineRagCondition'), act: rp('routingPaths.borderlineRagAction'), on: scenario.routingPath === 'Borderline RAG Review' },
    { name: rp('routingPaths.humanReview'), cond: rp('routingPaths.humanReviewCondition'), act: rp('routingPaths.humanReviewAction'), on: scenario.routingPath === 'Human Review' },
    { name: rp('routingPaths.ragTie'), cond: rp('routingPaths.ragTieCondition'), act: rp('routingPaths.ragTieAction'), on: scenario.routingPath === 'RAG Tie Path' },
    { name: rp('routingPaths.ragZeroSuccess'), cond: rp('routingPaths.ragZeroCondition'), act: rp('routingPaths.ragZeroAction'), on: scenario.routingPath === 'RAG Zero-Success Path' },
    { name: rp('routingPaths.scoreBelow'), cond: rp('routingPaths.scoreBelowCondition'), act: rp('routingPaths.scoreBelowAction'), on: scenario.routingPath === 'Score Below Minimum Threshold' },
  ];

  const forecastLabel = sig.arimaMultiplier > 1 ? t('aiConsole.crowdingRise') : sig.arimaMultiplier < 0.9 ? t('aiConsole.crowdingDecline') : t('aiConsole.crowdingStable');

  const senseItems = [
    { l: t('aiConsole.patientCondition'), v: scenario.symptoms.slice(0, 2).join(', ') },
    { l: t('aiConsole.heartRate'), v: scenario.symptoms[0]?.includes('Chest') ? '110 bpm' : scenario.symptoms[0]?.includes('Bleeding') ? '125 bpm' : '80 bpm' },
    { l: t('aiConsole.bloodPressure'), v: scenario.symptoms[0]?.includes('Chest') ? '160/95' : scenario.symptoms[0]?.includes('Bleeding') ? '85/55' : '120/80' },
    { l: t('aiConsole.oxygenSat'), v: scenario.symptoms[0]?.includes('Chest') ? '92%' : scenario.symptoms[0]?.includes('Bleeding') ? '94%' : '98%' },
    { l: t('aiConsole.temperature'), v: '36.8°C' },
    { l: t('aiConsole.location'), v: 'Dokki, Giza' },
    { l: t('aiConsole.specialtyReq'), v: scenario.symptoms[0]?.includes('Chest') ? t('system.cardiology') : scenario.symptoms[0]?.includes('Bleeding') ? t('system.trauma') : t('system.general') },
    { l: t('aiConsole.hospitalsScanned'), v: '6' },
    { l: t('aiConsole.ambulanceStatus'), v: t('aiConsole.available') },
    { l: t('aiConsole.dataFreshness'), v: '< 2 sec' },
  ];

  return (
    <PageTransition>
      <div className="pt-20 md:pt-24 pb-12 px-4 lg:px-8 max-w-[1480px] mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2"><Cpu size={28} className="text-purple-400" /><h1 className="text-3xl lg:text-4xl font-bold text-white">{t('aiConsole.title')}</h1></div>
          <p className="text-slate-400">{t('aiConsole.subtitle')}</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <StatusBadge label={`${t('labels.scenario')}: ${scenarioLabel(t, scenario.id, scenario.name)}`} variant="info" />
            <StatusBadge label={`${t('aiConsole.riskBand')}: ${statusLabel(t, sig.riskBand.toLowerCase())}`} variant={sig.riskBand === 'Critical' ? 'error' : sig.riskBand === 'High' ? 'warning' : 'neutral'} />
            <StatusBadge label={`${t('system.confidence')}: ${confidenceLabel(t, sig.confidence)}`} variant={sig.confidence === 'High' ? 'success' : 'warning'} />
            <StatusBadge label={`${t('reports.routePath')}: ${routePathLabel(t, sig.routingPath)}`} variant="info" />
          </div>
        </div>

        <GlassCard title={t('aiConsole.reactTitle')} className="mb-6 border-purple-500/20"><ReActTimeline score={sig.finalScore} /></GlassCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard title={t('aiConsole.senseTitle')} subtitle={t('aiConsole.senseSubtitle')}>
            <div className="grid grid-cols-2 gap-3">
              {senseItems.map((item, i) => (
                <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">{item.l}</p>
                  <p className="text-sm text-white font-medium mt-0.5">{item.v}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard title={t('aiConsole.reasonTitle')} subtitle={t('aiConsole.reasonSubtitle')}>
            <div className="space-y-4">
              {[
                { icon: <Target size={18} className="text-cyan-400" />, label: t('aiConsole.svmClass'), value: sig.svmClass === 1 ? `1 — ${t('aiConsole.emergency')}` : `0 — ${t('aiConsole.nonEmergency')}`, badge: sig.svmClass === 1 ? t('aiConsole.emergency') : t('aiConsole.nonEmergency'), bv: sig.svmClass === 1 ? 'error' as const : 'success' as const },
                { icon: <Layers size={18} className="text-purple-400" />, label: t('aiConsole.svmGap'), value: sig.svmGap.toString(), badge: sig.svmGap > 0.3 ? t('aiConsole.strongMargin') : t('aiConsole.weakMargin'), bv: sig.svmGap > 0.3 ? 'success' as const : 'warning' as const },
                { icon: <Radar size={18} className="text-blue-400" />, label: t('aiConsole.fcmMembership'), value: sig.fcmMembership.toString(), badge: sig.fcmMembership > 0.7 ? t('aiConsole.strongCluster') : t('aiConsole.weakCluster'), bv: sig.fcmMembership > 0.7 ? 'success' as const : 'warning' as const },
                { icon: <Shield size={18} className="text-emerald-400" />, label: t('aiConsole.shapCosine'), value: sig.shapCosine.toString(), badge: sig.shapCosine > 0.7 ? t('aiConsole.reliable') : t('aiConsole.unreliable'), bv: sig.shapCosine > 0.7 ? 'success' as const : 'warning' as const },
                { icon: <TrendingUp size={18} className="text-orange-400" />, label: t('aiConsole.arimaMultiplier'), value: sig.arimaMultiplier.toString(), badge: sig.arimaMultiplier > 1 ? t('aiConsole.risingTrend') : sig.arimaMultiplier < 0.9 ? t('aiConsole.declining') : t('aiConsole.stable'), bv: sig.arimaMultiplier > 1 ? 'warning' as const : 'success' as const },
              ].map((r, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3">{r.icon}<div><p className="text-xs text-slate-400">{r.label}</p><p className="text-lg font-bold text-white">{r.value}</p></div></div>
                  <StatusBadge label={r.badge} variant={r.bv} size="sm" />
                </div>
              ))}
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
                <div className="flex items-center justify-between">
                  <div><p className="text-xs text-cyan-400 font-medium">{t('aiConsole.finalScore')}</p><p className="text-3xl font-extrabold text-white mt-1">{sig.finalScore}</p></div>
                  <StatusBadge label={confidenceLabel(t, sig.confidence)} variant={sig.confidence === 'High' ? 'success' : sig.confidence === 'Low' ? 'warning' : 'info'} />
                </div>
                <div className="mt-3"><ProgressMeter value={sig.finalScore * 100} color="bg-gradient-to-r from-cyan-500 to-purple-500" /></div>
                <p className="text-xs text-slate-400 mt-2">{t('aiConsole.riskBand')}: <span className="text-white font-medium">{statusLabel(t, sig.riskBand.toLowerCase())}</span></p>
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <GlassCard title={t('aiConsole.shapTitle')} subtitle={t('aiConsole.shapSubtitle')}>
            <div className="space-y-3">
              {sig.shapFeatures.map((f, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">{f.name}</span><span className="text-white font-medium">{(f.importance * 100).toFixed(0)}%</span></div>
                  <ProgressMeter value={f.importance * 100} color={i === 0 ? 'bg-cyan-500' : 'bg-purple-500'} size="sm" showValue={false} />
                </div>
              ))}
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 mt-4">
                <p className="text-xs text-cyan-400 mb-1">{t('aiConsole.shapDominant')}</p>
                <p className="text-sm text-white font-medium">{sig.shapFeatures[0].name}</p>
                <p className="text-xs text-slate-400 mt-1">{t('aiConsole.shapReliable')}: {sig.shapCosine > 0.7 ? t('common.yes') : t('common.no')} — {sig.shapCosine > 0.7 ? t('aiConsole.reliable') : t('aiConsole.unreliable')}</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard title={t('aiConsole.forecastTitle')} subtitle={t('aiConsole.forecastSubtitle')}>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={sig.forecastSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0e27', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} labelStyle={{ color: '#94a3b8' }} formatter={(value) => [`${value}%`, t('aiConsole.crowding')]} />
                <ReferenceLine y={70} stroke="rgba(239,68,68,0.5)" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="value" stroke="rgb(6,182,212)" strokeWidth={2} dot={{ fill: '#06b6d4', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-3 p-3 rounded-lg bg-white/5 border border-white/10">
              <p className="text-xs text-slate-400">{t('aiConsole.trendMultiplier')}: <span className="text-white font-medium">{sig.arimaMultiplier}</span></p>
              <p className="text-xs text-slate-400 mt-1">{forecastLabel}</p>
            </div>
          </GlassCard>

          <GlassCard title={t('aiConsole.ragTitle')} subtitle={t('aiConsole.ragSubtitle')}>
            <div className="space-y-3">
              {sig.ragEvidence.length > 0 ? sig.ragEvidence.map((rag, i) => (
                <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between mb-1"><span className="text-sm text-white font-semibold">{t('reports.caseHistory')} {rag.caseId}</span><StatusBadge label={`${rag.similarity}%`} variant={rag.similarity > 80 ? 'success' : rag.similarity > 60 ? 'warning' : 'neutral'} size="sm" /></div>
                  <p className="text-xs text-slate-400">{demoString(t, rag.description)}</p>
                  <div className="flex items-center gap-2 mt-2"><span className="text-xs text-cyan-400">{t('aiConsole.action')}: {demoString(t, rag.action)}</span><StatusBadge label={statusLabel(t, rag.outcome)} variant={rag.outcome === 'success' ? 'success' : 'error'} size="sm" /></div>
                  <p className="text-[10px] text-slate-500 mt-1">{demoString(t, rag.note)}</p>
                </div>
              )) : <p className="text-sm text-slate-500 text-center py-8">{t('aiConsole.noRag')}</p>}
              {sig.ragEvidence.length > 0 && (
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20 mt-2">
                  <p className="text-xs text-cyan-400 font-medium">{t('aiConsole.ragRecommendation')}</p>
                  <p className="text-sm text-slate-300 mt-1">{sig.ragEvidence.filter(r => r.outcome === 'success').length > sig.ragEvidence.filter(r => r.outcome === 'failure').length ? t('aiConsole.ragMajority') : t('aiConsole.ragMixed')}</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        <GlassCard title={t('aiConsole.routingTitle')} className="mt-6 border-purple-500/20">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {routingPaths.map((p, i) => (
              <div key={i} className={`p-4 rounded-xl border transition-all ${p.on ? 'bg-cyan-500/10 border-cyan-500/40 shadow-lg shadow-cyan-500/5' : 'bg-white/5 border-white/10'}`}>
                <div className="flex items-center gap-2 mb-2">{p.on && <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />}<span className={`text-sm font-semibold ${p.on ? 'text-cyan-300' : 'text-slate-300'}`}>{p.name}</span>{p.on && <StatusBadge label={t('aiConsole.active')} variant="success" size="sm" />}</div>
                <p className="text-[11px] text-slate-400 mb-1">{t('aiConsole.condition')}: {p.cond}</p>
                <p className="text-[11px] text-slate-500">{t('aiConsole.action')}: {p.act}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard title={t('aiConsole.auditTitle')} className="mt-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-white/10"><th className="text-left py-2 px-3 text-xs text-slate-500 uppercase">{t('common.status')}</th><th className="text-left py-2 px-3 text-xs text-slate-500 uppercase">{t('aiConsole.patient')}</th><th className="text-left py-2 px-3 text-xs text-slate-500 uppercase">{t('aiConsole.action')}</th><th className="text-left py-2 px-3 text-xs text-slate-500 uppercase">{t('reports.routePath')}</th><th className="text-left py-2 px-3 text-xs text-slate-500 uppercase">{t('reports.outcome')}</th></tr></thead>
              <tbody>
                {useAppStore.getState().allAuditLogs.slice(0, 4).map((log) => (
                  <tr key={log.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-3 text-slate-400 text-xs">{log.timestamp}</td>
                    <td className="py-2.5 px-3 text-white text-xs truncate max-w-[200px]">{log.patient}</td>
                    <td className="py-2.5 px-3 text-slate-300 text-xs">{demoString(t, actionLabel(t, log.action))}</td>
                    <td className="py-2.5 px-3 text-xs"><StatusBadge label={routePathLabel(t, log.routePath)} variant="info" size="sm" /></td>
                    <td className="py-2.5 px-3 text-xs"><StatusBadge label={statusLabel(t, log.outcome)} variant={log.outcome === 'success' ? 'success' : log.outcome === 'failure' ? 'error' : 'warning'} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
};
