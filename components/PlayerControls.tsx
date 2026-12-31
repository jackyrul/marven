import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, Chip, Chips, night, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { formatClock } from '@/lib/dates';
import { usePlayer } from '@/lib/player/context';
import { tracks } from '@/lib/player/tracks';
import { t } from '@/lib/i18n';
import type { TrackId } from '@/state/AppState';

export function PlayerControls() {
  const player = usePlayer();
  const waiting = player.status === 'loading';

  if (player.status === 'error') {
    return (
      <View style={{ gap: 12, alignItems: 'center' }}>
        <Text style={[text.body, { color: night.soft, textAlign: 'center' }]}>
          {t('The track did not load. It needs a connection the first time, then it works offline.')}
        </Text>
        <Button kind="gold" label={t('Load again')} onPress={player.retry} />
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center', gap: 14 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={player.playing ? t('Pause MetaTrack') : t('Play MetaTrack')}
        onPress={player.toggle}
        style={({ pressed }) => [styles.play, player.playing ? styles.playOn : null, pressed ? { opacity: 0.85 } : null]}>
        {waiting ? (
          <ActivityIndicator color={colors.gold} />
        ) : (
          <Icon name={player.playing ? 'pause' : 'play'} size={46} color={player.playing ? '#241c00' : colors.gold} />
        )}
      </Pressable>
      <Text style={styles.clock}>{formatClock(player.elapsed)}</Text>
    </View>
  );
}

export function TrackPicker() {
  const { track, selectTrack } = usePlayer();
  return (
    <View style={{ gap: 8 }}>
      <Chips>
        {(Object.keys(tracks) as TrackId[]).map((id) => (
          <Chip key={id} dark label={t(tracks[id].title)} active={id === track} onPress={() => selectTrack(id)} />
        ))}
      </Chips>
      <Text style={[text.caption, { color: night.soft }]}>{t(tracks[track].note)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  play: {
    width: 148,
    height: 148,
    borderRadius: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.7)',
    backgroundColor: 'rgba(212,175,55,0.1)',
  },
  playOn: { backgroundColor: colors.gold },
  clock: { ...text.section, color: night.text, fontVariant: ['tabular-nums'] },
});
