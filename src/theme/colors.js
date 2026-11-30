// src/theme/colors.js
export const COLORS = {
  // Brand & Accent
  primary: '#0F172A',         // Deep slate
  primaryLight: '#1E293B',    // Slate dark
  accent: '#D97706',          // Warm Amber (vocational industrial hallmark)
  accentHover: '#B45309',
  accentLight: '#FEF3C7',     // Soft gold badge background
  secondary: '#2563EB',       // Electric blue
  secondaryLight: '#DBEAFE',

  // Statuses
  success: '#10B981',         // Emerald green
  successLight: '#D1FAE5',
  warning: '#F59E0B',         // Warning orange
  warningLight: '#FEF3C7',
  danger: '#EF4444',          // Danger red
  dangerLight: '#FEE2E2',

  // Neutrals
  background: '#F8FAFC',      // Crisp light gray
  surface: '#FFFFFF',         // Card white
  surfaceElevated: '#FFFFFF',
  border: '#E2E8F0',          // Subtle divider
  borderFocus: '#CBD5E1',

  // Typography
  textPrimary: '#0F172A',     // High-contrast primary text
  textSecondary: '#64748B',   // Muted descriptive text
  textTertiary: '#94A3B8',    // Subtle timestamp / placeholder
  textInverse: '#FFFFFF',

  // WhatsApp brand color
  whatsapp: '#25D366',
  whatsappDark: '#128C7E',
  whatsappLight: '#DCF8C6',
};

export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  modal: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
};
