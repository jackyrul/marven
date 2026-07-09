import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const emotions = [
  'Anxious',
  'Angry',
  'Sad',
  'Afraid',
  'Guilty',
  'Ashamed',
  'Empty',
  'Resistant',
  'Overwhelmed',
  "I don't know",
] as const;

const bodyLocations = [
  'Chest',
  'Throat',
  'Stomach',
  'Head',
  'Shoulders',
  'Whole body',
  'Not sure',
] as const;

export default function EmotionalSupportFlowScreen() {
  const router = useRouter();
  const { createBlock: createStoreBlock, currentIntention } = useAppState();
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [eventContext, setEventContext] = useState('');
  const [selectedBodyLocation, setSelectedBodyLocation] = useState<string | null>(null);
  const [intensity, setIntensity] = useState(5);

  const canCreateBlock = useMemo(
    () => Boolean(selectedEmotion && selectedBodyLocation),
    [selectedEmotion, selectedBodyLocation]
  );

  const handleCreateBlock = () => {
    if (!canCreateBlock) return;
    const nextBlock = createStoreBlock({
      emotion: selectedEmotion ?? 'Anxious',
      body: selectedBodyLocation ?? 'Chest',
      thought: eventContext,
      intensity,
      linkedDesire: currentIntention,
    });
    router.push(
      `/flow/block-created/${nextBlock.id}` as Href
    );
  };

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={styles.title}>What feels heavy right now?</Text>
          <Text style={styles.subtitle}>Name the emotion. We&apos;ll work with it gently.</Text>
        </View>

        <View style={styles.chipList}>
          {emotions.map((emotion) => {
            const active = selectedEmotion === emotion;
            return (
              <Pressable
                key={emotion}
                onPress={() => setSelectedEmotion(emotion)}
                style={[styles.choiceChip, active ? styles.choiceChipActive : null]}>
                <Text style={[styles.choiceChipText, active ? styles.choiceChipTextActive : null]}>
                  {emotion}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>What happened?</Text>
          <TextInput
            value={eventContext}
            onChangeText={setEventContext}
            multiline
            placeholder="Write a few words about the moment..."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.textArea]}
          />
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>Where do you feel it in your body?</Text>
          <View style={styles.chipList}>
            {bodyLocations.map((location) => {
              const active = selectedBodyLocation === location;
              return (
                <Pressable
                  key={location}
                  onPress={() => setSelectedBodyLocation(location)}
                  style={[styles.choiceChip, active ? styles.choiceChipActive : null]}>
                  <Text style={[styles.choiceChipText, active ? styles.choiceChipTextActive : null]}>
                    {location}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={etherealStyles.glassPanel}>
          <Text style={styles.sectionLabel}>How strong is it now? {intensity}</Text>
          <View style={styles.intensityRow}>
            <Text style={styles.intensityHint}>1 (Whisper)</Text>
            <View style={styles.intensityControls}>
              <Pressable
                onPress={() => setIntensity((value) => Math.max(1, value - 1))}
                style={styles.stepButton}>
                <Text style={styles.stepButtonText}>-</Text>
              </Pressable>
              <Text style={styles.intensityValue}>{intensity}</Text>
              <Pressable
                onPress={() => setIntensity((value) => Math.min(10, value + 1))}
                style={styles.stepButton}>
                <Text style={styles.stepButtonText}>+</Text>
              </Pressable>
            </View>
            <Text style={styles.intensityHint}>10 (Overwhelming)</Text>
          </View>
        </View>

        <Pressable
          disabled={!canCreateBlock}
          onPress={handleCreateBlock}
          style={[etherealStyles.buttonPrimary, !canCreateBlock ? styles.disabledButton : null]}>
          <Text style={etherealStyles.buttonPrimaryText}>Create block</Text>
        </Pressable>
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
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.secondary,
    marginBottom: 8,
  },
  chipList: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  choiceChip: {
    ...etherealStyles.chipInactive,
  },
  choiceChipActive: {
    ...etherealStyles.chipActive,
    borderColor: colors.lavender,
  },
  choiceChipText: {
    ...etherealStyles.chipInactiveText,
  },
  choiceChipTextActive: {
    ...etherealStyles.chipActiveText,
    color: colors.primary,
  },
  textArea: {
    minHeight: 112,
    textAlignVertical: 'top' as const,
  },
  intensityRow: {
    gap: 12,
  },
  intensityHint: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  intensityControls: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 16,
  },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  stepButtonText: {
    ...typography.headlineMd,
    lineHeight: 28,
    color: colors.primary,
  },
  intensityValue: {
    ...typography.headlineMd,
    minWidth: 28,
    textAlign: 'center' as const,
  },
  disabledButton: {
    opacity: 0.45,
  },
};
