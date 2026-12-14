import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Activity, MapPin, Building2, Search, Navigation, ChevronRight, Send,
  User, AlertTriangle, Droplets, Heart, Flame, Wind, Moon, Truck, Bell,
  CheckCircle, Radio,
} from 'lucide-react';
import { PageTransition } from '@/components/layout/PageTransition';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressMeter } from '@/components/ui/ProgressMeter';
import { useAppStore } from '@/store/useAppStore';
import { getHospitalById } from '@/data/hospitals';
import { firstAidData } from '@/data/firstAid';
import { getSeverityBg } from '@/utils/formatters';
import { assistantStateLabel, confidenceLabel, demoString, scenarioLabel, statusLabel } from '@/utils/labels';
import { chatWithEmergencyAgent, dispatchAction } from '@/services/api';

const firstAidIcons: Record<string, React.ReactNode> = { Heart: <Heart size={20} />, Droplets: <Droplets size={20} />, Wind: <Wind size={20} />, Flame: <Flame size={20} />, Activity: <Activity size={20} />, Moon: <Moon size={20} /> };
const feedIcons: Record<string, React.ReactNode> = { gps: <MapPin size={16} />, user: <User size={16} />, building: <Building2 size={16} />, alert: <AlertTriangle size={16} />, activity: <Activity size={16} />, truck: <Truck size={16} />, bell: <Bell size={16} />, map: <Navigation size={16} />, brain: <Radio size={16} />, search: <Search size={16} /> };

