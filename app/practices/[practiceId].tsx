import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';

type PracticeDetail = {
  title: string;
  focus: string;
  steps: string[];
  availability: 'Free' | 'Future';
};

const practiceDetails: Record<string, PracticeDetail> = {
  'metatrack-release': {
    title: 'MetaTrack Release',
    focus: 'Work directly with emotional charge and allow it to soften.',
    steps: ['Name the emotion', 'Follow sensation in the body', 'Stay with the shift'],
    availability: 'Free',
  },
  'segmentation-of-intentions': {
    title: 'Segmentation of Intentions',
    focus: 'Set one clear intention for your next segment.',
    steps: ['Name this segment', 'Choose the desired state', 'Take one aligned action'],
    availability: 'Free',
  },
  'the-pivot': {
    title: 'The Pivot',
    focus: 'Move from reaction into grounded direction.',
    steps: ['Pause and breathe', 'Notice the story', 'Choose the next grounded step'],
    availability: 'Free',
  },
  'body-check-in': {
    title: 'Body Check-In',
    focus: 'Reconnect with physical signals before you decide.',
    steps: ['Scan head to chest', 'Name the strongest sensation', 'Let the breath soften it'],
    availability: 'Free',
  },
  'gratitude-sufficiency': {
    title: 'Gratitude / Sufficiency',
    focus: 'Stabilize in enoughness and gentle appreciation.',
    steps: ['Name one thing that is enough', 'Feel it in the body', 'Carry that tone forward'],
    availability: 'Free',
  },
  'the-workshop': {
    title: 'The Workshop',
    focus: 'Longer integration flow for evening reflection.',
    steps: ['Review your day', 'Name what shifted', 'Set tomorrow intention'],
    availability: 'Future',
  },
  'art-of-allowing': {
    title: 'Art of Allowing',
    focus: 'Practice allowing movement without over-control.',
    steps: ['Notice resistance', 'Soften the grip', 'Choose trust in the next action'],
    availability: 'Future',
  },
};

export default function PracticeDetailScreen() {
  const { practiceId } = useLocalSearchParams<{ practiceId?: string }>();
  const practice = (practiceId && practiceDetails[practiceId]) || null;

  if (!practice) {
    return (
      <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
          <View style={etherealStyles.glassPanel}>
            <Text style={styles.title}>Practice not found</Text>
            <Text style={styles.subtitle}>This practice is not available yet.</Text>
            <Link href={'/practices' as Href} asChild>
              <Pressable style={[etherealStyles.buttonPrimary, styles.primaryAction]}>
                <Text style={etherealStyles.buttonPrimaryText}>Back to library</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>Practice</Text>
          <Text style={styles.title}>{practice.title}</Text>
          <Text style={styles.subtitle}>{practice.focus}</Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.stepsCard]}>
          <View style={styles.badgeWrap}>
            <View style={practice.availability === 'Free' ? styles.badgeFree : styles.badgeFuture}>
              <Text style={practice.availability === 'Free' ? styles.badgeFreeText : styles.badgeFutureText}>
                {practice.availability}
              </Text>
            </View>
          </View>
          {practice.steps.map((step, index) => (
            <View key={`${step}-${index}`} style={styles.stepRow}>
              <Text style={styles.stepIndex}>{index + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <Link href={'/practices' as Href} asChild>
          <Pressable style={etherealStyles.buttonSecondary}>
            <Text style={etherealStyles.buttonSecondaryText}>Back to library</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = {
  scrollContent: {
    paddingBottom: 64,
  },
  container: {
    paddingTop: 8,
    gap: spacing.stackMd,
  },
  header: {
    gap: 8,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  stepsCard: {
    gap: 12,
  },
  badgeWrap: {
    alignItems: 'flex-start' as const,
  },
  badgeFree: {
    ...etherealStyles.statusBadge,
    backgroundColor: colors.surfaceContainerLow,
  },
  badgeFreeText: {
    ...etherealStyles.statusBadgeText,
    color: colors.primary,
  },
  badgeFuture: {
    ...etherealStyles.statusBadge,
    backgroundColor: colors.secondaryContainer,
  },
  badgeFutureText: {
    ...etherealStyles.statusBadgeText,
    color: colors.onSecondaryContainer,
  },
  stepRow: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: 10,
  },
  stepIndex: {
    ...typography.labelMd,
    color: colors.secondary,
    width: 16,
  },
  stepText: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  primaryAction: {
    marginTop: 12,
    alignSelf: 'flex-start' as const,
  },
};
