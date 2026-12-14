type Translator = (key: string) => string;

const scenarioKeyById: Record<string, string> = {
  s1: 'scenarios.cardiac',
  s2: 'scenarios.trauma',
  s3: 'scenarios.bleeding',
  s4: 'scenarios.multiCasualty',
  s5: 'scenarios.borderline',
  s6: 'scenarios.lowConfidence',
  s7: 'scenarios.normal',
};

const routePathKeyByValue: Record<string, string> = {
  'Direct Dispatch': 'labels.directDispatch',
  'SHAP Re-check': 'labels.shapRecheck',
  'Borderline RAG Review': 'labels.borderlineRag',
  'Human Review': 'labels.humanReview',
  'RAG Tie Path': 'labels.ragTie',
  'RAG Zero-Success Path': 'labels.ragZeroSuccess',
  'Score Below Minimum Threshold': 'labels.scoreBelow',
};

const normalizedKeyByValue: Record<string, string> = {
  critical: 'labels.critical',
  high: 'labels.high',
  medium: 'labels.medium',
  moderate: 'labels.moderate',
  low: 'labels.low',
  success: 'labels.success',
  failure: 'labels.failure',
  pending: 'labels.pending',
  unknown: 'labels.unknown',
  auto: 'labels.auto',
  ready: 'labels.ready',
  optimized: 'labels.optimized',
  calculating: 'labels.calculating',
  idle: 'labels.idle',
  dispatched: 'labels.dispatched',
  en_route: 'labels.en_route',
  arrived: 'labels.arrived',
  online: 'labels.online',
  offline: 'labels.offline',
  maintenance: 'labels.maintenance',
  rising: 'labels.rising',
  stable: 'labels.stable',
  declining: 'labels.declining',
  light: 'labels.light',
  heavy: 'labels.heavy',
  healthy: 'labels.healthy',
  degraded: 'labels.degraded',
  down: 'labels.down',
};

export const scenarioLabel = (t: Translator, id: string, fallback: string) => t(scenarioKeyById[id] || '') || fallback;

export const routePathLabel = (t: Translator, value: string) => t(routePathKeyByValue[value] || '') || value;

export const statusLabel = (t: Translator, value: string) => {
  if (value === 'moderate' || value === 'moderateTraffic') return t('labels.moderate');
  return t(normalizedKeyByValue[value] || '') || value;
};

export const confidenceLabel = (t: Translator, value: string) => statusLabel(t, value.toLowerCase());

export const actionLabel = (t: Translator, value: string) =>
  value
    .replace('Direct Dispatch', routePathLabel(t, 'Direct Dispatch'))
    .replace('Borderline RAG Review', routePathLabel(t, 'Borderline RAG Review'))
    .replace('Human Review', routePathLabel(t, 'Human Review'));

const assistantStateKey: Record<string, string> = {
  'Analyzing symptoms': 'demo.asstStateAnalyzing',
  'Recommendation ready': 'demo.asstStateRecommendationReady',
  'Asking follow-up': 'demo.asstStateAskingFollowUp',
  'Listening': 'demo.asstStateListening',
  'Human review required': 'demo.asstStateHumanReview',
};

