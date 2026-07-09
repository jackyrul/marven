import { Link, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { DEFAULT_INTENTION, useAppState } from '@/state/AppState';

const resultOptions = [
  'It dissolved',
  'It softened',
  'It changed into another emotion',
  'It is still strong',
] as const;

export default function MetaTrackResultScreen() {
  const router = useRouter();
  const {
    updateBlockResult,
    addSession,
    onboarding,
    completeOnboarding,
    currentIntention,
    setCurrentIntention,
  } = useAppState();
  const { sessionId, blockId, before, type, sessionSeconds } = useLocalSearchParams<{
    sessionId?: string;
    blockId?: string;
    before?: string;
    type?: string;
    sessionSeconds?: string;
  }>();
  const normalizedSessionId = sessionId ?? 'unknown-session';
  const beforeIntensityParsed = Number(before ?? '8');
  const beforeIntensity = Number.isFinite(beforeIntensityParsed)
    ? Math.max(1, Math.min(10, beforeIntensityParsed))
    : 8;
  const [afterIntensity, setAfterIntensity] = useState(Math.max(1, beforeIntensity - 5));
  const [selectedResult, setSelectedResult] = useState<(typeof resultOptions)[number]>('It softened');
  const focusType = typeof type === 'string' && type.length > 0 ? type : 'Emotion';
  const parsedSessionSeconds = Number(sessionSeconds ?? '0');
  const safeSessionSeconds = Number.isFinite(parsedSessionSeconds) ? Math.max(0, parsedSessionSeconds) : 0;

  // Mirrors updateBlockResult in AppState: intensity is the source of truth.
  const status = useMemo(() => {
    if (afterIntensity <= 1) return 'Released';
    if (
      afterIntensity < beforeIntensity ||
      selectedResult === 'It dissolved' ||
      selectedResult === 'It softened'
    ) {
      return 'Softened';
    }
    return 'Active';
  }, [afterIntensity, beforeIntensity, selectedResult]);

  const handleSelectResult = (option: (typeof resultOptions)[number]) => {
    setSelectedResult(option);
    if (option === 'It dissolved') {
      setAfterIntensity(1);
    }
  };

  const resolvedBlockId = blockId ?? normalizedSessionId.replace(/^session-/, '');

  // On the "I feel bad" onboarding path, /today only becomes routable after the
  // onboarding flag flips, so navigate in an effect once the store has updated.
  const pendingHomeNavigation = useRef(false);
  useEffect(() => {
    if (pendingHomeNavigation.current && onboarding.completed) {
      pendingHomeNavigation.current = false;
      router.replace('/today');
    }
  }, [onboarding.completed, router]);

  const handleSaveProgress = () => {
    const normalizedResult =
      selectedResult === 'It dissolved'
        ? 'dissolved'
        : selectedResult === 'It softened'
          ? 'softened'
          : selectedResult === 'It changed into another emotion'
            ? 'changed'
            : 'still_strong';

    const normalizedFocusType =
      focusType === 'Body' ||
      focusType === 'Thought' ||
      focusType === 'Image' ||
      focusType === 'Situation' ||
      focusType === 'Person'
        ? focusType
        : 'Emotion';

    addSession({
      id: normalizedSessionId,
      blockId: resolvedBlockId,
      beforeIntensity,
      afterIntensity,
      result: normalizedResult,
      focusType: normalizedFocusType,
      durationSeconds: safeSessionSeconds,
    });

    const updatedBlock = updateBlockResult({
      blockId: resolvedBlockId,
      afterIntensity,
      selectedResult,
    });

    if (!onboarding.completed) {
      // First MetaTrack result on the "I feel bad" path finishes onboarding.
      if (currentIntention === DEFAULT_INTENTION) {
        setCurrentIntention('I want to feel calm and safe in my body');
      }
      pendingHomeNavigation.current = true;
      completeOnboarding('release');
      return;
    }

    const nextStatus = updatedBlock?.status ?? status;
    router.push(`/blocks?status=${nextStatus}` as Href);
  };

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>MetaTrack result</Text>
          <Text style={styles.title}>What changed?</Text>
          <Text style={styles.subtitle}>Capture the shift while it is fresh and update your block state.</Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.sessionCard]}>
          <Text style={styles.sectionLabel}>Session context</Text>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Focus type</Text>
            <Text style={styles.metricValue}>{focusType}</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Session length</Text>
            <Text style={styles.metricValue}>
              {Math.floor(safeSessionSeconds / 60)}:{String(safeSessionSeconds % 60).padStart(2, '0')}
            </Text>
          </View>
        </View>

        <View style={[etherealStyles.glassPanel, styles.statusCard]}>
          <Text style={styles.sectionLabel}>Block Status</Text>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Before</Text>
            <Text style={styles.metricValue}>{beforeIntensity}/10</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>After</Text>
            <Text style={styles.metricValue}>{afterIntensity}/10</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Status</Text>
            <Text style={styles.statusValue}>{status}</Text>
          </View>
          <Text style={styles.shiftSummary}>
            {afterIntensity < beforeIntensity
              ? `Intensity decreased by ${beforeIntensity - afterIntensity} point${
                  beforeIntensity - afterIntensity === 1 ? '' : 's'
                }.`
              : 'Intensity did not decrease yet — this is okay, keep working gently.'}
          </Text>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>How strong is the emotion now?</Text>
          <View style={styles.intensityControls}>
            <Text style={styles.intensityHint}>1 (None)</Text>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setAfterIntensity((value) => Math.max(1, value - 1))}
                style={styles.stepButton}>
                <Text style={styles.stepButtonText}>-</Text>
              </Pressable>
              <Text style={styles.afterIntensityValue}>{afterIntensity}</Text>
              <Pressable
                onPress={() => setAfterIntensity((value) => Math.min(10, value + 1))}
                style={styles.stepButton}>
                <Text style={styles.stepButtonText}>+</Text>
              </Pressable>
            </View>
            <Text style={styles.intensityHint}>10 (Intense)</Text>
          </View>
        </View>

        <View style={styles.optionsSection}>
          <Text style={styles.sectionLabel}>Session outcome</Text>
          <View style={styles.optionsGrid}>
            {resultOptions.map((option) => {
              const active = option === selectedResult;
              return (
                <Pressable
                  key={option}
                  onPress={() => handleSelectResult(option)}
                  style={[styles.optionChip, active ? styles.optionChipActive : null]}>
                  <Text style={[styles.optionText, active ? styles.optionTextActive : null]}>{option}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Link href="/flow/emotional-support" asChild>
          <Pressable style={styles.secondaryAction}>
            <Text style={styles.secondaryActionText}>Create next block</Text>
          </Pressable>
        </Link>

        <Pressable style={etherealStyles.buttonPrimary} onPress={handleSaveProgress}>
          <Text style={etherealStyles.buttonPrimaryText}>Save progress</Text>
        </Pressable>

        <Link href={`/metatrack/session/repeat-${normalizedSessionId}?intensity=${afterIntensity}` as Href} asChild>
          <Pressable style={styles.secondaryAction}>
            <Text style={styles.secondaryActionText}>Repeat MetaTrack</Text>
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
  sessionCard: {
    gap: 8,
  },
  statusCard: {
    gap: 12,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  metricRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  metricLabel: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  metricValue: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
  },
  statusValue: {
    ...typography.bodyLg,
    color: colors.primary,
    fontWeight: '700' as const,
  },
  shiftSummary: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  intensityControls: {
    gap: 10,
  },
  intensityHint: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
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
  afterIntensityValue: {
    ...typography.headlineMd,
    minWidth: 28,
    textAlign: 'center' as const,
  },
  optionsSection: {
    gap: 8,
  },
  optionsGrid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
    marginTop: -4,
  },
  optionChip: {
    ...etherealStyles.chipInactive,
    minHeight: 36,
    justifyContent: 'center' as const,
  },
  optionChipActive: {
    ...etherealStyles.chipActive,
    borderColor: colors.lavender,
  },
  optionText: {
    ...etherealStyles.chipInactiveText,
  },
  optionTextActive: {
    ...etherealStyles.chipActiveText,
    color: colors.primary,
  },
  secondaryAction: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.18)',
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center' as const,
    paddingVertical: 11,
  },
  secondaryActionText: {
    ...typography.labelMd,
    color: colors.primary,
  },
};
