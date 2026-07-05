export const colors = {
  gradientStart: '#0F5C56',
  gradientEnd: '#3FAE7A',
  mint: '#DCEFE6',
  leaf: '#6DBE8A',
  background: '#F7FBF9',
  textPrimary: '#1E2A26',
  textSecondary: '#5B6B65',
  healthy: '#4CAF7D',
  dueSoon: '#F2B84B',
  overdue: '#E2604F',
  white: '#FFFFFF',
  card: '#FFFFFF',
  border: 'rgba(30, 42, 38, 0.08)',
} as const;

export type StatusColor = 'healthy' | 'dueSoon' | 'overdue';

export function colorForStatus(status: StatusColor): string {
  return colors[status];
}
