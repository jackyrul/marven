import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';

import { colors, etherealStyles, spacing, typography } from '@/constants/EtherealModernism';
const logo = require('@/assets/images/conscious-life-logo.png');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={etherealStyles.screen}>
      <View style={styles.auraTop} />
      <View style={styles.auraMid} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[etherealStyles.screenContent, styles.container]}>
          <View style={styles.iconSection}>
            <View style={styles.logoHalo}>
              <View style={styles.logoFrame}>
                <View style={styles.logoInner}>
                  <Image source={logo} style={styles.logoImage} resizeMode="contain" />
                </View>
              </View>
            </View>
          </View>

          <View style={styles.heroBlock}>
            <Text style={styles.title}>Create your life consciously</Text>
            <Text style={styles.subtitle}>Move from reactivity and return to your center.</Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.beginButton, pressed ? styles.beginButtonPressed : null]}
              onPress={() => router.push('/onboarding/path-selection')}>
              <Text style={styles.beginButtonText}>Begin</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = {
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 36,
  },
  container: {
    justifyContent: 'space-between' as const,
    paddingTop: 12,
    paddingBottom: 30,
    gap: spacing.stackMd,
  },
  auraTop: {
    position: 'absolute' as const,
    top: -120,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(184, 169, 201, 0.12)',
  },
  auraMid: {
    position: 'absolute' as const,
    top: 200,
    left: -120,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(45, 48, 71, 0.05)',
  },
  iconSection: {
    alignItems: 'center' as const,
    marginTop: 20,
  },
  logoHalo: {
    width: 122,
    height: 122,
    borderRadius: 61,
    backgroundColor: 'rgba(45, 48, 71, 0.09)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  logoFrame: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  logoInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  logoImage: {
    width: 32,
    height: 32,
  },
  heroBlock: {
    gap: 14,
    marginTop: spacing.stackMd,
    alignItems: 'center' as const,
  },
  title: {
    ...typography.displayLg,
    fontSize: 50,
    lineHeight: 56,
    textAlign: 'center' as const,
    maxWidth: 340,
  },
  subtitle: {
    ...typography.bodyLg,
    color: colors.onSurfaceVariant,
    fontSize: 17,
    lineHeight: 27,
    maxWidth: 336,
    textAlign: 'center' as const,
  },
  actions: {
    gap: 12,
    marginBottom: 2,
  },
  beginButton: {
    width: '100%' as const,
    minHeight: 58,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    shadowColor: '#181b31',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 4,
  },
  beginButtonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  beginButtonText: {
    ...typography.labelMd,
    color: '#ffffff',
    textTransform: 'none' as const,
    fontSize: 15,
    letterSpacing: 0.4,
  },
  secondaryAction: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(45, 48, 71, 0.14)',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  secondaryActionPressed: {
    opacity: 0.85,
  },
  secondaryText: {
    ...typography.labelMd,
    color: colors.onSurfaceVariant,
    letterSpacing: 0.3,
  },
};
