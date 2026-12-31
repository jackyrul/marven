import { useRouter, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { InstallHint } from '@/components/InstallHint';
import { Button, Eyebrow, night, Screen, text } from '@/components/ui';
import { colors, radii } from '@/constants/EtherealModernism';
import { laws } from '@/constants/methods';
import { dayPath, dayPhase, type DayStep } from '@/lib/guide';
import { t } from '@/lib/i18n';
import { useAppState } from '@/state/AppState';

const greeting = () => ({ morning: t('Good morning'), day: t('Good day'), evening: t('Good evening'), night: t('Good night') });

/** The app stays open for days on a phone, so the clock has to move by itself. */
function useNow(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export default function TodayScreen() {
  const router = useRouter();
  const store = useAppState();
  const now = useNow();
  const { steps, current } = dayPath(store, now);
  const go = (href: string) => router.push(href as Href);

  return (
    <Screen>
      <View style={{ gap: 4, paddingTop: 8 }}>
        <Text accessibilityRole="header" style={[text.title, { fontSize: 32, lineHeight: 40 }]}>{greeting()[dayPhase(now)]}</Text>
        <Text style={text.body}>{t(store.currentIntention)}</Text>
      </View>

      <InstallHint />

      <View style={{ gap: 10 }}>
        {steps.map((step, index) =>
          index === current ? (
            <CurrentStep key={step.id} step={step} onPress={() => go(step.offer.href)} />
          ) : (
            <Pressable
              key={step.id}
              accessibilityRole="button"
              accessibilityLabel={`${step.label}. ${step.done ? step.doneNote : step.offer.title}`}
              onPress={() => go(step.offer.href)}
              style={styles.row}>
              <View style={[styles.mark, step.done ? styles.markDone : null]}>
                {step.done ? <Icon name="check" size={16} color={colors.tertiary} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={text.caption}>{step.label}</Text>
                <Text style={[text.strong, step.done ? { color: colors.onSurfaceVariant, fontWeight: '400' } : null]}>
                  {step.done ? step.doneNote : step.offer.title}
                </Text>
              </View>
            </Pressable>
          )
        )}
      </View>

      {current === -1 ? (
        <Text style={[text.body, { textAlign: 'center' }]}>
          {steps.every((step) => step.done)
            ? t('All three steps are done. Nothing more is needed from you today.')
            : t('That is enough for now. The next step opens later today.')}
        </Text>
      ) : null}

      <Pressable accessibilityRole="button" onPress={() => go('/guide')} style={styles.ask}>
        <Icon name="message" size={20} color={colors.secondary} />
        <Text style={[text.body, { flex: 1 }]}>{t('Tell me what is going on…')}</Text>
      </Pressable>
    </Screen>
  );
}

function CurrentStep({ step, onPress }: { step: DayStep; onPress: () => void }) {
  return (
    <View style={styles.hero}>
      <Eyebrow color={colors.gold}>{step.label}</Eyebrow>
      <Text style={[text.title, { color: night.text }]}>{step.offer.title}</Text>
      <Text style={[text.body, { color: night.soft }]}>{step.offer.body}</Text>
      <Button kind="gold" icon={step.offer.icon} label={step.offer.cta} onPress={onPress} style={{ marginTop: 8 }} />
      <Text style={[text.caption, { color: night.soft, textAlign: 'center' }]}>{t(laws[step.law].idea)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: night.background, borderRadius: radii.card, padding: 22, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingHorizontal: 18, borderRadius: radii.card },
  mark: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: colors.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  markDone: { borderColor: 'rgba(212,175,55,0.6)', backgroundColor: 'rgba(212,175,55,0.16)' },
  ask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.lavender,
    backgroundColor: colors.softIvory,
  },
});
