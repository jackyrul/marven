import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayer } from '@/components/MiniPlayer';
import { SignIn } from '@/components/SignIn';
import { Button, night, text } from '@/components/ui';
import { UpdateNotice } from '@/components/UpdateNotice';
import { colors } from '@/constants/EtherealModernism';
import { invite } from '@/lib/cloud/invite';
import { phoneLanguage, setLanguage, t } from '@/lib/i18n';
import { PlayerProvider } from '@/lib/player/PlayerProvider';
import { appStore } from '@/state/appStore';
import { useStoreSnapshot } from '@/state/AppState';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.background } };

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <Gate />
    </ThemeProvider>
  );
}

function Gate() {
  const { state, phase, sync } = useStoreSnapshot();
  const [invited, setInvited] = useState(invite !== null);
  const insets = useSafeAreaInsets();
  const paddingTop = Math.max(insets.top, 10);
  const language = state.settings.language ?? phoneLanguage();
  setLanguage(language);

  useEffect(() => {
    if (phase !== 'loading') void SplashScreen.hideAsync();
  }, [phase]);

  if (phase === 'loading') return null;
  if (phase === 'signed-out' || invited) {
    return (
      <View style={{ flex: 1, paddingTop, backgroundColor: colors.background }}>
        <SignIn onDone={() => setInvited(false)} />
      </View>
    );
  }
  if (phase === 'connecting') return <Connecting failed={sync === 'waiting'} />;

  const dark = { contentStyle: { paddingTop, backgroundColor: night.background } };
  return (
    <PlayerProvider>
      <Stack
        // t() is a plain function: a new language draws every screen again.
        key={language}
        screenOptions={{ headerShown: false, contentStyle: { paddingTop, backgroundColor: colors.background } }}>
        <Stack.Protected guard={!state.onboarding.completed}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={state.onboarding.completed}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Screen name="metatrack/index" options={dark} />
        <Stack.Screen name="metatrack/session/[blockId]" options={dark} />
      </Stack>
      <MiniPlayer />
      <UpdateNotice />
    </PlayerProvider>
  );
}

/** The first download of an account's notes on this phone. */
function Connecting({ failed }: { failed: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: colors.background }}>
      <Text style={[text.body, { textAlign: 'center' }]}>
        {failed ? t('Your notes could not be downloaded. Check the connection.') : t('Getting your notes…')}
      </Text>
      {failed ? <Button label={t('Try again')} onPress={() => void appStore.syncNow()} /> : null}
    </View>
  );
}
