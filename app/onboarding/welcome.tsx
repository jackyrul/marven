import { useRouter } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

import { InstallHint } from '@/components/InstallHint';
import { LanguagePicker } from '@/components/LanguagePicker';
import { RestoreCopy } from '@/components/RestoreCopy';
import { Button, Screen, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { t } from '@/lib/i18n';

const logo = require('@/assets/images/conscious-life-logo.png');

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <Screen>
      <View style={styles.center}>
        <Image source={logo} style={{ width: 112, height: 112 }} resizeMode="contain" />
        <Text accessibilityRole="header" style={styles.title}>{t('Notice. Release. Create.')}</Text>
        <Text style={[text.body, { textAlign: 'center', maxWidth: 320 }]}>
          {t('A few minutes a day to move from reacting to choosing.')}
        </Text>
      </View>
      <View style={{ alignItems: 'center' }}>
        <LanguagePicker />
      </View>
      <InstallHint />
      <Button label={t('Begin')} onPress={() => router.push('/onboarding/path-selection')} />
      <RestoreCopy label={t('I have a copy of my notes')} confirm={false} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flexGrow: 1, minHeight: 380, alignItems: 'center', justifyContent: 'center', gap: 18 },
  title: { ...text.title, fontSize: 36, lineHeight: 44, textAlign: 'center', color: colors.primary },
});
