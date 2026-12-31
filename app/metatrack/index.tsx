import { useRouter, type Href } from 'expo-router';
import { Text, View } from 'react-native';

import { PlayerControls, TrackPicker } from '@/components/PlayerControls';
import { Button, Chip, Chips, Eyebrow, night, Screen, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { sessionHref } from '@/lib/guide';
import { t } from '@/lib/i18n';
import { releaseQueue, useAppState } from '@/state/AppState';

/** Listening without a block: protocol 2, the track runs all day and you meet what comes up. */
export default function MetaTrackScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const { blocks } = useAppState();
  const queue = releaseQueue(blocks).slice(0, 4);

  return (
    <Screen dark onBack={goBack}>
      <View style={{ gap: 6 }}>
        <Eyebrow color={colors.gold}>{t('MetaTrack')}</Eyebrow>
        <Text style={[text.title, { color: night.text }]}>{t('Let it run, and meet what comes up')}</Text>
        <Text style={[text.body, { color: night.soft }]}>
          {t('It keeps playing with the screen locked. When something unpleasant rises, put your attention into it until it fades.')}
        </Text>
      </View>
      <PlayerControls />
      <Button kind="gold" label={t('Something came up')} onPress={() => router.push('/flow/emotional-support')} />
      {queue.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Eyebrow color={night.soft}>{t('Or work with one of these')}</Eyebrow>
          <Chips>
            {queue.map((block) => (
              <Chip
                key={block.id}
                dark
                label={`${block.title.length > 42 ? `${block.title.slice(0, 41)}…` : block.title} · ${block.intensityCurrent}`}
                onPress={() => router.push(sessionHref(block.id) as Href)}
              />
            ))}
          </Chips>
        </View>
      ) : null}
      <View style={{ gap: 10 }}>
        <Eyebrow color={night.soft}>{t('Track')}</Eyebrow>
        <TrackPicker />
      </View>
    </Screen>
  );
}
