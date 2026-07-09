import { Link } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const recommendedPractices = [
  {
    title: 'Morning Segmentation',
    subtitle: 'Set the container for clarity',
    href: '/practice/new-segment' as const,
  },
  {
    title: 'MetaTrack Release',
    subtitle: 'Process emotional resistance gently',
    href: '/metatrack' as const,
  },
  {
    title: 'Evening Workshop',
    subtitle: 'Integrate daily findings',
    href: '/practice/evening-workshop' as const,
  },
];

export default function IntentionsTabScreen() {
  const { currentIntention, blocks } = useAppState();
  const activeBlocks = blocks.filter((item) => item.status === 'Active');
  const softenedBlocks = blocks.filter((item) => item.status === 'Softened');
  const releasedBlocks = blocks.filter((item) => item.status === 'Released');
  const workingEmotions = [
    ...new Set([...activeBlocks, ...softenedBlocks].map((block) => block.emotion).filter(Boolean)),
  ];

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Intention Map</Text>
          <Text style={styles.intentionText}>&quot;{currentIntention}&quot;</Text>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Emotions you are softening</Text>
          {workingEmotions.length === 0 ? (
            <Text style={styles.emptyText}>Nothing in the field right now — you are clear.</Text>
          ) : (
            <View style={styles.chipList}>
              {workingEmotions.map((state) => (
                <View key={state} style={styles.chip}>
                  <Text style={styles.chipText}>{state}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Active emotional blocks</Text>
          {activeBlocks.length === 0 ? (
            <Text style={styles.emptyText}>No active blocks right now.</Text>
          ) : (
            activeBlocks.map((block) => (
              <Text key={block.id} style={styles.blockText}>
                {block.title}
              </Text>
            ))
          )}
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Recommended practices</Text>
          <View style={styles.practiceList}>
            {recommendedPractices.map((practice) => (
              <Link key={practice.title} href={practice.href} asChild>
                <Pressable style={styles.practiceRow}>
                  <View style={styles.practiceTextWrap}>
                    <Text style={styles.practiceTitle}>{practice.title}</Text>
                    <Text style={styles.practiceSubtitle}>{practice.subtitle}</Text>
                  </View>
                  <Text style={styles.arrow}>›</Text>
                </Pressable>
              </Link>
            ))}
          </View>
          <Link href="/practices" asChild>
            <Pressable style={styles.progressAction}>
              <Text style={styles.progressActionText}>View all practices</Text>
            </Pressable>
          </Link>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Journey Progress</Text>
          <View style={styles.progressGrid}>
            <View style={styles.progressBox}>
              <Text style={styles.progressValue}>{releasedBlocks.length}</Text>
              <Text style={styles.progressLabel}>Released</Text>
            </View>
            <View style={styles.progressBox}>
              <Text style={styles.progressValue}>{activeBlocks.length}</Text>
              <Text style={styles.progressLabel}>Active</Text>
            </View>
            <View style={styles.progressBox}>
              <Text style={styles.progressValue}>{softenedBlocks.length}</Text>
              <Text style={styles.progressLabel}>Softened</Text>
            </View>
          </View>
          <Link href="/progress" asChild>
            <Pressable style={styles.progressAction}>
              <Text style={styles.progressActionText}>View progress</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = {
  scrollContent: {
    paddingBottom: 104,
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
  intentionText: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '500' as const,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.secondary,
    marginBottom: 10,
  },
  chipList: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  chip: {
    ...etherealStyles.chipInactive,
  },
  chipText: {
    ...etherealStyles.chipInactiveText,
  },
  blockText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    marginBottom: 6,
  },
  emptyText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  practiceList: {
    gap: 10,
  },
  practiceRow: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 8,
  },
  practiceTextWrap: {
    flex: 1,
    gap: 2,
  },
  practiceTitle: {
    ...typography.bodyMd,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  practiceSubtitle: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  arrow: {
    ...typography.headlineMd,
    color: colors.primary,
  },
  progressGrid: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  progressBox: {
    flex: 1,
    alignItems: 'center' as const,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingVertical: 12,
    gap: 2,
  },
  progressValue: {
    ...typography.bodyLg,
    color: colors.primary,
    fontWeight: '700' as const,
  },
  progressLabel: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6,
  },
  progressAction: {
    marginTop: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingVertical: 12,
    alignItems: 'center' as const,
  },
  progressActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
};
