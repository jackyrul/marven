import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/iconPaths';
import { Heading, Screen, text } from '@/components/ui';
import { colors, radii } from '@/constants/EtherealModernism';
import { getMethod, laws, type MethodId } from '@/constants/methods';
import { methodHref } from '@/lib/guide';

type Item = { title: string; note: string; href: string };
type Door = { id: string; icon: IconName; title: string; when: string; items: Item[] };

const method = (id: MethodId): Item => {
  const found = getMethod(id)!;
  return { title: found.title, note: `${found.minutes} min · ${found.tagline}`, href: methodHref(id) };
};

/** Sixteen practices behind three plain questions: nobody has to know the theory to choose. */
const doors: Door[] = [
  {
    id: 'release',
    icon: 'wave',
    title: 'Let go',
    when: 'Something is heavy, charged or keeps repeating',
    items: [
      { title: 'I feel bad', note: '3 min · Name it, find it in the body, release it', href: '/flow/emotional-support' },
      { title: 'Evening Release', note: '10–30 min · Everything charged from today', href: '/practice/evening-release' },
      { title: 'Program Library', note: 'Statements by life sphere, one card at a time', href: '/library' },
      { title: 'Secondary Gains', note: '5 min · What keeps a situation in place', href: '/practice/secondary-gains' },
      method('backtrack'),
    ],
  },
  {
    id: 'create',
    icon: 'star',
    title: 'Create',
    when: 'I want something, or want to know what I want',
    items: [
      method('workshop'),
      method('conscious-creation'),
      method('desire-clarity'),
      method('segment'),
      method('pivot'),
      method('happy-future'),
      method('evening'),
    ],
  },
  {
    id: 'allow',
    icon: 'wind',
    title: 'Allow',
    when: 'I am tense, controlling or wanting too hard',
    items: [method('allowing'), method('sufficiency'), method('observer'), method('breath')],
  },
];

export default function PracticeScreen() {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <Screen>
      <View style={{ paddingTop: 8 }}>
        <Heading title="What is true right now?" />
      </View>
      {doors.map((door) => {
        const expanded = open === door.id;
        return (
          <View key={door.id} style={styles.door}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setOpen(expanded ? null : door.id)}
              style={styles.doorHead}>
              <View style={styles.doorIcon}>
                <Icon name={door.icon} size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={text.section}>{door.title}</Text>
                <Text style={text.caption}>{door.when}</Text>
              </View>
              <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}>
                <Icon name="forward" size={20} color={colors.outline} />
              </View>
            </Pressable>
            {expanded
              ? door.items.map((item) => (
                  <Pressable
                    key={item.title}
                    accessibilityRole="button"
                    onPress={() => router.push(item.href as Href)}
                    style={({ pressed }) => [styles.item, pressed ? { opacity: 0.6 } : null]}>
                    <Text style={text.strong}>{item.title}</Text>
                    <Text style={text.caption}>{item.note}</Text>
                  </Pressable>
                ))
              : null}
          </View>
        );
      })}
      <View style={{ gap: 14, paddingHorizontal: 4, paddingTop: 4 }}>
        {Object.values(laws).map((law) => (
          <Text key={law.title} style={text.caption}>
            <Text style={{ fontWeight: '600', color: colors.onSurface }}>{law.title}. </Text>
            {law.idea}
          </Text>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  door: { borderRadius: radii.card, borderWidth: 1, borderColor: 'rgba(199,197,205,0.4)', backgroundColor: colors.softIvory, overflow: 'hidden' },
  doorHead: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, minHeight: 88 },
  doorIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(184,169,201,0.24)' },
  item: { gap: 2, paddingVertical: 13, paddingHorizontal: 18, borderTopWidth: 1, borderTopColor: colors.surfaceContainer },
});
