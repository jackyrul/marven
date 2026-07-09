import { Link } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

export default function ProgressDashboardScreen() {
  const { blocks } = useAppState();

  const totalBlocks = blocks.length;
  const activeCount = blocks.filter((item) => item.status === 'Active').length;
  const softenedCount = blocks.filter((item) => item.status === 'Softened').length;
  const releasedCount = blocks.filter((item) => item.status === 'Released').length;

  const changedBlocks = blocks.filter((item) => item.intensityCurrent !== item.intensityInitial);
  const avgReductionPct =
    changedBlocks.length === 0
      ? 0
      : Math.round(
          (changedBlocks.reduce((sum, block) => {
            const delta = block.intensityInitial - block.intensityCurrent;
            return sum + (delta / Math.max(block.intensityInitial, 1)) * 100;
          }, 0) /
            changedBlocks.length) *
            10
        ) / 10;

  const totalInitial = blocks.reduce((sum, block) => sum + block.intensityInitial, 0);
  const totalCurrent = blocks.reduce((sum, block) => sum + block.intensityCurrent, 0);
  const overallShift = Math.max(totalInitial - totalCurrent, 0);
  const hasBlocks = blocks.length > 0;
  const hasChangedBlocks = changedBlocks.length > 0;
  const recentBlocks = blocks.slice(0, 4);

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={styles.title}>Progress Dashboard</Text>
          <Text style={styles.subtitle}>A supportive view of how your emotional load is shifting.</Text>
        </View>

        {!hasBlocks ? (
          <View style={[etherealStyles.glassPanel, styles.metricCard]}>
            <Text style={styles.metricTitle}>Your progress will appear here</Text>
            <Text style={styles.metricBody}>
              Start with one emotional check-in and MetaTrack session to begin your progress history.
            </Text>
            <Link href="/flow/emotional-support" asChild>
              <Pressable style={[etherealStyles.buttonPrimary, styles.emptyStateAction]}>
                <Text style={etherealStyles.buttonPrimaryText}>Create first block</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <>
            <View style={[etherealStyles.glassPanel, styles.metricCard]}>
              <Text style={styles.metricTitle}>
                {hasChangedBlocks
                  ? `Average intensity reduced by ${avgReductionPct}%`
                  : 'Average intensity reduction will update soon'}
              </Text>
              <Text style={styles.metricBody}>
                {hasChangedBlocks
                  ? 'Based on sessions where intensity changed after MetaTrack.'
                  : 'Complete one more before-and-after check to reveal this trend.'}
              </Text>
            </View>

            <View style={[etherealStyles.glassPanel, styles.metricCard]}>
              <Text style={styles.metricTitle}>Overall intensity shift</Text>
              <Text style={styles.metricBody}>
                Total moved: {overallShift} points ({totalInitial} {'->'} {totalCurrent})
              </Text>
            </View>
          </>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Block states</Text>
          <View style={styles.stateGrid}>
            <View style={styles.stateBox}>
              <Text style={styles.stateValue}>{activeCount}</Text>
              <Text style={styles.stateLabel}>Active</Text>
            </View>
            <View style={styles.stateBox}>
              <Text style={styles.stateValue}>{softenedCount}</Text>
              <Text style={styles.stateLabel}>Softened</Text>
            </View>
            <View style={styles.stateBox}>
              <Text style={styles.stateValue}>{releasedCount}</Text>
              <Text style={styles.stateLabel}>Released</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent changes</Text>
          {recentBlocks.length === 0 ? (
            <View style={[etherealStyles.glassPanel, styles.emptyRow]}>
              <Text style={styles.emptyRowText}>No block updates yet.</Text>
            </View>
          ) : (
            recentBlocks.map((block) => {
              const changed = block.intensityInitial !== block.intensityCurrent;
              return (
                <View key={block.id} style={[etherealStyles.glassPanel, styles.blockRow]}>
                  <Text style={styles.blockTitle}>{block.title}</Text>
                  <Text style={styles.blockMeta}>
                    {changed
                      ? `${block.intensityInitial} -> ${block.intensityCurrent}`
                      : `Current ${block.intensityCurrent}`}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.footerActions}>
          <Link href="/blocks" asChild>
            <Pressable style={etherealStyles.buttonPrimary}>
              <Text style={etherealStyles.buttonPrimaryText}>Open Blocks</Text>
            </Pressable>
          </Link>
          <Link href="/today" asChild>
            <Pressable style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>Back to Today</Text>
            </Pressable>
          </Link>
        </View>

        <Text style={styles.meta}>Total tracked blocks: {totalBlocks}</Text>
      </View>
    </ScrollView>
  );
}

const styles = {
  scrollContent: {
    paddingBottom: 88,
  },
  container: {
    paddingTop: 8,
    gap: spacing.stackMd,
  },
  header: {
    gap: 6,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  metricCard: {
    gap: 6,
  },
  metricTitle: {
    ...typography.bodyLg,
    color: colors.primary,
    fontWeight: '600' as const,
  },
  metricBody: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  emptyStateAction: {
    marginTop: 8,
    alignSelf: 'flex-start' as const,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    ...typography.headlineMd,
  },
  stateGrid: {
    flexDirection: 'row' as const,
    gap: 8,
  },
  stateBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    paddingVertical: 10,
    gap: 2,
  },
  stateValue: {
    ...typography.bodyLg,
    color: colors.primary,
    fontWeight: '700' as const,
  },
  stateLabel: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6,
  },
  blockRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 12,
  },
  blockTitle: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
    fontWeight: '600' as const,
  },
  blockMeta: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  emptyRow: {
    paddingVertical: 16,
  },
  emptyRowText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  footerActions: {
    gap: 10,
  },
  secondaryAction: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    minHeight: 46,
  },
  secondaryActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  meta: {
    ...typography.caption,
    color: colors.outline,
    textAlign: 'center' as const,
  },
};
