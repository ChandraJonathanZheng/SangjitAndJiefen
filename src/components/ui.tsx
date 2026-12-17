// Small set of building blocks that encode the JieFen design principles:
// continuous lists with fine dividers, text actions instead of outlined buttons,
// one solid cinnabar action per screen, compact status text instead of pills.
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { color, font, radius, space, type } from '@/theme';

// How much of a view the keyboard covers. Measured on screen instead of assumed, so it is right with
// or without a header or tab bar, and 0 when Android already resized the window.
function useKeyboardOverlap() {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [overlap, setOverlap] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      ref.current?.measureInWindow((_x, y, _w, h) => {
        setOverlap(Math.min(e.endCoordinates.height, Math.max(0, y + h - e.endCoordinates.screenY)));
      });
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => setOverlap(0));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return { ref, overlap };
}

export function Screen({ children, footer, scroll = true }: { children: ReactNode; footer?: ReactNode; scroll?: boolean }) {
  const { ref, overlap } = useKeyboardOverlap();
  const body = (
    <View style={styles.body}>{children}</View>
  );
  return (
    <View ref={ref} collapsable={false} style={[styles.screen, { paddingBottom: overlap }]}>
      {scroll ? <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">{body}</ScrollView> : body}
      {footer ? <View style={[styles.footer, overlap > 0 && { paddingBottom: space.md }]}>{footer}</View> : null}
    </View>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text accessibilityRole="header" style={[type.title, style]}>{children}</Text>;
}

export function H2({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.h2Row}>
      <Text accessibilityRole="header" style={type.h2}>{children}</Text>
      {right}
    </View>
  );
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.body, muted && { color: color.inkMuted }, style]}>{children}</Text>;
}

export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.small, style]}>{children}</Text>;
}

export function Hanzi({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: font.hanzi, color: color.zhu, fontSize: 18 }, style]}>{children}</Text>;
}

export function Accent({ children }: { children: ReactNode }) {
  return <Text style={{ fontFamily: font.medium, fontSize: 14, color: color.zhu }}>{children}</Text>;
}

// A group of rows separated by hairlines. Replaces "one card per item".
export function List({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.list, style]}>{children}</View>;
}

export function Section({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      {label ? <Text style={type.label}>{label}</Text> : null}
      {children}
    </View>
  );
}

type RowProps = {
  title: string;
  sub?: string;
  right?: ReactNode;
  muted?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
};

export function Row({ title, sub, right, muted, onPress, accessibilityLabel, children }: RowProps) {
  const content = (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <Text style={[type.bodyMedium, muted && { color: color.inkMuted }]}>{title}</Text>
        {sub ? <Text style={type.small}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
  return (
    <View style={styles.rowWrap}>
      {onPress ? (
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} style={({ pressed }) => pressed && styles.pressed}>
          {content}
        </Pressable>
      ) : content}
      {children}
    </View>
  );
}

export function StatusText({ done, label }: { done: boolean; label?: string }) {
  return (
    <Text style={{ fontFamily: font.medium, fontSize: 13, lineHeight: 20, color: done ? color.jade : color.inkMuted }}>
      {label ?? (done ? 'Siap' : 'Belum')}
    </Text>
  );
}

export function PrimaryButton({ label, onPress, disabled, icon, tone = 'zhu' }: { label: string; onPress: () => void; disabled?: boolean; icon?: IconName; tone?: 'zhu' | 'jade' | 'danger' }) {
  const bg = disabled ? color.hairline : tone === 'jade' ? color.jade : tone === 'danger' ? color.zhuDeep : color.zhu;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.primary, { backgroundColor: bg }, pressed && !disabled && { opacity: 0.85 }]}
    >
      {icon ? <Icon name={icon} size={22} color={disabled ? color.inkMuted : color.onZhu} /> : null}
      <Text style={[styles.primaryText, disabled && { color: color.inkMuted }]}>{label}</Text>
    </Pressable>
  );
}

// Secondary action with a visible button shape, for actions that must not be mistaken for text.
export function OutlineButton({ label, onPress, icon, tone = 'zhu', compact, accessibilityLabel }: {
  label: string; onPress: () => void; icon?: IconName; tone?: 'zhu' | 'ink'; compact?: boolean; accessibilityLabel?: string;
}) {
  const c = tone === 'ink' ? color.ink : color.zhu;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} hitSlop={compact ? 6 : 0} style={({ pressed }) => [styles.outline, compact && styles.outlineCompact, { borderColor: tone === 'ink' ? color.border : c }, pressed && styles.pressed]}>
      {icon ? <Icon name={icon} size={20} color={c} /> : null}
      <Text style={{ fontFamily: font.medium, fontSize: 15, color: c }}>{label}</Text>
    </Pressable>
  );
}

export function TextButton({ label, onPress, icon, tone = 'zhu', align = 'flex-start', accessibilityLabel }: {
  label: string; icon?: IconName; onPress: () => void; tone?: 'zhu' | 'ink' | 'danger'; align?: ViewStyle['alignSelf']; accessibilityLabel?: string;
}) {
  const c = tone === 'ink' ? color.ink : tone === 'danger' ? color.zhuDeep : color.zhu;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} hitSlop={8} style={({ pressed }) => [styles.textBtn, { alignSelf: align }, pressed && styles.pressed]}>
      {icon ? <Icon name={icon} size={22} color={c} /> : null}
      <Text style={{ fontFamily: font.medium, fontSize: 15, color: c }}>{label}</Text>
    </Pressable>
  );
}

