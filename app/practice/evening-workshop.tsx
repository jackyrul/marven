import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const shiftTags = [
  'Softer body',
  'Clearer mind',
  'More trust',
  'Less pressure',
  'Steadier breath',
  'More openness',
] as const;

export default function EveningWorkshopScreen() {
  const router = useRouter();
  const { addJournalEntry } = useAppState();
  const [whatFeltHeavy, setWhatFeltHeavy] = useState('');
  const [whatShifted, setWhatShifted] = useState('');
  const [whatYouChooseNext, setWhatYouChooseNext] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const canComplete = useMemo(
    () =>
      whatFeltHeavy.trim().length > 0 ||
      whatShifted.trim().length > 0 ||
      whatYouChooseNext.trim().length > 0,
    [whatFeltHeavy, whatShifted, whatYouChooseNext]
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    );
  };

  const handleComplete = () => {
    if (!canComplete) {
      return;
    }
    const sections = [
      whatFeltHeavy.trim() ? `Heavy today: ${whatFeltHeavy.trim()}` : null,
      whatShifted.trim() ? `What shifted: ${whatShifted.trim()}` : null,
      selectedTags.length > 0 ? `Shifts noticed: ${selectedTags.join(', ')}` : null,
      whatYouChooseNext.trim() ? `For tomorrow: ${whatYouChooseNext.trim()}` : null,
    ].filter(Boolean);
    addJournalEntry({ kind: 'workshop', content: sections.join('\n') });
    router.push('/today');
  };

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>Evening Workshop</Text>
          <Text style={styles.title}>Close the day by noticing what shifted.</Text>
          <Text style={styles.subtitle}>
            This is a short space to reflect, integrate, and carry a clear intention into tomorrow.
          </Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>What felt heavy today?</Text>
          <TextInput
            value={whatFeltHeavy}
            onChangeText={setWhatFeltHeavy}
            multiline
            placeholder="A few words are enough."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.textArea]}
            textAlignVertical="top"
          />
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>What shifted for you?</Text>
          <TextInput
            value={whatShifted}
            onChangeText={setWhatShifted}
            multiline
            placeholder="Notice any change in emotion, body, or perspective."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.textArea]}
            textAlignVertical="top"
          />
          <Text style={styles.helperText}>Optional quick tags</Text>
          <View style={styles.chipList}>
            {shiftTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.choiceChip, active ? styles.choiceChipActive : null]}>
                  <Text style={[styles.choiceChipText, active ? styles.choiceChipTextActive : null]}>
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>What do you choose for tomorrow?</Text>
          <TextInput
            value={whatYouChooseNext}
            onChangeText={setWhatYouChooseNext}
            multiline
            placeholder="Example: I choose to meet tomorrow with trust and steadiness."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.textArea]}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={handleComplete}
          disabled={!canComplete}
          style={[etherealStyles.buttonPrimary, !canComplete ? styles.disabledButton : null]}>
          <Text style={etherealStyles.buttonPrimaryText}>Complete workshop</Text>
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
    minHeight: 110,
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
