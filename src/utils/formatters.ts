export const getSeverityBg = (severity: string): string => {
  switch (severity) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'moderate': return 'bg-yellow-500';
    case 'low': return 'bg-green-500';
    default: return 'bg-cyan-500';
  }
};
