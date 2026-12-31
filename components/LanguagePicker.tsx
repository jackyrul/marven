import { Chip, Chips } from '@/components/ui';
import { getLanguage } from '@/lib/i18n';
import { useAppState, type Language } from '@/state/AppState';

/** Each name is written in its own language, so anyone can find theirs. */
const NAMES: Record<Language, string> = { en: 'English', ru: 'Русский' };

export function LanguagePicker() {
  const { updateSettings } = useAppState();
  return (
    <Chips>
      {(Object.keys(NAMES) as Language[]).map((id) => (
        <Chip key={id} label={NAMES[id]} active={id === getLanguage()} onPress={() => updateSettings({ language: id })} />
      ))}
    </Chips>
  );
}
