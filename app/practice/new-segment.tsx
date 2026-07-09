import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const anchors = ['Calm', 'Focus', 'Openness', 'Trust', 'Steady energy', 'Clarity'] as const;

export default function NewSegmentIntentionScreen() {
  const router = useRouter();
  const { addJournalEntry } = useAppState();
  const [intentionText, setIntentionText] = useState('');
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);

  const canContinue = intentionText.trim().length > 0 || selectedAnchor !== null;

  const handleAnchorPress = (anchor: string) => {
    setSelectedAnchor((current) => (current === anchor ? null : anchor));
    if (!intentionText.trim()) {
      setIntentionText(`I choose ${anchor.toLowerCase()} for this next segment.`);
    }
  };

  const handleContinue = () => {
    if (!canContinue) {
      return;
    }
    const content =
      intentionText.trim() ||
      (selectedAnchor ? `I choose ${selectedAnchor.toLowerCase()} for this next segment.` : '');
    addJournalEntry({ kind: 'segment', content });
    router.push('/today');
  };

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>New Segment</Text>
          <Text style={styles.title}>Set the tone for the next part of your day.</Text>
          <Text style={styles.subtitle}>
            A short intention helps you enter this segment with more clarity and presence.
          </Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>Your segment intention</Text>
          <TextInput
            value={intentionText}
            onChangeText={setIntentionText}
            multiline
            placeholder="Example: I move through this segment with calm focus and one clear step at a time."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.textArea]}
            textAlignVertical="top"
          />
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>Quick anchors</Text>
          <Text style={styles.helperText}>
            Choose one if you want a gentle anchor for this segment.
          </Text>
          <View style={styles.chipList}>
            {anchors.map((anchor) => {
              const active = selectedAnchor === anchor;
              return (
                <Pressable
                  key={anchor}
                  onPress={() => handleAnchorPress(anchor)}
                  style={[styles.choiceChip, active ? styles.choiceChipActive : null]}>
                  <Text style={[styles.choiceChipText, active ? styles.choiceChipTextActive : null]}>
                    {anchor}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={handleContinue}
          disabled={!canContinue}
          style={[etherealStyles.buttonPrimary, !canContinue ? styles.disabledButton : null]}>
          <Text style={etherealStyles.buttonPrimaryText}>Save and return to Today</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  card: {
    gap: 10,
  },
  sectionLabel: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  helperText: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  textArea: {
    minHeight: 120,
  },
  chipList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
  disabledButton: {
    opacity: 0.45,
  },
});
