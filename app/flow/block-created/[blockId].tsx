import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

export default function BlockCreatedScreen() {
  const { getBlockById } = useAppState();
  const { blockId, emotion, body, intensity, thought } = useLocalSearchParams<{
    blockId?: string;
    emotion?: string;
    body?: string;
    intensity?: string;
    thought?: string;
  }>();

  const normalizedBlockId = blockId ?? 'unknown-block';
  const block = getBlockById(normalizedBlockId);
  const displayEmotion = block?.emotion ?? emotion ?? 'Anxiety';
  const displayBody = block?.body ?? body ?? 'Chest';
  const displayIntensity = String(block?.intensityCurrent ?? intensity ?? '8');
  const displayThought = (block?.thought ?? thought ?? '').trim();

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={styles.title}>Active block</Text>
          <Text style={styles.subtitle}>You named it. Now let&apos;s work with it gently.</Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.detailsCard]}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Emotion</Text>
            <Text style={styles.detailValue}>{displayEmotion}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Intensity</Text>
            <Text style={styles.detailValue}>{displayIntensity}/10</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Body</Text>
            <Text style={styles.detailValue}>{displayBody}</Text>
          </View>
          {displayThought ? (
            <View style={styles.quoteWrap}>
              <Text style={styles.detailLabel}>Thought</Text>
              <Text style={styles.quoteText}>&quot;{displayThought}&quot;</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.guidance}>
          Start a MetaTrack session and place your attention on the feeling.
        </Text>

        <Link
          href={
            `/metatrack/session/${normalizedBlockId}?emotion=${encodeURIComponent(
              displayEmotion
            )}&intensity=${displayIntensity}&body=${encodeURIComponent(displayBody)}&thought=${encodeURIComponent(
              displayThought
            )}` as Href
          }
          asChild>
          <Pressable style={etherealStyles.buttonPrimary}>
            <Text style={etherealStyles.buttonPrimaryText}>Start MetaTrack</Text>
          </Pressable>
        </Link>

        <Link href="/today" asChild>
          <Pressable style={styles.saveForLaterButton}>
            <Text style={styles.saveForLaterText}>Save for later</Text>
          </Pressable>
        </Link>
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
  detailsCard: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    gap: 8,
  },
  detailLabel: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  detailValue: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  quoteWrap: {
    marginTop: 8,
    gap: 6,
  },
  quoteText: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    fontStyle: 'italic' as const,
  },
  guidance: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  saveForLaterButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.18)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    paddingVertical: 11,
  },
  saveForLaterText: {
    ...typography.labelMd,
    color: colors.primary,
  },
};
