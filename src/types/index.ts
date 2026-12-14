export interface Hospital {
  id: string;
  name: string;
  city: string;
  area: string;
  distance: number;
  eta: number;
  crowding: number;
  icuAvailable: number;
  icuTotal: number;
  erPressure: 'low' | 'medium' | 'high' | 'critical';
  bedsAvailable: number;
  bedsTotal: number;
  specialties: string[];
  status: 'online' | 'offline' | 'maintenance';
  ambulanceAccess: boolean;
  traffic: 'light' | 'moderate' | 'heavy';
  forecastTrend: 'rising' | 'stable' | 'declining';
}

export interface Patient {
  id: string;
  nationalId: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  bloodType: string;
  allergies: string[];
  chronicDiseases: string[];
  medications: string[];
  previousVisits: { date: string; hospital: string; diagnosis: string }[];
  reports: string[];
  emergencyNotes: string;
  riskFlags: string[];
  lastDiagnosis: string;
}

export interface TechnicalSignals {
  svmClass: number;
  svmGap: number;
  fcmMembership: number;
  shapCosine: number;
  arimaMultiplier: number;
  finalScore: number;
  confidence: string;
  riskBand: string;
  routingPath: string;
  shapFeatures: { name: string; importance: number }[];
  forecastSeries: { hour: number; value: number }[];
  ragEvidence: RagCase[];
}

export interface RagCase {
  caseId: string;
  description: string;
  similarity: number;
  action: string;
  outcome: 'success' | 'failure' | 'unknown';
  note: string;
}

export interface Scenario {
  id: string;
  name: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  symptoms: string[];
  patientId: string;
  recommendedHospitalId: string;
  recommendationReason: string;
  assistantMessages: { role: 'user' | 'assistant'; text: string; state?: string }[];
  feedUpdates: { id: string; timestamp: string; icon: string; severity: string; message: string }[];
  dispatchStatus: 'idle' | 'dispatched' | 'en_route' | 'arrived';
  routeStatus: 'calculating' | 'ready' | 'optimized';
  technicalSignals: TechnicalSignals;
  ragCases: RagCase[];
  forecast: { hour: number; value: number }[];
  routingPath: string;
}

export interface FeedEvent {
  id: string;
  timestamp: string;
  icon: string;
  severity: string;
  message: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  patient: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  action: string;
  hospital: string;
  routePath: string;
  outcome: 'success' | 'failure' | 'pending';
  humanReview: boolean;
  replaySteps: { step: string; description: string; timestamp: string }[];
}

export interface AssistantMessage {
  role: 'user' | 'assistant';
  text: string;
  state?: string;
  timestamp?: string;
}

export interface FirstAid {
  id: string;
  title: string;
  i18nKey: string;
  icon: string;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  steps: string[];
  warning: string;
}

export interface AdminMetric {
  totalPatientsToday: number;
  avgResponseTime: number;
  activeAmbulances: number;
  totalAmbulances: number;
  systemUptime: number;
  aiAccuracyToday: number;
  humanReviews: number;
}

export interface RegionData {
  name: string;
  avgLoad: number;
  hospitals: number;
  ambulances: number;
}

export interface SystemService {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  latency: string;
  uptime: number;
}
