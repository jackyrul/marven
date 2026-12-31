import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { usePlayer } from '@/lib/player/context';
import { BUILD_ID } from '@/lib/version';
import { t } from '@/lib/i18n';

/**
 * An installed app is rarely reopened from scratch: iOS brings the old page back. So each time it
 * comes to the front it asks which build is live, and offers the new one.
 */
export function UpdateNotice() {
  const [stale, setStale] = useState(false);
  const { playing } = usePlayer();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (BUILD_ID === 'dev') return;
    navigator.serviceWorker?.register('/sw.js').catch(() => undefined);
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const response = await fetch('/version.json', { cache: 'no-store' });
        const { build } = (await response.json()) as { build?: string };
        if (build && build !== BUILD_ID) setStale(true);
      } catch {
        // Offline: keep working with what is installed.
      }
    };
    void check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);

  // Never interrupt a running session.
  if (!stale || playing) return null;
  return (
    <View style={[styles.wrap, { top: insets.top + 8 }]}>
      <Button kind="gold" icon="rewind" label={t('New version is ready. Update')} onPress={() => window.location.reload()} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
});
