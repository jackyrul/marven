import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, etherealStyles, radii, spacing, typography } from '@/constants/EtherealModernism';
import { useAppState, type JournalEntryRecord } from '@/state/AppState';

type JournalEntryKind = 'emotional_release' | 'intention' | 'practice_note' | 'insight';

type JournalEntry = {
  id: string;
  kind: JournalEntryKind;
  content: string;
  createdAt: number;
};

const seededEntries: JournalEntry[] = [
  {
    id: 'seed-1',
    kind: 'emotional_release',
    content: 'I noticed the pressure in my chest softened after naming what I was holding.',
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: 'seed-2',
    kind: 'intention',
    content: 'For this afternoon segment, I choose calm focus and one clear step at a time.',
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
  },
  {
    id: 'seed-3',
    kind: 'practice_note',
    content: 'The evening workshop helped me feel less reactive and more grounded in my body.',
    createdAt: Date.now() - 1000 * 60 * 60 * 28,
  },
  {
    id: 'seed-4',
    kind: 'insight',
    content: 'When I pause for one breath before replying, my whole tone shifts.',
    createdAt: Date.now() - 1000 * 60 * 60 * 49,
  },
];

const kindLabels: Record<JournalEntryKind, string> = {
  emotional_release: 'Emotional release',
  intention: 'Intention',
  practice_note: 'Practice note',
  insight: 'Insight',
};

const kindTints: Record<JournalEntryKind, string> = {
  emotional_release: colors.errorContainer,
  intention: colors.secondaryContainer,
  practice_note: colors.surfaceContainerLow,
  insight: colors.tertiaryContainer,
};

function getKindForText(text: string): JournalEntryKind {
  const lower = text.toLowerCase();
  if (lower.includes('intend') || lower.includes('choose')) {
    return 'intention';
  }
  if (lower.includes('practice') || lower.includes('workshop') || lower.includes('segment')) {
    return 'practice_note';
  }
  if (lower.includes('release') || lower.includes('soften') || lower.includes('emotion')) {
    return 'emotional_release';
  }
  return 'insight';
}

function toUiKind(kind: JournalEntryRecord['kind']): JournalEntryKind {
  if (kind === 'segment' || kind === 'workshop') {
    return 'practice_note';
  }
  return kind;
}

function formatEntryTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 1000 * 60) return 'Just now';
  if (diff < 1000 * 60 * 60) return `${Math.floor(diff / (1000 * 60))} min ago`;
  if (diff < 1000 * 60 * 60 * 24) return `${Math.floor(diff / (1000 * 60 * 60))}h ago`;
  return `${Math.floor(diff / (1000 * 60 * 60 * 24))}d ago`;
}

