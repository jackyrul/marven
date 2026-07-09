import { Link, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
import { makeProgramId, programSpheres } from '@/constants/programLibrary';
import { useAppState } from '@/state/AppState';

export default function ProgramLibraryScreen() {
  const { blocks } = useAppState();

  const sphereStats = useMemo(() => {
    const blockByProgramId = new Map(
      blocks
        .filter((block) => block.libraryProgramId)
        .map((block) => [block.libraryProgramId as string, block])
    );

    return programSpheres.map((sphere) => {
      let marked = 0;
      let released = 0;
      for (let index = 0; index < sphere.programs.length; index += 1) {
        const block = blockByProgramId.get(makeProgramId(sphere.id, index));
        if (!block) continue;
        marked += 1;
        if (block.status === 'Released') released += 1;
      }
      return { sphere, marked, released };
    });
  }, [blocks]);

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={[etherealStyles.screenContent, styles.container]}>
        <View style={styles.header}>
          <Text style={etherealStyles.sectionEyebrow}>Program Library</Text>
          <Text style={styles.title}>Find the programs that run you.</Text>
          <Text style={styles.subtitle}>
            Read slowly and notice your body. If a line stirs something — tension, resistance, a
            familiar heaviness — it resonates. Mark it and release it with MetaTrack.
          </Text>
        </View>

        <View style={styles.list}>
          {sphereStats.map(({ sphere, marked, released }) => (
            <Link key={sphere.id} href={`/library/${sphere.id}` as Href} asChild>
              <Pressable style={[etherealStyles.glassPanel, styles.sphereCard]}>
                <View style={styles.sphereHeader}>
                  <Text style={styles.sphereTitle}>{sphere.title}</Text>
                  <Text style={styles.arrow}>›</Text>
                </View>
                <Text style={styles.sphereTagline}>{sphere.tagline}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>{sphere.programs.length} programs</Text>
                  {marked > 0 ? (
                    <Text style={styles.metaProgress}>
                      {released} released · {marked - released} in work
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = {
  scrollContent: {
    paddingBottom: 88,
  },
  container: {
    paddingTop: 8,
    gap: spacing.stackMd,
  },
  header: {
    gap: 8,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  list: {
    gap: 12,
  },
  sphereCard: {
    gap: 6,
  },
  sphereHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    gap: 8,
  },
  sphereTitle: {
    ...typography.bodyLg,
    color: colors.onSurface,
    fontWeight: '600' as const,
    flex: 1,
  },
  arrow: {
    ...typography.headlineMd,
    color: colors.primary,
  },
  sphereTagline: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  metaRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginTop: 2,
  },
  metaText: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  metaProgress: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600' as const,
  },
};
