export const colors = {
  background: '#FFFFFF',
  backgroundSecondary: '#F7F7F8',
  text: '#111111',
  textSecondary: '#6B7280',
  accent: '#0F766E',
  accentSoft: '#F0FDFA',
  accentMuted: '#CCFBF1',
  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  error: '#DC2626',
  errorSoft: '#FEF2F2',
  border: '#E5E7EB',
  white: '#FFFFFF',
  overlay: 'rgba(17, 17, 17, 0.4)',
  skeleton: '#ECECEE',
  skeletonHighlight: '#F7F7F8',
} as const;

export type ColorName = keyof typeof colors;
