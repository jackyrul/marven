import { Link, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';

type PracticeCategory = 'emotional' | 'intention' | 'body' | 'evening';
type Availability = 'free' | 'future';

type Practice = {
  id: string;
  title: string;
  subtitle: string;
  category: PracticeCategory;
  availability: Availability;
  duration: string;
  /** Direct route for interactive practices; falls back to the static detail screen. */
  href?: Href;
};

type FilterKey = 'all' | PracticeCategory;

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'emotional', label: 'Emotional' },
  { key: 'intention', label: 'Intention' },
  { key: 'body', label: 'Body' },
  { key: 'evening', label: 'Evening' },
];

const practices: Practice[] = [
  {
    id: 'metatrack-release',
    title: 'MetaTrack Release',
    subtitle: 'Work with active emotional charge and return to center.',
    category: 'emotional',
    availability: 'free',
    duration: '10 min',
  },
  {
    id: 'evening-release',
    title: 'Evening Release',
    subtitle: 'Clear the emotional material that came up during the day, one block at a time.',
    category: 'evening',
    availability: 'free',
    duration: '30 min',
    href: '/practice/evening-release' as Href,
  },
  {
    id: 'secondary-gains',
    title: 'Secondary Gains',
    subtitle: 'Uncover the hidden benefits that keep a repeating situation in place.',
    category: 'emotional',
    availability: 'free',
    duration: '10 min',
    href: '/practice/secondary-gains' as Href,
  },
  {
    id: 'segmentation-of-intentions',
    title: 'Segmentation of Intentions',
    subtitle: 'Set a clear intention for each segment of your day.',
    category: 'intention',
    availability: 'free',
    duration: '3 min',
  },
  {
    id: 'the-pivot',
    title: 'The Pivot',
    subtitle: 'Gently shift from reaction into grounded direction.',
    category: 'emotional',
    availability: 'free',
    duration: '6 min',
  },
  {
    id: 'body-check-in',
    title: 'Body Check-In',
    subtitle: 'Notice sensation patterns and soften internal tension.',
    category: 'body',
    availability: 'free',
    duration: '5 min',
  },
  {
    id: 'gratitude-sufficiency',
    title: 'Gratitude / Sufficiency',
    subtitle: 'Stabilize attention in enoughness and quiet appreciation.',
    category: 'evening',
    availability: 'free',
    duration: '5 min',
  },
  {
    id: 'the-workshop',
    title: 'The Workshop',
    subtitle: 'A longer evening integration flow for deeper reflection.',
    category: 'evening',
    availability: 'future',
    duration: '20 min',
  },
  {
    id: 'art-of-allowing',
    title: 'Art of Allowing',
    subtitle: 'Practice release of control and allow movement with trust.',
    category: 'intention',
    availability: 'future',
    duration: '12 min',
  },
];

function categoryLabel(category: PracticeCategory): string {
  if (category === 'emotional') return 'Emotional';
  if (category === 'intention') return 'Intention';
  if (category === 'body') return 'Body';
  return 'Evening';
}

export default function PracticesLibraryScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const filtered = useMemo(
    () =>
      practices.filter((practice) => (activeFilter === 'all' ? true : practice.category === activeFilter)),
    [activeFilter]
  );

  const freePractices = filtered.filter((practice) => practice.availability === 'free');
  const futurePractices = filtered.filter((practice) => practice.availability === 'future');

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>Practices</Text>
          <Text style={styles.title}>Practices Library v2</Text>
          <Text style={styles.subtitle}>
            Choose what supports your next step. Most practices are available now.
          </Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.filterPanel]}>
          <Text style={styles.sectionLabel}>Filter</Text>
          <View style={styles.filterRow}>
            {filters.map((filter) => {
              const isActive = filter.key === activeFilter;
              return (
                <Pressable
                  key={filter.key}
                  onPress={() => setActiveFilter(filter.key)}
                  style={[styles.filterChip, isActive ? styles.filterChipActive : null]}>
                  <Text style={[styles.filterChipText, isActive ? styles.filterChipTextActive : null]}>
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available now</Text>
          {freePractices.length === 0 ? (
            <View style={[etherealStyles.glassPanel, styles.emptyCard]}>
              <Text style={styles.emptyText}>No free practices in this filter yet.</Text>
            </View>
          ) : (
            freePractices.map((practice) => (
              <View key={practice.id} style={[etherealStyles.glassPanel, styles.practiceCard]}>
                <View style={styles.cardHeader}>
                  <View style={styles.headerCopy}>
                    <Text style={styles.practiceTitle}>{practice.title}</Text>
                    <Text style={styles.practiceSubtitle}>{practice.subtitle}</Text>
                  </View>
                  <View style={styles.badgeFree}>
                    <Text style={styles.badgeFreeText}>Free</Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>{categoryLabel(practice.category)}</Text>
                  <Text style={styles.metaDot}>•</Text>
                  <Text style={styles.metaText}>{practice.duration}</Text>
                </View>

                <Link href={practice.href ?? (`/practices/${practice.id}` as Href)} asChild>
                  <Pressable style={[etherealStyles.buttonPrimary, styles.cardAction]}>
                    <Text style={etherealStyles.buttonPrimaryText}>Open practice</Text>
                  </Pressable>
                </Link>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Future / Premium</Text>
          {futurePractices.length === 0 ? (
            <View style={[etherealStyles.glassPanel, styles.emptyCard]}>
              <Text style={styles.emptyText}>No future practices in this filter.</Text>
            </View>
          ) : (
            futurePractices.map((practice) => (
              <View key={practice.id} style={[etherealStyles.glassPanel, styles.practiceCard]}>
                <View style={styles.cardHeader}>
                  <View style={styles.headerCopy}>
                    <Text style={styles.practiceTitle}>{practice.title}</Text>
                    <Text style={styles.practiceSubtitle}>{practice.subtitle}</Text>
                  </View>
                  <View style={styles.badgeFuture}>
                    <Text style={styles.badgeFutureText}>Future</Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>{categoryLabel(practice.category)}</Text>
                  <Text style={styles.metaDot}>•</Text>
                  <Text style={styles.metaText}>{practice.duration}</Text>
                </View>

                <Link href={`/practices/${practice.id}` as Href} asChild>
                  <Pressable style={[etherealStyles.buttonSecondary, styles.cardActionSecondary]}>
                    <Text style={etherealStyles.buttonSecondaryText}>View details</Text>
                  </Pressable>
                </Link>
              </View>
            ))
          )}
        </View>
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
  filterPanel: {
    gap: 10,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  filterRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  filterChip: {
    ...etherealStyles.chipInactive,
  },
  filterChipActive: {
    ...etherealStyles.chipActive,
    borderColor: colors.lavender,
  },
  filterChipText: {
    ...etherealStyles.chipInactiveText,
  },
  filterChipTextActive: {
    ...etherealStyles.chipActiveText,
    color: colors.primary,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    ...typography.headlineMd,
  },
  practiceCard: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
    gap: 10,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  practiceTitle: {
    ...typography.bodyLg,
    fontWeight: '600' as const,
    color: colors.onSurface,
  },
  practiceSubtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  metaRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  metaText: {
    ...typography.caption,
    color: colors.outline,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6,
  },
  metaDot: {
    ...typography.caption,
    color: colors.outline,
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
  cardAction: {
    alignSelf: 'flex-start' as const,
  },
  cardActionSecondary: {
    alignSelf: 'flex-start' as const,
  },
  emptyCard: {
    paddingVertical: 18,
  },
  emptyText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
};