// Underlined tabs: switch between two views of the same screen.
export function TabBar<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.tab, on && { borderBottomColor: color.zhu }]}>
            <Text style={{ fontFamily: on ? font.semibold : font.body, fontSize: 16, color: on ? color.zhu : color.inkMuted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FilterChips<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string; count: number }[]; onChange: (v: T) => void }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${o.label}, ${o.count}`} hitSlop={{ top: 4, bottom: 4 }} style={[styles.chip, on && { backgroundColor: color.zhuTint, borderColor: color.zhuTint }]}>
            <Text numberOfLines={1} style={{ fontFamily: on ? font.semibold : font.body, fontSize: 14, color: on ? color.zhu : color.ink }}>{`${o.label} ${o.count}`}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SearchField({ label, ...input }: TextInputProps & { label: string }) {
  return (
    <View style={styles.search}>
      <Icon name="search" size={20} color={color.inkMuted} />
      <TextInput placeholder={label} placeholderTextColor={color.inkMuted} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" {...input} accessibilityLabel={label} style={styles.searchInput} />
    </View>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <View style={styles.seg} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.segItem, on && styles.segOn]}>
            <Text style={{ fontFamily: on ? font.semibold : font.medium, fontSize: 14, color: on ? color.ink : color.inkMuted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, hint, error, ...input }: TextInputProps & { label: string; hint?: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={type.label}>{label}</Text>
      <TextInput placeholderTextColor={color.inkMuted} {...input} accessibilityLabel={label} style={[styles.input, !!error && { borderColor: color.zhu }, input.multiline && { minHeight: 96, paddingTop: 10, textAlignVertical: 'top' }]} />
      {error ? <Text accessibilityRole="alert" style={[type.caption, { color: color.zhu }]}>{error}</Text> : hint ? <Text style={type.caption}>{hint}</Text> : null}
    </View>
  );
}

// Native-feeling picker: a field that opens a sheet with the options as a divided list.
export function SelectField<T extends string | number>({ label, value, options, onChange, format }: {
  label: string; value: T; options: readonly T[]; onChange: (v: T) => void; format?: (v: T) => string;
}) {
  const [open, setOpen] = useState(false);
  const show = (v: T) => (format ? format(v) : String(v));
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.field, { flex: 1 }]}>
      <Text style={type.label}>{label}</Text>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}: ${show(value)}`} style={[styles.input, styles.select]}>
        <Text style={type.body}>{show(value)}</Text>
        <Text style={{ color: color.inkMuted, fontSize: 12 }}>▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Tutup" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
          <Text style={[type.h2, { marginBottom: space.sm }]}>{label}</Text>
          <ScrollView style={{ maxHeight: 420 }}>
            <List>
              {options.map((o) => (
                <Pressable key={String(o)} onPress={() => { onChange(o); setOpen(false); }} accessibilityRole="button" accessibilityState={{ selected: o === value }} style={styles.optionRow}>
                  <Text style={[type.body, o === value && { fontFamily: font.semibold, color: color.zhu }]}>{show(o)}</Text>
                  {o === value ? <Text style={{ color: color.zhu }}>✓</Text> : null}
                </Pressable>
              ))}
            </List>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

export function Warn({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="alert" style={{ fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.amber }}>{children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.paper },
  scroll: { paddingBottom: 40 },
  body: { paddingHorizontal: space.page, paddingTop: space.lg, gap: space.lg },
  footer: { paddingHorizontal: space.page, paddingTop: space.md, paddingBottom: space.xxl, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.hairline, backgroundColor: color.paper, gap: space.sm },
  h2Row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  list: { borderTopWidth: 1, borderTopColor: color.hairline },
  section: { borderTopWidth: 1, borderTopColor: color.hairline, paddingTop: space.lg, gap: space.sm },
  rowWrap: { borderBottomWidth: 1, borderBottomColor: color.hairline },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52, paddingVertical: 10 },
  rowMain: { flex: 1, gap: 2 },
  pressed: { opacity: 0.6 },
  primary: { minHeight: 52, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  primaryText: { fontFamily: font.semibold, fontSize: 16, color: color.onZhu },
  outline: { minHeight: 48, borderWidth: 1, borderRadius: radius.control, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.lg },
  outlineCompact: { minHeight: 40, paddingHorizontal: space.md },
  textBtn: { minHeight: 44, justifyContent: 'center' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.hairline },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: space.md, borderWidth: 1, borderColor: color.border, borderRadius: radius.control },
  search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, backgroundColor: color.sand, borderRadius: radius.control },
  searchInput: { flex: 1, minHeight: 48, fontFamily: font.body, fontSize: 16, color: color.ink },
  seg: { flexDirection: 'row', gap: 4, padding: 4, backgroundColor: color.sand, borderRadius: radius.control, borderWidth: 1, borderColor: color.hairline },
  segItem: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  segOn: { backgroundColor: color.paper, shadowColor: '#231b17', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  field: { gap: 4 },
  input: { minHeight: 48, borderWidth: 1, borderColor: color.border, borderRadius: radius.control, backgroundColor: color.rice, paddingHorizontal: 12, fontFamily: font.body, fontSize: 16, color: color.ink },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backdrop: { flex: 1, backgroundColor: 'rgba(35,27,23,0.35)' },
  sheet: { backgroundColor: color.paper, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: space.page },
  optionRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: color.hairline },
});
