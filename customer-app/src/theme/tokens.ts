import { Platform, ViewStyle } from 'react-native';

/**
 * CraveBite Centralized Design Tokens
 * Aesthetic: Warm editorial minimalism — boutique patisserie & fine-dining concierge.
 */
export const colors = {
  // Surfaces
  background: '#FAF8F5', // warm alabaster
  surface: '#FFFFFF', // crisp white
  surfaceSubtle: '#F5F2ED', // soft warm linen
  surfaceGlass: 'rgba(250, 248, 245, 0.86)',

  // Brand & Accents
  espresso: '#1C1917', // primary CTA & active state
  bronze: '#B4845C', // muted champagne bronze (ratings, subtle badges, active borders)
  bronzeSoft: '#F5EDE4', // subtle tint behind bronze accents
  bronzeMuted: '#C8A382',
  sage: '#3F624D', // muted sage forest green (Veg / Live)
  sageSoft: '#EDF2EE',
  crimson: '#9E3E3E', // restrained terracotta/crimson for Non-Veg marker

  // Typography
  textPrimary: '#1C1917',
  textSecondary: '#78716C', // warm taupe
  textTertiary: '#A8A29E',
  textInverse: '#FAF8F5',

  // Borders & Dividers
  border: '#E7E5E4', // ultra-thin hairline
  borderStrong: '#D6D3D1',
  borderBronze: 'rgba(180, 132, 92, 0.45)',

  // Overlays & Shimmer
  backdrop: 'rgba(28, 25, 23, 0.36)',
  shimmerBase: '#F0ECE6',
  shimmerHighlight: '#FAF8F5',
} as const;

export const fonts = {
  serif: 'CormorantGaramond_600SemiBold',
  serifMedium: 'CormorantGaramond_500Medium',
  serifBold: 'CormorantGaramond_700Bold',
  serifItalic: 'CormorantGaramond_600SemiBold_Italic',
  sans: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
} as const;

export const fontSizes = {
  xs: 11,
  sm: 12,
  base: 14,
  md: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 20,
  '2xl': 22,
  '3xl': 24,
  '4xl': 32,
  full: 9999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
} as const;

export const shadows: Record<'card' | 'floating' | 'pill' | 'sheet', ViewStyle> = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.04,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.04,
      shadowRadius: 12,
    },
  })!,
  floating: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
    android: {
      elevation: 10,
    },
    default: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
    },
  })!,
  pill: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
    },
  })!,
  sheet: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
    android: {
      elevation: 14,
    },
    default: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
  })!,
};

export const layout = {
  horizontalPadding: 20,
  tabBarHeight: 68,
  floatingCartHeight: 62,
  bottomClearanceWithCart: 164,
  bottomClearance: 104,
} as const;
