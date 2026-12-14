import { AdminMetric, RegionData, SystemService } from '../types';

export const adminMetrics: AdminMetric = {
  totalPatientsToday: 1847, avgResponseTime: 2.1, activeAmbulances: 143,
  totalAmbulances: 180, systemUptime: 99.97, aiAccuracyToday: 96.4, humanReviews: 23,
};

export const regions: RegionData[] = [
  { name: 'Cairo', avgLoad: 68, hospitals: 3, ambulances: 52 },
  { name: 'Giza', avgLoad: 45, hospitals: 2, ambulances: 38 },
  { name: '6th October', avgLoad: 42, hospitals: 1, ambulances: 18 },
  { name: 'Heliopolis', avgLoad: 88, hospitals: 1, ambulances: 22 },
  { name: 'Maadi', avgLoad: 25, hospitals: 1, ambulances: 13 },
];

export const systemHealth: SystemService[] = [
  { name: 'API Server', status: 'healthy', latency: '12ms', uptime: 99.99 },
  { name: 'ML Prediction Engine', status: 'healthy', latency: '45ms', uptime: 99.95 },
  { name: 'Database', status: 'healthy', latency: '3ms', uptime: 99.99 },
  { name: 'GPS Service', status: 'degraded', latency: '280ms', uptime: 97.50 },
  { name: 'Notification Service', status: 'healthy', latency: '8ms', uptime: 99.98 },
];

export const adminAlerts = [
  { id: 'al1', severity: 'critical', message: 'ICU at 95% — Heliopolis Specialty Hospital', time: '2 min ago' },
  { id: 'al2', severity: 'critical', message: 'Staff shortage in ER — Cairo General Hospital', time: '8 min ago' },
  { id: 'al3', severity: 'warning', message: 'Cardiology wait time > 45 min — Cairo General', time: '15 min ago' },
  { id: 'al4', severity: 'warning', message: 'Diverting new admissions — Heliopolis (overloaded)', time: '22 min ago' },
  { id: 'al5', severity: 'info', message: 'GPS Service degraded latency — investigating', time: '35 min ago' },
  { id: 'al6', severity: 'info', message: 'ML Model v3.2 deployed — accuracy improved 1.2%', time: '1 hr ago' },
];
