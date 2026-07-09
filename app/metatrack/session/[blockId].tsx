import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const workTypes = ['Emotion', 'Body', 'Thought', 'Image', 'Situation', 'Person'] as const;
// Original Макротрек 2.0 recording, bit-identical to the source file — do not re-encode.
const metatrackAudio = require('@/assets/audio/metatrack.wav');
const FALLBACK_DURATION_SECONDS = 600;

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;
  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

export default function MetaTrackSessionScreen() {
  const router = useRouter();
  const { getBlockById } = useAppState();
  const { blockId, intensity } = useLocalSearchParams<{ blockId?: string; intensity?: string }>();
  const normalizedBlockId = blockId ?? 'unknown-block';
  const block = getBlockById(normalizedBlockId);
  const initialIntensity = Number(intensity ?? '8');
  const safeIntensity = Number.isFinite(initialIntensity)
    ? Math.max(1, Math.min(10, initialIntensity))
    : block?.intensityCurrent ?? 8;
  const [selectedType, setSelectedType] = useState<(typeof workTypes)[number]>('Emotion');
  const [progressTrackWidth, setProgressTrackWidth] = useState(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const hasNavigatedAfterFinish = useRef(false);

  const player = useAudioPlayer(metatrackAudio);
  const status = useAudioPlayerStatus(player);

  const totalDuration =
    Number.isFinite(status.duration) && status.duration > 0
      ? status.duration
      : FALLBACK_DURATION_SECONDS;
  const rawCurrentTime = status.currentTime ?? 0;
  const currentTime = Math.min(rawCurrentTime, totalDuration);
  const progressRatio = totalDuration > 0 ? currentTime / totalDuration : 0;
  const playerLabel = status.playing ? 'Pause' : 'Play';
  const safePause = useCallback(() => {
    try {
      player.pause();
    } catch {
      // Player can already be disposed during gesture-back unmount.
    }
  }, [player]);

  const goToResult = useCallback(
    (sessionSeconds: number) => {
      safePause();
      const nextHref =
        `/metatrack/result/session-${normalizedBlockId}-${Date.now()}?blockId=${normalizedBlockId}&before=${safeIntensity}&type=${encodeURIComponent(
          selectedType
        )}&sessionSeconds=${Math.max(0, Math.round(sessionSeconds))}` as Href;
      router.push(nextHref);
    },
    [normalizedBlockId, router, safeIntensity, safePause, selectedType]
  );

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    });
  }, []);

  useEffect(() => {
    if (!status.didJustFinish || hasNavigatedAfterFinish.current) {
      return;
    }
    hasNavigatedAfterFinish.current = true;
    goToResult(totalDuration);
  }, [goToResult, status.didJustFinish, totalDuration]);

  useEffect(() => {
    if (hasNavigatedAfterFinish.current || rawCurrentTime < totalDuration) {
      return;
    }
    hasNavigatedAfterFinish.current = true;
    safePause();
    goToResult(totalDuration);
  }, [goToResult, rawCurrentTime, safePause, totalDuration]);

  useEffect(() => {
    return () => {
      safePause();
    };
  }, [safePause]);

  const handlePlayPause = async () => {
    if (playbackError) {
      return;
    }
    try {
      if (status.didJustFinish) {
        await player.seekTo(0);
      }
      if (status.playing) {
        player.pause();
        return;
      }
      player.play();
    } catch {
      setPlaybackError('Audio could not be played. Please retry.');
    }
  };

  const handleSeek = (pressX: number) => {
    if (progressTrackWidth <= 0 || !status.isLoaded) {
      return;
    }
    const clampedX = Math.max(0, Math.min(progressTrackWidth, pressX));
    const nextTime = (clampedX / progressTrackWidth) * totalDuration;
    void player.seekTo(nextTime);
  };

  const retryAudio = () => {
    hasNavigatedAfterFinish.current = false;
    setPlaybackError(null);
    try {
      player.replace(metatrackAudio);
    } catch {
      setPlaybackError('Audio could not be played. Please retry.');
    }
  };

  const handleRepeat = async () => {
    hasNavigatedAfterFinish.current = false;
    try {
      await player.seekTo(0);
      player.play();
    } catch {
      setPlaybackError('Audio could not be played. Please retry.');
    }
  };

  const handleExit = useCallback(() => {
    safePause();
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/metatrack');
  }, [router, safePause]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>MetaTrack</Text>
          <Text style={styles.subtitle}>Stay with the feeling and let it soften.</Text>
        </View>

        <View style={styles.contextCard}>
          <Text style={styles.contextEyebrow}>Session context</Text>
          <Text style={styles.contextTitle}>{block?.title ?? 'MetaTrack Session'}</Text>
          <Text style={styles.contextMeta}>Intensity before session: {safeIntensity}/10</Text>
        </View>

        <View style={styles.typeCard}>
          <Text style={styles.sectionLabel}>Focus type</Text>
          <View style={styles.chipList}>
            {workTypes.map((item) => {
              const active = item === selectedType;
              return (
                <Pressable
                  key={item}
                  onPress={() => setSelectedType(item)}
                  style={[styles.typeChip, active ? styles.typeChipActive : null]}>
                  <Text style={[styles.typeChipText, active ? styles.typeChipTextActive : null]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.playerCard}>
          <Text style={styles.timerText}>
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </Text>
          <Text style={styles.timerHint}>Tap the line to seek through the session.</Text>
          <Pressable
            onLayout={(event) => setProgressTrackWidth(event.nativeEvent.layout.width)}
            onPress={(event) => handleSeek(event.nativeEvent.locationX)}
            style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(progressRatio * 100, 100)}%` }]} />
          </Pressable>
          <View style={styles.controlsRow}>
            <Pressable
              style={[styles.playButton, playbackError ? styles.playButtonDisabled : null]}
              onPress={handlePlayPause}
              disabled={Boolean(playbackError)}>
              <Text style={styles.playButtonText}>{playerLabel}</Text>
            </Pressable>
            <Pressable style={styles.repeatButton} onPress={handleRepeat}>
              <SymbolView name="arrow.triangle.2.circlepath" size={18} tintColor="#d5d9ec" />
            </Pressable>
          </View>
          {status.isBuffering ? <Text style={styles.playerHint}>Buffering audio...</Text> : null}
          <Text style={styles.guidance}>Enter the feeling. Connect attention. Let the block dissolve.</Text>
          {playbackError ? <Text style={styles.errorText}>{playbackError}</Text> : null}
          {playbackError ? (
            <Pressable style={styles.retryButton} onPress={retryAudio}>
              <Text style={styles.retryButtonText}>Retry audio</Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable style={styles.finishButton} onPress={() => goToResult(currentTime)}>
          <Text style={styles.finishButtonText}>Complete MetaTrack</Text>
        </Pressable>
        <View style={styles.footerActions}>
          <Pressable style={styles.cancelButton} onPress={handleExit}>
            <Text style={styles.cancelButtonText}>Leave session</Text>
          </Pressable>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = {
  screen: {
    flex: 1,
    backgroundColor: '#0f1221',
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 40,
    paddingHorizontal: spacing.marginMobile,
    width: '100%' as const,
    maxWidth: 1024,
    alignSelf: 'center' as const,
  },
  container: {
    gap: spacing.stackMd,
  },
  header: {
    alignItems: 'center' as const,
    gap: 8,
    paddingVertical: 4,
  },
  title: {
    ...typography.headlineLgMobile,
    fontSize: 32,
    lineHeight: 38,
    color: colors.gold,
    textAlign: 'center' as const,
  },
  subtitle: {
    ...typography.bodyMd,
    color: '#d8c27a',
    textAlign: 'center' as const,
    maxWidth: 300,
  },
  contextCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(184, 169, 201, 0.28)',
    backgroundColor: 'rgba(33, 37, 62, 0.72)',
    padding: 18,
    gap: 6,
  },
  contextEyebrow: {
    ...typography.caption,
    color: '#d8c27a',
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
  },
  contextTitle: {
    ...typography.bodyLg,
    color: colors.onPrimary,
    fontWeight: '600' as const,
  },
  contextMeta: {
    ...typography.bodyMd,
    color: '#d5d9ec',
  },
  typeCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.22)',
    backgroundColor: 'rgba(24, 27, 49, 0.55)',
    padding: 16,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: '#d8c27a',
    marginBottom: 8,
  },
  chipList: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  typeChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  typeChipActive: {
    borderColor: 'rgba(212, 175, 55, 0.5)',
    backgroundColor: 'rgba(212, 175, 55, 0.18)',
  },
  typeChipText: {
    ...typography.labelMd,
    color: '#d5d9ec',
  },
  typeChipTextActive: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },
  playerCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(184, 169, 201, 0.3)',
    backgroundColor: 'rgba(16, 18, 34, 0.88)',
    padding: 20,
    gap: 12,
  },
  timerText: {
    ...typography.bodyLg,
    color: colors.onPrimary,
    textAlign: 'center' as const,
    fontWeight: '600' as const,
  },
  timerHint: {
    ...typography.caption,
    color: '#aeb2c8',
    textAlign: 'center' as const,
    marginTop: -2,
  },
  progressTrack: {
    width: '100%' as const,
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(199, 197, 205, 0.35)',
    overflow: 'hidden' as const,
  },
  progressFill: {
    height: '100%' as const,
    borderRadius: 999,
    backgroundColor: colors.gold,
  },
  playButton: {
    alignSelf: 'center' as const,
    minWidth: 132,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.onPrimary,
    alignItems: 'center' as const,
  },
  playButtonDisabled: {
    opacity: 0.45,
  },
  playButtonText: {
    ...typography.labelMd,
    color: colors.primary,
  },
  controlsRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 10,
  },
  repeatButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.45)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  playerHint: {
    ...typography.caption,
    color: '#c7cbe2',
    textAlign: 'center' as const,
  },
  guidance: {
    ...typography.bodyMd,
    color: '#d5d9ec',
    lineHeight: 24,
    textAlign: 'center' as const,
  },
  errorText: {
    ...typography.bodyMd,
    color: '#ffb4ab',
    textAlign: 'center' as const,
  },
  retryButton: {
    alignSelf: 'center' as const,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.4)',
    backgroundColor: 'rgba(186, 26, 26, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryButtonText: {
    ...typography.labelMd,
    color: '#ffd9d4',
  },
  finishButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.45)',
    backgroundColor: 'rgba(212, 175, 55, 0.22)',
    alignItems: 'center' as const,
    paddingVertical: 12,
  },
  finishButtonText: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },
  cancelButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.45)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center' as const,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignSelf: 'center' as const,
  },
  cancelButtonText: {
    ...typography.labelMd,
    color: '#d5d9ec',
  },
  footerActions: {
    alignItems: 'center' as const,
  },
};
