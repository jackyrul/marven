import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Chip, ErrorNote, Field, Heading, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { useAiAccount } from '@/lib/ai/key';
import { useAi } from '@/lib/ai/useAi';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { useAppState } from '@/state/AppState';

/** Works without AI: the most common gains from the diagnostics protocol. */
const COMMON = [
  'It keeps me safe: nothing new can hurt me',
  'I can stay in a role I know',
  'I do not have to take responsibility',
  'I get attention and care',
  'I am protected from risk and failure',
  'I do not have to choose',
  'I have a good reason not to act',
  'Nobody can judge me for failing',
  'People stay close and needed',
  'It proves someone else wrong',
  'I avoid success and what it demands',
  'It is my only permission to rest',
  'I avoid closeness',
  'Struggle makes me special',
  'Nobody envies me',
  'I stay loyal to how my family lived',
];

export default function SecondaryGainsScreen() {
  const router = useRouter();
  const goBack = useGoBack('/practice');
  const { createBlock, addJournalEntry } = useAppState();
  const hasKey = useAiAccount().key.length > 0;
  const { busy, error, run } = useAi();
  const [step, setStep] = useState<'situation' | 'gains'>('situation');
  const [situation, setSituation] = useState('');
  const [gains, setGains] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);

  const find = async () => {
    const found = await run((claude) => claude.findGains(situation.trim(), gains));
    if (!found) return;
    setGains((prev) => [...prev, ...found.filter((gain) => !prev.includes(gain))]);
    setStep('gains');
  };
  const useCommon = () => {
    setGains((prev) => [...prev, ...COMMON.filter((gain) => !prev.includes(gain))]);
    setStep('gains');
  };

  const save = (start: boolean) => {
    addJournalEntry({
      kind: 'insight',
      content: `What keeps repeating\n${situation.trim()}\n\nWhat I may be gaining\n${picked.map((gain) => `· ${gain}`).join('\n')}`,
    });
    const created = picked.map((gain) =>
      createBlock({ title: gain, emotion: 'Hidden gain', body: '', thought: situation, intensity: 6, source: 'secondary_gain' })
    );
    router.replace((start ? sessionHref(created[0].id) : '/blocks') as Href);
  };

  if (step === 'situation') {
    return (
      <Screen onBack={goBack}>
        <Heading
          title="What keeps repeating?"
          body="Something you do not like, that comes back again and again. The more detail, the better."
        />
        <Field
          value={situation}
          onChangeText={setSituation}
          minHeight={150}
          placeholder="For years I close every payment at the very last moment…"
        />
        {needsSupport(situation) ? <SupportCard /> : null}
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        {hasKey ? (
          <>
            <Button icon="star" busy={busy} label={busy ? 'Looking underneath…' : 'Find the hidden gains'} disabled={!situation.trim()} onPress={() => void find()} />
            <Button kind="quiet" label="Use the common list" disabled={!situation.trim()} onPress={useCommon} />
          </>
        ) : (
          <Button label="Continue" disabled={!situation.trim()} onPress={useCommon} />
        )}
      </Screen>
    );
  }

  return (
    <Screen onBack={() => setStep('situation')}>
      <Heading title="Try each one on" body="A quiet yes, a tightness or a protest all mean it is yours. There is nothing shameful here: a part of you was protecting you." />
      <View style={{ gap: 8 }}>
        {gains.map((gain) => (
          <Chip
            key={gain}
            label={gain}
            active={picked.includes(gain)}
            onPress={() => setPicked((prev) => (prev.includes(gain) ? prev.filter((item) => item !== gain) : [...prev, gain]))}
          />
        ))}
      </View>
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {hasKey ? <Button kind="quiet" icon="star" busy={busy} label="Show more" onPress={() => void find()} /> : null}
      {picked.length === 0 ? (
        <Text style={text.body}>Seeing it is half the work. Releasing it is the other half.</Text>
      ) : (
        <View style={{ gap: 6 }}>
          <Button icon="wave" label={`Release ${picked.length === 1 ? 'it' : `these ${picked.length}`}`} onPress={() => save(true)} />
          <Button kind="quiet" label="Save for later" onPress={() => save(false)} />
        </View>
      )}
    </Screen>
  );
}
