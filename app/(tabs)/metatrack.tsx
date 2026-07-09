import { Link, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const workTypes = ['Emotion', 'Body', 'Thought', 'Image', 'Situation', 'Person'] as const;

export default function MetaTrackTabScreen() {
  const { activeBlock, blocks } = useAppState();
  const blockForSession = activeBlock ?? blocks[0] ?? null;
  const sessionHref = `/metatrack/session/${blockForSession?.id ?? 'demo-block'}?intensity=${
    blockForSession?.intensityCurrent ?? 8
  }` as Href;
  const latestResultBlock =
    [...blocks]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .find((item) => item.status === 'Softened' || item.status === 'Released') ?? null;
  const latestResultHref = latestResultBlock
    ? (`/metatrack/result/session-${latestResultBlock.id}?blockId=${latestResultBlock.id}&before=${latestResultBlock.intensityInitial}` as Href)
    : ('/blocks' as Href);

  return (
    <View style={etherealStyles.screen}>
      <View style={styles.auraTop} />
      <View style={styles.auraSide} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
          <View style={styles.header}>
            <View style={styles.notePill}>
              <Text style={styles.notePillText}>Focus and release</Text>
            </View>
          <Text style={styles.title}>MetaTrack</Text>
          <Text style={styles.subtitle}>Enter the feeling. Connect attention. Let the block dissolve.</Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.activeCard]}>
          <Text style={styles.sectionLabel}>What are you working with?</Text>
          <Text style={styles.blockTitle}>{blockForSession?.title ?? 'No active block selected'}</Text>
          <Text style={styles.blockMeta}>Intensity {blockForSession?.intensityCurrent ?? 8}/10</Text>

          <View style={styles.typesRow}>
            {workTypes.map((item) => (
              <View key={item} style={styles.typeChip}>
                <SymbolView name="dot.radiowaves.left.and.right" size={12} tintColor={colors.secondary} />
                <Text style={styles.typeChipText}>{item}</Text>
              </View>
            ))}
          </View>

          <Link href={sessionHref} asChild>
            <Pressable style={[etherealStyles.buttonPrimary, styles.primaryAction]}>
              <Text style={etherealStyles.buttonPrimaryText}>Open session</Text>
            </Pressable>
          </Link>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Quick actions</Text>

          <Link href={sessionHref} asChild>
            <Pressable style={styles.secondaryAction}>
              <SymbolView name="play.circle.fill" size={16} tintColor={colors.primary} />
              <Text style={styles.secondaryActionText}>Continue MetaTrack</Text>
            </Pressable>
          </Link>

          <Link href="/blocks" asChild>
            <Pressable style={styles.secondaryAction}>
              <SymbolView name="square.stack.3d.up.fill" size={16} tintColor={colors.primary} />
              <Text style={styles.secondaryActionText}>Open Blocks</Text>
            </Pressable>
          </Link>

          <Link href="/progress" asChild>
            <Pressable style={styles.secondaryAction}>
              <SymbolView name="chart.line.uptrend.xyaxis" size={16} tintColor={colors.primary} />
              <Text style={styles.secondaryActionText}>View progress</Text>
            </Pressable>
          </Link>

          <Link href={latestResultHref} asChild>
            <Pressable style={styles.secondaryAction}>
              <SymbolView name="checkmark.seal.fill" size={16} tintColor={colors.primary} />
              <Text style={styles.secondaryActionText}>
                {latestResultBlock ? 'View latest result' : 'No saved result yet'}
              </Text>
            </Pressable>
          </Link>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = {
  auraTop: {
    position: 'absolute' as const,
    top: -110,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(184, 169, 201, 0.13)',
  },
  auraSide: {
    position: 'absolute' as const,
    top: 210,
    left: -120,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
  },
  scrollContent: {
    paddingBottom: 104,
  },
  container: {
    paddingTop: 8,
    gap: spacing.stackMd,
  },
  header: {
    gap: 6,
  },
  notePill: {
    alignSelf: 'flex-start' as const,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(212, 175, 55, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.35)',
  },
  notePillText: {
    ...typography.caption,
    color: colors.tertiary,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
    fontWeight: '600' as const,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.tertiary,
    marginBottom: 10,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
  activeCard: {
    gap: 10,
  },
  blockTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  blockMeta: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  typesRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
    marginTop: 4,
  },
  typeChip: {
    ...etherealStyles.chipInactive,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  typeChipText: {
    ...etherealStyles.chipInactiveText,
  },
  primaryAction: {
    marginTop: 10,
  },
  secondaryAction: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginTop: 10,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
  },
  secondaryActionText: {
    ...typography.bodyMd,
    color: colors.primary,
    fontWeight: '600' as const,
  },
};