export default function JournalTabScreen() {
  const { journalEntries, addJournalEntry } = useAppState();
  const [composerValue, setComposerValue] = useState('');
  const safeJournalEntries = Array.isArray(journalEntries) ? journalEntries : [];

  const trimmedComposer = composerValue.trim();
  const canSave = trimmedComposer.length > 0;

  const recentEntries = useMemo(() => {
    if (safeJournalEntries.length === 0) {
      return seededEntries;
    }
    return safeJournalEntries
      .map((entry) => ({
        id: entry.id,
        kind: toUiKind(entry.kind),
        content: entry.content,
        createdAt: entry.createdAt,
      }))
      .slice(0, 8);
  }, [safeJournalEntries]);

  const releaseCount = recentEntries.filter((entry) => entry.kind === 'emotional_release').length;
  const intentionCount = recentEntries.filter((entry) => entry.kind === 'intention').length;
  const practiceCount = recentEntries.filter((entry) => entry.kind === 'practice_note').length;
  const latestRelease =
    recentEntries.find((entry) => entry.kind === 'emotional_release') ?? seededEntries[0];
  const latestIntention =
    recentEntries.find((entry) => entry.kind === 'intention') ?? seededEntries[1];
  const latestPractice =
    recentEntries.find((entry) => entry.kind === 'practice_note') ?? seededEntries[2];

  const saveEntry = () => {
    if (!canSave) {
      return;
    }

    addJournalEntry({
      kind: getKindForText(trimmedComposer),
      content: trimmedComposer,
    });
    setComposerValue('');
  };

  return (
    <View style={etherealStyles.screen}>
      <View style={styles.auraTop} />
      <View style={styles.auraSide} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.headerSection}>
          <Text style={etherealStyles.sectionEyebrow}>Journal</Text>
          <Text style={styles.headerTitle}>A gentle place to capture what is shifting.</Text>
          <Text style={styles.headerBody}>
            Write a short reflection after a release, segment, or practice so you can see your
            inner movement over time.
          </Text>
        </View>

        <View style={[etherealStyles.glassPanel, styles.composerCard]}>
          <Text style={styles.composerTitle}>What do you notice right now?</Text>
          <Text style={styles.composerHint}>
            You can write what you felt, what changed, or what you choose next.
          </Text>
          <TextInput
            value={composerValue}
            onChangeText={setComposerValue}
            multiline
            placeholder="Example: I felt tension before the session, then my breath became steady and clear."
            placeholderTextColor={colors.outline}
            style={[etherealStyles.input, styles.composerInput]}
            textAlignVertical="top"
          />
          <View style={styles.composerActions}>
            <Text style={styles.composerMeta}>
              {safeJournalEntries.length === 0
                ? 'Your first entry starts your reflection history.'
                : `${safeJournalEntries.length} entr${safeJournalEntries.length === 1 ? 'y' : 'ies'} saved`}
            </Text>
            <Pressable
              onPress={saveEntry}
              disabled={!canSave}
              style={({ pressed }) => [
                etherealStyles.buttonPrimary,
                styles.saveButton,
                !canSave ? styles.buttonDisabled : null,
                pressed && canSave ? styles.saveButtonPressed : null,
              ]}
            >
              <Text style={etherealStyles.buttonPrimaryText}>Save reflection</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.supportSection}>
          <Text style={styles.supportSectionTitle}>Reflection highlights</Text>
          <View style={[styles.supportCard, styles.supportCardRelease]}>
            <View style={styles.supportHeader}>
              <Text style={styles.supportLabel}>Recent emotional releases</Text>
              <Text style={styles.supportCount}>{releaseCount}</Text>
            </View>
            <Text style={styles.supportContent}>{latestRelease.content}</Text>
            <Text style={styles.supportMeta}>{formatEntryTime(latestRelease.createdAt)}</Text>
          </View>
          <View style={[styles.supportCard, styles.supportCardIntention]}>
            <View style={styles.supportHeader}>
              <Text style={styles.supportLabel}>Intentions</Text>
              <Text style={styles.supportCount}>{intentionCount}</Text>
            </View>
            <Text style={styles.supportContent}>{latestIntention.content}</Text>
            <Text style={styles.supportMeta}>{formatEntryTime(latestIntention.createdAt)}</Text>
          </View>
          <View style={[styles.supportCard, styles.supportCardPractice]}>
            <View style={styles.supportHeader}>
              <Text style={styles.supportLabel}>Practice notes</Text>
              <Text style={styles.supportCount}>{practiceCount}</Text>
            </View>
            <Text style={styles.supportContent}>{latestPractice.content}</Text>
            <Text style={styles.supportMeta}>{formatEntryTime(latestPractice.createdAt)}</Text>
          </View>
        </View>

        <View style={styles.recentSection}>
          <Text style={styles.recentTitle}>Recent entries</Text>
          {recentEntries.map((entry) => (
            <View key={entry.id} style={[etherealStyles.glassPanel, styles.entryCard]}>
              <View style={styles.entryHeader}>
                <View style={[styles.entryKindPill, { backgroundColor: kindTints[entry.kind] }]}>
                  <Text style={styles.entryKindText}>{kindLabels[entry.kind]}</Text>
                </View>
                <Text style={styles.entryDate}>{formatEntryTime(entry.createdAt)}</Text>
              </View>
              <Text style={styles.entryContent}>{entry.content}</Text>
            </View>
          ))}
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  auraTop: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(184, 169, 201, 0.11)',
  },
  auraSide: {
    position: 'absolute',
    top: 260,
    left: -120,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(212, 175, 55, 0.07)',
  },
  scrollContent: {
    paddingBottom: 104,
  },
  container: {
    paddingTop: 8,
    gap: 22,
  },
  headerSection: {
    gap: 10,
  },
  headerTitle: {
    ...typography.headlineLg,
    fontSize: 36,
    lineHeight: 42,
    color: colors.primary,
  },
  headerBody: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    maxWidth: 560,
  },
  composerCard: {
    gap: 14,
  },
  composerTitle: {
    ...typography.headlineMd,
    fontSize: 25,
    color: colors.primary,
  },
  composerHint: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    lineHeight: 23,
  },
  composerInput: {
    minHeight: 136,
    borderColor: 'rgba(119, 118, 126, 0.35)',
  },
  composerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
  },
  composerMeta: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    flex: 1,
    lineHeight: 17,
  },
  saveButton: {
    minHeight: 44,
    paddingHorizontal: 18,
  },
  saveButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.995 }],
  },
  buttonDisabled: {
    opacity: 0.48,
  },
  supportSection: {
    gap: 10,
  },
  supportSectionTitle: {
    ...typography.headlineMd,
    color: colors.primary,
    marginBottom: 2,
  },
  supportCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 9,
  },
  supportCardRelease: {
    backgroundColor: colors.errorContainer,
    borderColor: 'rgba(186, 26, 26, 0.15)',
  },
  supportCardIntention: {
    backgroundColor: colors.secondaryContainer,
    borderColor: 'rgba(108, 95, 124, 0.15)',
  },
  supportCardPractice: {
    backgroundColor: colors.surfaceContainerLow,
    borderColor: 'rgba(119, 118, 126, 0.2)',
  },
  supportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.base,
  },
  supportLabel: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    flex: 1,
  },
  supportCount: {
    ...typography.bodyMd,
    color: colors.primary,
    fontWeight: '700',
  },
  supportContent: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  supportMeta: {
    ...typography.caption,
    color: colors.outline,
  },
  recentSection: {
    gap: 10,
  },
  recentTitle: {
    ...typography.headlineMd,
    color: colors.primary,
  },
  entryCard: {
    gap: 11,
    paddingTop: 18,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(199, 197, 205, 0.22)',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  entryKindPill: {
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.08)',
  },
  entryKindText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.65,
  },
  entryDate: {
    ...typography.caption,
    color: colors.outline,
  },
  entryContent: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },
});
