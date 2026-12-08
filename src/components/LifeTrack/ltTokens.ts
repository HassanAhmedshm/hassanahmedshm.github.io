export type LtThemeId = 'midnight' | 'ocean' | 'matcha' | 'wine_red';

export type LtScreenId = 'home' | 'workout' | 'flow' | 'ai-review';

export interface LtPalette {
  id: LtThemeId;
  label: string;
  dot: string;
  surfaceBg: string;
  surfaceCard: string;
  surfaceAsh: string;
  accent: string;
  accentSecondary: string;
  onAccent: string;
  textPrimary: string;
}

/** Theme-independent status colors matching LtColors.kt */
export const LT_STATUS = {
  danger: '#EF4444',
  success: '#22C55E',
  info: '#3B82F6',
  warning: '#FFB02E',
  onWarning: '#1A1410',
} as const;

/** Exact palette hex tokens from LtColors.kt */
export const LT_THEMES: Record<LtThemeId, LtPalette> = {
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    dot: '#FF7A00',
    surfaceBg: '#0F0F10',
    surfaceCard: '#1C1C1E',
    surfaceAsh: '#2A2A2D',
    accent: '#FF7A00',
    accentSecondary: '#FF7A00',
    onAccent: '#1A1410',
    textPrimary: '#FFFFFF',
  },
  ocean: {
    id: 'ocean',
    label: 'Ocean',
    dot: '#3B82F6',
    surfaceBg: '#0A1418',
    surfaceCard: '#15262E',
    surfaceAsh: '#1F3640',
    accent: '#3B82F6',
    accentSecondary: '#22D3EE',
    onAccent: '#06121C',
    textPrimary: '#E6F3F8',
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha',
    dot: '#84CC16',
    surfaceBg: '#0F1814',
    surfaceCard: '#1A2A22',
    surfaceAsh: '#243830',
    accent: '#84CC16',
    accentSecondary: '#22C55E',
    onAccent: '#0F1814',
    textPrimary: '#E8F5EC',
  },
  wine_red: {
    id: 'wine_red',
    label: 'Wine Red',
    dot: '#C2334D',
    surfaceBg: '#170A0F',
    surfaceCard: '#241017',
    surfaceAsh: '#3A1A24',
    accent: '#C2334D',
    accentSecondary: '#E07A94',
    onAccent: '#FFEDF1',
    textPrimary: '#F7E9EC',
  },
};

export const LT_THEME_ORDER: LtThemeId[] = ['midnight', 'ocean', 'matcha', 'wine_red'];

export interface LtScreenMeta {
  id: LtScreenId;
  label: string;
  title: string;
  caption: string;
}

export const LT_SCREENS: LtScreenMeta[] = [
  {
    id: 'home',
    label: 'Home',
    title: 'Daily Dashboard & Macro Gauges',
    caption: 'Log water, meals, workouts, and daily focus targets right on your device.',
  },
  {
    id: 'workout',
    label: 'Workout',
    title: 'Active Session & Rest Timer',
    caption: 'Log reps and weight per set, run automatic rest countdowns, and review exercise history.',
  },
  {
    id: 'flow',
    label: 'Flow',
    title: 'Daily Schedule & Habit Flow',
    caption: 'Switch days across your week strip and check off scheduled habits and routines.',
  },
  {
    id: 'ai-review',
    label: 'AI Review',
    title: 'Weekly & Monthly AI Coaching',
    caption: 'Review wins, watch points, patterns, and apply proposed routine edits in one tap.',
  },
];

/** Converts a 6-char hex color + alpha (0..1) into rgba(...) matching Color.copy(alpha = ...) */
export function hexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
