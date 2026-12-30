import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Field, Heading, IconButton, LinkRow, Note, Panel, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { formatClock, formatWhen } from '@/lib/dates';
import { sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { useAppState, type SessionResult } from '@/state/AppState';

const RESULT: Record<SessionResult, string> = {
  dissolved: 'Released',
  softened: 'Softened',
  changed: 'Turned into another feeling',
  still_strong: 'Stayed strong',
};

export default function BlockScreen() {
  const { blockId } = useLocalSearchParams<{ blockId: string }>();
  const router = useRouter();
  const goBack = useGoBack('/blocks');
  const { getBlockById, sessions, updateBlock, deleteBlock } = useAppState();
  const block = getBlockById(blockId);
  const [draft, setDraft] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (!block) {
    return (
      <Screen onBack={goBack}>
        <Heading title="This block is no longer on your list" />
      </Screen>
    );
  }
  const history = sessions.filter((session) => session.blockId === block.id);

  return (
    <Screen
      onBack={goBack}
      right={<IconButton icon="pencil" label="Edit the wording" onPress={() => setDraft(draft === null ? block.title : null)} />}>
      {draft === null ? (
        <Heading eyebrow={`${block.status} · ${block.intensityCurrent}/10`} title={block.title} />
      ) : (
        <Panel>
          <Text style={text.strong}>Say it the way it sounds inside you</Text>
          <Field value={draft} onChangeText={setDraft} />
          <Button
            label="Save wording"
            disabled={!draft.trim()}
            onPress={() => {
              updateBlock(block.id, { title: draft.trim() });
              setDraft(null);
            }}
          />
        </Panel>
      )}
      {needsSupport(`${block.title} ${block.thought}`) ? <SupportCard /> : null}

      <Note>
        <Text style={text.body}>{[block.emotion, block.body].filter(Boolean).join(' · ')}</Text>
        {block.thought && block.thought !== block.title ? <Text style={text.body}>“{block.thought}”</Text> : null}
        {block.linkedDesire ? <Text style={text.caption}>Stands between you and: {block.linkedDesire}</Text> : null}
        <Text style={text.caption}>Added {formatWhen(block.createdAt).toLowerCase()} at {block.intensityInitial}/10</Text>
      </Note>

      <Button
        icon="wave"
        label={block.status === 'Released' ? 'It came back, release again' : 'Release with MetaTrack'}
        onPress={() => router.push(sessionHref(block.id) as Href)}
      />
      {history.length >= 2 && block.status !== 'Released' ? (
        <LinkRow
          icon="repeat"
          title="It keeps returning"
          note="Look for what you may be gaining from it"
          onPress={() => router.push('/practice/secondary-gains')}
        />
      ) : null}

      {history.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Text style={text.section}>Sessions</Text>
          {history.map((session) => (
            <View key={session.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.surfaceContainerHigh }}>
              <View style={{ flex: 1 }}>
                <Text style={text.strong}>{RESULT[session.result]}</Text>
                <Text style={text.caption}>
                  {formatWhen(session.createdAt)} · {formatClock(session.durationSeconds)}
                </Text>
              </View>
              <Text style={text.section}>
                {session.beforeIntensity} → {session.afterIntensity}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {confirming ? (
        <Panel>
          <Text style={text.body}>Delete this block and its sessions? This cannot be undone.</Text>
          <Button
            kind="danger"
            label="Delete"
            onPress={() => {
              goBack();
              deleteBlock(block.id);
            }}
          />
          <Button kind="quiet" label="Keep it" onPress={() => setConfirming(false)} />
        </Panel>
      ) : (
        <Button kind="quiet" icon="trash" label="Delete block" onPress={() => setConfirming(true)} />
      )}
    </Screen>
  );
}
