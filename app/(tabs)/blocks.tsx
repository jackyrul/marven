import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState, type BlockStatus } from '@/state/AppState';

const statusTabs: BlockStatus[] = ['Active', 'Softened', 'Released'];

export default function BlocksTabScreen() {
  const { blocks } = useAppState();
  const { status } = useLocalSearchParams<{
    status?: string;
  }>();
  const [selectedStatus, setSelectedStatus] = useState<BlockStatus>('Active');

  useEffect(() => {
    if (status === 'Active' || status === 'Softened' || status === 'Released') {
      setSelectedStatus(status);
    }
  }, [status]);

  const mergedBlocks = useMemo(() => blocks, [blocks]);

  const visibleBlocks = useMemo(
    () =>
      mergedBlocks
        .filter((item) => item.status === selectedStatus)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [mergedBlocks, selectedStatus]
  );

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Blocks</Text>
          <View style={styles.headerActions}>
            <Link href="/library" asChild>
              <Pressable style={styles.libraryButton}>
                <Text style={styles.libraryButtonText}>Library</Text>
              </Pressable>
            </Link>
            <Link href="/flow/emotional-support" asChild>
              <Pressable style={styles.addButton}>
                <Text style={styles.addButtonText}>Add block</Text>
              </Pressable>
            </Link>
          </View>
        </View>

        <View style={styles.tabsRow}>
          {statusTabs.map((tab) => {
            const active = selectedStatus === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setSelectedStatus(tab)}
                style={[styles.tabChip, active ? styles.tabChipActive : null]}>
                <Text style={[styles.tabChipText, active ? styles.tabChipTextActive : null]} numberOfLines={1}>
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.list}>
          {visibleBlocks.length === 0 ? (
            <View style={etherealStyles.glassPanel}>
              <Text style={styles.emptyText}>No blocks in this state yet. You can create one whenever you need support.</Text>
              <Text style={styles.emptyHint}>
                Add a block from a current feeling and return here after your MetaTrack session.
              </Text>
              <Link href="/flow/emotional-support" asChild>
                <Pressable style={styles.emptyCta}>
                  <Text style={styles.emptyCtaText}>Create a block</Text>
                </Pressable>
              </Link>
            </View>
          ) : (
            visibleBlocks.map((block) => (
              <View key={block.id} style={[etherealStyles.glassPanel, styles.blockCard]}>
                <View style={styles.cardHeader}>
                  <Text style={styles.blockTitle}>{block.title}</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusBadgeText}>{block.status}</Text>
                  </View>
                </View>

                <View style={styles.intensityRow}>
                  <Text style={styles.intensityLabel}>Intensity</Text>
                  <Text style={styles.intensityValue}>
                    {block.intensityInitial !== block.intensityCurrent
                      ? `${block.intensityInitial} -> ${block.intensityCurrent}`
                      : `Current ${block.intensityCurrent}`}
                  </Text>
                </View>

                <View style={styles.linkedWrap}>
                  <Text style={styles.linkedLabel}>Linked Intention</Text>
                  <Text style={styles.linkedText}>&quot;{block.linkedDesire}&quot;</Text>
                </View>

                <View style={styles.actionsRow}>
                  <Link href={`/blocks/${block.id}` as Href} asChild>
                    <Pressable style={styles.detailAction}>
                      <Text style={styles.detailActionText}>View history</Text>
                    </Pressable>
                  </Link>
                  <Link href={`/metatrack/session/${block.id}` as Href} asChild>
                    <Pressable style={styles.releaseAction}>
                      <Text style={styles.releaseActionText}>Open MetaTrack</Text>
                    </Pressable>
                  </Link>
                </View>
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
    paddingBottom: 104,
  },
  container: {
    paddingTop: 8,
    gap: spacing.stackMd,
  },
  headerRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    gap: 12,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  headerActions: {
    flexDirection: 'row' as const,
    gap: 8,
  },
  addButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.surfaceContainerLowest,
  },
  addButtonText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  libraryButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(184, 169, 201, 0.5)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(184, 169, 201, 0.14)',
  },
  libraryButtonText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  tabsRow: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  tabChip: {
    ...etherealStyles.chipInactive,
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 10,
    paddingVertical: 10,
    minHeight: 42,
  },
  tabChipActive: {
    ...etherealStyles.chipActive,
    borderColor: colors.lavender,
  },
  tabChipText: {
    ...etherealStyles.chipInactiveText,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  tabChipTextActive: {
    ...etherealStyles.chipActiveText,
    color: colors.primary,
  },
  list: {
    gap: 12,
  },
  blockCard: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 8,
  },
  blockTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    flex: 1,
    fontWeight: '600' as const,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
  },
  statusBadgeText: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    fontWeight: '600' as const,
  },
  intensityRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  intensityLabel: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  intensityValue: {
    ...typography.bodyMd,
    color: colors.primary,
    fontWeight: '600' as const,
  },
  linkedWrap: {
    gap: 4,
  },
  linkedLabel: {
    ...typography.caption,
    color: colors.outline,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
  linkedText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  releaseAction: {
    alignSelf: 'flex-start' as const,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  releaseActionText: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },
  actionsRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    flexWrap: 'wrap' as const,
  },
  detailAction: {
    alignSelf: 'flex-start' as const,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.22)',
    backgroundColor: colors.surfaceContainerLowest,
  },
  detailActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  emptyText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  emptyHint: {
    ...typography.caption,
    color: colors.outline,
    marginTop: 4,
  },
  emptyCta: {
    marginTop: 12,
    alignSelf: 'flex-start' as const,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.22)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  emptyCtaText: {
    ...typography.labelMd,
    color: colors.primary,
  },
};
