import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

export default function BlockDetailScreen() {
  const { blockId } = useLocalSearchParams<{ blockId?: string }>();
  const { getBlockById, getSessionsByBlockId } = useAppState();

  const resolvedBlockId = blockId ?? '';
  const block = getBlockById(resolvedBlockId);
  const sessions = resolvedBlockId ? getSessionsByBlockId(resolvedBlockId) : [];

  if (!block) {
    return (
      <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
          <View style={etherealStyles.glassPanel}>
            <Text style={styles.title}>Block not found</Text>
            <Text style={styles.body}>This block may have been released or removed from your history.</Text>
            <Link href="/blocks" asChild>
              <Pressable style={styles.secondaryAction}>
                <Text style={styles.secondaryActionText}>Back to Blocks</Text>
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
          <Text style={etherealStyles.sectionEyebrow}>Block detail</Text>
          <Text style={styles.title}>{block.title}</Text>
          <Text style={styles.body}>A full view of this block and its MetaTrack history.</Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.section]}>
          <View style={styles.row}>
            <Text style={styles.label}>Emotion</Text>
            <Text style={styles.value}>{block.emotion}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Body</Text>
            <Text style={styles.value}>{block.body}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Thought</Text>
            <Text style={[styles.value, styles.valueWide]}>{block.thought}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Intensity</Text>
            <Text style={styles.value}>
              {block.intensityInitial} {'->'} {block.intensityCurrent}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <Text style={styles.value}>{block.status}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Linked Intention</Text>
            <Text style={[styles.value, styles.valueWide]}>{block.linkedDesire}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Timeline</Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.timelineCard]}>
          <Text style={styles.timelineEventTitle}>Block created</Text>
          <Text style={styles.timelineMeta}>{formatDate(block.createdAt)}</Text>
          <Text style={styles.timelineBody}>
            Started at intensity {block.intensityInitial}/10 with status Active.
          </Text>
        </View>

        {sessions.length === 0 ? (
          <View style={[etherealStyles.glassPanel, styles.timelineCard]}>
            <Text style={styles.timelineEventTitle}>No MetaTrack sessions yet</Text>
            <Text style={styles.timelineBody}>
              When you complete a MetaTrack session, the changes will appear here.
            </Text>
          </View>
        ) : (
          sessions.map((session) => (
            <View key={session.id} style={[etherealStyles.glassPanel, styles.timelineCard]}>
              <Text style={styles.timelineEventTitle}>MetaTrack session</Text>
              <Text style={styles.timelineMeta}>{formatDate(session.createdAt)}</Text>
              <Text style={styles.timelineBody}>
                {session.beforeIntensity} {'->'} {session.afterIntensity} • {session.result} •{' '}
                {session.durationSeconds}s • {session.focusType}
              </Text>
            </View>
          ))
        )}

        <View style={[etherealStyles.glassPanel, styles.timelineCard]}>
          <Text style={styles.timelineEventTitle}>Last update</Text>
          <Text style={styles.timelineMeta}>{formatDate(block.updatedAt)}</Text>
          <Text style={styles.timelineBody}>Current status: {block.status}.</Text>
        </View>

        <View style={styles.actions}>
          <Link href={`/metatrack/session/${block.id}` as Href} asChild>
            <Pressable style={etherealStyles.buttonPrimary}>
              <Text style={etherealStyles.buttonPrimaryText}>Continue Release</Text>
            </Pressable>
          </Link>
          <Link href="/blocks" asChild>
            <Pressable style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>Back to Blocks</Text>
            </Pressable>
          </Link>
        </View>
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
    gap: 8,
  },
  title: {
    ...typography.headlineLgMobile,
    color: colors.primary,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    marginTop: 2,
  },
  sectionTitle: {
    ...typography.headlineMd,
    color: colors.primary,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    justifyContent: 'space-between' as const,
    gap: 10,
  },
  label: {
    ...typography.labelMd,
    color: colors.secondary,
    minWidth: 120,
  },
  value: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
    textAlign: 'right' as const,
  },
  valueWide: {
    textAlign: 'left' as const,
  },
  timelineCard: {
    gap: 6,
  },
  timelineEventTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  timelineMeta: {
    ...typography.caption,
    color: colors.outline,
  },
  timelineBody: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  actions: {
    gap: 10,
  },
  secondaryAction: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.2)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    paddingVertical: 11,
  },
  secondaryActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
};
