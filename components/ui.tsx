import { useRouter } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/iconPaths';
import { colors, radii, typography } from '@/constants/EtherealModernism';
import { t } from '@/lib/i18n';

export const night = { background: '#0f1221', panel: 'rgba(33, 37, 62, 0.72)', line: 'rgba(199, 197, 205, 0.24)', text: '#ffffff', soft: '#c3c7dc' };

export function useGoBack(fallback: '/today' | '/blocks' | '/practice' | '/me' = '/today') {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(fallback));
}

export function IconButton(props: { icon: IconName; label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={props.label} onPress={props.onPress} style={styles.iconButton}>
      <Icon name={props.icon} size={22} color={props.color ?? colors.primary} />
    </Pressable>
  );
}

export function Screen({
  children,
  onBack,
  right,
  dark,
}: PropsWithChildren<{ onBack?: () => void; right?: ReactNode; dark?: boolean }>) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: dark ? night.background : colors.background }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 120 }}
      keyboardShouldPersistTaps="handled">
      <View style={styles.column}>
        {onBack || right ? (
          <View style={styles.topBar}>
            {onBack ? (
              <IconButton icon="back" label={t('Go back')} onPress={onBack} color={dark ? night.soft : colors.primary} />
            ) : (
              <View />
            )}
            {right}
          </View>
        ) : null}
        {children}
      </View>
    </ScrollView>
  );
}

export function Heading({ eyebrow, title, body }: { eyebrow?: string; title: string; body?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
    </View>
  );
}

export function Eyebrow({ children, color }: PropsWithChildren<{ color?: string }>) {
  return <Text style={[styles.eyebrow, color ? { color } : null]}>{children}</Text>;
}

export function Panel({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

/** Words to read. No box around them: a Panel holding only text looks like a Field to type in. */
export function Note({ children }: PropsWithChildren) {
  return <View style={styles.note}>{children}</View>;
}

export function Button(props: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  kind?: 'primary' | 'secondary' | 'quiet' | 'gold' | 'danger';
  disabled?: boolean;
  busy?: boolean;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const kind = props.kind ?? 'primary';
  const color =
    kind === 'primary'
      ? colors.onPrimary
      : kind === 'gold'
        ? '#241c00'
        : kind === 'danger'
          ? colors.error
          : props.dark
            ? night.text
            : colors.primary;
  const inactive = props.disabled || props.busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: props.busy }}
      disabled={inactive}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.button,
        styles[kind],
        props.dark && kind === 'secondary' ? { borderColor: night.line } : null,
        props.disabled ? { opacity: 0.4 } : pressed ? { opacity: 0.8 } : null,
        props.style,
      ]}>
      {props.busy ? (
        <ActivityIndicator size="small" color={color} />
      ) : props.icon ? (
        <Icon name={props.icon} size={18} color={color} />
      ) : null}
      <Text style={[styles.buttonText, { color }]}>{props.label}</Text>
    </Pressable>
  );
}

export function Chip(props: { label: string; active?: boolean; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: props.active }}
      onPress={props.onPress}
      style={[
        styles.chip,
        props.dark ? { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: night.line } : null,
        props.active ? (props.dark ? styles.chipActiveDark : styles.chipActive) : null,
      ]}>
      <Text
        style={[
          styles.chipText,
          props.dark ? { color: night.soft } : null,
          props.active ? { color: props.dark ? night.text : colors.onSecondaryContainer } : null,
        ]}>
        {props.label}
      </Text>
    </Pressable>
  );
}

export function Chips({ children }: PropsWithChildren) {
  return <View style={styles.chips}>{children}</View>;
}

/** Grows with the text. 16px font keeps iOS from zooming into the field. */
export function Field(props: TextInputProps & { minHeight?: number }) {
  const { minHeight = 112, style, ...rest } = props;
  const [height, setHeight] = useState(minHeight);
  return (
    <TextInput
      multiline
      placeholderTextColor={colors.outline}
      textAlignVertical="top"
      onContentSizeChange={(event) => setHeight(Math.min(320, Math.max(minHeight, event.nativeEvent.contentSize.height)))}
      {...rest}
      style={[styles.field, { height: rest.multiline === false ? 52 : height }, style]}
    />
  );
}

/** One tap instead of many: every value has its own target. */
export function IntensityPicker(props: {
  value: number;
  onChange: (value: number) => void;
  low: string;
  high: string;
  from?: 0 | 1;
  dark?: boolean;
}) {
  const from = props.from ?? 1;
  const values = Array.from({ length: 11 - from }, (_, index) => index + from);
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.scale}>
        {values.map((value) => {
          const active = value === props.value;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={t('{value} out of 10', { value })}
              accessibilityState={{ selected: active }}
              onPress={() => props.onChange(value)}
              style={[
                styles.scaleItem,
                props.dark ? { backgroundColor: 'rgba(255,255,255,0.07)' } : null,
                value <= props.value ? { backgroundColor: props.dark ? 'rgba(212,175,55,0.32)' : colors.secondaryContainer } : null,
                active ? { backgroundColor: props.dark ? colors.gold : colors.primary } : null,
              ]}>
              <Text
                style={[
                  styles.scaleText,
                  props.dark ? { color: night.soft } : null,
                  active ? { color: props.dark ? '#241c00' : colors.onPrimary } : null,
                ]}>
                {value}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.between}>
        <Text style={[styles.caption, props.dark ? { color: night.soft } : null]}>{props.low}</Text>
        <Text style={[styles.caption, props.dark ? { color: night.soft } : null]}>{props.high}</Text>
      </View>
    </View>
  );
}

