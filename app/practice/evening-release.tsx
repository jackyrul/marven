import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Heading, LinkRow, Panel, Screen, text, useGoBack } from '@/components/ui';
import { startOfDay } from '@/lib/dates';
import { methodHref, sessionHref } from '@/lib/guide';
import { t, tn } from '@/lib/i18n';
import { releaseQueue, useAppState } from '@/state/AppState';

export default function EveningReleaseScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const { blocks } = useAppState();
  const [today] = useState(() => startOfDay(Date.now()));

  const queue = releaseQueue(blocks);
  const fromToday = queue.filter((block) => block.createdAt >= today);
  const older = queue.filter((block) => block.createdAt < today && block.status === 'Active').slice(0, 5);
  const list = fromToday.length > 0 ? fromToday : older;
  const releasedToday = blocks.filter((block) => block.status === 'Released' && block.updatedAt >= today).length;

  if (list.length === 0) {
    return (
      <Screen onBack={goBack}>
        <Heading
          title={releasedToday > 0 ? t('Clear for tonight') : t('Nothing charged was captured today')}
          body={releasedToday > 0 ? tn(releasedToday, 'You released {count} block today.', 'You released {count} blocks today.') : t('If something is still in your body, name it now.')}
        />
        <Button label={t('Close the day')} icon="moon" onPress={() => router.replace(methodHref('evening') as Href)} />
        <Button kind="secondary" label={t('Something is still there')} onPress={() => router.push('/flow/emotional-support')} />
      </Screen>
    );
  }

  return (
    <Screen onBack={goBack}>
      <Heading
        title={fromToday.length > 0 ? t('Clear what today brought up') : t('Today is clear. These are older')}
        body={t('Strongest first. The track keeps playing between them.')}
      />
      <Panel>
        <Text style={text.section}>{list[0].title}</Text>
        <Text style={text.body}>{t(list[0].emotion)} · {list[0].intensityCurrent}/10</Text>
        <Button icon="wave" label={t('Start with this one')} onPress={() => router.push(sessionHref(list[0].id) as Href)} />
      </Panel>
      {list.length > 1 ? (
        <View style={{ gap: 10 }}>
          <Text style={text.strong}>{t('Then')}</Text>
          {list.slice(1).map((block) => (
            <LinkRow key={block.id} title={block.title} note={`${t(block.emotion)} · ${block.intensityCurrent}/10`} onPress={() => router.push(sessionHref(block.id) as Href)} />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
