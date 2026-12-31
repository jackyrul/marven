import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Chip, Chips, Heading, Screen, text, useGoBack } from '@/components/ui';
import { colors, radii } from '@/constants/EtherealModernism';
import { sessionHref } from '@/lib/guide';
import { t } from '@/lib/i18n';
import { useAppState, type BlockStatus } from '@/state/AppState';

const STATUSES: BlockStatus[] = ['Active', 'Softened', 'Released'];
const empty = (): Record<BlockStatus, string> => ({
  Active: t('Nothing is pressing right now. When a feeling shows up, add it here, or look through the library.'),
  Softened: t('Blocks that became lighter but are not gone yet will wait here.'),
  Released: t('What you let go of will be kept here, so you can see how far you have come.'),
});

export default function BlocksScreen() {
  const router = useRouter();
  const { blocks } = useAppState();
  const goBack = useGoBack('/me');
  const [status, setStatus] = useState<BlockStatus>('Active');
  const visible = blocks
    .filter((block) => block.status === status)
    .sort((a, b) =>
      status === 'Released' ? b.updatedAt - a.updatedAt : b.intensityCurrent - a.intensityCurrent || b.createdAt - a.createdAt
    );

  return (
    <Screen onBack={goBack}>
      <Heading title={t('Blocks')} body={t('Strongest first. The small ones often fall apart by themselves.')} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button icon="plus" label={t('Add')} onPress={() => router.push('/flow/emotional-support')} style={{ flex: 1 }} />
        <Button kind="secondary" icon="book" label={t('Library')} onPress={() => router.push('/library')} style={{ flex: 1 }} />
      </View>
      <Chips>
        {STATUSES.map((item) => (
          <Chip
            key={item}
            label={`${t(item)} ${blocks.filter((block) => block.status === item).length}`}
            active={item === status}
            onPress={() => setStatus(item)}
          />
        ))}
      </Chips>
      {visible.length === 0 ? <Text style={text.body}>{empty()[status]}</Text> : null}
      <View style={{ gap: 10 }}>
        {visible.map((block) => (
          <View key={block.id} style={styles.card}>
            <Pressable accessibilityRole="button" onPress={() => router.push(`/blocks/${block.id}` as Href)} style={{ gap: 8 }}>
              <Text style={text.strong}>{block.title}</Text>
              <View style={styles.meter}>
                <View style={[styles.fill, { width: `${block.intensityCurrent * 10}%` }]} />
              </View>
              <Text style={text.caption}>
                {[
                  t(block.emotion),
                  t(block.body),
                  block.intensityInitial === block.intensityCurrent
                    ? `${block.intensityCurrent}/10`
                    : `${block.intensityInitial} → ${block.intensityCurrent}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </Pressable>
            {block.status === 'Released' ? null : (
              <Button kind="secondary" icon="wave" label={t('Release')} onPress={() => router.push(sessionHref(block.id) as Href)} />
            )}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 16,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: 'rgba(199,197,205,0.35)',
    backgroundColor: colors.softIvory,
  },
  meter: { height: 4, borderRadius: 2, backgroundColor: colors.surfaceContainerHigh, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.lavender },
});
