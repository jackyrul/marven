import { useRouter, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

type PathOption = {
  id: 'clear' | 'discover' | 'release';
  title: string;
  description: string;
  icon: SymbolName;
  nextHref: Href;
};

const pathOptions: PathOption[] = [
  {
    id: 'clear',
    title: 'I know what I want',
    description: 'Create a path around a clear intention.',
    icon: 'scope',
    nextHref: '/onboarding/set-intention?path=clear',
  },
  {
    id: 'discover',
    title: "I don't know what I truly want",
    description: 'Start with the intention to discover what is truly yours.',
    icon: 'sparkle.magnifyingglass',
    nextHref: '/onboarding/your-plan?path=discover&intention=I%20want%20to%20know%20what%20I%20truly%20want',
  },
  {
    id: 'release',
    title: 'I feel bad right now',
    description: 'Begin by releasing the emotion that is active now.',
    icon: 'heart.slash',
    nextHref: '/flow/emotional-support',
  },
];

export default function PathSelectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedPathId, setSelectedPathId] = useState<PathOption['id'] | null>(null);

  const selectedPath = useMemo(
    () => pathOptions.find((option) => option.id === selectedPathId) ?? null,
    [selectedPathId]
  );

  return (
    <ScrollView style={etherealStyles.screen} contentContainerStyle={styles.scrollContent}>
      <View
        style={[
          etherealStyles.screenContent,
          styles.container,
          { paddingTop: Math.max(insets.top + 20, 44) },
        ]}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose your path</Text>
          <Text style={styles.subtitle}>Your path can change. Start where you are.</Text>
        </View>

        <View style={styles.optionList}>
          {pathOptions.map((option) => {
            const isActive = option.id === selectedPathId;

            return (
              <Pressable
                key={option.id}
                onPress={() => setSelectedPathId(option.id)}
                style={[styles.optionCard, isActive ? styles.optionCardActive : null]}>
                <View style={styles.optionLeading}>
                  <SymbolView
                    name={option.icon}
                    size={18}
                    tintColor={isActive ? colors.primary : colors.onSurfaceVariant}
                  />
                </View>
                <View style={styles.optionBody}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
                <Text style={[styles.chevron, isActive ? styles.chevronActive : null]}>›</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.footer}>
          {selectedPath ? (
            <Pressable
              style={[etherealStyles.buttonPrimary, styles.footerButton]}
              onPress={() => router.push(selectedPath.nextHref)}>
              <Text style={etherealStyles.buttonPrimaryText}>Continue</Text>
            </Pressable>
          ) : (
            <View style={[etherealStyles.buttonPrimary, styles.footerButton, styles.disabledButton]}>
              <Text style={etherealStyles.buttonPrimaryText}>Select a path to continue</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = {
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  container: {
    paddingTop: 16,
    gap: spacing.stackMd,
  },
  header: {
    gap: spacing.stackSm,
  },
  title: {
    ...typography.headlineLgMobile,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  optionList: {
    gap: spacing.stackSm,
  },
  optionCard: {
    ...etherealStyles.glassPanel,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    padding: spacing.gutter,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  optionCardActive: {
    borderColor: colors.lavender,
    backgroundColor: 'rgba(237, 220, 254, 0.35)',
  },
  optionLeading: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: colors.surfaceContainer,
    marginRight: spacing.stackSm,
  },
  optionBody: {
    flex: 1,
    gap: 3,
  },
  optionTitle: {
    ...typography.bodyMd,
    fontWeight: '600' as const,
    color: colors.onSurface,
  },
  optionDescription: {
    ...typography.caption,
    color: colors.onSurfaceVariant,
  },
  chevron: {
    fontSize: 28,
    color: colors.outline,
    marginLeft: spacing.stackSm,
  },
  chevronActive: {
    color: colors.primary,
  },
  footer: {
    marginTop: 'auto' as const,
    paddingBottom: 32,
  },
  footerButton: {
    width: '100%' as const,
    minHeight: 58,
    paddingVertical: 15,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  disabledButton: {
    opacity: 0.5,
  },
};
