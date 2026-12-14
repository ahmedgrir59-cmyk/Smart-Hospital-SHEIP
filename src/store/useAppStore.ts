import { create } from 'zustand';
import i18n from '@/i18n';
import { AssistantMessage, FeedEvent, Patient, Scenario } from '../types';
import { scenarios } from '../data/scenarios';
import { hospitals } from '../data/hospitals';
import { getPatientByNationalId } from '../data/patients';
import { firstAidData } from '../data/firstAid';
import { auditLogs } from '../data/auditLogs';

interface AppState {
  language: string;
  setLanguage: (lang: string) => void;
  isOnline: boolean;
  toggleOnline: () => void;
  backendConnected: boolean;
  setBackendConnected: (v: boolean) => void;
  selectedScenario: Scenario | null;
  selectScenario: (id: string) => void;
  selectedPatient: Patient | null;
  searchPatient: (nationalId: string) => void;
  assistantMessages: AssistantMessage[];
  setAssistantMessages: (msgs: AssistantMessage[]) => void;
  isTyping: boolean;
  setIsTyping: (v: boolean) => void;
  feedEvents: FeedEvent[];
  setFeedEvents: (events: FeedEvent[]) => void;
  dispatchStatus: 'idle' | 'dispatched' | 'en_route' | 'arrived';
  setDispatchStatus: (s: 'idle' | 'dispatched' | 'en_route' | 'arrived') => void;
  selectedRegion: string;
  setSelectedRegion: (r: string) => void;
  selectedAuditCase: string | null;
  setSelectedAuditCase: (id: string | null) => void;
  allHospitals: typeof hospitals;
  allScenarios: typeof scenarios;
  allFirstAid: typeof firstAidData;
  allAuditLogs: typeof auditLogs;
}

export const useAppStore = create<AppState>((set) => ({
  language: 'en',
  setLanguage: (lang) => {
    i18n.changeLanguage(lang);
    set({ language: lang });
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  },
  isOnline: true,
  toggleOnline: () => set((s) => ({ isOnline: !s.isOnline })),
  backendConnected: false,
  setBackendConnected: (v) => set({ backendConnected: v }),
  selectedScenario: null,
  selectScenario: (id) => {
    const sc = scenarios.find((s) => s.id === id) || null;
    set({
      selectedScenario: sc,
      dispatchStatus: sc?.dispatchStatus || 'idle',
      assistantMessages: sc?.assistantMessages || [],
      feedEvents: sc?.feedUpdates || [],
    });
  },
  selectedPatient: null,
  searchPatient: (nationalId) => {
    const p = getPatientByNationalId(nationalId) || null;
    set({ selectedPatient: p });
  },
  assistantMessages: [],
  setAssistantMessages: (msgs) => set({ assistantMessages: msgs }),
  isTyping: false,
  setIsTyping: (v) => set({ isTyping: v }),
  feedEvents: [],
  setFeedEvents: (events) => set({ feedEvents: events }),
  dispatchStatus: 'idle',
  setDispatchStatus: (s) => set({ dispatchStatus: s }),
  selectedRegion: 'all',
  setSelectedRegion: (r) => set({ selectedRegion: r }),
  selectedAuditCase: null,
  setSelectedAuditCase: (id) => set({ selectedAuditCase: id }),
  allHospitals: hospitals,
  allScenarios: scenarios,
  allFirstAid: firstAidData,
  allAuditLogs: auditLogs,
}));
