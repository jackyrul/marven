import { Link, useRouter, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

function startOfToday(): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}

export default function EveningReleaseScreen() {
  const router = useRouter();
  const { blocks } = useAppState();

  const todayStart = useMemo(() => startOfToday(), []);

  // Protocol: release what came up today, strongest first; older active blocks follow.
  const queue = useMemo(() => {
    const capturedToday = blocks.filter(
      (block) => block.createdAt >= todayStart && block.status !== 'Released'
    );
    const olderActive = blocks.filter(
      (block) => block.createdAt < todayStart && block.status === 'Active'
    );
    const byIntensity = (a: (typeof blocks)[number], b: (typeof blocks)[number]) =>
      b.intensityCurrent - a.intensityCurrent;
    return [...capturedToday.sort(byIntensity), ...olderActive.sort(byIntensity)];
  }, [blocks, todayStart]);

  const releasedToday = blocks.filter(
    (block) => block.status === 'Released' && block.updatedAt >= todayStart
  );

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>Evening Release</Text>
          <Text style={styles.title}>Clear what the day brought up.</Text>
          <Text style={styles.subtitle}>
            Work through the charged material one block at a time, starting with the strongest.
            Let each one soften fully before moving on.
          </Text>
        </View>

        {releasedToday.length > 0 ? (
          <View style={[etherealStyles.glassPanel, styles.doneCard]}>
            <Text style={styles.doneText}>
              {releasedToday.length} block{releasedToday.length === 1 ? '' : 's'} released today.
            </Text>
          </View>
        ) : null}

        {queue.length === 0 ? (
          <View style={[etherealStyles.glassPanel, styles.emptyCard]}>
            <Text style={styles.emptyTitle}>No charged material captured today.</Text>
            <Text style={styles.emptyText}>
              If something is still present in your body, you can capture it now and release it.
            </Text>
            <Link href="/flow/emotional-support" asChild>
              <Pressable style={etherealStyles.buttonPrimary}>
                <Text style={etherealStyles.buttonPrimaryText}>Capture a feeling</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <View style={styles.list}>
            {queue.map((block, index) => (
              <View key={block.id} style={[etherealStyles.glassPanel, styles.blockCard]}>
                <View style={styles.cardHeader}>
                  <Text style={styles.queueNumber}>{index + 1}</Text>
                  <View style={styles.cardBody}>
                    <Text style={styles.blockTitle}>{block.title}</Text>
                    <Text style={styles.blockMeta}>
                      Intensity {block.intensityCurrent}/10 · {block.status}
                    </Text>
                  </View>
                </View>
                <Pressable
                  style={[etherealStyles.buttonPrimary, styles.releaseButton]}
                  onPress={() =>
                    router.push(
                      `/metatrack/session/${block.id}?intensity=${block.intensityCurrent}` as Href
                    )
                  }>
                  <Text style={etherealStyles.buttonPrimaryText}>
                    {index === 0 ? 'Start with this one' : 'Release this block'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <Pressable style={styles.backAction} onPress={() => router.push('/today')}>
          <Text style={styles.backActionText}>Return to Today</Text>
        </Pressable>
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
    color: colors.primary,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  doneCard: {
    borderColor: 'rgba(122, 154, 122, 0.4)',
    backgroundColor: 'rgba(122, 154, 122, 0.1)',
  },
  doneText: {
    ...typography.bodyMd,
    color: '#4d6b4d',
    fontWeight: '600' as const,
  },
  emptyCard: {
    gap: 12,
  },
  emptyTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  emptyText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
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
    gap: 12,
  },
  queueNumber: {
    ...typography.headlineMd,
    color: colors.secondary,
    width: 28,
    textAlign: 'center' as const,
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  blockTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  blockMeta: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  releaseButton: {
    alignSelf: 'stretch' as const,
  },
  backAction: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.45)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    paddingVertical: 11,
  },
  backActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
};
