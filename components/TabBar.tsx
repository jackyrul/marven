import { Tabs, useRouter, type Href } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/iconPaths';
import { text } from '@/components/ui';
import { colors, radii } from '@/constants/EtherealModernism';
import { methodHref } from '@/lib/guide';
import { usePlayer } from '@/lib/player/context';
import { t } from '@/lib/i18n';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: IconName }> = {
  today: { label: 'Today', icon: 'sun' },
  practice: { label: 'Practice', icon: 'compass' },
  me: { label: 'Me', icon: 'heart' },
};

export function TabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <View style={styles.pill}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const active = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={t(tab.label)}
              accessibilityState={{ selected: active }}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!active && !event.defaultPrevented) navigation.navigate(route.name);
              }}
              style={[styles.tab, active ? styles.tabActive : null]}>
              <Icon name={tab.icon} size={21} color={active ? colors.primary : '#85838c'} />
              <Text style={[styles.tabText, active ? { color: colors.primary } : null]}>{t(tab.label)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('Quick actions')} onPress={() => setOpen(true)} style={styles.plus}>
        <Icon name="plus" size={26} color="#241c00" />
      </Pressable>
      <QuickActions open={open} onClose={() => setOpen(false)} />
    </View>
  );
}

function QuickActions({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { playing, toggle } = usePlayer();
  const go = (href: string) => {
    onClose();
    router.push(href as Href);
  };
  const actions: { icon: IconName; title: string; note: string; onPress: () => void }[] = [
    { icon: 'heart', title: t('I feel bad'), note: t('Name it and release it'), onPress: () => go('/flow/emotional-support') },
    { icon: 'message', title: t('Tell the guide'), note: t('Say it in your own words, it sorts it out'), onPress: () => go('/guide') },
    {
      icon: playing ? 'pause' : 'play',
      title: playing ? t('Pause MetaTrack') : t('Play MetaTrack'),
      note: t('In the background, while you live your day'),
      onPress: () => {
        // The first tap must start the sound itself, or iOS will block it.
        toggle();
        onClose();
      },
    },
    { icon: 'plus', title: t('New segment'), note: t('Choose how the next part of the day goes'), onPress: () => go(methodHref('segment')) },
  ];
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel={t('Close')} style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 14) + 8 }]}>
        <View style={styles.handle} />
        <Text style={[text.section, { paddingHorizontal: 4, paddingBottom: 6 }]}>{t('What do you need?')}</Text>
        {actions.map((action) => (
          <Pressable
            key={action.title}
            accessibilityRole="button"
            onPress={action.onPress}
            style={({ pressed }) => [styles.action, pressed ? { backgroundColor: colors.surfaceContainerLow } : null]}>
            <View style={styles.actionIcon}>
              <Icon name={action.icon} size={21} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[text.strong, { fontSize: 17 }]}>{action.title}</Text>
              <Text style={text.caption}>{action.note}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'center', gap: 10, paddingHorizontal: 20 },
  pill: {
    flex: 1,
    maxWidth: 420,
    flexDirection: 'row',
    height: 62,
    padding: 5,
    borderRadius: 31,
    backgroundColor: colors.softIvory,
    borderWidth: 1,
    borderColor: 'rgba(199,197,205,0.5)',
    boxShadow: '0 8px 24px rgba(24,27,49,0.12)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 26 },
  tabActive: { backgroundColor: 'rgba(184,169,201,0.22)' },
  tabText: { ...text.caption, fontSize: 11, lineHeight: 14, fontWeight: '600', color: '#85838c' },
  plus: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    boxShadow: '0 8px 24px rgba(115,92,0,0.25)',
  },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,18,33,0.45)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    maxWidth: 560,
    marginHorizontal: 'auto',
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 38, height: 4, borderRadius: 2, backgroundColor: colors.outlineVariant, marginBottom: 14 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66, paddingHorizontal: 4, borderRadius: radii.xl },
  actionIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(184,169,201,0.24)' },
});
