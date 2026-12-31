import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { AccountSettings } from '@/components/AccountSettings';
import { LanguagePicker } from '@/components/LanguagePicker';
import { RestoreCopy } from '@/components/RestoreCopy';
import { Button, Chip, Chips, ErrorNote, Field, Heading, Panel, Screen, text, useGoBack } from '@/components/ui';
import { setApiKey, useAiAccount } from '@/lib/ai/key';
import { useAi } from '@/lib/ai/useAi';
import { saveBackup } from '@/lib/backup';
import { usePlayer } from '@/lib/player/context';
import { tracks } from '@/lib/player/tracks';
import { BUILD_ID } from '@/lib/version';
import { t, tn } from '@/lib/i18n';
import { useAppState, useStoreSnapshot, type TrackId } from '@/state/AppState';

export default function SettingsScreen() {
  const goBack = useGoBack('/me');
  return (
    <Screen onBack={goBack}>
      <Heading title={t('Settings')} />
      <Panel>
        <Text style={text.section}>{t('Language')}</Text>
        <LanguagePicker />
      </Panel>
      <GuideSettings />
      <TrackSettings />
      <AccountSettings />
      <DataSettings />
      <Text style={text.caption}>
        {t('Marven is for self-reflection. It does not diagnose or treat anything and does not replace a doctor or a therapist.')}
        {'\n'}
        {t('Version {id}', { id: BUILD_ID.slice(0, 7) })}
      </Text>
    </Screen>
  );
}

function GuideSettings() {
  const { key, calls, usd } = useAiAccount();
  const { busy, error, run } = useAi();
  const [draft, setDraft] = useState('');

  const connect = async () => {
    const candidate = draft.trim();
    const ok = await run(async (claude) => {
      await claude.testApiKey(candidate);
      return true;
    });
    if (!ok) return;
    setApiKey(candidate);
    setDraft('');
  };

  return (
    <Panel>
      <Text style={text.section}>{t('Guide')}</Text>
      {key ? (
        <>
          <Text style={text.body}>
            {t('Connected with the key ending in {end}.', { end: key.slice(-4) })}{' '}
            {calls > 0 ? tn(calls, '{count} answer so far, about ${usd}.', '{count} answers so far, about ${usd}.', { usd: usd.toFixed(2) }) : t('No answers yet.')}
          </Text>
          <Button kind="danger" label={t('Remove the key from this phone')} onPress={() => setApiKey('')} />
        </>
      ) : (
        <>
          <Text style={text.body}>
            {t('Paste a Claude API key and the guide will sort your words into blocks, suggest answers and look for patterns.')}
          </Text>
          <Field
            multiline={false}
            value={draft}
            onChangeText={setDraft}
            placeholder={t('sk-ant-…')}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
          />
          {error ? <ErrorNote>{error}</ErrorNote> : null}
          <Button busy={busy} label={t('Connect')} disabled={!draft.trim()} onPress={() => void connect()} />
          <Button kind="quiet" label={t('Create a separate key with a spend limit')} onPress={() => void Linking.openURL('https://platform.claude.com/settings/keys')} />
        </>
      )}
      <Text style={text.caption}>
        {t('The key is stored only on this phone and is never part of a backup. When you ask the guide, your message, current intention, strongest blocks and today’s notes go to Anthropic, which keeps them for up to 30 days.')}
      </Text>
    </Panel>
  );
}

function TrackSettings() {
  const { track, selectTrack } = usePlayer();
  return (
    <Panel>
      <Text style={text.section}>{t('MetaTrack')}</Text>
      <Chips>
        {(Object.keys(tracks) as TrackId[]).map((id) => (
          <Chip key={id} label={t(tracks[id].title)} active={id === track} onPress={() => selectTrack(id)} />
        ))}
      </Chips>
      <Text style={text.body}>{t(tracks[track].note)}</Text>
      <Text style={text.caption}>{t('Original recording, looped without compression.')}</Text>
    </Panel>
  );
}

function DataSettings() {
  const { exportState, resetState } = useAppState();
  const { account, storageOk } = useStoreSnapshot();
  const [failed, setFailed] = useState(false);
  const [erasing, setErasing] = useState(false);

  return (
    <Panel>
      <Text style={text.section}>{t('Your data')}</Text>
      <Text style={text.body}>
        {account
          ? t('Your notes are kept in your account and on this phone, so they also open offline.')
          : t('Everything lives on this phone. Save a copy now and then: deleting the app deletes it.')}
      </Text>
      {storageOk ? null : <ErrorNote>{t('This phone refused to save the latest changes. Save a copy now and free up some space.')}</ErrorNote>}
      <Button
        kind="secondary"
        icon="share"
        label={t('Save a copy')}
        onPress={() => {
          setFailed(false);
          void saveBackup(exportState()).catch(() => setFailed(true));
        }}
      />
      {failed ? <ErrorNote>{t('The copy could not be saved. Try again.')}</ErrorNote> : null}
      <RestoreCopy label={t('Restore from a copy')} confirm />
      {erasing ? (
        <View style={{ gap: 8 }}>
          <Text style={text.body}>{t('Erase all blocks, desires and notes and start over? This cannot be undone.')}</Text>
          <Button kind="danger" label={t('Erase everything')} onPress={resetState} />
          <Button kind="quiet" label={t('Keep my data')} onPress={() => setErasing(false)} />
        </View>
      ) : (
        <Button kind="quiet" label={t('Start over')} onPress={() => setErasing(true)} />
      )}
    </Panel>
  );
}
