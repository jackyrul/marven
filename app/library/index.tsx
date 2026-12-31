import { useRouter, type Href } from 'expo-router';
import { Text, View } from 'react-native';

import { Heading, LinkRow, Screen, text, useGoBack } from '@/components/ui';
import { programSpheres } from '@/constants/programLibrary';
import { t, tn } from '@/lib/i18n';
import { useAppState } from '@/state/AppState';

export default function LibraryScreen() {
  const router = useRouter();
  const goBack = useGoBack('/practice');
  const { blocks, libraryCursor } = useAppState();

  const note = (id: string, total: number) => {
    const mine = blocks.filter((block) => block.libraryProgramId?.startsWith(`${id}-`));
    const released = mine.filter((block) => block.status === 'Released').length;
    const seen = Math.min(libraryCursor[id] ?? 0, total);
    if (seen === 0 && mine.length === 0) return tn(total, '{count} card', '{count} cards');
    return t('{seen} of {total} seen · {mine} yours · {released} released', { seen, total, mine: mine.length, released });
  };

  return (
    <Screen onBack={goBack}>
      <Heading title={t('Which part of life?')} body={t('One statement at a time. Your body will say which are yours.')} />
      <View style={{ gap: 10 }}>
        {programSpheres.map((sphere) => (
          <LinkRow
            key={sphere.id}
            title={t(sphere.title)}
            note={note(sphere.id, sphere.programs.length)}
            onPress={() => router.push(`/library/${sphere.id}` as Href)}
          />
        ))}
      </View>
      <Text style={text.caption}>
        {t('These are statements people often carry, not truths about you. It is self-reflection, not medical care: keep your doctor and your treatment.')}
      </Text>
    </Screen>
  );
}
