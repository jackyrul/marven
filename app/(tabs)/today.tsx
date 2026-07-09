import { Link, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

type QuickAction = {
  label: string;
  iconName: SymbolName;
  iconBg: string;
  iconTint: string;
  href: Href;
};

type PlanItem = {
  title: string;
  duration: string;
  iconName: SymbolName;
  href: Href;
};

export default function TodayTabScreen() {
  const { currentIntention, activeBlock, blocks, sessions, journalEntries } = useAppState();
  const hasActiveBlock = Boolean(activeBlock);
  const activeBlockId = activeBlock?.id;
  const blockTitle = activeBlock?.title ?? 'No active blocks';
  const blockIntensity = activeBlock?.intensityCurrent ?? 0;
  const blocksCount = blocks.length;
  const journalCount = journalEntries.length;
  const practicesCount = sessions.length;

  const todayPlan = useMemo(() => {
    const metatrackDuration = activeBlock ? '10 min' : '5 min';
    return [
      {
        title: 'Morning Segmentation',
        duration: '3 min',
        iconName: 'sunrise.fill',
        href: '/practice/new-segment',
      },
      {
        title: 'MetaTrack Release',
        duration: metatrackDuration,
        iconName: 'waveform.path.ecg',
        href: '/practice/evening-release',
      },
      {
        title: 'Evening Workshop',
        duration: '15 min',
        iconName: 'moon.stars.fill',
        href: '/practice/evening-workshop',
      },
    ] satisfies PlanItem[];
  }, [activeBlock]);

  const todayStart = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now.getTime();
  }, []);
  const capturedToday = blocks.some((block) => block.createdAt >= todayStart);

  const quickActions = useMemo<QuickAction[]>(
    () => [
      {
        label: 'I feel bad',
        iconName: 'face.dashed',
        iconBg: '#ffe3df',
        iconTint: '#b42318',
        href: '/flow/emotional-support',
      },
      {
        label: 'New segment',
        iconName: 'plus.circle.fill',
        iconBg: '#e8ebff',
        iconTint: colors.primary,
        href: '/practice/new-segment',
      },
      {
        label: 'Release block',
        iconName: 'lock.open.fill',
        iconBg: '#eadff3',
        iconTint: '#5b4a6a',
        href: activeBlock ? (`/metatrack/session/${activeBlock.id}` as Href) : '/blocks',
      },
      {
        label: 'Workshop',
        iconName: 'moon.stars.fill',
        iconBg: '#ede8ff',
        iconTint: '#403b73',
        href: '/practice/evening-workshop',
      },
    ],
    [activeBlock]
  );

  return (
    <View style={etherealStyles.screen}>
      <View style={styles.auraTop} />
      <View style={styles.auraSide} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Conscious Life</Text>
          <Text style={styles.headerEyebrow}>Today</Text>
          <Text style={styles.subtitle}>Continue your conscious path.</Text>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Current Intention</Text>
          <Text style={styles.intentionText}>&quot;{currentIntention}&quot;</Text>
        </View>

        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <View key={action.label} style={styles.quickActionTile}>
              <Link href={action.href} asChild>
                <Pressable style={styles.quickActionCard}>
                  <View style={[styles.quickActionIconWrap, { backgroundColor: action.iconBg }]}>
                    <SymbolView name={action.iconName} size={16} tintColor={action.iconTint} />
                  </View>
                  <Text style={styles.quickActionLabel}>{action.label}</Text>
                </Pressable>
              </Link>
            </View>
          ))}
        </View>

        <View style={[etherealStyles.glassPanel, styles.activeBlockCard]}>
          <Text style={styles.sectionLabel}>Active Block</Text>
          <Text style={styles.blockTitle}>{blockTitle}</Text>
          <Text style={styles.blockMeta}>
            {hasActiveBlock
              ? `Intensity: ${blockIntensity}/10`
              : 'When something feels heavy, create a new block and release it with MetaTrack.'}
          </Text>
          <Link
            href={activeBlockId ? (`/metatrack/session/${activeBlockId}` as Href) : '/flow/emotional-support'}
            asChild>
            <Pressable style={[etherealStyles.buttonPrimary, styles.blockButton]}>
              <Text style={etherealStyles.buttonPrimaryText}>
                {hasActiveBlock ? 'Continue Release' : 'Create Block'}
              </Text>
            </Pressable>
          </Link>
        </View>

        {!capturedToday ? (
          <View style={[etherealStyles.glassPanel, styles.captureCard]}>
            <Text style={styles.blockMeta}>
              Did you notice any emotional charge today? Capturing it while it is fresh makes the
              evening release much easier.
            </Text>
            <Link href="/flow/emotional-support" asChild>
              <Pressable style={styles.planSecondaryAction}>
                <Text style={styles.planSecondaryActionText}>Capture a feeling</Text>
              </Pressable>
            </Link>
          </View>
        ) : null}

        <View style={[etherealStyles.glassPanel, styles.libraryCard]}>
          <Text style={styles.sectionLabel}>Program Library</Text>
          <Text style={styles.blockMeta}>
            Browse known programs by life sphere — money, relationships, health and more. Mark what
            resonates and release it.
          </Text>
          <Link href="/library" asChild>
            <Pressable style={styles.planSecondaryAction}>
              <Text style={styles.planSecondaryActionText}>Open library</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.planSection}>
          <Text style={styles.sectionTitle}>Today&apos;s Plan</Text>
          {todayPlan.map((item) => (
            <Link key={item.title} href={item.href} asChild>
              <Pressable style={[etherealStyles.glassPanel, styles.planItem]}>
                <View style={styles.planIconWrap}>
                  <SymbolView name={item.iconName} size={16} tintColor={colors.secondary} />
                </View>
                <View style={styles.planBody}>
                  <Text style={styles.planTitle}>{item.title}</Text>
                  <Text style={styles.planDuration}>{item.duration}</Text>
                </View>
              </Pressable>
            </Link>
          ))}
          <Link href="/practices" asChild>
            <Pressable style={styles.planSecondaryAction}>
              <Text style={styles.planSecondaryActionText}>Explore practices library</Text>
            </Pressable>
          </Link>
        </View>

        <View style={[etherealStyles.glassPanel, styles.summaryCard]}>
          <Text style={styles.sectionTitle}>Progress Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryValue}>{practicesCount}</Text>
              <Text style={styles.summaryLabel}>Practices</Text>
            </View>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryValue}>{blocksCount}</Text>
              <Text style={styles.summaryLabel}>Blocks</Text>
            </View>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryValue}>{journalCount}</Text>
              <Text style={styles.summaryLabel}>Journal</Text>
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
    </View>
  );
}

