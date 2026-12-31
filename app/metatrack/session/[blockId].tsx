import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PlayerControls, TrackPicker } from '@/components/PlayerControls';
import { Button, Chip, Chips, Eyebrow, Field, IntensityPicker, night, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { methodHref, sessionHref } from '@/lib/guide';
import { usePlayer } from '@/lib/player/context';
import { needsSupport } from '@/lib/safety';
import { useLeaveToToday } from '@/lib/useLeaveToToday';
import { t } from '@/lib/i18n';
import {
  CALM_INTENTION,
  DEFAULT_INTENTION,
  FOCUS_TYPES,
  releaseQueue,
  statusAfter,
  useAppState,
  type Block,
  type FocusType,
} from '@/state/AppState';

const guidance = () => [
  t('Find where it lives in the body.'),
  t('Put your attention there and stay.'),
  t('Do not analyse, push or strengthen it.'),
  t('Wait until it fades by itself.'),
];

export default function SessionScreen() {
  const { blockId } = useLocalSearchParams<{ blockId: string }>();
  const { getBlockById } = useAppState();
  const block = getBlockById(blockId);
  const goBack = useGoBack('/blocks');
  if (!block) {
    return (
      <Screen dark onBack={goBack}>
        <Text style={[text.title, { color: night.text }]}>{t('This block is no longer on your list')}</Text>
        <Button dark kind="secondary" label={t('Go back')} onPress={goBack} />
      </Screen>
    );
  }
  // Moving to the next block starts a fresh session while the sound keeps going.
  return <Session key={block.id} block={block} />;
}

function Session({ block }: { block: Block }) {
  const store = useAppState();
  const goBack = useGoBack('/blocks');
  const { elapsed, resetClock } = usePlayer();
  const [phase, setPhase] = useState<'listen' | 'check' | 'done'>('listen');
  const [details, setDetails] = useState(false);
  const [focusType, setFocusType] = useState<FocusType>('Emotion');
  // Remember where this session started: saving changes the block itself.
  const [before] = useState(block.intensityCurrent);
  const [startedAt] = useState(elapsed);
  const [after, setAfter] = useState<number | null>(null);
  const [changed, setChanged] = useState(false);

  const save = () => {
    if (after === null) return;
    store.saveSession({ blockId: block.id, after, changed, focusType, durationSeconds: Math.max(0, elapsed - startedAt) });
    resetClock();
    setPhase('done');
  };

  if (phase === 'done' && after !== null) return <Outcome block={block} before={before} after={after} changed={changed} />;

  return (
    <Screen dark onBack={phase === 'check' ? () => setPhase('listen') : goBack}>
      <View style={{ gap: 6 }}>
        <Eyebrow color={colors.gold}>{[t(block.emotion), t(block.body), `${before}/10`].filter(Boolean).join(' · ')}</Eyebrow>
        <Text style={[text.title, { color: night.text }]}>{block.title}</Text>
        {block.thought && block.thought !== block.title ? (
          <Text style={[text.body, { color: night.soft }]}>“{block.thought}”</Text>
        ) : null}
      </View>
      {needsSupport(`${block.title} ${block.thought}`) ? <SupportCard /> : null}

      <PlayerControls />

      {phase === 'listen' ? (
        <>
          <Text style={[text.section, { color: night.text, textAlign: 'center' }]}>
            {t('Stay inside the feeling.')}{'\n'}{t('Wait until it fades.')}
          </Text>
          <Button dark kind={elapsed > 0 ? 'gold' : 'secondary'} label={t('Something changed')} onPress={() => setPhase('check')} />
          <Button dark kind="quiet" label={details ? t('Hide') : t('How to do it, and track')} onPress={() => setDetails(!details)} />
          {details ? (
            <View style={styles.panel}>
              {guidance().map((line, index) => (
                <View key={line} style={{ flexDirection: 'row', gap: 12 }}>
                  <Text style={[text.strong, { color: colors.gold, width: 14 }]}>{index + 1}</Text>
                  <Text style={[text.body, { color: night.text, flex: 1 }]}>{line}</Text>
                </View>
              ))}
              <Eyebrow color={night.soft}>{t('My attention is on')}</Eyebrow>
              <Chips>
                {FOCUS_TYPES.map((item) => (
                  <Chip key={item} dark label={t(item)} active={item === focusType} onPress={() => setFocusType(item)} />
                ))}
              </Chips>
              <Eyebrow color={night.soft}>{t('Track')}</Eyebrow>
              <TrackPicker />
            </View>
          ) : null}
        </>
      ) : (
        <View style={styles.panel}>
          <Text style={[text.section, { color: night.text }]}>{t('How strong is it now?')}</Text>
          <IntensityPicker dark from={0} value={after ?? -1} onChange={setAfter} low={t('Gone')} high={t('Overwhelming')} />
          <Chips>
            <Chip dark label={t('It turned into another feeling')} active={changed} onPress={() => setChanged(!changed)} />
          </Chips>
          <Button kind="gold" label={t('Save')} disabled={after === null} onPress={save} />
          <Button dark kind="quiet" label={t('Stay with it longer')} onPress={() => setPhase('listen')} />
        </View>
      )}
    </Screen>
  );
}

function Outcome(props: { block: Block; before: number; after: number; changed: boolean }) {
  const { block, before, after, changed } = props;
  const router = useRouter();
  const store = useAppState();
  const { pause } = usePlayer();
  const leave = useLeaveToToday();
  const [nextThought, setNextThought] = useState('');
  const next = releaseQueue(store.blocks).find((item) => item.id !== block.id);
  const status = statusAfter(before, after);

  const finish = () => {
    pause();
    if (!store.onboarding.completed && store.currentIntention === DEFAULT_INTENTION) {
      store.setCurrentIntention(CALM_INTENTION);
    }
    leave('release');
  };
  const goTo = (href: string) => router.replace(href as Href);

  return (
    <Screen dark>
      <View style={{ height: 24 }} />
      <View style={{ gap: 6 }}>
        <Eyebrow color={colors.gold}>{`${before} → ${after}`}</Eyebrow>
        <Text style={[text.title, { color: night.text }]}>
          {status === 'Released' ? t('It is released.') : status === 'Softened' ? t('It softened.') : t('It is still here, and that is fine.')}
        </Text>
        <Text style={[text.body, { color: night.soft }]}>
          {status === 'Released'
            ? t('Notice how your body feels without it.')
            : status === 'Softened'
              ? t('You can come back to the rest any time.')
              : t('Often there are several thoughts inside one feeling. Take the loudest one and work only with it.')}
        </Text>
      </View>

      {changed || status === 'Active' ? (
        <View style={styles.panel}>
          <Text style={[text.strong, { color: night.text }]}>
            {changed ? t('What did it turn into?') : t('What is the loudest thought inside it?')}
          </Text>
          <Field minHeight={76} value={nextThought} onChangeText={setNextThought} placeholder={t('In your own words…')} />
          {needsSupport(nextThought) ? <SupportCard /> : null}
          <Button
            kind="gold"
            icon="wave"
            label={t('Work with this one')}
            disabled={!nextThought.trim()}
            onPress={() => {
              const created = store.createBlock({
                title: nextThought,
                emotion: changed ? 'Next layer' : block.emotion,
                body: block.body,
                thought: '',
                intensity: Math.max(after, 5),
                linkedDesire: block.linkedDesire,
              });
              goTo(sessionHref(created.id));
            }}
          />
        </View>
      ) : null}

      {store.onboarding.completed ? (
        <>
          {next ? (
            <View style={styles.panel}>
              <Eyebrow color={night.soft}>{t('Next strongest · {strength}/10', { strength: next.intensityCurrent })}</Eyebrow>
              <Text style={[text.strong, { color: night.text }]}>{next.title}</Text>
              <Button dark kind="secondary" label={t('Continue with it')} onPress={() => goTo(sessionHref(next.id))} />
            </View>
          ) : null}
          {status !== 'Active' ? (
            <Button dark kind="secondary" icon="repeat" label={t('Pivot: what do I want instead?')} onPress={() => { pause(); goTo(methodHref('pivot')); }} />
          ) : null}
        </>
      ) : null}
      <Button kind={changed || status === 'Active' ? 'quiet' : 'gold'} dark label={store.onboarding.completed ? t('Finish') : t('Enter Marven')} onPress={finish} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: night.panel, borderColor: night.line, borderWidth: 1, borderRadius: 24, padding: 18, gap: 14 },
});
