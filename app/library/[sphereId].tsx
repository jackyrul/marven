import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { getSphereById, makeProgramId } from '@/constants/programLibrary';
import { useAppState, type Block } from '@/state/AppState';

type Row = {
  programId: string;
  text: string;
  block: Block | undefined;
};

export default function LibrarySphereScreen() {
  const router = useRouter();
  const { sphereId } = useLocalSearchParams<{ sphereId?: string }>();
  const { blocks, createBlock } = useAppState();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [intensity, setIntensity] = useState(6);

  const sphere = getSphereById(sphereId ?? '');

  const rows = useMemo<Row[]>(() => {
    if (!sphere) {
      return [];
    }
    const blockByProgramId = new Map(
      blocks
        .filter((block) => block.libraryProgramId)
        .map((block) => [block.libraryProgramId as string, block])
    );
    return sphere.programs.map((text, index) => {
      const programId = makeProgramId(sphere.id, index);
      return { programId, text, block: blockByProgramId.get(programId) };
    });
  }, [sphere, blocks]);

  const releasedCount = rows.filter((row) => row.block?.status === 'Released').length;
  const markedCount = rows.filter((row) => row.block).length;

  if (!sphere) {
    return (
      <View style={[etherealStyles.screen, styles.missingWrap]}>
        <Text style={styles.missingText}>This sphere does not exist.</Text>
        <Pressable style={etherealStyles.buttonPrimary} onPress={() => router.replace('/library')}>
          <Text style={etherealStyles.buttonPrimaryText}>Back to library</Text>
        </Pressable>
      </View>
    );
  }

  const handleToggle = (programId: string) => {
    setExpandedId((current) => (current === programId ? null : programId));
    setIntensity(6);
  };

  const handleCreate = (row: Row, startSession: boolean) => {
    const block = createBlock({
      title: row.text,
      emotion: 'Inner program',
      body: 'Whole body',
      thought: row.text,
      intensity,
      source: 'library',
      libraryProgramId: row.programId,
    });
    setExpandedId(null);
    if (startSession) {
      router.push(`/metatrack/session/${block.id}?intensity=${intensity}` as Href);
    }
  };

  const renderRow = ({ item }: { item: Row }) => {
    const expanded = expandedId === item.programId;
    const status = item.block?.status;

    return (
      <View style={[etherealStyles.glassPanel, styles.programCard]}>
        <Pressable
          onPress={() =>
            item.block
              ? router.push(`/blocks/${item.block.id}` as Href)
              : handleToggle(item.programId)
          }
          style={styles.programRow}>
          <Text style={styles.programText}>{item.text}</Text>
          {status ? (
            <View style={[styles.statusBadge, status === 'Released' ? styles.statusBadgeReleased : null]}>
              <Text
                style={[styles.statusBadgeText, status === 'Released' ? styles.statusBadgeTextReleased : null]}>
                {status}
              </Text>
            </View>
          ) : (
            <Text style={styles.markHint}>{expanded ? '—' : '+'}</Text>
          )}
        </Pressable>

        {expanded && !item.block ? (
          <View style={styles.expandedPanel}>
            <Text style={styles.expandedLabel}>How strongly does it resonate right now?</Text>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setIntensity((value) => Math.max(1, value - 1))}
                style={styles.stepButton}>
                <Text style={styles.stepButtonText}>-</Text>
              </Pressable>
              <Text style={styles.intensityValue}>{intensity}/10</Text>
              <Pressable
                onPress={() => setIntensity((value) => Math.min(10, value + 1))}
                style={styles.stepButton}>
                <Text style={styles.stepButtonText}>+</Text>
              </Pressable>
            </View>
            <View style={styles.expandedActions}>
              <Pressable style={styles.saveAction} onPress={() => handleCreate(item, false)}>
                <Text style={styles.saveActionText}>Save block</Text>
              </Pressable>
              <Pressable style={styles.releaseAction} onPress={() => handleCreate(item, true)}>
                <Text style={styles.releaseActionText}>Start MetaTrack</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <FlatList
      style={etherealStyles.screen}
      contentContainerStyle={styles.scrollContent}
      data={rows}
      keyExtractor={(item) => item.programId}
      renderItem={renderRow}
      initialNumToRender={16}
      windowSize={8}
      ListHeaderComponent={
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backLink}>
            <Text style={styles.backLinkText}>‹ Library</Text>
          </Pressable>
          <Text style={styles.title}>{sphere.title}</Text>
          <Text style={styles.subtitle}>{sphere.tagline}</Text>
          <Text style={styles.progressLine}>
            {sphere.programs.length} programs
            {markedCount > 0 ? ` · ${releasedCount} released · ${markedCount - releasedCount} in work` : ''}
          </Text>
          <Text style={styles.helper}>
            Tap a line if it feels charged. Marked programs become blocks you can release with
            MetaTrack.
          </Text>
        </View>
      }
    />
  );
}

const styles = {
  scrollContent: {
    paddingBottom: 88,
    paddingHorizontal: spacing.marginMobile,
    width: '100%' as const,
    maxWidth: 1024,
    alignSelf: 'center' as const,
    gap: 10,
  },
  header: {
    gap: 8,
    paddingTop: 8,
    paddingBottom: 6,
  },
  backLink: {
    alignSelf: 'flex-start' as const,
  },
  backLinkText: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  progressLine: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600' as const,
  },
  helper: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  missingWrap: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 16,
    padding: 24,
  },
  missingText: {
    ...typography.bodyLg,
    color: colors.onSurfaceVariant,
  },
  programCard: {
    padding: 14,
    gap: 0,
  },
  programRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 10,
  },
  programText: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  markHint: {
    ...typography.headlineMd,
    color: colors.secondary,
    lineHeight: 26,
  },
  statusBadge: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(184, 169, 201, 0.5)',
    backgroundColor: 'rgba(184, 169, 201, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusBadgeReleased: {
    borderColor: 'rgba(122, 154, 122, 0.5)',
    backgroundColor: 'rgba(122, 154, 122, 0.14)',
  },
  statusBadgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600' as const,
  },
  statusBadgeTextReleased: {
    color: '#4d6b4d',
  },
  expandedPanel: {
    marginTop: 12,
    gap: 10,
  },
  expandedLabel: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  stepper: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 16,
  },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: colors.surfaceContainer,
  },
  stepButtonText: {
    ...typography.headlineMd,
    lineHeight: 28,
    color: colors.primary,
  },
  intensityValue: {
    ...typography.bodyLg,
    fontWeight: '600' as const,
    color: colors.onSurface,
    minWidth: 52,
    textAlign: 'center' as const,
  },
  expandedActions: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  saveAction: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.18)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    paddingVertical: 11,
  },
  saveActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  releaseAction: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center' as const,
    paddingVertical: 11,
  },
  releaseActionText: {
    ...typography.labelMd,
    color: '#ffffff',
  },
};
