import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayer } from '@/components/MiniPlayer';
import { night } from '@/components/ui';
import { UpdateNotice } from '@/components/UpdateNotice';
import { colors } from '@/constants/EtherealModernism';
import { PlayerProvider } from '@/lib/player/PlayerProvider';
import { AppStateProvider, useAppState } from '@/state/AppState';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.background } };

export default function RootLayout() {
  return (
    <AppStateProvider>
      <ThemeProvider value={theme}>
        <Gate />
      </ThemeProvider>
    </AppStateProvider>
  );
}

function Gate() {
  const { onboarding, hasHydrated } = useAppState();
  const insets = useSafeAreaInsets();
  const paddingTop = Math.max(insets.top, 10);

  useEffect(() => {
    if (hasHydrated) void SplashScreen.hideAsync();
  }, [hasHydrated]);

  if (!hasHydrated) return null;

  const dark = { contentStyle: { paddingTop, backgroundColor: night.background } };
  return (
    <PlayerProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { paddingTop, backgroundColor: colors.background } }}>
        <Stack.Protected guard={!onboarding.completed}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={onboarding.completed}>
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