const demoStringKey: Record<string, string> = {
  // Scenario 1 assistant messages
  'Chest pain and breathing difficulty': 'demo.asstS1q1',
  'I need to confirm: is the patient conscious? Is there sweating, left arm pain, or known heart disease?': 'demo.asstS1a1',
  'Yes, all of the above. Known heart disease.': 'demo.asstS1q2',
  'Possible cardiac emergency. Dispatching ambulance and routing to nearest cardiology-ready hospital. Priority: Critical.': 'demo.asstS1a2',
  // Scenario 2 assistant messages
  'Patient in vehicle accident, abdominal pain, drowsy': 'demo.asstS2q1',
  'Assessing trauma severity. Please confirm blood pressure, pulse rate, and GCS.': 'demo.asstS2a1',
  'BP 90/60, pulse 110, GCS 12': 'demo.asstS2q2',
  'Trauma alert — possible internal bleeding. Routing to Maadi Military Hospital. Dispatching immediately.': 'demo.asstS2a2',
  // Scenario 3 assistant messages
  'Severe bleeding from leg wound': 'demo.asstS3q1',
  'Emergency bleeding protocol. Apply direct pressure. Is the bleeding arterial or venous?': 'demo.asstS3a1',
  'Arterial, spurting bright red blood': 'demo.asstS3q2',
  'Critical hemorrhage. Apply tourniquet above wound. Dispatching ambulance immediately.': 'demo.asstS3a2',
  // Scenario 4 assistant messages
  'Multi-casualty — 8 patients from building collapse': 'demo.asstS4q1',
  'Activating mass casualty protocol. Provide: number of critical vs stable, ages, immediate life threats.': 'demo.asstS4a1',
  '3 critical, 5 stable. Head injury, chest trauma, internal bleeding.': 'demo.asstS4q2',
  'MCI response activated. Distributing: critical to 6th October + Maadi, stable to Giza Medical.': 'demo.asstS4a2',
  // Scenario 5 assistant messages
  'Chest discomfort for 2 hours, feel anxious': 'demo.asstS5q1',
  'Any radiating pain, nausea, sweating, or dizziness? Heart history?': 'demo.asstS5a1',
  'No radiating pain, just tightness. No sweating. I have asthma.': 'demo.asstS5q2',
  'Borderline symptoms. Recommending ER evaluation for ECG. Routing to Giza Medical Center.': 'demo.asstS5a2',
  // Scenario 6 assistant messages
  'Feeling weak and tired for a few days': 'demo.asstS6q1',
  'Any fever, pain, recent illness, or medication changes?': 'demo.asstS6a1',
  'No fever. Just tired. Can still work but feel exhausted.': 'demo.asstS6q2',
  'Non-specific symptoms, low urgency. Recommend routine visit to Cairo General Hospital for blood work.': 'demo.asstS6a2',
  // Scenario 7 assistant messages
  'I need a hospital near me for a checkup': 'demo.asstS7q1',
  'Any symptoms or is this routine?': 'demo.asstS7a1',
  'Just a routine checkup': 'demo.asstS7q2',
  'Nile University Hospital recommended — 35% crowding, full capacity. ETA 8 minutes.': 'demo.asstS7a2',
  // RAG case descriptions
  '58M chest pain + sweating': 'demo.ragCase183',
  '61M acute coronary syndrome': 'demo.ragCase291',
  '55M chest pain + diabetes': 'demo.ragCase047',
  '70M blunt trauma from fall': 'demo.ragCase412',
  '68M MVA with abdominal pain': 'demo.ragCase558',
  '75M fall + head injury': 'demo.ragCase203',
  '34F arterial leg bleed from accident': 'demo.ragCase671',
  '29M industrial arterial bleed': 'demo.ragCase332',
  '40F postpartum hemorrhage': 'demo.ragCase119',
  '7 patients from bus collision': 'demo.ragCase801',
  '12 patients from fire': 'demo.ragCase550',
  '5 patients from collapse': 'demo.ragCase445',
  '32F chest tightness + asthma': 'demo.ragCase923',
  '36F anxiety + chest discomfort': 'demo.ragCase774',
  '30F chest pain': 'demo.ragCase612',
  '35F general fatigue': 'demo.ragCase1102',
  '40M weakness + headache': 'demo.ragCase998',
  // RAG notes
  'Successful PCI within 45 min': 'demo.ragNotePci',
  'Timely routing reduced door-to-balloon time': 'demo.ragNoteRouting',
  'Diabetic patient benefited from fast routing': 'demo.ragNoteDiabetic',
  'Delayed routing — poor outcome': 'demo.ragNoteDelayedPoor',
  'Surgery within 2 hours, full recovery': 'demo.ragNoteSurgery',
  'CT confirmed splenic injury, managed surgically': 'demo.ragNoteCt',
  'CT confirmed splenic injury': 'demo.ragNoteCt',
  'Delayed routing contributed to poor outcome': 'demo.ragNoteDelayed',
  'Delayed routing': 'demo.ragNoteDelayed',
  'Distributed routing prevented overload': 'demo.ragNoteDistributed',
  'Distributed routing': 'demo.ragNoteDistributed',
  'MCI protocol effective': 'demo.ragNoteMci',
  'Overloaded nearest hospital': 'demo.ragNoteOverloaded',
  'Overloaded nearest': 'demo.ragNoteOverloaded',
  'Asthma exacerbation treated': 'demo.ragNoteAsthma',
  'Asthma treated': 'demo.ragNoteAsthma',
  'Anxiety-related': 'demo.ragNoteAnxiety',
  'Anxiety': 'demo.ragNoteAnxiety',
  'Initially dismissed': 'demo.ragNoteDismissed',
  'Blood work showed anemia': 'demo.ragNoteAnemia',
  'Anemia treated': 'demo.ragNoteAnemia',
  'Referred to specialist': 'demo.ragNoteReferred',
  'Referred': 'demo.ragNoteReferred',
  'Tourniquet applied en route, surgery within 30 min': 'demo.ragNoteTourniquet',
  'Blood transfusion started, successful repair': 'demo.ragNoteTransfusion',
  'Rapid intervention prevented shock': 'demo.ragNoteIntervention',
  // RAG actions
  'cath lab dispatch': 'demo.ragActionCath',
  'cardiology route': 'demo.ragActionCardiology',
  'nearest ER': 'demo.ragActionNearestEr',
  'trauma center dispatch': 'demo.ragActionTraumaCenter',
  'nearest trauma': 'demo.ragActionNearestTrauma',
  'neuro center': 'demo.ragActionNeuroCenter',
  'multi-hospital dispatch': 'demo.ragActionMultiHospital',
  'regional coordination': 'demo.ragActionRegional',
  'nearest available': 'demo.ragActionNearestAvailable',
  'ER evaluation': 'demo.ragActionErEvaluation',
  'observation': 'demo.ragActionObservation',
  'ECG first': 'demo.ragActionEcgFirst',
  'routine visit': 'demo.ragActionRoutineVisit',
  'OB emergency': 'demo.ragActionObEmergency',
  // Audit actions
  'Direct Dispatch — Cardiac': 'demo.actionCardiac',
  'Trauma Dispatch': 'demo.actionTrauma',
  'Hemorrhage Dispatch': 'demo.actionHemorrhage',
  'Borderline — ER Evaluation': 'demo.actionBorderline',
  'Human Review — Non-specific': 'demo.actionHumanReview',
  'Mass Casualty — Multi-Hospital': 'demo.actionMci',
};

export const demoString = (t: Translator, value: string): string => {
  if (!value) return value;
  const key = demoStringKey[value];
  if (key) {
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  return value;
};

export const assistantStateLabel = (t: Translator, value?: string): string => {
  if (!value) return '';
  const key = assistantStateKey[value];
  if (key) {
    const translated = t(key);
    if (translated && translated !== key) return translated;
  }
  return value;
};
