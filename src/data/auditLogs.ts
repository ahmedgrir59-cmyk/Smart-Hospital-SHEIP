import { AuditLog } from '../types';
export const auditLogs: AuditLog[] = [
  { id: 'a1', timestamp: '2026-03-15 10:42:01', patient: 'Demo Patient 1 (DEMO-001)', severity: 'critical', action: 'Direct Dispatch — Cardiac', hospital: 'Nile University Hospital', routePath: 'Direct Dispatch', outcome: 'success', humanReview: false, replaySteps: [
    { step: 'Observe', description: 'Patient: 58M, chest pain, sweating, known CAD. HR 110, BP 160/95, SpO2 92%.', timestamp: '10:42:01' },
    { step: 'Reason', description: 'SVM=1, Gap=0.47, FCM=0.91, SHAP=0.89, ARIMA=1.20, Score=0.92. Critical.', timestamp: '10:42:03' },
    { step: 'Act', description: 'Autonomous dispatch to Nile University Hospital. Cardiology notified.', timestamp: '10:42:05' },
    { step: 'Dispatch', description: 'Ambulance #47 dispatched. Route optimized. OR standby.', timestamp: '10:42:08' },
    { step: 'Monitor', description: 'Arrived 7 min. PCI successful. Door-to-balloon: 38 min.', timestamp: '10:58:00' },
  ]},
  { id: 'a2', timestamp: '2026-03-15 11:15:01', patient: 'Demo Patient 3 (DEMO-003)', severity: 'high', action: 'Trauma Dispatch', hospital: 'Maadi Military Hospital', routePath: 'Direct Dispatch', outcome: 'success', humanReview: false, replaySteps: [
    { step: 'Observe', description: 'Patient: 72M, blunt trauma, GCS 12. BP 90/60, HR 110.', timestamp: '11:15:01' },
    { step: 'Reason', description: 'SVM=1, Gap=0.38, FCM=0.85, SHAP=0.76, Score=0.82. High.', timestamp: '11:15:03' },
    { step: 'Act', description: 'Dispatch to Maadi Military — trauma unit available.', timestamp: '11:15:05' },
    { step: 'Dispatch', description: 'Ambulance #12 with trauma kit. ETA 20 min.', timestamp: '11:15:08' },
    { step: 'Monitor', description: 'Arrived 19 min. Splenic laceration. Emergency splenectomy.', timestamp: '11:45:00' },
  ]},
  { id: 'a3', timestamp: '2026-03-14 14:20:01', patient: 'Demo Patient 2 (DEMO-002)', severity: 'critical', action: 'Hemorrhage Dispatch', hospital: 'Nile University Hospital', routePath: 'Direct Dispatch', outcome: 'success', humanReview: false, replaySteps: [
    { step: 'Observe', description: 'Patient: 34F, arterial leg bleed. BP 85/55, HR 125.', timestamp: '14:20:01' },
    { step: 'Reason', description: 'SVM=1, Gap=0.52, FCM=0.95, SHAP=0.92, Score=0.96. Critical.', timestamp: '14:20:03' },
    { step: 'Act', description: 'Emergency hemorrhage protocol. Nile University — blood bank verified.', timestamp: '14:20:05' },
    { step: 'Dispatch', description: 'Ambulance #33 with blood products. OR standby.', timestamp: '14:20:07' },
    { step: 'Monitor', description: 'Tourniquet applied en route. Surgery within 30 min. Full recovery.', timestamp: '15:05:00' },
  ]},
  { id: 'a4', timestamp: '2026-03-14 09:30:01', patient: 'Demo Patient 2 (DEMO-002)', severity: 'moderate', action: 'Borderline — ER Evaluation', hospital: 'Giza Medical Center', routePath: 'Borderline RAG Review', outcome: 'success', humanReview: true, replaySteps: [
    { step: 'Observe', description: 'Patient: 34F, chest tightness, anxiety. Known asthma.', timestamp: '09:30:01' },
    { step: 'Reason', description: 'SVM=0, Gap=0.12, FCM=0.55, SHAP=0.48, Score=0.45. Borderline.', timestamp: '09:30:04' },
    { step: 'Act', description: 'Borderline RAG Review. RAG suggests ER for ECG.', timestamp: '09:30:06' },
    { step: 'Dispatch', description: 'Non-critical transport to Giza Medical.', timestamp: '09:30:09' },
    { step: 'Monitor', description: 'ECG normal. Asthma exacerbation. Discharged.', timestamp: '11:00:00' },
  ]},
  { id: 'a5', timestamp: '2026-03-13 08:00:01', patient: 'Demo Patient 2 (DEMO-002)', severity: 'low', action: 'Human Review — Non-specific', hospital: 'Cairo General Hospital', routePath: 'Human Review', outcome: 'pending', humanReview: true, replaySteps: [
    { step: 'Observe', description: 'Patient: 34F, weakness, fatigue. Vitals normal.', timestamp: '08:00:01' },
    { step: 'Reason', description: 'SVM=0, Gap=0.05, FCM=0.30, SHAP=0.25, Score=0.18. Low.', timestamp: '08:00:04' },
    { step: 'Act', description: 'Score too low. Human review required.', timestamp: '08:00:06' },
    { step: 'Dispatch', description: 'No ambulance. Advised routine visit.', timestamp: '08:00:08' },
    { step: 'Monitor', description: 'Blood work scheduled. Outcome pending.', timestamp: 'Pending' },
  ]},
  { id: 'a6', timestamp: '2026-03-12 16:00:01', patient: 'Multiple (8 patients)', severity: 'critical', action: 'Mass Casualty — Multi-Hospital', hospital: 'Multiple Facilities', routePath: 'Direct Dispatch', outcome: 'success', humanReview: true, replaySteps: [
    { step: 'Observe', description: 'MCI: 8 patients. 3 critical, 5 stable.', timestamp: '16:00:01' },
    { step: 'Reason', description: 'SVM=1, Gap=0.41, FCM=0.88, SHAP=0.71, Score=0.87. MCI protocol.', timestamp: '16:00:03' },
    { step: 'Act', description: 'Distribution: 3→Oct, 2→Maadi, 3→Giza.', timestamp: '16:00:05' },
    { step: 'Dispatch', description: '5 ambulances. All facilities notified.', timestamp: '16:00:08' },
    { step: 'Monitor', description: 'All critical within 2h surgery. 7 survivors.', timestamp: '19:00:00' },
  ]},
];
