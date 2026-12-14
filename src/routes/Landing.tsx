import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Activity, Brain, Shield, Truck, Clock, Users, Heart, ArrowRight, Zap, Stethoscope, Building2, MapPin, BarChart3, Eye, Hospital, Ambulance } from 'lucide-react';
import { PageTransition } from '@/components/layout/PageTransition';

const KPI = [
  { icon: <Hospital size={24} />, label: 'landing.kpiHospitals', value: '247', accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/20' },
  { icon: <Ambulance size={24} />, label: 'landing.kpiAmbulances', value: '1,892', accent: 'from-purple-500/20 to-indigo-500/10 border-purple-500/20' },
  { icon: <Brain size={24} />, label: 'landing.kpiAccuracy', value: '96.4%', accent: 'from-emerald-500/20 to-green-500/10 border-emerald-500/20' },
  { icon: <Clock size={24} />, label: 'landing.kpiResponse', value: '2.1 min', accent: 'from-orange-500/20 to-amber-500/10 border-orange-500/20' },
];

const USER_CARDS = [
  { icon: <Users size={20} />, title: 'landing.patients', desc: 'landing.patientsDesc' },
  { icon: <Truck size={20} />, title: 'landing.ambulance', desc: 'landing.ambulanceDesc' },
  { icon: <Activity size={20} />, title: 'landing.operators', desc: 'landing.operatorsDesc' },
  { icon: <Building2 size={20} />, title: 'landing.reception', desc: 'landing.receptionDesc' },
  { icon: <Stethoscope size={20} />, title: 'landing.doctors', desc: 'landing.doctorsDesc' },
  { icon: <BarChart3 size={20} />, title: 'landing.admins', desc: 'landing.adminsDesc' },
];

const HOW_STEPS = [
  { icon: <Eye size={28} />, title: 'landing.senseTitle', desc: 'landing.senseDesc' },
  { icon: <Brain size={28} />, title: 'landing.reasonTitle', desc: 'landing.reasonDesc' },
  { icon: <Zap size={28} />, title: 'landing.actTitle', desc: 'landing.actDesc' },
  { icon: <BarChart3 size={28} />, title: 'landing.monitorTitle', desc: 'landing.monitorDesc' },
];

const CAPABILITIES = [
  { icon: <Activity size={20} />, title: 'landing.capTriage', desc: 'landing.capTriageDesc' },
  { icon: <Hospital size={20} />, title: 'landing.capHospital', desc: 'landing.capHospitalDesc' },
  { icon: <Shield size={20} />, title: 'landing.capHistory', desc: 'landing.capHistoryDesc' },
  { icon: <Heart size={20} />, title: 'landing.capFirstAid', desc: 'landing.capFirstAidDesc' },
  { icon: <Brain size={20} />, title: 'landing.capConsole', desc: 'landing.capConsoleDesc' },
  { icon: <Truck size={20} />, title: 'landing.capDispatch', desc: 'landing.capDispatchDesc' },
  { icon: <WifiOff size={20} />, title: 'landing.capOffline', desc: 'landing.capOfflineDesc' },
  { icon: <MapPin size={20} />, title: 'landing.capAudit', desc: 'landing.capAuditDesc' },
];

function WifiOff(props: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23" /><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" /><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" /><path d="M10.71 5.05A16 16 0 0 1 22.56 9" /><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>
  );
}

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export const LandingPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <PageTransition>
      {/* HERO - Full width with background image */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img src="/images/hero-hospital.jpg" alt="Modern hospital with ambulance" className="w-full h-full object-cover" />
          {/* Dark overlay with gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0e27]/95 via-[#0a0e27]/80 to-[#0a0e27]/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e27] via-transparent to-[#0a0e27]/40" />
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

        <div className="relative z-10 max-w-6xl mx-auto px-4 lg:px-8 py-32">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              {t('common.aiPlatform') || 'AI-Powered Emergency Intelligence'}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-tight tracking-tight max-w-4xl">
              {t('landing.title')}
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
              {t('landing.subtitle')}
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/system" className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-2xl font-semibold text-lg shadow-xl shadow-cyan-500/25 transition-all duration-300 hover:shadow-cyan-500/40 hover:scale-105 active:scale-95">
                {t('landing.startSystem')}
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/ai-console" className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-semibold text-lg transition-all duration-300 hover:scale-105 active:scale-95">
                {t('landing.exploreAI')}
              </Link>
            </div>
          </motion.div>

          {/* KPI Cards */}
          <motion.div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4" initial="hidden" animate="visible" variants={container}>
            {KPI.map((kpi, i) => (
              <motion.div key={i} variants={item} className={`rounded-2xl border bg-gradient-to-br p-5 text-left backdrop-blur-sm ${kpi.accent}`}>
                <div className="text-slate-300 mb-2">{kpi.icon}</div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{t(kpi.label)}</p>
                <p className="text-3xl sm:text-4xl font-extrabold text-white mt-1">{kpi.value}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Section */}
      <section className="py-24 px-4 lg:px-8">
        <motion.div className="max-w-4xl mx-auto text-center" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">{t('landing.whyTitle')}</h2>
          <p className="mt-6 text-lg text-slate-400 leading-relaxed">{t('landing.whyText')}</p>
          <div className="mt-10 grid sm:grid-cols-3 gap-6">
            {[
              { icon: <Activity size={24} />, title: t('landing.overcrowding'), desc: t('landing.overcrowdingDesc') },
              { icon: <Clock size={24} />, title: t('landing.delayed'), desc: t('landing.delayedDesc') },
              { icon: <Brain size={24} />, title: t('landing.uncertainty'), desc: t('landing.uncertaintyDesc') },
            ].map((item, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <div className="text-red-400 mb-3">{item.icon}</div>
                <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Who Uses It */}
      <section className="py-24 px-4 lg:px-8 bg-white/[0.02]">
        <motion.div className="max-w-6xl mx-auto" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-12">{t('landing.whoTitle')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {USER_CARDS.map((card, i) => (
              <div key={i} className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm hover:bg-white/10 hover:border-cyan-500/20 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">{card.icon}</div>
                <h3 className="text-white font-semibold text-lg">{t(card.title)}</h3>
                <p className="text-sm text-slate-400 mt-1">{t(card.desc)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 lg:px-8">
        <motion.div className="max-w-5xl mx-auto" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-16">{t('landing.howTitle')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_STEPS.map((step, i) => (
              <div key={i} className="relative text-center">
                {i < HOW_STEPS.length - 1 && <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] h-px bg-gradient-to-r from-cyan-500/30 to-transparent" />}
                <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-5">{step.icon}</div>
                <h3 className="text-white font-bold text-xl mb-2">{t(step.title)}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{t(step.desc)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Capabilities */}
      <section className="py-24 px-4 lg:px-8 bg-white/[0.02]">
        <motion.div className="max-w-6xl mx-auto" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-12">{t('landing.capabilitiesTitle')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAPABILITIES.map((cap, i) => (
              <div key={i} className="rounded-xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 hover:border-cyan-500/20 transition-all duration-300">
                <div className="text-cyan-400 mb-3">{cap.icon}</div>
                <h3 className="text-white font-semibold mb-1">{t(cap.title)}</h3>
                <p className="text-xs text-slate-400">{t(cap.desc)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 lg:px-8">
        <motion.div className="max-w-3xl mx-auto text-center" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">{t('landing.ctaTitle')}</h2>
          <p className="text-slate-400 mb-8">{t('landing.ctaSubtitle')}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/system" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-2xl font-semibold shadow-xl shadow-cyan-500/25 transition-all duration-300 hover:scale-105 active:scale-95">
              {t('landing.startSystem')}<ArrowRight size={20} />
            </Link>
            <Link to="/ai-console" className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-semibold transition-all duration-300 hover:scale-105 active:scale-95">
              {t('landing.exploreAI')}
            </Link>
          </div>
        </motion.div>
      </section>
    </PageTransition>
  );
};
