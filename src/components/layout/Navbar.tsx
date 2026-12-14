import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Home, Activity, Brain, Settings, FileText, Wifi, WifiOff, Globe } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/utils/cn';

const items: { path: string; labelKey: string; icon: React.ReactNode }[] = [
  { path: '/', labelKey: 'nav.home', icon: <Home size={18} /> },
  { path: '/system', labelKey: 'nav.liveSystem', icon: <Activity size={18} /> },
  { path: '/ai-console', labelKey: 'nav.aiConsole', icon: <Brain size={18} /> },
  { path: '/admin', labelKey: 'nav.admin', icon: <Settings size={18} /> },
  { path: '/reports', labelKey: 'nav.reports', icon: <FileText size={18} /> },
];

export const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { language, setLanguage, isOnline, toggleOnline } = useAppStore();
  const isActive = (p: string) => location.pathname === p;

  const handleLangSwitch = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
    setLanguage(newLang);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#0a0e27]/90 backdrop-blur-xl">
      <div className="max-w-[1480px] mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <Activity size={20} className="text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white tracking-wide">SHEIP</span>
              <div className="flex items-center gap-1.5 -mt-0.5">
                <span className={cn('w-1.5 h-1.5 rounded-full', isOnline ? 'bg-emerald-400' : 'bg-red-400')} />
                <span className="text-[10px] text-slate-400 font-medium">{isOnline ? t('common.online') : t('common.offline')}</span>
              </div>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {items.map((item) => (
              <Link key={item.path} to={item.path}
                className={cn('relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200', isActive(item.path) ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5')}>
                {isActive(item.path) && <motion.div layoutId="navIndicator" className="absolute inset-0 rounded-lg bg-white/10" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                <span className="relative z-10 flex items-center gap-2">{item.icon}{t(item.labelKey)}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button onClick={toggleOnline} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 hover:bg-white/10 transition-colors">
              {isOnline ? <Wifi size={14} className="text-emerald-400" /> : <WifiOff size={14} className="text-red-400" />}
              <span className={cn('hidden sm:inline', isOnline ? 'text-emerald-400' : 'text-red-400')}>{isOnline ? t('common.online') : t('common.offline')}</span>
            </button>
            <button onClick={handleLangSwitch} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 hover:bg-white/10 transition-colors text-slate-300">
              <Globe size={14} />{language === 'en' ? 'العربية' : 'EN'}
            </button>
          </div>
        </div>
      </div>

      <div className="md:hidden flex items-center gap-0.5 px-2 pb-2 overflow-x-auto">
        {items.map((item) => (
          <Link key={item.path} to={item.path}
            className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all', isActive(item.path) ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:text-white')}>
            {item.icon}{t(item.labelKey)}
          </Link>
        ))}
      </div>
    </nav>
  );
};
