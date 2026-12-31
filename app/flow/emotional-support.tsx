import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Chip, Chips, Field, Heading, IntensityPicker, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { BODY, FAMILIES, UNNAMED } from '@/constants/feelings';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { t } from '@/lib/i18n';
import { useAppState } from '@/state/AppState';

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
      right={<Text style={text.caption}>{t('{step} of {total}', { step: step + 1, total: 3 })}</Text>}>
      {step === 0 ? (
        <>
          <Heading title={t('What is heavy right now?')} body={t('The closest word is enough.')} />
          <Chips>
            {[...Object.keys(FAMILIES), UNNAMED].map((item) => (
              <Chip
                key={item}
                label={t(item)}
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
              <Text style={text.strong}>{t('More precisely?')}</Text>
              <Chips>
                {FAMILIES[family].map((item) => (
                  <Chip
                    key={item}
                    label={t(item)}
                    active={item === shade}
                    onPress={() => {
                      setShade(item);
                      setStep(1);
                    }}
                  />
                ))}
              </Chips>
              <Button kind="secondary" label={t('Just {feeling}', { feeling: t(family).toLowerCase() })} onPress={() => setStep(1)} />
            </>
          ) : null}
        </>
      ) : null}

      {step === 1 ? (
        <>
          <Heading title={t('Where is it, and how strong?')} />
          <Chips>
            {BODY.map((item) => (
              <Chip key={item} label={t(item)} active={item === body} onPress={() => setBody(item === body ? '' : item)} />
            ))}
          </Chips>
          <IntensityPicker value={intensity} onChange={setIntensity} low={t('A whisper')} high={t('Overwhelming')} />
          <Button label={t('Continue')} onPress={() => setStep(2)} />
        </>
      ) : null}

      {step === 2 ? (
        <>
          <Heading title={t('What thought is in your head?')} body={t('Skip it if there are no words.')} />
          <Field minHeight={90} value={thought} onChangeText={setThought} placeholder={t('They will leave me…')} />
          {needsSupport(thought) ? <SupportCard /> : null}
          <View style={{ gap: 6 }}>
            <Button icon="wave" label={t('Release it now')} onPress={() => save(true)} />
            {onboarding.completed ? <Button kind="quiet" label={t('Save it for the evening')} onPress={() => save(false)} /> : null}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
