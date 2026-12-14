// Backend-ready API layer for SHEIP
// All functions try the real backend, fallback to deterministic demo data
// The public demo stays local even if an unrelated server runs on port 8000.
const API = '';

async function fetchWithFallback<T>(endpoint: string, method: 'GET' | 'POST' = 'GET', body?: unknown): Promise<T | undefined> {
  if (!API) return undefined;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2000);
    const opts: RequestInit = { signal: ctrl.signal, method };
    if (body) { opts.headers = { 'Content-Type': 'application/json' }; opts.body = JSON.stringify(body); }
    const res = await fetch(`${API}${endpoint}`, opts);
    clearTimeout(t);
    if (!res.ok) throw new Error('API error');
    return res.json() as Promise<T | undefined>;
  } catch {
    return undefined;
  }
}

// POST /predict — sends patient/vitals data, receives AI prediction
export const predictEmergency = async (data: Record<string, unknown>) => {
  const result = await fetchWithFallback('/predict', 'POST', data);
  if (!result) return { predicted_class: 1, final_score: 0.92, gap: 0.47, mu: 0.91, arima_multiplier: 1.2, shap_cosine: 0.89, action: 'direct_dispatch', path: 'Direct Dispatch', reason: 'Demo fallback active — backend offline. High emergency score with strong confidence.', timestamp: new Date().toISOString() };
  return result;
};

// GET /hospitals/status
export const fetchHospitalStatus = async () => {
  const { hospitals } = await import('../data/hospitals');
  const result = await fetchWithFallback('/hospitals/status');
  return result || hospitals;
};

// GET /patients/:nationalId
export const fetchPatientHistory = async (nationalId: string) => {
  const { getPatientByNationalId } = await import('../data/patients');
  const demo = getPatientByNationalId(nationalId);
  const result = await fetchWithFallback(`/patients/${nationalId}`);
  return result || demo;
};

// GET /hospitals/nearest
export const fetchNearestHospitals = async () => {
  const { hospitals } = await import('../data/hospitals');
  const result = await fetchWithFallback('/hospitals/nearest');
  return result || hospitals.slice(0, 3);
};

// GET /audit/logs
export const fetchAuditLogs = async () => {
  const { auditLogs } = await import('../data/auditLogs');
  const result = await fetchWithFallback('/audit/logs');
  return result || auditLogs;
};

// GET /dashboard
export const fetchDashboardData = async () => {
  const { adminMetrics } = await import('../data/adminMetrics');
  const result = await fetchWithFallback('/dashboard');
  return result || adminMetrics;
};

// POST /dispatch
export const dispatchAction = async (action: string) => {
  const result = await fetchWithFallback('/dispatch', 'POST', { action });
  return result || { status: 'simulated', action, fallback: 'Demo dispatch executed', timestamp: new Date().toISOString() };
};

// POST /agent/chat — AI emergency agent chat
export const chatWithEmergencyAgent = async (message: string, context?: Record<string, unknown>) => {
  const result = await fetchWithFallback('/agent/chat', 'POST', { message, ...context });
  if (!result) {
    // Local demo agent response
    const lower = message.toLowerCase();
    if (lower.includes('chest') || lower.includes('heart') || lower.includes('pain')) {
      return { reply: 'Possible cardiac emergency. I need to confirm: is the patient conscious? Is there sweating, left arm pain, or known heart disease?', state: 'Analyzing symptoms' };
    }
    if (lower.includes('bleeding') || lower.includes('blood')) {
      return { reply: 'Assessing bleeding severity. Apply direct pressure. Is the bleeding arterial (spurting) or venous (flowing)?', state: 'Asking follow-up' };
    }
    if (lower.includes('breathing') || lower.includes('breath')) {
      return { reply: 'Checking respiratory status. Please confirm O2 saturation if available.', state: 'Analyzing symptoms' };
    }
    return { reply: 'I could not understand the emergency clearly. Please describe symptoms such as pain, bleeding, breathing, consciousness, or trauma.', state: 'Listening' };
  }
  return result;
};
