import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Chip, ErrorNote, Field, Heading, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { useAiAccount } from '@/lib/ai/key';
import { useAi } from '@/lib/ai/useAi';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { t, tn } from '@/lib/i18n';
import { useAppState } from '@/state/AppState';

/** Works without AI: the most common gains from the diagnostics protocol. */
const common = () => [
  t('It keeps me safe: nothing new can hurt me'),
  t('I can stay in a role I know'),
  t('I do not have to take responsibility'),
  t('I get attention and care'),
  t('I am protected from risk and failure'),
  t('I do not have to choose'),
  t('I have a good reason not to act'),
  t('Nobody can judge me for failing'),
  t('People stay close and needed'),
  t('It proves someone else wrong'),
  t('I avoid success and what it demands'),
  t('It is my only permission to rest'),
  t('I avoid closeness'),
  t('Struggle makes me special'),
  t('Nobody envies me'),
  t('I stay loyal to how my family lived'),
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
    setGains((prev) => [...prev, ...common().filter((gain) => !prev.includes(gain))]);
    setStep('gains');
  };

  const save = (start: boolean) => {
    addJournalEntry({
      kind: 'insight',
      content: `${t('What keeps repeating')}\n${situation.trim()}\n\n${t('What I may be gaining')}\n${picked.map((gain) => `· ${gain}`).join('\n')}`,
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
          title={t('What keeps repeating?')}
          body={t('Something you do not like, that comes back again and again. The more detail, the better.')}
        />
        <Field
          value={situation}
          onChangeText={setSituation}
          minHeight={150}
          placeholder={t('For years I close every payment at the very last moment…')}
        />
        {needsSupport(situation) ? <SupportCard /> : null}
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        {hasKey ? (
          <>
            <Button icon="star" busy={busy} label={busy ? t('Looking underneath…') : t('Find the hidden gains')} disabled={!situation.trim()} onPress={() => void find()} />
            <Button kind="quiet" label={t('Use the common list')} disabled={!situation.trim()} onPress={useCommon} />
          </>
        ) : (
          <Button label={t('Continue')} disabled={!situation.trim()} onPress={useCommon} />
        )}
      </Screen>
    );
  }

  return (
    <Screen onBack={() => setStep('situation')}>
      <Heading title={t('Try each one on')} body={t('A quiet yes, a tightness or a protest all mean it is yours. There is nothing shameful here: a part of you was protecting you.')} />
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
      {hasKey ? <Button kind="quiet" icon="star" busy={busy} label={t('Show more')} onPress={() => void find()} /> : null}
      {picked.length === 0 ? (
        <Text style={text.body}>{t('Seeing it is half the work. Releasing it is the other half.')}</Text>
      ) : (
        <View style={{ gap: 6 }}>
          <Button icon="wave" label={tn(picked.length, 'Release it', 'Release these {count}')} onPress={() => save(true)} />
          <Button kind="quiet" label={t('Save for later')} onPress={() => save(false)} />
        </View>
      )}
    </Screen>
  );
}
