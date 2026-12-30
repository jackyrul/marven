import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Chip, Chips, Field, Heading, IntensityPicker, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { useAppState } from '@/state/AppState';

/** Families and shades follow the emotion chart from the method materials. */
const FAMILIES: Record<string, string[]> = {
  Fear: ['Anxiety', 'Worry', 'Self-doubt', 'Vulnerability', 'Confusion', 'Panic', 'Helplessness', 'Jealousy'],
  Anger: ['Irritation', 'Frustration', 'Impatience', 'Tension', 'Resentment', 'Indignation', 'Bitterness', 'Rage'],
  Sadness: ['Disappointment', 'Loneliness', 'Emptiness', 'Heaviness', 'Guilt', 'Regret', 'Apathy', 'Longing'],
  Disgust: ['Shame', 'Envy', 'Discomfort', 'Aversion', 'Contempt', 'Estrangement'],
};
const UNNAMED = 'I cannot name it';
const BODY = ['Chest', 'Throat', 'Stomach', 'Head', 'Shoulders', 'Back', 'Whole body'];

/** Three light screens: someone who feels bad should never meet a form. */
export default function EmotionalSupportScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const { createBlock, onboarding } = useAppState();
  const [step, setStep] = useState(0);
  const [family, setFamily] = useState<string | null>(null);
  const [shade, setShade] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const [thought, setThought] = useState('');
  const [intensity, setIntensity] = useState(6);

  const save = (start: boolean) => {
    const block = createBlock({
      // The thought is the better handle: it brings the feeling back when you return to it.
      title: thought,
      emotion: shade ?? (family === UNNAMED || !family ? 'Unnamed feeling' : family),
      body,
      thought,
      intensity,
      source: 'feeling',
    });
    if (start) router.replace(sessionHref(block.id) as Href);
    else goBack();
  };

  return (
    <Screen
      onBack={step === 0 ? goBack : () => setStep(step - 1)}
      right={<Text style={text.caption}>{step + 1} of 3</Text>}>
      {step === 0 ? (
        <>
          <Heading title="What is heavy right now?" body="The closest word is enough." />
          <Chips>
            {[...Object.keys(FAMILIES), UNNAMED].map((item) => (
              <Chip
                key={item}
                label={item}
                active={item === family}
                onPress={() => {
                  setFamily(item);
                  setShade(null);
                  if (item === UNNAMED) setStep(1);
                }}
              />
            ))}
          </Chips>
          {family && FAMILIES[family] ? (
            <>
              <Text style={text.strong}>More precisely?</Text>
              <Chips>
                {FAMILIES[family].map((item) => (
                  <Chip
                    key={item}
                    label={item}
                    active={item === shade}
                    onPress={() => {
                      setShade(item);
                      setStep(1);
                    }}
                  />
                ))}
              </Chips>
              <Button kind="secondary" label={`Just ${family.toLowerCase()}`} onPress={() => setStep(1)} />
            </>
          ) : null}
        </>
      ) : null}

      {step === 1 ? (
        <>
          <Heading title="Where is it, and how strong?" />
          <Chips>
            {BODY.map((item) => (
              <Chip key={item} label={item} active={item === body} onPress={() => setBody(item === body ? '' : item)} />
            ))}
          </Chips>
          <IntensityPicker value={intensity} onChange={setIntensity} low="A whisper" high="Overwhelming" />
          <Button label="Continue" onPress={() => setStep(2)} />
        </>
      ) : null}

      {step === 2 ? (
        <>
          <Heading title="What thought is in your head?" body="Skip it if there are no words." />
          <Field minHeight={90} value={thought} onChangeText={setThought} placeholder="They will leave me…" />
          {needsSupport(thought) ? <SupportCard /> : null}
          <View style={{ gap: 6 }}>
            <Button icon="wave" label="Release it now" onPress={() => save(true)} />
            {onboarding.completed ? <Button kind="quiet" label="Save it for the evening" onPress={() => save(false)} /> : null}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
