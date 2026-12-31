import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, LinkRow, Panel, Screen, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { DAY_MS } from '@/lib/dates';
import { methodHref } from '@/lib/guide';
import { t, tn } from '@/lib/i18n';
import { activeDesires, MAX_ACTIVE_DESIRES, releaseQueue, useAppState, type Desire } from '@/state/AppState';

export default function MeScreen() {
  const router = useRouter();
  const { blocks, desires, journalEntries } = useAppState();
  const go = (href: string) => router.push(href as Href);
  const active = activeDesires(desires);
  const waiting = releaseQueue(blocks).length;
  const week = Date.now() - 7 * DAY_MS;
  const released = blocks.filter((block) => block.status === 'Released');
  const releasedThisWeek = released.filter((block) => block.updatedAt >= week).length;

  return (
    <Screen>
      <View style={{ paddingTop: 8, gap: 4 }}>
        <Text accessibilityRole="header" style={text.title}>
          {released.length === 0
            ? t('Your path starts here')
            : tn(released.length, 'You have released {count} block', 'You have released {count} blocks')}
        </Text>
        <Text style={text.body}>
          {releasedThisWeek > 0
            ? t('{count} of them this week.', { count: releasedThisWeek })
            : t('What you want, what stands in the way, and what you noticed.')}
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        <Text style={text.section}>{t('What I am creating')}</Text>
        {active.map((desire) => (
          <DesireCard
            key={desire.id}
            desire={desire}
            inTheWay={releaseQueue(blocks).filter((block) => block.linkedDesire === desire.title).length}
          />
        ))}
        {active.length < MAX_ACTIVE_DESIRES ? (
          <Button
            kind={active.length === 0 ? 'primary' : 'secondary'}
            icon="plus"
            label={active.length === 0 ? t('Create a desire') : t('Add another desire')}
            onPress={() => go(methodHref('conscious-creation'))}
          />
        ) : null}
        {active.length === 0 ? (
          <Button kind="quiet" label={t('I do not know what I want')} onPress={() => go(methodHref('desire-clarity'))} />
        ) : null}
      </View>

      <View style={{ gap: 10 }}>
        <LinkRow icon="layers" title={t('Blocks')} note={waiting > 0 ? t('{count} waiting, strongest first', { count: waiting }) : t('Nothing is waiting')} onPress={() => go('/blocks')} />
        <LinkRow icon="pencil" title={t('Journal')} note={journalEntries.length === 0 ? t('Your notes and practices') : tn(journalEntries.length, '{count} entry', '{count} entries')} onPress={() => go('/journal')} />
        <LinkRow icon="search" title={t('Patterns')} note={t('What your blocks have in common')} onPress={() => go('/progress')} />
        <LinkRow icon="settings" title={t('Settings')} note={t('Guide, tracks, backup')} onPress={() => go('/settings')} />
      </View>
    </Screen>
  );
}

function DesireCard({ desire, inTheWay }: { desire: Desire; inTheWay: number }) {
  const router = useRouter();
  const { updateDesire, deleteDesire, setCurrentIntention } = useAppState();
  const [open, setOpen] = useState(false);
  return (
    <Panel>
      <Text style={text.section}>{desire.title}</Text>
      {desire.feeling ? <Text style={[text.body, { color: colors.secondary }]}>{desire.feeling.split(', ').map((word) => t(word)).join(', ')}</Text> : null}
      {inTheWay > 0 ? (
        <Button
          kind="secondary"
          icon="wave"
          label={tn(inTheWay, '{count} block in the way', '{count} blocks in the way')}
          onPress={() => router.push('/blocks')}
        />
      ) : null}
      {open ? (
        <View style={{ gap: 12 }}>
          {desire.reasons ? <Text style={text.body}>{t('I want this because {reasons}', { reasons: desire.reasons })}</Text> : null}
          {desire.belief ? <Text style={text.body}>{t('It will happen because {belief}', { belief: desire.belief })}</Text> : null}
          <Button kind="secondary" label={t('Focus on this one')} onPress={() => { setCurrentIntention(desire.title); setOpen(false); }} />
          <View style={styles.pair}>
            <Button kind="quiet" icon="check" label={t('It is real now')} onPress={() => updateDesire(desire.id, { status: 'fulfilled' })} />
            <Button kind="quiet" icon="trash" label={t('Let it go')} onPress={() => deleteDesire(desire.id)} />
          </View>
        </View>
      ) : null}
      <Button kind="quiet" label={open ? t('Less') : t('More')} onPress={() => setOpen(!open)} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});
