import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';

import { Button, Chip, Chips, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { formatClock } from '@/lib/dates';
import { t } from '@/lib/i18n';

/** A quiet countdown with a breathing circle: about five seconds in, five seconds out. */
export function StayTimer({ minutes, phrase, onDone }: { minutes: number[]; phrase: string; onDone: () => void }) {
  const [chosen, setChosen] = useState(minutes[0]);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(chosen * 60);
  const breath = useRef(new Animated.Value(0)).current;
  const finished = useRef(onDone);
  finished.current = onDone;

  useEffect(() => {
    if (endsAt === null) return;
    const half = (toValue: number) =>
      Animated.timing(breath, { toValue, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    const timer = setInterval(() => {
      const rest = (endsAt - Date.now()) / 1000;
      setLeft(Math.max(0, rest));
      if (rest <= 0) {
        clearInterval(timer);
        finished.current();
      }
    }, 250);
    return () => {
      loop.stop();
      clearInterval(timer);
    };
  }, [endsAt, breath]);

  return (
    <View style={{ gap: 20, alignItems: 'center' }}>
      <Text style={styles.phrase}>{phrase}</Text>
      <View style={styles.stage}>
        <Animated.View
          style={[styles.circle, { transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] }) }] }]}
        />
        <Text style={styles.time}>{formatClock(Math.ceil(endsAt === null ? chosen * 60 : left))}</Text>
      </View>
      {endsAt === null ? (
        <>
          <Chips>
            {minutes.map((value) => (
              <Chip key={value} label={t('{count} min', { count: value })} active={value === chosen} onPress={() => setChosen(value)} />
            ))}
          </Chips>
          <Button label={t('Begin')} icon="play" onPress={() => setEndsAt(Date.now() + chosen * 60_000)} style={{ alignSelf: 'stretch' }} />
        </>
      ) : null}
      <Button kind="quiet" label={endsAt === null ? t('Skip this step') : t('I am ready, continue')} onPress={onDone} />
    </View>
  );
}

const styles = StyleSheet.create({
  phrase: { ...text.section, textAlign: 'center' },
  stage: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(184,169,201,0.32)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.5)' },
  time: { ...text.title, color: colors.primary, fontVariant: ['tabular-nums'] },
});
