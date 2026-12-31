import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { StayTimer } from '@/components/Breathing';
import { Button, Chip, Chips, ErrorNote, Eyebrow, Field, Heading, IntensityPicker, Note, Panel, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { canonicalOption, laws, localMethod, summarizeAnswers, type Answers, type Method, type MethodStep } from '@/constants/methods';
import { guideContext } from '@/lib/ai/context';
import { useAiAccount } from '@/lib/ai/key';
import { useAi } from '@/lib/ai/useAi';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { useLeaveToToday } from '@/lib/useLeaveToToday';
import { t } from '@/lib/i18n';
import { activeDesires, clampIntensity, MAX_ACTIVE_DESIRES, useAppState } from '@/state/AppState';

export default function MethodScreen() {
  const { methodId } = useLocalSearchParams<{ methodId: string }>();
  const method = localMethod(methodId);
  const goBack = useGoBack('/practice');
  if (!method) {
    return (
      <Screen onBack={goBack}>
        <Heading title={t('This practice does not exist')} body={t('It may have been renamed.')} />
      </Screen>
    );
  }
  // The key restarts the flow when one practice leads into another.
  return <MethodFlow key={method.id} method={method} />;
}

function MethodFlow({ method }: { method: Method }) {
  const router = useRouter();
  const store = useAppState();
  const goBack = useGoBack('/practice');
  const leave = useLeaveToToday();
  const [index, setIndex] = useState(-1);
  const [answers, setAnswers] = useState<Answers>({});
  const [blockIds, setBlockIds] = useState<string[]>([]);
  const step = method.steps[index];
  const lawTitle = t(method.law ? laws[method.law].title : 'Release and body');

  const finish = () => {
    const created: string[] = [];
    if (method.desire) {
      const { title, reasons, belief, feeling } = method.desire;
      const read = (id?: string) => (id ? (answers[id] ?? '').trim() : '');
      store.addDesire({ title: read(title), reasons: read(reasons), belief: read(belief), feeling: read(feeling) });
    }
    if (method.block) {
      const { title, emotion, thought, intensity } = method.block;
      created.push(
        store.createBlock({
          title: answers[title],
          emotion: canonicalOption(method, emotion, answers[emotion]) ?? 'Memory',
          body: '',
          thought: answers[thought] ?? '',
          intensity: clampIntensity(Number(answers[intensity]) || 5, 1),
          source: 'backtrack',
        }).id
      );
    }
    for (const item of method.steps) {
      if (item.kind !== 'text' || !item.makesBlock || !answers[item.id]?.trim()) continue;
      created.push(
        store.createBlock({
          // Answers continue the question ("I want it, but… I will be judged").
          title: answers[item.id].replace(/^[\s.…]+/, ''),
          emotion: item.makesBlock.emotion,
          body: '',
          thought: answers[method.headline]?.trim() ?? '',
          intensity: 6,
          linkedDesire: method.desire ? answers[method.desire.title] : undefined,
          source: method.desire ? 'desire' : 'method',
        }).id
      );
    }
    store.addJournalEntry({ kind: method.journalKind, methodId: method.id, content: summarizeAnswers(method, answers) });
    setBlockIds(created);
    setIndex(method.steps.length);
  };

  const next = () => (index === method.steps.length - 1 ? finish() : setIndex(index + 1));
  const back = () => (index >= 0 && index < method.steps.length ? setIndex(index - 1) : goBack());

  if (index === -1) {
    const full = Boolean(method.desire) && activeDesires(store.desires).length >= MAX_ACTIVE_DESIRES;
    return (
      <Screen onBack={goBack}>
        <Heading eyebrow={`${lawTitle} · ${t('{count} min', { count: method.minutes })}`} title={method.title} body={method.tagline} />
        <Note>
          <Text style={text.body}>{method.why}</Text>
        </Note>
        {full ? (
          <Panel>
            <Text style={text.strong}>{t('You already hold {count} desires', { count: MAX_ACTIVE_DESIRES })}</Text>
            <Text style={text.body}>{t('Attention spreads thin beyond three. Complete or remove one first, or continue anyway.')}</Text>
            <Button kind="secondary" label={t('See my desires')} onPress={() => router.push('/me')} />
          </Panel>
        ) : null}
        <Button label={t('Begin')} onPress={() => setIndex(0)} />
      </Screen>
    );
  }

  if (!step) {
    const isOnboarding = !store.onboarding.completed;
    return (
      <Screen>
        <View style={{ height: 24 }} />
        <Heading eyebrow={method.title} title={method.closing} />
        {answers[method.headline]?.trim() ? (
          <Note>
            <Text style={[text.section, { color: colors.primary }]}>“{answers[method.headline].trim()}”</Text>
          </Note>
        ) : null}
        {blockIds.length > 0 ? (
          <Panel>
            <Text style={text.strong}>
              {method.block ? t('The event is saved as a block') : t('You also found something that holds you back')}
            </Text>
            <Text style={text.body}>
              {method.desire
                ? t('Release it first: a desire on top of an active fear feeds the fear.')
                : t('You can release it now or leave it for the evening.')}
            </Text>
            <Button label={t('Release it with MetaTrack')} icon="wave" onPress={() => router.push(sessionHref(blockIds[0]) as Href)} />
          </Panel>
        ) : null}
        {method.id === 'backtrack' ? (
          <Button
            kind="secondary"
            icon="plus"
            label={t('Add another event')}
            onPress={() => {
              setAnswers({});
              setBlockIds([]);
              setIndex(0);
            }}
          />
        ) : null}
        <Button
          kind={blockIds.length > 0 ? 'secondary' : 'primary'}
          label={isOnboarding ? t('Enter Marven') : t('Done')}
          onPress={() => leave(method.id === 'desire-clarity' ? 'discover' : 'clear')}
        />
      </Screen>
    );
  }

  const value = answers[step.id] ?? '';
  const ready = step.optional || step.kind === 'stay' || step.kind === 'intensity' || value.trim().length > 0;

  return (
    <Screen onBack={back} right={<Text style={text.caption}>{t('{step} of {total}', { step: index + 1, total: method.steps.length })}</Text>}>
      <View style={{ height: 3, borderRadius: 2, backgroundColor: colors.surfaceContainerHigh }}>
        <View style={{ height: 3, borderRadius: 2, backgroundColor: colors.gold, width: `${((index + 1) / method.steps.length) * 100}%` }} />
      </View>
      <View style={{ gap: 6 }}>
        <Eyebrow>{method.title}</Eyebrow>
        <Text accessibilityRole="header" style={text.title}>{step.title}</Text>
        {step.hint ? <Text style={text.body}>{step.hint}</Text> : null}
      </View>
      <StepInput
        key={step.id}
        method={method}
        step={step}
        value={value}
        answers={answers}
        onChange={(next) => setAnswers((prev) => ({ ...prev, [step.id]: next }))}
        onDone={next}
      />
      {needsSupport(value) ? <SupportCard /> : null}
      {step.kind === 'stay' ? null : (
        <Button
          label={index === method.steps.length - 1 ? t('Finish') : step.optional && !value.trim() ? t('Skip') : t('Continue')}
          kind={step.optional && !value.trim() ? 'secondary' : 'primary'}
          disabled={!ready}
          onPress={() => {
            if (step.kind === 'intensity' && !value) setAnswers((prev) => ({ ...prev, [step.id]: '5' }));
            next();
          }}
        />
      )}
    </Screen>
  );
}

function StepInput(props: {
  method: Method;
  step: MethodStep;
  value: string;
  answers: Answers;
  onChange: (value: string) => void;
  onDone: () => void;
}) {
  const { step, value, onChange } = props;
  switch (step.kind) {
    case 'stay':
      return <StayTimer minutes={step.minutes} phrase={step.phrase} onDone={props.onDone} />;
    case 'intensity':
      return <IntensityPicker value={Number(value) || 5} onChange={(next) => onChange(String(next))} low={step.low} high={step.high} />;
    case 'choice':
      return <ChoiceInput step={step} value={value} onChange={onChange} />;
    case 'text':
      return <TextStep {...props} step={step} />;
  }
}

function ChoiceInput({ step, value, onChange }: { step: Extract<MethodStep, { kind: 'choice' }>; value: string; onChange: (value: string) => void }) {
  const picked = value ? value.split(', ') : [];
  const custom = picked.filter((item) => !step.options.includes(item)).join(', ');
  const toggle = (option: string) => {
    if (!step.multiple) return onChange(value === option ? '' : option);
    onChange((picked.includes(option) ? picked.filter((item) => item !== option) : [...picked, option]).join(', '));
  };
  return (
    <View style={{ gap: 14 }}>
      <Chips>
        {step.options.map((option) => (
          <Chip key={option} label={option} active={picked.includes(option)} onPress={() => toggle(option)} />
        ))}
      </Chips>
      {step.custom ? <Field multiline={false} value={custom} onChangeText={onChange} placeholder={step.custom} /> : null}
    </View>
  );
}

function TextStep(props: {
  method: Method;
  step: Extract<MethodStep, { kind: 'text' }>;
  value: string;
  answers: Answers;
  onChange: (value: string) => void;
}) {
  const { method, step, value, answers, onChange } = props;
  const store = useAppState();
  const hasKey = useAiAccount().key.length > 0;
  const { busy, error, run } = useAi();
  const [ideas, setIdeas] = useState<string[]>([]);

  const help = async () => {
    const answered = Object.fromEntries(
      method.steps.filter((item) => answers[item.id]?.trim()).map((item) => [item.title, answers[item.id]])
    );
    const result = await run((claude) =>
      claude.suggestAnswers({ method: method.title, question: step.title, answered, context: guideContext(store) })
    );
    if (result) setIdeas(result);
  };

  const options = ideas.length > 0 ? ideas : value.trim() ? [] : (step.examples ?? []);
  return (
    <View style={{ gap: 12 }}>
      <Field value={value} onChangeText={onChange} placeholder={step.placeholder} />
      {options.length > 0 ? (
        <Chips>
          {options.map((option) => (
            <Chip key={option} label={option} active={option === value} onPress={() => onChange(option)} />
          ))}
        </Chips>
      ) : null}
      {hasKey ? (
        <Button kind="quiet" icon="star" busy={busy} label={ideas.length > 0 ? t('Other ideas') : t('Help me answer')} onPress={() => void help()} />
      ) : null}
      {error ? <ErrorNote>{error}</ErrorNote> : null}
    </View>
  );
}
