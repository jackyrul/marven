import { useState } from 'react';
import { Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconButton, Panel, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';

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

/** Safari and the installed icon keep separate data, so installing should come before the first notes. */
export function InstallHint() {
  const [visible, setVisible] = useState(shouldShow);
  if (!visible) return null;
  return (
    <Panel style={{ flexDirection: 'row', alignItems: 'flex-start', paddingRight: 6 }}>
      <View style={{ paddingTop: 2 }}>
        <Icon name="share" size={22} color={colors.secondary} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={text.strong}>Put Marven on your Home Screen first</Text>
        <Text style={text.caption}>
          Tap Share (on newer iPhones it is inside the ••• button), then “Add to Home Screen”, and start from the icon. It opens full screen and works offline. Notes
          made here in the browser stay in the browser.
        </Text>
      </View>
      <IconButton
        icon="close"
        label="Hide"
        color={colors.outline}
        onPress={() => {
          window.localStorage.setItem(DISMISSED, '1');
          setVisible(false);
        }}
      />
    </Panel>
  );
}
