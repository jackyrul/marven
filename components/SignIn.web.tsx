import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Button, ErrorNote, Field, Heading, Screen, text } from '@/components/ui';
import { ApiError, cloud, type Account } from '@/lib/cloud/api';
import { invite as openedInvite } from '@/lib/cloud/invite';
import { t } from '@/lib/i18n';
import { appStore } from '@/state/appStore';

const logo = require('@/assets/images/conscious-life-logo.png');
const MIN_PASSWORD = 10;

function explain(error: unknown): string {
  switch (error instanceof ApiError ? error.code : '') {
    case 'credentials':
      return t('The login or the password is not right.');
    case 'slow-down':
      return t('Too many tries. Wait 15 minutes and try again.');
    case 'invite':
      return t('This link was already used or is too old. Ask Claude for a new one.');
    case 'taken':
      return t('This login is taken. Choose another one.');
    case 'login':
      return t('A login is 3 to 64 characters, without spaces.');
    case 'offline':
      return t('No connection. Try again when you are online.');
    default:
      return t('Something went wrong. Try again.');
  }
}

export function SignIn({ onDone }: { onDone: () => void }) {
  const [invite, setInvite] = useState(openedInvite);
  const known = invite?.login || appStore.getSnapshot().account?.login || '';
  const [login, setLogin] = useState(known);
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = Boolean(invite) && password.length > 0 && password.length < MIN_PASSWORD;
  const ready = login.trim().length > 0 && password.length > 0 && !tooShort;

  /** The link works once: a reload must not offer it again. */
  const leaveInvite = () => {
    if (openedInvite) window.history.replaceState(null, '', '/');
    onDone();
  };

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const account: Account = invite
        ? await cloud.redeemInvite(invite.token, login, password)
        : await cloud.logIn(login, password);
      leaveInvite();
      void appStore.signIn(account);
    } catch (reason) {
      setError(explain(reason));
      setBusy(false);
    }
  };

  const title = !invite ? t('Welcome back') : invite.login ? t('Choose a new password') : t('Create your account');
  return (
    <Screen>
      <View style={styles.center}>
        <Image source={logo} style={{ width: 88, height: 88 }} resizeMode="contain" />
      </View>
      <Heading title={title} body={invite ? t('Your notes will be kept in this account and open on any phone after you sign in.') : undefined} />
      {/* A real form lets the iPhone offer to save the password and fill it in with Face ID. */}
      <form onSubmit={(event) => event.preventDefault()} style={{ display: 'contents' }}>
        <View style={{ gap: 8 }}>
          <Text style={text.strong}>{t('Login')}</Text>
          <Field
            multiline={false}
            value={login}
            onChangeText={setLogin}
            editable={!invite?.login}
            accessibilityLabel={t('Login')}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
          />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={text.strong}>{t('Password')}</Text>
          <Field
            multiline={false}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={() => void submit()}
            accessibilityLabel={t('Password')}
            secureTextEntry={!visible}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={invite ? 'new-password' : 'current-password'}
          />
          {invite ? <Text style={text.caption}>{t('At least {count} characters. Let the phone suggest one and save it.', { count: MIN_PASSWORD })}</Text> : null}
        </View>
      </form>
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <Button busy={busy} disabled={!ready} label={invite ? t('Save and enter') : t('Sign in')} onPress={() => void submit()} />
      <Button kind="quiet" label={visible ? t('Hide the password') : t('Show the password')} onPress={() => setVisible(!visible)} />
      {invite ? (
        <Button
          kind="quiet"
          label={t('I already have an account')}
          onPress={() => {
            setInvite(null);
            leaveInvite();
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', paddingTop: 48, paddingBottom: 8 } });
