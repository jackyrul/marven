import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState } from '@/state/AppState';

// Common hidden benefits from the diagnostics protocol. Each selected item becomes a block.
const commonGains = [
  'It keeps me safe — nothing new can hurt me',
  'It lets me stay in a familiar role and identity',
  'It frees me from responsibility for my life',
  'It brings me attention and care from others',
  'It brings me sympathy and support',
  'It protects me from risk and possible failure',
  'It gives me permission not to choose',
  'It justifies my inaction — "I can\'t, because..."',
  'It protects me from judgment if I fail',
  'It keeps people close and needed around me',
  'It proves someone wrong or punishes them',
  'It protects me from success and its demands',
  'It is my only permission to rest and slow down',
  'It protects me from closeness and intimacy',
  'It makes me feel special through struggle',
  'It gives me the moral high ground of suffering',
  "It protects me from other people's envy",
  'It keeps me loyal to how my family lived',
  'It lets me control others through the problem',
  'It gives my life a familiar meaning and drama',
] as const;

export default function SecondaryGainsScreen() {
  const router = useRouter();
  const { createBlock, addJournalEntry } = useAppState();
  const [situation, setSituation] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const canComplete = situation.trim().length > 0 && selected.length > 0;

  const toggle = (gain: string) => {
    setSelected((current) =>
      current.includes(gain) ? current.filter((item) => item !== gain) : [...current, gain]
    );
  };

  const handleComplete = (startSession: boolean) => {
    if (!canComplete) {
      return;
    }
    const trimmedSituation = situation.trim();
    addJournalEntry({
      kind: 'insight',
      content: `Secondary gains behind: "${trimmedSituation}" — ${selected.length} hidden benefit${
        selected.length === 1 ? '' : 's'
      } recognized.`,
    });
    let firstBlockId: string | null = null;
    selected.forEach((gain) => {
      const block = createBlock({
        title: `Hidden benefit: ${gain}`,
        emotion: 'Secondary gain',
        body: 'Whole body',
        thought: trimmedSituation,
        intensity: 6,
        source: 'secondary_gain',
      });
      if (!firstBlockId) {
        firstBlockId = block.id;
      }
    });
    if (startSession && firstBlockId) {
      router.push(`/metatrack/session/${firstBlockId}?intensity=6` as Href);
      return;
    }
    router.push('/blocks?status=Active' as Href);
  };

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>Secondary Gains</Text>
          <Text style={styles.title}>What keeps this situation in place?</Text>
          <Text style={styles.subtitle}>
            When a painful situation repeats again and again, part of you may be quietly gaining
            something from it. Naming that gain is half the work; releasing it is the other half.
          </Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>The repeating situation</Text>
          <TextInput
            value={situation}
            onChangeText={setSituation}
            multiline
            placeholder="Example: I never earn enough, I always close my obligations at the very last moment, and it has been like this for years."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.textArea]}
            textAlignVertical="top"
          />
        </View>

        <View style={[etherealStyles.glassPanel, styles.card]}>
          <Text style={styles.sectionLabel}>Try each one on. Which respond in your body?</Text>
          <Text style={styles.helperText}>
            Read slowly. A quiet inner "yes", tension, or resistance means it resonates.
          </Text>
          <View style={styles.gainsList}>
            {commonGains.map((gain) => {
              const active = selected.includes(gain);
              return (
                <Pressable
                  key={gain}
                  onPress={() => toggle(gain)}
                  style={[styles.gainRow, active ? styles.gainRowActive : null]}>
                  <Text style={[styles.gainText, active ? styles.gainTextActive : null]}>{gain}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={() => handleComplete(true)}
          disabled={!canComplete}
          style={[etherealStyles.buttonPrimary, !canComplete ? styles.disabledButton : null]}>
          <Text style={etherealStyles.buttonPrimaryText}>
            Create {selected.length > 0 ? `${selected.length} ` : ''}block
            {selected.length === 1 ? '' : 's'} & start MetaTrack
          </Text>
        </Pressable>
        <Pressable
          onPress={() => handleComplete(false)}
          disabled={!canComplete}
          style={[styles.secondaryAction, !canComplete ? styles.disabledButton : null]}>
          <Text style={styles.secondaryActionText}>Save blocks for later</Text>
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
  gainsList: {
    gap: 8,
  },
  gainRow: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.35)',
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  gainRowActive: {
    borderColor: colors.lavender,
    backgroundColor: 'rgba(184, 169, 201, 0.16)',
  },
  gainText: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  gainTextActive: {
    fontWeight: '600' as const,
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
  disabledButton: {
    opacity: 0.45,
  },
};
