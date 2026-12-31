import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Chip, Chips, ErrorNote, Eyebrow, Field, Heading, IntensityPicker, Panel, Screen, SupportCard, text, useGoBack } from '@/components/ui';
import { colors, radii } from '@/constants/EtherealModernism';
import { getMethod } from '@/constants/methods';
import type { GuideTurn } from '@/lib/ai/claude';
import { guideContext } from '@/lib/ai/context';
import { useAiAccount } from '@/lib/ai/key';
import type { GuideReply, NextStep } from '@/lib/ai/schemas';
import { useAi } from '@/lib/ai/useAi';
import { methodHref, sessionHref } from '@/lib/guide';
import { needsSupport } from '@/lib/safety';
import { t } from '@/lib/i18n';
import { clampIntensity, useAppState } from '@/state/AppState';

type Turn = { said: string; reply: GuideReply };

const starters = () => [t('Something keeps bothering me'), t('I want something but feel stuck'), t('I do not know what I feel')];

function nextTarget(method: NextStep['method']): { label: string; href: string } {
  if (method === 'metatrack') return { label: t('Open MetaTrack'), href: '/metatrack' };
  if (method === 'evening-release') return { label: t('Evening Release'), href: '/practice/evening-release' };
  if (method === 'secondary-gains') return { label: t('Secondary Gains'), href: '/practice/secondary-gains' };
  if (method === 'library') return { label: t('Program Library'), href: '/library' };
  return { label: t(getMethod(method)?.title ?? 'Open the practice'), href: methodHref(method) };
}

export default function GuideScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const store = useAppState();
  const hasKey = useAiAccount().key.length > 0;
  const { busy, error, run } = useAi();
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [history, setHistory] = useState<GuideTurn['messages']>([]);

  const send = async () => {
    const said = draft.trim();
    if (!said) return;
    const answer = await run((claude) => claude.talkToGuide(said, history, guideContext(store)));
    if (!answer) return;
    if (turns.length === 0) store.addJournalEntry({ kind: 'insight', content: said });
    setHistory(answer.messages);
    setTurns((prev) => [...prev, { said, reply: answer.reply }]);
    setDraft('');
  };

  if (!hasKey) {
    return (
      <Screen onBack={goBack}>
        <Heading
          title={t('Say it, and I will sort it out')}
          body={t('Speak or write the way it comes. The guide separates the thoughts, turns them into blocks and picks the next step, so you do not fill in anything by hand.')}
        />
        <Panel>
          <Text style={text.strong}>{t('It needs your Claude API key')}</Text>
          <Text style={text.body}>{t('Paste it once in Settings. It stays on this phone.')}</Text>
          <Button label={t('Add the key')} onPress={() => router.push('/settings')} />
        </Panel>
        <Button kind="secondary" icon="heart" label={t('Name a feeling without the guide')} onPress={() => router.replace('/flow/emotional-support')} />
      </Screen>
    );
  }

  const support = needsSupport(draft) || turns.some((turn) => turn.reply.support);
  return (
    <Screen onBack={goBack}>
      {turns.length === 0 ? (
        <Heading title={t('What is going on?')} body={t('Any language. The mic on your keyboard works too.')} />
      ) : null}
      {turns.map((turn, index) => (
        <View key={index} style={{ gap: 14 }}>
          <Text style={styles.said}>{turn.said}</Text>
          <Reply reply={turn.reply} last={index === turns.length - 1} />
        </View>
      ))}
      {support ? <SupportCard /> : null}
      <View style={{ gap: 10 }}>
        <Field value={draft} onChangeText={setDraft} minHeight={turns.length === 0 ? 150 : 76} placeholder={turns.length === 0 ? t('Right now I…') : t('Add something…')} />
        {turns.length === 0 && !draft ? (
          <Chips>
            {starters().map((item) => (
              <Chip key={item} label={item} onPress={() => setDraft(`${item}. `)} />
            ))}
          </Chips>
        ) : null}
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        <Button
          kind={turns.length === 0 ? 'primary' : 'secondary'}
          busy={busy}
          label={busy ? t('Listening to you…') : turns.length === 0 ? t('Sort it out') : t('Send')}
          disabled={!draft.trim()}
          onPress={() => void send()}
        />
      </View>
    </Screen>
  );
}

