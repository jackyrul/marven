import { useRouter } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

import { InstallHint } from '@/components/InstallHint';
import { Button, Screen, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';

const logo = require('@/assets/images/conscious-life-logo.png');

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <Screen>
      <View style={styles.center}>
        <Image source={logo} style={{ width: 112, height: 112 }} resizeMode="contain" />
        <Text accessibilityRole="header" style={styles.title}>Notice. Release. Create.</Text>
        <Text style={[text.body, { textAlign: 'center', maxWidth: 320 }]}>
          A few minutes a day to move from reacting to choosing.
        </Text>
      </View>
      <InstallHint />
      <Button label="Begin" onPress={() => router.push('/onboarding/path-selection')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flexGrow: 1, minHeight: 380, alignItems: 'center', justifyContent: 'center', gap: 18 },
  title: { ...text.title, fontSize: 36, lineHeight: 44, textAlign: 'center', color: colors.primary },
});
