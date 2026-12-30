import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button, Field, Heading, Panel, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { getMethod } from '@/constants/methods';
import { formatWhen } from '@/lib/dates';
import { needsSupport } from '@/lib/safety';
import { useAppState, type JournalEntryRecord } from '@/state/AppState';

const PAGE = 20;

export default function JournalScreen() {
  const goBack = useGoBack('/me');
  const { journalEntries, addJournalEntry } = useAppState();
  const [draft, setDraft] = useState('');
  const [shown, setShown] = useState(PAGE);

  return (
    <Screen onBack={goBack}>
      <Heading title="Journal" />
      <Field value={draft} onChangeText={setDraft} minHeight={90} placeholder="What do you notice right now?" />
      {needsSupport(draft) ? <SupportCard /> : null}
      {draft.trim() ? (
        <Button
          label="Save"
          onPress={() => {
            addJournalEntry({ kind: 'insight', content: draft });
            setDraft('');
          }}
        />
      ) : null}
      {journalEntries.length === 0 ? (
        <Text style={text.body}>Your notes and finished practices will be kept here.</Text>
      ) : (
        <View style={{ gap: 10 }}>
          {journalEntries.slice(0, shown).map((entry) => (
            <Entry key={entry.id} entry={entry} />
          ))}
        </View>
      )}
      {journalEntries.length > shown ? <Button kind="quiet" label="Earlier" onPress={() => setShown(shown + PAGE)} /> : null}
    </Screen>
  );
}

function Entry({ entry }: { entry: JournalEntryRecord }) {
  const { deleteJournalEntry } = useAppState();
  const [open, setOpen] = useState(false);
  return (
    <Panel>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ gap: 6 }}>
        <Text style={text.caption}>
          {[getMethod(entry.methodId)?.title ?? 'Note', formatWhen(entry.createdAt)].join(' · ')}
        </Text>
        <Text numberOfLines={open ? undefined : 4} style={text.body}>
          {entry.content}
        </Text>
      </Pressable>
      {open ? <Button kind="quiet" icon="trash" label="Delete entry" onPress={() => deleteJournalEntry(entry.id)} /> : null}
    </Panel>
  );
}