function Reply({ reply, last }: { reply: GuideReply; last: boolean }) {
  const router = useRouter();
  const store = useAppState();
  const [blocks, setBlocks] = useState(() =>
    reply.blocks.map((block) => ({ ...block, intensity: clampIntensity(block.intensity, 1), keep: true }))
  );
  const [editing, setEditing] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [pivotSaved, setPivotSaved] = useState(false);
  const kept = blocks.filter((block) => block.keep);
  const next = reply.next ? nextTarget(reply.next.method) : null;

  const save = (start: boolean) => {
    const created = kept.map((block) =>
      store.createBlock({ title: block.title, emotion: block.emotion, body: block.body, thought: '', intensity: block.intensity, source: 'guide' })
    );
    setSaved(true);
    const strongest = [...created].sort((a, b) => b.intensityCurrent - a.intensityCurrent)[0];
    if (start && strongest) router.push(sessionHref(strongest.id) as Href);
  };

  return (
    <>
      <Text style={[text.body, { color: colors.onSurface, fontSize: 18, lineHeight: 27 }]}>{reply.reply}</Text>

      {blocks.length > 0 && !reply.support ? (
        <Panel>
          <Eyebrow>{saved ? t('Saved to your blocks') : t('What I heard')}</Eyebrow>
          {blocks.map((block, index) => (
            <View key={index} style={{ gap: 10, opacity: block.keep ? 1 : 0.4 }}>
              <Text style={text.strong}>{block.title}</Text>
              <View style={styles.between}>
                <Text style={text.caption}>{[block.emotion, block.body, `${block.intensity}/10`].filter(Boolean).join(' · ')}</Text>
                {saved ? null : (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Chip label={t('Strength')} active={editing === index} onPress={() => setEditing(editing === index ? null : index)} />
                    <Chip
                      label={block.keep ? t('Not mine') : t('Mine')}
                      onPress={() => setBlocks((prev) => prev.map((item, i) => (i === index ? { ...item, keep: !item.keep } : item)))}
                    />
                  </View>
                )}
              </View>
              {editing === index && !saved ? (
                <IntensityPicker
                  value={block.intensity}
                  low={t('A whisper')}
                  high={t('Overwhelming')}
                  onChange={(intensity) => setBlocks((prev) => prev.map((item, i) => (i === index ? { ...item, intensity } : item)))}
                />
              ) : null}
            </View>
          ))}
          {saved ? null : (
            <>
              <Button icon="wave" label={t('Release the strongest')} disabled={kept.length === 0} onPress={() => save(true)} />
              <Button kind="quiet" label={t('Save for later')} disabled={kept.length === 0} onPress={() => save(false)} />
            </>
          )}
        </Panel>
      ) : null}

      {reply.pivot && !reply.support ? (
        <Panel>
          <Eyebrow>{t('Pivot')}</Eyebrow>
          <Text style={text.caption}>{reply.pivot.dont}</Text>
          <Text style={text.section}>{reply.pivot.want}</Text>
          <Text style={text.body}>{reply.pivot.thought}</Text>
          <Button
            kind="quiet"
            icon={pivotSaved ? 'check' : undefined}
            label={pivotSaved ? t('In your journal') : t('Keep it')}
            disabled={pivotSaved}
            onPress={() => {
              const { dont, want, thought } = reply.pivot!;
              store.addJournalEntry({ kind: 'insight', methodId: 'pivot', content: `${t('I do not want')}\n${dont}\n\n${t('I want')}\n${want}\n\n${t('A better thought')}\n${thought}` });
              setPivotSaved(true);
            }}
          />
        </Panel>
      ) : null}

      {/* With blocks on the table the next step is already there: release them. */}
      {last && next && reply.next && !reply.support && !(reply.next.method === 'metatrack' && blocks.length > 0) ? (
        <Panel>
          <Text style={text.body}>{reply.next.reason}</Text>
          <Button kind="secondary" label={next.label} onPress={() => router.push(next.href as Href)} />
        </Panel>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  said: {
    ...text.body,
    alignSelf: 'flex-end',
    maxWidth: '88%',
    color: colors.onSecondaryContainer,
    backgroundColor: 'rgba(184,169,201,0.22)',
    borderRadius: radii.card,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    overflow: 'hidden',
  },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
});
