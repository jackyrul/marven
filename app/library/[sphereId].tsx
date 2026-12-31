import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Heading, Panel, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { describeProgram, getSphereById, makeProgramId, type ProgramSphere } from '@/constants/programLibrary';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { t } from '@/lib/i18n';
import { releaseQueue, useAppState } from '@/state/AppState';

/** The protocol ranks blocks 3, 2, 1. One tap both marks a program and ranks it. */
const ANSWERS = [
  { label: 'Strongly', intensity: 9 },
  { label: 'Somewhat', intensity: 6 },
  { label: 'A little', intensity: 3 },
];

export default function SphereScreen() {
  const { sphereId } = useLocalSearchParams<{ sphereId: string }>();
  const goBack = useGoBack('/practice');
  const sphere = getSphereById(sphereId);
  if (!sphere) {
    return (
      <Screen onBack={goBack}>
        <Heading title={t('This section does not exist')} />
      </Screen>
    );
  }
  return <Review key={sphere.id} sphere={sphere} />;
}

function Review({ sphere }: { sphere: ProgramSphere }) {
  const router = useRouter();
  const goBack = useGoBack('/practice');
  const { blocks, libraryCursor, setLibraryCursor, createBlock, deleteBlock } = useAppState();
  const total = sphere.programs.length;
  const index = Math.min(libraryCursor[sphere.id] ?? 0, total);
  // Undo removes only the block made by the last tap, never an older one with history.
  const [lastBlock, setLastBlock] = useState<{ index: number; id: string } | null>(null);
  const mine = releaseQueue(blocks).filter((block) => block.libraryProgramId?.startsWith(`${sphere.id}-`));

  const answer = (intensity: number | null) => {
    const programId = makeProgramId(sphere.id, index);
    const known = blocks.some((block) => block.libraryProgramId === programId);
    if (intensity !== null && !known) {
      const block = createBlock({
        title: describeProgram(sphere, index).title,
        emotion: sphere.title,
        body: '',
        thought: '',
        intensity,
        source: 'library',
        libraryProgramId: programId,
      });
      setLastBlock({ index, id: block.id });
    } else {
      setLastBlock(null);
    }
    setLibraryCursor(sphere.id, index + 1);
  };

  const undo = () => {
    if (lastBlock?.index === index - 1) deleteBlock(lastBlock.id);
    setLastBlock(null);
    setLibraryCursor(sphere.id, index - 1);
  };

  const releaseButton = mine[0] ? (
    <Button
      kind={index >= total ? 'primary' : 'quiet'}
      icon="wave"
      label={t('Release what I found ({count})', { count: mine.length })}
      onPress={() => router.push(sessionHref(mine[0].id) as Href)}
    />
  ) : null;

  if (index >= total) {
    return (
      <Screen onBack={goBack}>
        <Heading title={t('You went through all {total}', { total })} body={mine.length > 0 ? t('Start with the strongest one.') : t('Nothing here holds you right now.')} />
        {releaseButton}
        <Button kind="secondary" icon="rewind" label={t('Go through them again')} onPress={() => setLibraryCursor(sphere.id, 0)} />
      </Screen>
    );
  }

  const { statement, untrue } = describeProgram(sphere, index);
  return (
    <Screen onBack={goBack} right={<Text style={text.caption}>{t('{step} of {total}', { step: index + 1, total })}</Text>}>
      <Text style={text.caption}>{t(sphere.title)}</Text>
      <Panel style={styles.card}>
        <Text style={styles.statement}>{statement}</Text>
        <Text style={text.body}>{untrue ? t('Does this feel untrue about you?') : t('Does this live in you?')}</Text>
      </Panel>
      {needsSupport(sphere.programs[index]) ? <SupportCard /> : null}
      <Button kind="secondary" label={t('No')} onPress={() => answer(null)} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {ANSWERS.map((item) => (
          <Button key={item.label} label={t(item.label)} onPress={() => answer(item.intensity)} style={{ flex: 1, paddingHorizontal: 6 }} />
        ))}
      </View>
      <View>
        {index > 0 ? <Button kind="quiet" icon="undo" label={t('Previous card')} onPress={undo} /> : null}
        {releaseButton}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Fixed minimum height keeps the answers under the thumb while cards change.
  card: { minHeight: 250, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  statement: { ...text.title, fontSize: 25, lineHeight: 34, textAlign: 'center', color: colors.primary },
});
