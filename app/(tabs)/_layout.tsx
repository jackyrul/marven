import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tabLogo = require('@/assets/images/conscious-life-logo.png');

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useAppState } from '@/state/AppState';

export default function TabLayout() {
  const { blocks, activeBlock } = useAppState();
  const colorScheme = useColorScheme() ?? 'light';
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom;
  const activeBlocksCount = blocks.filter((item) => item.status === 'Active').length;
  const metatrackBadge = activeBlock ? '1' : undefined;
  const blocksBadge = activeBlocksCount > 0 ? String(activeBlocksCount) : undefined;

  return (
    <Tabs
      initialRouteName="today"
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        tabBarInactiveTintColor: '#7a7982',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: 'rgba(199, 197, 205, 0.5)',
          backgroundColor: '#fbf9f5',
          paddingTop: 8,
          paddingBottom: Math.max(bottomInset, 10),
          height: 62 + Math.max(bottomInset, 10),
        },
        tabBarLabelStyle: {
          fontSize: 11,
        },
        sceneStyle: {
          paddingTop: 0,
          backgroundColor: '#fbf9f5',
        },
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="today"
        options={{
          title: 'Today',
          tabBarIcon: () => (
            <Image source={tabLogo} style={{ width: 28, height: 28 }} resizeMode="contain" />
          ),
        }}
      />
      <Tabs.Screen
        name="intentions"
        options={{
          title: 'Intentions',
          tabBarIcon: ({ color }) => (
            <SymbolView name="heart.text.square" size={18} tintColor={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="metatrack"
        options={{
          title: 'MetaTrack',
          tabBarBadge: metatrackBadge,
          tabBarIcon: ({ color }) => (
            <SymbolView name="waveform.path.ecg" size={18} tintColor={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="blocks"
        options={{
          title: 'Blocks',
          tabBarBadge: blocksBadge,
          tabBarIcon: ({ color }) => (
            <SymbolView name="square.grid.2x2" size={18} tintColor={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Journal',
          tabBarIcon: ({ color }) => (
            <SymbolView name="pencil" size={18} tintColor={color} />
          ),
        }}
      />
    </Tabs>
  );
}
