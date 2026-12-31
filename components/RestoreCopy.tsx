import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, text } from '@/components/ui';
import { colors } from '@/constants/EtherealModernism';
import { canRestore, pickBackup } from '@/lib/backup';
import { t } from '@/lib/i18n';
import { useAppState } from '@/state/AppState';

/** Asks before replacing only when there is something to lose. */
export function RestoreCopy({ label, confirm }: { label: string; confirm: boolean }) {
  const { importState } = useAppState();
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  if (!canRestore) return null;

  const restore = (json: string) => {
    setNote(importState(json) ? t('Restored.') : t('This file is not a Marven copy. Nothing was changed.'));
    setPending(null);
  };
  const pick = async () => {
    const json = await pickBackup();
    if (json === null) return;
    if (confirm) setPending(json);
    else restore(json);
  };

  return (
    <View style={{ gap: 8 }}>
      {pending === null ? (
        <Button kind="quiet" label={label} onPress={() => void pick()} />
      ) : (
        <>
          <Text style={text.body}>{t('Replace all your notes with the copy?')}</Text>
          <Button label={t('Replace')} onPress={() => restore(pending)} />
          <Button kind="quiet" label={t('Cancel')} onPress={() => setPending(null)} />
        </>
      )}
      {note ? <Text style={[text.body, { color: colors.secondary }]}>{note}</Text> : null}
    </View>
  );
}
