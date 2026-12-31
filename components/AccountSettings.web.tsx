import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, ErrorNote, Panel, text } from '@/components/ui';
import { setApiKey } from '@/lib/ai/key';
import { t } from '@/lib/i18n';
import { forgetRecordings } from '@/lib/player/recordings.web';
import { appStore } from '@/state/appStore';
import { useStoreSnapshot } from '@/state/AppState';

export function AccountSettings() {
  const { account, sync } = useStoreSnapshot();
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!account) return null;

  const logOut = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await appStore.signOut();
      setApiKey('');
      await forgetRecordings();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <Panel>
      <Text style={text.section}>{t('Account')}</Text>
      <Text style={text.body}>{account.login}</Text>
      <Text style={text.caption}>
        {sync === 'saved'
          ? t('Everything is saved in your account.')
          : sync === 'saving'
            ? t('Saving…')
            : t('No connection. Your latest notes are safe on this phone and will be sent as soon as it is back.')}
      </Text>
      {failed ? <ErrorNote>{t('Could not log out: the server did not answer. Connect to the internet and try again.')}</ErrorNote> : null}
      {leaving ? (
        <View style={{ gap: 8 }}>
          <Text style={text.body}>{t('Log out on this phone? Your notes stay in the account. The Claude key will be removed from this phone.')}</Text>
          <Button kind="danger" busy={busy} label={t('Log out')} onPress={() => void logOut()} />
          <Button kind="quiet" label={t('Stay')} onPress={() => setLeaving(false)} />
        </View>
      ) : (
        <Button kind="quiet" label={t('Log out')} onPress={() => setLeaving(true)} />
      )}
    </Panel>
  );
}
