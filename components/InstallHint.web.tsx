import { useState } from 'react';
import { Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconButton, Panel, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { t } from '@/lib/i18n';

const DISMISSED = 'marven.install-hint';

function shouldShow(): boolean {
  if (typeof window === 'undefined') return false;
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const phone = /iPhone|iPad|Android/i.test(navigator.userAgent);
  try {
    return phone && !standalone && !window.localStorage.getItem(DISMISSED);
  } catch {
    return false;
  }
}

/** Safari and the installed icon do not share a sign-in, so the icon asks for the login once more. */
export function InstallHint() {
  const [visible, setVisible] = useState(shouldShow);
  if (!visible) return null;
  return (
    <Panel style={{ flexDirection: 'row', alignItems: 'flex-start', paddingRight: 6 }}>
      <View style={{ paddingTop: 2 }}>
        <Icon name="share" size={22} color={colors.secondary} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={text.strong}>{t('Put Marven on your Home Screen')}</Text>
        <Text style={text.caption}>
          {t('In Safari tap •••, then Share, and find “Add to Home Screen” in the list (it may be under “View More”). Open Marven from the icon and sign in with the same login. It works full screen and offline.')}
        </Text>
      </View>
      <IconButton
        icon="close"
        label={t('Hide')}
        color={colors.outline}
        onPress={() => {
          window.localStorage.setItem(DISMISSED, '1');
          setVisible(false);
        }}
      />
    </Panel>
  );
}
