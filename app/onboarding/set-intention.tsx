import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

const anchorOptions = [
  'I want to know what I truly want',
  'I want to feel safe in my body',
  'I want to release resistance',
  'I want to allow myself to receive',
  'I want to create from ease',
  'I want to trust my path',
] as const;

export default function SetIntentionScreen() {
  const router = useRouter();
  const { setCurrentIntention } = useAppState();
  const { path } = useLocalSearchParams<{ path?: string }>();
  const [intentionInput, setIntentionInput] = useState('');
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);

  const resolvedIntention = useMemo(() => {
    const trimmed = intentionInput.trim();
    if (trimmed.length > 0) return trimmed;
    return selectedAnchor;
  }, [intentionInput, selectedAnchor]);

  const canContinue = Boolean(resolvedIntention);

  const handleSaveIntention = () => {
    if (!resolvedIntention) return;
    setCurrentIntention(resolvedIntention);
    const encodedIntention = encodeURIComponent(resolvedIntention);
    const flowPath = typeof path === 'string' && path.length > 0 ? path : 'clear';
    router.push(`/onboarding/your-plan?path=${flowPath}&intention=${encodedIntention}` as Href);
  };

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={styles.title}>Set your first intention</Text>
          <Text style={styles.subtitle}>
            Your intention becomes the direction for today&apos;s practice.
          </Text>
        </View>

        <View style={styles.inputWrap}>
          <Text style={styles.inputLabel}>Write your intention</Text>
          <TextInput
            value={intentionInput}
            onChangeText={(value) => {
              setIntentionInput(value);
              if (value.trim().length > 0) {
                setSelectedAnchor(null);
              }
            }}
            placeholder="I want to..."
            placeholderTextColor={colors.outline}
            multiline
            style={[etherealStyles.input, styles.input]}
          />
        </View>

        <View style={styles.anchorSection}>
          <Text style={styles.anchorTitle}>Or choose an anchor</Text>
          <View style={styles.anchorList}>
            {anchorOptions.map((anchor) => {
              const isActive = selectedAnchor === anchor && intentionInput.trim().length === 0;
              return (
                <Pressable
                  key={anchor}
                  onPress={() => {
                    setIntentionInput('');
                    setSelectedAnchor(anchor);
                  }}
                  style={[styles.anchorChip, isActive ? styles.anchorChipActive : null]}>
                  <Text style={[styles.anchorChipText, isActive ? styles.anchorChipTextActive : null]}>
                    {anchor}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={styles.guidance}>
          Be specific enough to feel direction, but gentle enough to stay relaxed.
        </Text>

        <Pressable
          onPress={handleSaveIntention}
          disabled={!canContinue}
          style={[etherealStyles.buttonPrimary, !canContinue ? styles.disabledButton : null]}>
          <Text style={etherealStyles.buttonPrimaryText}>Save intention</Text>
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
    gap: spacing.stackSm,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  inputWrap: {
    gap: 10,
  },
  inputLabel: {
    ...typography.labelMd,
    color: colors.onSurfaceVariant,
  },
  input: {
    minHeight: 124,
    textAlignVertical: 'top' as const,
  },
  anchorSection: {
    gap: spacing.stackSm,
  },
  anchorTitle: {
    ...typography.labelMd,
    color: colors.secondary,
  },
  anchorList: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  anchorChip: {
    ...etherealStyles.chipInactive,
    maxWidth: '100%' as const,
  },
  anchorChipActive: {
    ...etherealStyles.chipActive,
    borderColor: colors.lavender,
  },
  anchorChipText: {
    ...etherealStyles.chipInactiveText,
  },
  anchorChipTextActive: {
    ...etherealStyles.chipActiveText,
    color: colors.primary,
  },
  guidance: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  disabledButton: {
    opacity: 0.45,
  },
};
