/**
 * Ethereal Modernism — design system from Stitch (Conscious Life Creator).
 * Source: design system asset + Blocks List screen HTML/tailwind config.
 */
import { Platform, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

/** Material palette from Stitch namedColors */
export const colors = {
  background: '#fbf9f5',
  surface: '#fbf9f5',
  surfaceDim: '#dbdad6',
  surfaceBright: '#fbf9f5',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f5f3ef',
  surfaceContainer: '#efeeea',
  surfaceContainerHigh: '#eae8e4',
  surfaceContainerHighest: '#e4e2de',
  surfaceVariant: '#e4e2de',
  onBackground: '#1b1c1a',
  onSurface: '#1b1c1a',
  onSurfaceVariant: '#46464d',
  outline: '#77767e',
  outlineVariant: '#c7c5cd',
  primary: '#181b31',
  onPrimary: '#ffffff',
  primaryContainer: '#2d3047',
  onPrimaryContainer: '#9598b3',
  secondary: '#655975',
  onSecondary: '#ffffff',
  secondaryContainer: '#eddcfe',
  onSecondaryContainer: '#6c5f7c',
  tertiary: '#735c00',
  onTertiary: '#ffffff',
  tertiaryContainer: '#cba72f',
  onTertiaryContainer: '#4e3d00',
  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',
  /** Brand overrides from Ethereal Modernism */
  lavender: '#b8a9c9',
  gold: '#d4af37',
  warmBeige: '#fdfbf7',
  softIvory: '#ffffff',
} as const;

export const spacing = {
  base: 8,
  gutter: 16,
  stackSm: 12,
  stackMd: 24,
  stackLg: 48,
  marginMobile: 24,
  marginDesktop: 64,
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  card: 24,
  pill: 48,
  full: 9999,
} as const;

export const fonts = {
  headline: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' }),
  body: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  }),
} as const;

/** Typography tokens → React Native TextStyle */
export const typography = {
  displayLg: {
    fontFamily: fonts.headline,
    fontSize: 48,
    fontWeight: '700',
    lineHeight: 56,
    letterSpacing: -0.96,
    color: colors.primary,
  },
  headlineLg: {
    fontFamily: fonts.headline,
    fontSize: 32,
    fontWeight: '600',
    lineHeight: 40,
    color: colors.primary,
  },
  headlineLgMobile: {
    fontFamily: fonts.headline,
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 36,
    color: colors.primary,
  },
  headlineMd: {
    fontFamily: fonts.headline,
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 32,
    color: colors.primary,
  },
  bodyLg: {
    fontFamily: fonts.body,
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 28,
    color: colors.onSurface,
  },
  bodyMd: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    color: colors.onSurface,
  },
  labelMd: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: 0.7,
    color: colors.onSurfaceVariant,
  },
  caption: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    color: colors.outline,
  },
} as const satisfies Record<string, TextStyle>;

const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: colors.primaryContainer,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.02,
    shadowRadius: 30,
  },
  android: { elevation: 2 },
  default: {},
}) as ViewStyle;

const fabShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: colors.primaryContainer,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
  },
  android: { elevation: 8 },
  default: {},
}) as ViewStyle;

/**
 * All component/layout styles from Ethereal Modernism (Blocks List + DESIGN.md).
 */
export const etherealStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenContent: {
    flexGrow: 1,
    paddingTop: 96,
    paddingBottom: 128,
    paddingHorizontal: spacing.marginMobile,
    maxWidth: 1024,
    alignSelf: 'center',
    width: '100%',
  },

  topAppBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutter,
    backgroundColor: 'rgba(251, 249, 245, 0.8)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  topAppBarTitle: {
    ...typography.headlineMd,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionEyebrow: {
    ...typography.labelMd,
    color: colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 4,
  },
  sectionTitle: {
    ...typography.headlineLgMobile,
  },

  glassPanel: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.9)',
    borderLeftColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: 'rgba(255, 255, 255, 0.4)',
    borderRightColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: radii.card,
    padding: spacing.stackMd,
    ...cardShadow,
  },

  contentCard: {
    borderRadius: radii.card,
    padding: spacing.stackMd,
    gap: spacing.gutter,
    ...cardShadow,
  },

  selectionCard: {
    borderRadius: radii.card,
    borderLeftWidth: 2,
    borderLeftColor: colors.tertiaryContainer,
  },

  buttonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radii.pill,
  },
  buttonPrimaryText: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },

  buttonSecondary: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
  },
  buttonSecondaryText: {
    ...typography.labelMd,
    color: colors.primary,
  },

  buttonPremium: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.secondaryContainer,
  },
  buttonPremiumText: {
    ...typography.labelMd,
    color: colors.onSecondaryContainer,
  },

  chipActive: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.secondaryContainer,
    borderWidth: 1,
    borderColor: 'rgba(237, 220, 254, 0.5)',
  },
  chipActiveText: {
    ...typography.labelMd,
    color: colors.onSecondaryContainer,
  },

  chipInactive: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.3)',
  },
  chipInactiveText: {
    ...typography.labelMd,
    color: colors.onSurfaceVariant,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.2)',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
  },

  input: {
    backgroundColor: colors.softIvory,
    borderRadius: radii.xl,
    paddingHorizontal: spacing.gutter,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.onSurface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  inputFocused: {
    borderColor: colors.gold,
    borderBottomWidth: 2,
  },

  intensityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.1)',
  },

  fab: {
    position: 'absolute',
    bottom: 88,
    right: spacing.marginMobile,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: radii.pill,
    ...fabShadow,
  },
  fabText: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },

  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: spacing.gutter,
    paddingVertical: 12,
    backgroundColor: 'rgba(251, 249, 245, 0.8)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
  },
  bottomNavItemActive: {
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 'rgba(203, 167, 47, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },

  progressTrack: {
    height: 2,
    backgroundColor: colors.lavender,
    borderRadius: radii.full,
  },
  progressFill: {
    height: 2,
    backgroundColor: colors.gold,
    borderRadius: radii.full,
  },

  cardDivider: {
    marginTop: spacing.gutter,
    paddingTop: spacing.gutter,
    borderTopWidth: 1,
    borderTopColor: 'rgba(199, 197, 205, 0.1)',
  },

  linkedDesireLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.outline,
    marginBottom: 2,
  },
});

export default etherealStyles;
