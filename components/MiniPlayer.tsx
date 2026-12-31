import { useRouter, useSegments } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { night, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { formatClock } from '@/lib/dates';
import { usePlayer } from '@/lib/player/context';
import { t } from '@/lib/i18n';

/** Protocol 2: the track keeps running while you live your day and use the app. */
export function MiniPlayer() {
  const { playing, elapsed, toggle } = usePlayer();
  const router = useRouter();
  const segments = useSegments() as string[];
  const insets = useSafeAreaInsets();

  // MetaTrack screens have their own, larger controls.
  if (!playing || segments[0] === 'metatrack') return null;
  const bottom = Math.max(insets.bottom, 14) + (segments[0] === '(tabs)' ? 72 : 0);

  return (
    <View style={[styles.bar, { bottom }]}>
      <Pressable accessibilityRole="button" style={styles.label} onPress={() => router.navigate('/metatrack')}>
        <Icon name="wave" size={18} color={colors.gold} />
        <Text style={[text.strong, { color: night.text }]}>{t('MetaTrack')}</Text>
        <Text style={[text.caption, { color: night.soft, fontVariant: ['tabular-nums'] }]}>{formatClock(elapsed)}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('Pause MetaTrack')} onPress={toggle} style={styles.pause}>
        <Icon name="pause" size={18} color={night.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    maxWidth: 528,
    marginHorizontal: 'auto',
    minHeight: 52,
    borderRadius: 26,
    paddingLeft: 18,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: night.background,
  },
  label: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52 },
  pause: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