const styles = {
  auraTop: {
    position: 'absolute' as const,
    top: -120,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(184, 169, 201, 0.12)',
  },
  auraSide: {
    position: 'absolute' as const,
    top: 180,
    left: -120,
    width: 250,
    height: 250,
    borderRadius: 125,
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
  greeting: {
    ...typography.headlineLg,
    fontSize: 36,
    lineHeight: 42,
    textAlign: 'center' as const,
    alignSelf: 'stretch' as const,
  },
  headerEyebrow: {
    ...etherealStyles.sectionEyebrow,
    textAlign: 'center' as const,
    alignSelf: 'stretch' as const,
    marginBottom: 0,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.tertiary,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.1,
  },
  sectionTitle: {
    ...typography.headlineMd,
    fontSize: 30,
    lineHeight: 36,
  },
  intentionText: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '500' as const,
  },
  quickActionsGrid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'space-between' as const,
    marginTop: -2,
    rowGap: 10,
  },
  quickActionTile: {
    width: '48%' as const,
  },
  quickActionCard: {
    width: '100%' as const,
    minHeight: 104,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.35)',
    borderRadius: 18,
  },
  quickActionIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  quickActionLabel: {
    ...typography.bodyMd,
    color: colors.onSurface,
    fontWeight: '600' as const,
    textAlign: 'center' as const,
  },
  activeBlockCard: {
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(184, 169, 201, 0.6)',
  },
  blockTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '500' as const,
  },
  blockMeta: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  blockButton: {
    marginTop: 8,
    alignSelf: 'flex-start' as const,
  },
  captureCard: {
    gap: 6,
    borderColor: 'rgba(212, 175, 55, 0.35)',
  },
  libraryCard: {
    gap: 6,
  },
  planSection: {
    gap: 12,
  },
  planItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    paddingVertical: 14,
  },
  planIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: 'rgba(184, 169, 201, 0.16)',
  },
  planBody: {
    flexDirection: 'row' as const,
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 8,
  },
  planTitle: {
    ...typography.bodyMd,
    color: colors.onSurface,
    fontWeight: '600' as const,
    flex: 1,
  },
  planDuration: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  planSecondaryAction: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingVertical: 12,
    alignItems: 'center' as const,
  },
  planSecondaryActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  summaryCard: {
    gap: 12,
  },
  summaryGrid: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  summaryBox: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.25)',
    alignItems: 'center' as const,
    paddingVertical: 10,
    gap: 2,
  },
  summaryValue: {
    ...typography.bodyLg,
    color: colors.primary,
    fontWeight: '700' as const,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6,
  },
  progressAction: {
    marginTop: 4,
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