export const LiveSystemPage: React.FC = () => {
  const { t } = useTranslation();
  const { selectedScenario, selectScenario, searchPatient, selectedPatient, isOnline, dispatchStatus, setDispatchStatus, feedEvents, setFeedEvents, assistantMessages, setAssistantMessages, isTyping, setIsTyping, allScenarios, allHospitals } = useAppStore();
  const [patientInput, setPatientInput] = useState('');
  const [assistantInput, setAssistantInput] = useState('');
  const [firstAidOpen, setFirstAidOpen] = useState<string | null>(null);

  // Auto-select default scenario (Cardiac Emergency)
  useEffect(() => {
    if (!selectedScenario) {
      selectScenario('s1');
      const sc = allScenarios.find(s => s.id === 's1');
      if (sc?.patientId) { searchPatient(sc.patientId); setPatientInput(sc.patientId); }
    }
  }, []);

  const handleScenarioSelect = (id: string) => {
    selectScenario(id);
    const sc = allScenarios.find((s) => s.id === id);
    if (sc && sc.patientId) { searchPatient(sc.patientId); setPatientInput(sc.patientId); }
  };

  const handleDispatch = async () => {
    if (dispatchStatus === 'idle') {
      await dispatchAction('ambulance_dispatch');
      setDispatchStatus('dispatched');
      const now = new Date().toLocaleTimeString();
      setFeedEvents([...feedEvents, { id: `new-${Date.now()}`, timestamp: now, icon: 'truck', severity: 'success', message: t('system.dispatchedMsg') }, { id: `new2-${Date.now()}`, timestamp: now, icon: 'bell', severity: 'success', message: t('system.hospitalNotified') }]);
    }
  };

  const handlePatientSearch = () => { searchPatient(patientInput.trim()); };

  const handleAssistantSend = async () => {
    if (!assistantInput.trim()) return;
    const userMsg = assistantInput.trim();
    const prev = [...assistantMessages, { role: 'user' as const, text: userMsg, timestamp: new Date().toLocaleTimeString() }];
    setAssistantMessages(prev);
    setAssistantInput('');
    setIsTyping(true);
    const result = await chatWithEmergencyAgent(userMsg) as { reply: string; state: string };
    setAssistantMessages([...prev, { role: 'assistant' as const, text: result.reply, state: result.state, timestamp: new Date().toLocaleTimeString() }]);
    setIsTyping(false);
  };

  const hospital = selectedScenario ? getHospitalById(selectedScenario.recommendedHospitalId) : null;
  const dsLabel = dispatchStatus === 'idle' ? t('system.dispatchReady') : dispatchStatus === 'dispatched' ? t('system.dispatched') : dispatchStatus === 'en_route' ? t('system.enRoute') : t('system.arrived');
  const dsVariant = dispatchStatus === 'idle' ? 'info' as const : 'success' as const;
  const specialtyLabel = selectedScenario?.id === 's1' ? t('system.cardiology') : selectedScenario?.id === 's2' || selectedScenario?.id === 's3' ? t('system.trauma') : t('system.general');

  return (
    <PageTransition>
      <div className="pt-20 md:pt-24 pb-12 px-4 lg:px-8 max-w-[1480px] mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-white">{t('system.title')}</h1>
          <p className="text-slate-400 mt-1">{t('system.subtitle')}</p>
          <div className="flex items-center gap-3 mt-3">
            <StatusBadge label={isOnline ? t('system.onlineMode') : t('system.offlineFallback')} variant={isOnline ? 'success' : 'error'} />
            {selectedScenario && <StatusBadge label={`${t('labels.scenario')}: ${scenarioLabel(t, selectedScenario.id, selectedScenario.name)}`} variant={selectedScenario.severity === 'critical' ? 'error' : selectedScenario.severity === 'high' ? 'warning' : selectedScenario.severity === 'moderate' ? 'info' : 'neutral'} />}
          </div>
        </div>

        {/* Scenario Selector */}
        <GlassCard title={t('system.scenarioTitle')} className="mb-6">
          <div className="flex flex-wrap gap-2">
            {allScenarios.map((sc) => (
              <button key={sc.id} onClick={() => handleScenarioSelect(sc.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${selectedScenario?.id === sc.id ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-500/10' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'}`}>
                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${getSeverityBg(sc.severity)}`} />
                {scenarioLabel(t, sc.id, sc.name)}
              </button>
            ))}
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* LEFT: Map + Recommendation (7 cols) */}
          <div className="xl:col-span-7 space-y-6">
            <GlassCard title={t('system.mapTitle')}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm"><MapPin size={16} className="text-cyan-400 shrink-0" /><span className="text-slate-400">{t('system.currentLocation')}:</span><span className="text-white font-medium">Dokki, Giza</span></div>
                  <div className="flex items-center gap-2 text-sm"><Navigation size={16} className="text-cyan-400 shrink-0" /><span className="text-slate-400">GPS:</span><StatusBadge label={t('common.online')} variant="success" size="sm" /></div>
                  <div className="text-xs text-slate-500">{t('system.coordinates')}: 30.0444° N, 31.2357° E</div>
                  <div className="flex items-center gap-2 text-sm"><Activity size={16} className="text-cyan-400 shrink-0" /><span className="text-slate-400">{t('system.mapStatus')}:</span><StatusBadge label={isOnline ? t('system.live') : t('system.cached')} variant={isOnline ? 'success' : 'warning'} size="sm" /></div>
                </div>
                {/* Map Placeholder */}
                <div className="relative h-48 rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/5 overflow-hidden">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 200">
                    <path d="M 60 140 Q 100 100 150 90 Q 200 80 240 60" fill="none" stroke="rgba(6,182,212,0.6)" strokeWidth="2" strokeDasharray="6 4"><animate attributeName="stroke-dashoffset" from="0" to="-20" dur="2s" repeatCount="indefinite" /></path>
                    <circle cx="60" cy="140" r="8" fill="rgba(6,182,212,0.8)"><animate attributeName="r" values="8;12;8" dur="2s" repeatCount="indefinite" /></circle>
                    <circle cx="60" cy="140" r="4" fill="white" />
                    <circle cx="240" cy="60" r="8" fill="rgba(139,92,246,0.8)" />
                    <text x="240" y="55" textAnchor="middle" fill="white" fontSize="8">🏥</text>
                  </svg>
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-black/60 text-[10px] text-slate-300">{t('system.route')}: {hospital?.eta || 8} min</div>
                </div>
              </div>
              <div className="mt-4 grid sm:grid-cols-3 gap-3">
                {allHospitals.slice(0, 3).map((h) => (
                  <div key={h.id} className={`p-3 rounded-xl border ${h.id === selectedScenario?.recommendedHospitalId ? 'border-cyan-500/40 bg-cyan-500/10' : 'border-white/10 bg-white/5'}`}>
                    <p className="text-xs text-slate-400">{h.name}</p>
                    <p className="text-sm text-white font-medium">{h.eta} min · {h.distance} km</p>
                    <ProgressMeter value={h.crowding} color={h.crowding > 70 ? 'bg-red-500' : h.crowding > 50 ? 'bg-yellow-500' : 'bg-emerald-500'} size="sm" />
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Hospital Recommendation */}
            {hospital && selectedScenario && (
              <GlassCard title={t('system.recommendationTitle')} className="border-cyan-500/20">
                <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl border border-cyan-500/10 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center"><Building2 size={24} className="text-white" /></div>
                    <div>
                      <p className="text-xs text-cyan-400 font-medium uppercase tracking-wider">{t('system.recommended')}</p>
                      <h3 className="text-xl font-bold text-white">{hospital.name}</h3>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
                    <div><p className="text-xs text-slate-400">{t('system.eta')}</p><p className="text-2xl font-bold text-white">{hospital.eta} min</p></div>
                    <div><p className="text-xs text-slate-400">{t('system.confidence')}</p><p className="text-2xl font-bold text-emerald-400">{confidenceLabel(t, selectedScenario.technicalSignals.confidence)}</p></div>
                    <div><p className="text-xs text-slate-400">{t('system.route')}</p><StatusBadge label={statusLabel(t, selectedScenario.routeStatus)} variant="success" size="sm" /></div>
                    <div><p className="text-xs text-slate-400">{t('system.dispatchReady')}</p><StatusBadge label={dsLabel} variant={dsVariant} size="sm" /></div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 mb-5">
                    <p className="text-xs text-cyan-400 font-medium mb-1">{t('system.reason')}</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{selectedScenario.recommendationReason}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 mb-5">
                    <div className="flex items-center justify-between text-sm"><span className="text-slate-400">{t('system.severity')}</span><span className="text-white font-medium">{hospital.crowding}%</span></div>
                    <div className="flex items-center justify-between text-sm"><span className="text-slate-400">{t('system.icuAvail')}</span><span className="text-white font-medium">{hospital.icuAvailable}/{hospital.icuTotal}</span></div>
                    <div className="flex items-center justify-between text-sm"><span className="text-slate-400">{t('system.specialty')}</span><span className="text-white font-medium">{specialtyLabel}</span></div>
                    <div className="flex items-center justify-between text-sm"><span className="text-slate-400">{t('system.trafficStatus')}</span><span className="text-white font-medium capitalize">{statusLabel(t, hospital.traffic)}</span></div>
                  </div>
                  <button onClick={handleDispatch} disabled={dispatchStatus !== 'idle'}
                    className={`w-full py-3.5 rounded-xl font-semibold text-base transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 ${dispatchStatus !== 'idle' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default' : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20'}`}>
                    {dispatchStatus !== 'idle' ? <><CheckCircle size={20} />{dsLabel}</> : <><Truck size={20} />{t('system.dispatchBtn')}<ChevronRight size={18} /></>}
                  </button>
                </div>
              </GlassCard>
            )}
          </div>

          {/* RIGHT: AI Assistant + Medical History (5 cols) */}
          <div className="xl:col-span-5 space-y-6">
            <GlassCard title={t('system.assistantTitle')} className="h-[420px] flex flex-col">
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {assistantMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-cyan-500/20 border border-cyan-500/20 text-white' : 'bg-white/10 border border-white/10 text-slate-200'}`}>
                      {msg.state && <div className="text-[10px] text-cyan-400 mb-1 font-medium">{assistantStateLabel(t, msg.state)}</div>}
                      <p className="text-sm leading-relaxed">{demoString(t, msg.text)}</p>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white/10 border border-white/10 rounded-2xl px-4 py-3">
                      <div className="flex gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
                <input type="text" value={assistantInput} onChange={(e) => setAssistantInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAssistantSend()} placeholder={t('system.typeSymptoms')}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-colors" />
                <button onClick={handleAssistantSend} className="px-4 py-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition-colors border border-cyan-500/20"><Send size={18} /></button>
              </div>
            </GlassCard>

            <GlassCard title={t('system.medicalHistoryTitle')}>
              <div className="flex gap-2 mb-4">
                <input type="text" value={patientInput} onChange={(e) => setPatientInput(e.target.value)} placeholder={t('system.demoId')}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-colors" />
                <button onClick={handlePatientSearch} className="px-4 py-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors border border-white/10"><Search size={18} /></button>
              </div>
              {selectedPatient ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center"><User size={20} className="text-cyan-400" /></div>
                    <div><p className="text-white font-semibold">{selectedPatient.name}</p><p className="text-xs text-slate-400">{selectedPatient.age}y · {selectedPatient.gender} · {selectedPatient.bloodType}</p></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="text-xs text-slate-500 mb-1">{t('system.allergies')}</p><div className="flex flex-wrap gap-1">{selectedPatient.allergies.map((a, i) => (<span key={i} className="px-2 py-0.5 rounded text-xs bg-red-500/10 text-red-300 border border-red-500/20">{a}</span>))}</div></div>
                    <div><p className="text-xs text-slate-500 mb-1">{t('system.chronic')}</p><div className="flex flex-wrap gap-1">{selectedPatient.chronicDiseases.map((d, i) => (<span key={i} className="px-2 py-0.5 rounded text-xs bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">{d}</span>))}</div></div>
                  </div>
                  <div><p className="text-xs text-slate-500 mb-1">{t('system.riskFlags')}</p><div className="flex flex-wrap gap-1">{selectedPatient.riskFlags.map((f, i) => (<span key={i} className="px-2 py-0.5 rounded text-xs bg-orange-500/10 text-orange-300 border border-orange-500/20">{f}</span>))}</div></div>
                  <div><p className="text-xs text-slate-500 mb-1">{t('system.lastDiagnosis')}</p><p className="text-sm text-slate-300">{selectedPatient.lastDiagnosis}</p></div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">{t('system.noPatientSelected')}</p>
              )}
            </GlassCard>
          </div>
        </div>

        {/* First Aid + Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <GlassCard title={t('system.firstAidTitle')}>
            <div className="grid sm:grid-cols-2 gap-3">
              {firstAidData.map((fa) => (
                <div key={fa.id}>
                  <button onClick={() => setFirstAidOpen(firstAidOpen === fa.id ? null : fa.id)} className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${fa.urgency === 'critical' ? 'bg-red-500/20 text-red-400' : fa.urgency === 'high' ? 'bg-orange-500/20 text-orange-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{firstAidIcons[fa.icon] || <Activity size={18} />}</div>
                      <div className="flex-1"><p className="text-sm text-white font-medium">{t(fa.i18nKey)}</p></div>
                      <ChevronRight size={16} className={`text-slate-400 transition-transform ${firstAidOpen === fa.id ? 'rotate-90' : ''}`} />
                    </div>
                  </button>
                  {firstAidOpen === fa.id && (
                    <div className="mt-2 p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                      {fa.steps.map((s, i) => (<div key={i} className="flex gap-2 text-sm"><span className="text-cyan-400 font-bold shrink-0">{i + 1}.</span><span className="text-slate-300">{s}</span></div>))}
                      <div className="flex gap-2 text-xs text-red-400 pt-1 border-t border-white/10"><AlertTriangle size={14} className="shrink-0 mt-0.5" /><span>{t('system.warning')}: {fa.warning}</span></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard title={t('system.feedTitle')}>
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {feedEvents.length > 0 ? feedEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-2.5 rounded-lg bg-white/5 hover:bg-white/8 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${event.severity === 'error' ? 'bg-red-500/20 text-red-400' : event.severity === 'warning' ? 'bg-yellow-500/20 text-yellow-400' : event.severity === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'}`}>{feedIcons[event.icon] || <Activity size={16} />}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm text-slate-200">{event.message}</p><p className="text-[10px] text-slate-500 mt-0.5">{event.timestamp}</p></div>
                </div>
              )) : <p className="text-sm text-slate-500 text-center py-8">{t('system.noFeed')}</p>}
            </div>
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
};
