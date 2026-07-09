import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

type MethodItem = {
  title: string;
  duration: string;
  description: string;
  iconName: 'sunrise.fill' | 'figure.mind.and.body' | 'waveform.path.ecg' | 'moon.stars.fill';
};

const methodStack: MethodItem[] = [
  {
    title: 'Morning Segmentation',
    duration: '10 min',
    description: 'Set intentions before input.',
    iconName: 'sunrise.fill',
  },
  {
    title: 'Body Check-In',
    duration: '5 min',
    description: 'Ground physical sensations.',
    iconName: 'figure.mind.and.body',
  },
  {
    title: 'MetaTrack Release',
    duration: 'Anytime',
    description: 'Log internal resistance.',
    iconName: 'waveform.path.ecg',
  },
  {
    title: 'Evening Workshop',
    duration: '20 min',
    description: 'Guided reflection session.',
    iconName: 'moon.stars.fill',
  },
];

export default function YourPlanScreen() {
  const { currentIntention, setCurrentIntention, completeOnboarding } = useAppState();
  const { path, intention } = useLocalSearchParams<{ path?: string; intention?: string }>();
  const resolvedPath = typeof path === 'string' ? path : 'clear';
  const resolvedIntention =
    typeof intention === 'string' && intention.trim().length > 0
      ? intention
      : 'I want to create with clarity and ease.';

  const isDiscoverPath = resolvedPath === 'discover';

  useEffect(() => {
    if (currentIntention !== resolvedIntention) {
      setCurrentIntention(resolvedIntention);
    }
  }, [currentIntention, resolvedIntention, setCurrentIntention]);

  return (
    <View style={etherealStyles.screen}>
      <View style={styles.auraTop} />
      <View style={styles.auraSide} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.pathBadge}>
          <Text style={styles.pathBadgeText}>
            Path: {isDiscoverPath ? "I don't know what I truly want" : 'I know what I want'}
          </Text>
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>
            {isDiscoverPath ? 'Discover Your Core Intent' : 'Your Personalized Plan'}
          </Text>
          <Text style={styles.subtitle}>
            {isDiscoverPath
              ? 'A specialized daily protocol designed to cut through noise and help you identify your genuine desires.'
              : 'A focused daily protocol to support your intention through emotional awareness and practical momentum.'}
          </Text>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.blockLabel}>Current Intention</Text>
          <Text style={styles.intentionText}>{resolvedIntention}</Text>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.blockLabel}>Weekly Focus</Text>
          <Text style={styles.focusText}>
            Notice emotional reactions that appear around choice, clarity, and self-trust.
          </Text>
        </View>

        <View style={styles.stackSection}>
          <Text style={styles.stackTitle}>Today&apos;s Method Stack</Text>
          {methodStack.map((item) => (
            <View key={item.title} style={[etherealStyles.glassPanel, styles.stackCard]}>
              <View style={styles.stackIconWrap}>
                <SymbolView name={item.iconName} size={16} tintColor={colors.secondary} />
              </View>
              <View style={styles.stackCardHeader}>
                <Text style={styles.stackCardTitle}>{item.title}</Text>
                <View style={styles.durationPill}>
                  <Text style={styles.stackCardDuration}>{item.duration}</Text>
                </View>
              </View>
              <Text style={styles.stackCardDescription}>{item.description}</Text>
            </View>
          ))}
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.blockLabel}>Why this plan?</Text>
          <Text style={styles.whyText}>
            When intention is unclear, extra options create paralysis. This plan shifts your focus
            from external searching to internal sensing so you can create clarity through daily
            practice.
          </Text>
        </View>

        <Pressable
          style={etherealStyles.buttonPrimary}
          onPress={() => {
            // Flipping the flag removes the onboarding group from the navigator;
            // the router then lands on the tabs group automatically.
            completeOnboarding(resolvedPath === 'discover' ? 'discover' : 'clear');
          }}>
          <Text style={etherealStyles.buttonPrimaryText}>Begin Today&apos;s Practice</Text>
        </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = {
  auraTop: {
    position: 'absolute' as const,
    top: -130,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(184, 169, 201, 0.12)',
  },
  auraSide: {
    position: 'absolute' as const,
    top: 240,
    left: -130,
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
  },
  scrollContent: {
    paddingBottom: 64,
  },
  container: {
    paddingTop: 8,
    gap: spacing.stackMd,
  },
  pathBadge: {
    alignSelf: 'flex-start' as const,
    backgroundColor: colors.surfaceContainer,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pathBadgeText: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  header: {
    gap: spacing.stackSm,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  blockLabel: {
    ...typography.labelMd,
    color: colors.tertiary,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
  intentionText: {
    ...typography.bodyLg,
    color: colors.onSurface,
  },
  focusText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  stackSection: {
    gap: 10,
  },
  stackTitle: {
    ...typography.headlineMd,
  },
  stackCard: {
    gap: 10,
  },
  stackIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: 'rgba(184, 169, 201, 0.16)',
  },
  stackCardHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    gap: 8,
  },
  stackCardTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    flex: 1,
  },
  durationPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.35)',
    backgroundColor: 'rgba(212, 175, 55, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  stackCardDuration: {
    ...typography.caption,
    color: colors.tertiary,
    fontWeight: '600' as const,
  },
  stackCardDescription: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  whyText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
};
