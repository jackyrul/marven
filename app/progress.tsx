import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, ErrorNote, Eyebrow, Heading, Panel, Screen, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { patternRecords } from '@/lib/ai/context';
import { useAiAccount } from '@/lib/ai/key';
import type { Patterns } from '@/lib/ai/schemas';
import { useAi } from '@/lib/ai/useAi';
import { t, tn } from '@/lib/i18n';
import { useAppState } from '@/state/AppState';

export default function PatternsScreen() {
  const router = useRouter();
  const goBack = useGoBack('/me');
  const store = useAppState();
  const hasKey = useAiAccount().key.length > 0;
  const { busy, error, run } = useAi();
  const [patterns, setPatterns] = useState<Patterns | null>(null);

  const { blocks, sessions } = store;
  const counts = new Map<string, number>();
  blocks.forEach((block) => counts.set(block.emotion, (counts.get(block.emotion) ?? 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const most = top[0]?.[1] ?? 1;

  // Only blocks that were worked on: untouched ones would hide the change.
  const worked = blocks.filter((block) => sessions.some((session) => session.blockId === block.id));
  const before = worked.reduce((sum, block) => sum + block.intensityInitial, 0);
  const now = worked.reduce((sum, block) => sum + block.intensityCurrent, 0);
  const softer = before > 0 ? Math.round(((before - now) / before) * 100) : 0;

  if (blocks.length === 0) {
    return (
      <Screen onBack={goBack}>
        <Heading title={t('Patterns need a few blocks first')} body={t('Name what charges you for a couple of days. Then you will see what comes back.')} />
        <Button label={t('Name a feeling')} onPress={() => router.push('/flow/emotional-support')} />
      </Screen>
    );
  }

  return (
    <Screen onBack={goBack}>
      <Heading
        title={softer > 0 ? t('What you worked with is {percent}% softer', { percent: softer }) : t('What comes up for you')}
        body={softer > 0 ? `${tn(worked.length, '{count} block', '{count} blocks')} · ${tn(sessions.length, '{count} session', '{count} sessions')}` : undefined}
      />
      <Panel>
        <Text style={text.strong}>{t('What comes up most')}</Text>
        {top.map(([emotion, count]) => (
          <View key={emotion} style={{ gap: 5 }}>
            <View style={styles.between}>
              <Text style={text.body}>{t(emotion)}</Text>
              <Text style={text.body}>{count}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(count / most) * 100}%` }]} />
            </View>
          </View>
        ))}
      </Panel>

      {patterns ? (
        <>
          <Text style={[text.body, { color: colors.onSurface, fontSize: 18, lineHeight: 27 }]}>{patterns.summary}</Text>
          {patterns.themes.map((theme) => (
            <Panel key={theme.belief}>
              <Eyebrow>{t('Maybe underneath')}</Eyebrow>
              <Text style={text.section}>{theme.belief}</Text>
              <Text style={text.body}>{theme.evidence}</Text>
              <Button
                kind="secondary"
                icon="plus"
                label={t('This is mine, add it')}
                onPress={() => {
                  const block = store.createBlock({ title: theme.belief, emotion: 'Core belief', body: '', thought: '', intensity: 7, source: 'guide' });
                  router.push(`/blocks/${block.id}` as Href);
                }}
              />
            </Panel>
          ))}
        </>
      ) : null}
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {hasKey ? (
        <Button
          kind={patterns ? 'quiet' : 'primary'}
          icon="star"
          busy={busy}
          label={busy ? t('Looking for the thread…') : patterns ? t('Look again') : t('Find what connects them')}
          onPress={() => void run((claude) => claude.findPatterns(patternRecords(store))).then((found) => found && setPatterns(found))}
        />
      ) : (
        <Button kind="secondary" icon="star" label={t('Add a Claude key to find what connects them')} onPress={() => router.push('/settings')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceContainer, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.lavender },
});