export function LinkRow(props: { icon?: IconName; title: string; note?: string; onPress: () => void; right?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={({ pressed }) => [styles.linkRow, pressed ? { opacity: 0.75 } : null]}>
      {props.icon ? (
        <View style={styles.linkIcon}>
          <Icon name={props.icon} size={18} color={colors.secondary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.linkTitle}>{props.title}</Text>
        {props.note ? <Text style={styles.caption}>{props.note}</Text> : null}
      </View>
      {props.right ?? <Icon name="forward" size={18} color={colors.outline} />}
    </Pressable>
  );
}

export function ErrorNote({ children }: PropsWithChildren) {
  return (
    <Text accessibilityRole="alert" style={styles.error}>
      {children}
    </Text>
  );
}

/** Shown when the words suggest danger. People first, practices later. */
export function SupportCard() {
  return (
    <Panel style={{ borderColor: 'rgba(186,26,26,0.35)', backgroundColor: '#fff6f4', gap: 10 }}>
      <Text style={styles.linkTitle}>{t('You do not have to carry this alone')}</Text>
      <Text style={styles.body}>
        {t('If you are thinking about ending your life or hurting yourself, please talk to a person now, before any practice. Call your local emergency number, or find a free crisis line in your country. Tell someone close where you are.')}
      </Text>
      <Button label={t('Find a crisis line')} onPress={() => void Linking.openURL('https://findahelpline.com')} />
    </Panel>
  );
}

export const text = StyleSheet.create({
  title: { ...typography.headlineLgMobile, fontSize: 27, lineHeight: 34 },
  section: { ...typography.headlineMd, fontSize: 21, lineHeight: 27 },
  body: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  strong: { ...typography.bodyMd, fontWeight: '600', color: colors.onSurface },
  caption: { ...typography.caption, fontSize: 13, lineHeight: 18 },
});

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 8, gap: 20, flexGrow: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: -10, minHeight: 44 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: text.title,
  body: text.body,
  caption: text.caption,
  eyebrow: { ...typography.labelMd, fontSize: 12, lineHeight: 16, letterSpacing: 1.4, textTransform: 'uppercase', color: colors.secondary },
  panel: { backgroundColor: colors.softIvory, borderRadius: radii.card, borderWidth: 1, borderColor: 'rgba(199,197,205,0.35)', padding: 18, gap: 12 },
  note: { borderLeftWidth: 2, borderLeftColor: colors.gold, paddingLeft: 16, gap: 8 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, paddingHorizontal: 20, paddingVertical: 12, borderRadius: radii.pill, borderWidth: 1, borderColor: 'transparent' },
  buttonText: { ...typography.labelMd, fontSize: 15, letterSpacing: 0.2, textAlign: 'center', flexShrink: 1 },
  primary: { backgroundColor: colors.primary },
  gold: { backgroundColor: colors.gold },
  secondary: { borderColor: 'rgba(45,48,71,0.25)' },
  quiet: { minHeight: 44 },
  danger: { borderColor: 'rgba(186,26,26,0.35)' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: radii.pill, borderWidth: 1, borderColor: 'rgba(199,197,205,0.6)', backgroundColor: colors.softIvory },
  chipActive: { backgroundColor: colors.secondaryContainer, borderColor: colors.lavender },
  chipActiveDark: { backgroundColor: 'rgba(212,175,55,0.24)', borderColor: 'rgba(212,175,55,0.6)' },
  chipText: { ...typography.labelMd, letterSpacing: 0.1 },
  field: { ...typography.bodyMd, fontSize: 17, lineHeight: 25, backgroundColor: colors.softIvory, borderRadius: radii.xl, borderWidth: 1, borderColor: colors.outlineVariant, paddingHorizontal: 16, paddingVertical: 13 },
  scale: { flexDirection: 'row', gap: 4 },
  scaleItem: { flex: 1, minHeight: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceContainer },
  scaleText: { ...typography.labelMd, letterSpacing: 0 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.xl, borderWidth: 1, borderColor: 'rgba(199,197,205,0.35)', backgroundColor: colors.softIvory },
  linkIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(184,169,201,0.18)' },
  linkTitle: text.strong,
  error: { ...typography.bodyMd, fontSize: 15, color: colors.onErrorContainer, backgroundColor: colors.errorContainer, borderRadius: 14, padding: 14, overflow: 'hidden' },
});
