import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { Button, Chip, Chips, ErrorNote, Field, Heading, Panel, Screen, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { setApiKey, useAiAccount } from '@/lib/ai/key';
import { useAi } from '@/lib/ai/useAi';
import { canRestore, pickBackup, saveBackup } from '@/lib/backup';
import { usePlayer } from '@/lib/player/context';
import { tracks } from '@/lib/player/tracks';
import { BUILD_ID } from '@/lib/version';
import { useAppState, type TrackId } from '@/state/AppState';

export default function SettingsScreen() {
  const goBack = useGoBack('/me');
  return (
    <Screen onBack={goBack}>
      <Heading title="Settings" />
      <GuideSettings />
      <TrackSettings />
      <DataSettings />
      <Text style={text.caption}>
        Marven is for self-reflection. It does not diagnose or treat anything and does not replace a doctor or a therapist.
        {'\n'}Version {BUILD_ID.slice(0, 7)}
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
      <Text style={text.section}>Guide</Text>
      {key ? (
        <>
          <Text style={text.body}>
            Connected with the key ending in {key.slice(-4)}.{' '}
            {calls > 0 ? `${calls} ${calls === 1 ? 'answer' : 'answers'} so far, about $${usd.toFixed(2)}.` : 'No answers yet.'}
          </Text>
          <Button kind="danger" label="Remove the key from this phone" onPress={() => setApiKey('')} />
        </>
      ) : (
        <>
          <Text style={text.body}>
            Paste a Claude API key and the guide will sort your words into blocks, suggest answers and look for patterns.
          </Text>
          <Field
            multiline={false}
            value={draft}
            onChangeText={setDraft}
            placeholder="sk-ant-…"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
          />
          {error ? <ErrorNote>{error}</ErrorNote> : null}
          <Button busy={busy} label="Connect" disabled={!draft.trim()} onPress={() => void connect()} />
          <Button kind="quiet" label="Create a separate key with a spend limit" onPress={() => void Linking.openURL('https://platform.claude.com/settings/keys')} />
        </>
      )}
      <Text style={text.caption}>
        The key is stored only on this phone and is never part of a backup. When you ask the guide, your message, current
        intention, strongest blocks and today’s notes go to Anthropic, which keeps them for up to 30 days.
      </Text>
    </Panel>
  );
}

function TrackSettings() {
  const { track, selectTrack } = usePlayer();
  return (
    <Panel>
      <Text style={text.section}>MetaTrack</Text>
      <Chips>
        {(Object.keys(tracks) as TrackId[]).map((id) => (
          <Chip key={id} label={tracks[id].title} active={id === track} onPress={() => selectTrack(id)} />
        ))}
      </Chips>
      <Text style={text.body}>{tracks[track].note}</Text>
      <Text style={text.caption}>Original recording, looped without compression.</Text>
    </Panel>
  );
}

function DataSettings() {
  const { exportState, importState, resetState, storageOk } = useAppState();
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [erasing, setErasing] = useState(false);

  return (
    <Panel>
      <Text style={text.section}>Your data</Text>
      <Text style={text.body}>Everything lives on this phone. Save a copy now and then: deleting the app deletes it.</Text>
      {storageOk ? null : <ErrorNote>This phone refused to save the latest changes. Save a copy now and free up some space.</ErrorNote>}
      <Button
        kind="secondary"
        icon="share"
        label="Save a copy"
        onPress={() => void saveBackup(exportState()).catch(() => setNote('The copy could not be saved. Try again.'))}
      />
      {canRestore && pending === null ? (
        <Button kind="quiet" label="Restore from a copy" onPress={() => void pickBackup().then((json) => json && setPending(json))} />
      ) : null}
      {pending !== null ? (
        <View style={{ gap: 8 }}>
          <Text style={text.body}>Replace everything on this phone with the copy?</Text>
          <Button
            label="Replace"
            onPress={() => {
              setNote(importState(pending) ? 'Restored.' : 'This file is not a Marven copy. Nothing was changed.');
              setPending(null);
            }}
          />
          <Button kind="quiet" label="Cancel" onPress={() => setPending(null)} />
        </View>
      ) : null}
      {note ? <Text style={[text.body, { color: colors.secondary }]}>{note}</Text> : null}
      {erasing ? (
        <View style={{ gap: 8 }}>
          <Text style={text.body}>Erase all blocks, desires and notes and start over? This cannot be undone.</Text>
          <Button kind="danger" label="Erase everything" onPress={resetState} />
          <Button kind="quiet" label="Keep my data" onPress={() => setErasing(false)} />
        </View>
      ) : (
        <Button kind="quiet" label="Start over" onPress={() => setErasing(true)} />
      )}
    </Panel>
  );
}
