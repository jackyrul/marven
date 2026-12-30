import { useRouter, type Href } from 'expo-router';
import { Text, View } from 'react-native';

import { Heading, LinkRow, Screen, text, useGoBack } from '@/components/ui';
import { programSpheres } from '@/constants/programLibrary';
import { useAppState } from '@/state/AppState';

export default function LibraryScreen() {
  const router = useRouter();
  const goBack = useGoBack('/practice');
  const { blocks, libraryCursor } = useAppState();

  const note = (id: string, total: number) => {
    const mine = blocks.filter((block) => block.libraryProgramId?.startsWith(`${id}-`));
    const released = mine.filter((block) => block.status === 'Released').length;
    const seen = Math.min(libraryCursor[id] ?? 0, total);
    if (seen === 0 && mine.length === 0) return `${total} cards`;
    return `${seen} of ${total} seen · ${mine.length} yours · ${released} released`;
  };

  return (
    <Screen onBack={goBack}>
      <Heading title="Which part of life?" body="One statement at a time. Your body will say which are yours." />
      <View style={{ gap: 10 }}>
        {programSpheres.map((sphere) => (
          <LinkRow
            key={sphere.id}
            title={sphere.title}
            note={note(sphere.id, sphere.programs.length)}
            onPress={() => router.push(`/library/${sphere.id}` as Href)}
          />
        ))}
      </View>
      <Text style={text.caption}>
        These are statements people often carry, not truths about you. It is self-reflection, not medical care: keep your
        doctor and your treatment.
      </Text>
    </Screen>
  );
}
