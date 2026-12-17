import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { TabHeader } from '@/components/TabHeader';
import { PrimaryButton, Screen } from '@/components/ui';
import { isItemDone, partKey, partKeys, seserahan, type ChecklistItem, type Side } from '@/data/seserahan';
import { useStore } from '@/store/AppStore';
import { sangjitProgress } from '@/store/selectors';
import { color, font, radius, space, type } from '@/theme';

const SIDES: { id: Side; hz?: string; label: string }[] = [
  { id: 'pria', hz: '男方', label: 'Pria' },
  { id: 'wanita', hz: '女方', label: 'Wanita' },
  { id: 'acara', label: 'Acara' },
];

function Check({ on }: { on: boolean }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26">
      {on ? (
        <>
          <Circle cx={13} cy={13} r={12} fill={color.zhu} />
          <Path d="M8 13.5l3.4 3.4L18.5 9.6" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : <Circle cx={13} cy={13} r={11.5} fill="none" stroke={color.ink} strokeWidth={1.6} />}
    </Svg>
  );
}

function InfoIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color.ink} strokeWidth={1.5}>
      <Circle cx={12} cy={12} r={9.5} />
      <Path d="M12 11v6" strokeLinecap="round" />
      <Circle cx={12} cy={7.6} r={0.6} fill={color.ink} />
    </Svg>
  );
}

function Why({ text }: { text: string }) {
  return <Text style={{ marginTop: 6, borderRadius: 8, overflow: 'hidden', backgroundColor: color.sand, paddingHorizontal: 12, paddingVertical: 8, fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.ink }}>{text}</Text>;
}

// "Kalung 18 g" → name "Kalung", qty "18 g"
const splitQty = (s: string) => {
  const m = /^(.*?)\s+(\d+\s*\S+)$/.exec(s);
  return m ? { name: m[1], qty: m[2] } : { name: s, qty: '' };
};

function Item({ item }: { item: ChecklistItem }) {
  const { state, update } = useStore();
  const [why, setWhy] = useState(false);
  const [open, setOpen] = useState(false);
  const done = isItemDone(item, state.done);
  const keys = partKeys(item);

  if (item.parts) {
    const partDone = keys.filter((k) => state.done[k]).length;
    return (
      <View style={{ borderBottomWidth: 1, borderBottomColor: color.hairline, paddingVertical: space.md }}>
        <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${item.title}, ${partDone} dari ${keys.length} siap`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, gap: space.md }}>
          <Text style={{ flex: 1, fontFamily: font.semibold, fontSize: 19, lineHeight: 26, color: done ? color.inkMuted : color.ink }}>{item.title}</Text>
          <Text style={{ fontFamily: font.body, fontSize: 16, color: done ? color.jade : color.inkMuted }}>{`${partDone}/${keys.length}`}</Text>
          <Text style={{ color: color.zhu, fontSize: 18 }}>{open ? '⌃' : '⌄'}</Text>
        </Pressable>
        {open ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Text style={[type.small, { fontSize: 15 }]}>{item.meta}</Text>
              <Pressable onPress={() => setWhy(!why)} accessibilityRole="button" accessibilityLabel="Kenapa begitu?" accessibilityState={{ expanded: why }} hitSlop={10}><InfoIcon /></Pressable>
            </View>
            {why ? <Why text={item.why} /> : null}
            {item.parts.map((p, i) => {
              const k = partKey(item, i);
              const d = !!state.done[k];
              const { name, qty } = splitQty(p);
              return (
                <Pressable key={k} onPress={() => update((s) => ({ done: { ...s.done, [k]: !d } }))} accessibilityRole="checkbox" accessibilityState={{ checked: d }} accessibilityLabel={p} style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 52 }}>
                  <View style={{ marginLeft: 4 }}><Check on={d} /></View>
                  <View style={{ flex: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: color.hairline }}>
                    <Text style={[type.body, { fontSize: 17 }, d && { color: color.inkMuted }]}>{name}</Text>
                    <Text style={[type.body, { fontSize: 17 }]}>{qty}</Text>
                  </View>
                </Pressable>
              );
            })}
          </>
        ) : null}
      </View>
    );
  }

  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: color.hairline, paddingVertical: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 44 }}>
        <Pressable onPress={() => update((s) => ({ done: { ...s.done, [item.id]: !done } }))} accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={item.title} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <View style={{ marginLeft: 4 }}><Check on={done} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.semibold, fontSize: 18, lineHeight: 26, color: done ? color.inkMuted : color.ink }}>{item.title}</Text>
            <Text style={[type.small, { fontSize: 15 }]}>{item.meta}</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => setWhy(!why)} accessibilityRole="button" accessibilityLabel="Kenapa begitu?" accessibilityState={{ expanded: why }} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><InfoIcon /></Pressable>
      </View>
      {why ? <View style={{ marginLeft: 46 }}><Why text={item.why} /></View> : null}
    </View>
  );
}

export default function SangjitTab() {
  const { state, update } = useStore();
  const [side, setSide] = useState<Side>(state.role);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [guide, setGuide] = useState(false);
  const p = sangjitProgress(state);
  const all = seserahan[side];
  const shown = onlyOpen ? all.filter((x) => !isItemDone(x, state.done)) : all;

  const finish = () => {
    if (state.sangjitDone) return;
    update({ sangjitDone: true });
    router.push('/celebrate');
  };

  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 40, lineHeight: 46, color: color.ink }}>Seserahan</Text>
          <Text style={{ fontFamily: font.hanzi, fontSize: 40, color: color.zhu }} accessibilityElementsHidden importantForAccessibility="no">囍</Text>
        </View>

        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.hairline }} accessibilityRole="tablist">
          {SIDES.map((s) => {
            const on = s.id === side;
            return (
              <Pressable key={s.id} onPress={() => setSide(s.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: on ? color.zhu : 'transparent', marginBottom: -1 }}>
                <Text style={{ fontFamily: on ? font.semibold : font.medium, fontSize: 16, color: on ? color.ink : color.inkMuted }}>
                  {s.hz ? <Text style={{ fontFamily: font.hanzi }}>{s.hz} </Text> : null}{s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: font.semibold, fontSize: 22, color: color.ink }}>{`${p.done} dari ${p.total} siap`}</Text>
            <Pressable onPress={() => setOnlyOpen(!onlyOpen)} accessibilityRole="button" accessibilityState={{ selected: onlyOpen }} style={{ minHeight: 40, paddingHorizontal: space.sm, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', backgroundColor: onlyOpen ? color.zhuTint : 'transparent' }}>
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={onlyOpen ? color.zhu : color.ink} strokeWidth={1.7} strokeLinecap="round"><Path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><Circle cx={15} cy={7} r={2} /><Circle cx={9} cy={17} r={2} /></Svg>
              <Text style={{ fontFamily: onlyOpen ? font.semibold : font.medium, fontSize: 16, color: onlyOpen ? color.zhu : color.ink }}>{onlyOpen ? 'Belum siap' : 'Filter'}</Text>
            </Pressable>
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: color.hairline, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: p.total, now: p.done }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: color.zhu, width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} />
          </View>
        </View>

        <View style={{ borderTopWidth: 1, borderTopColor: color.hairline }}>
          {shown.map((item) => <Item key={item.id} item={item} />)}
          {shown.length === 0 ? <Text style={[type.body, { color: color.inkMuted, paddingVertical: space.lg }]}>Semua sudah siap di bagian ini.</Text> : null}
        </View>

        <Pressable onPress={() => setGuide(!guide)} accessibilityRole="button" accessibilityState={{ expanded: guide }} style={{ alignSelf: 'center', minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
          <Svg width={30} height={26} viewBox="0 0 30 26" fill="none" stroke={color.zhu} strokeWidth={1.8} strokeLinejoin="round"><Path d="M15 6C12 3.5 7 3 2 4v17c5-1 10-.5 13 2 3-2.5 8-3 13-2V4c-5-1-10-.5-13 2zM15 6v17" /></Svg>
          <Text style={{ fontFamily: font.medium, fontSize: 17, color: color.zhu }}>Panduan tradisi</Text>
        </Pressable>
        {guide ? (
          <Text style={{ borderRadius: radius.control, overflow: 'hidden', backgroundColor: color.sand, paddingHorizontal: space.lg, paddingVertical: space.md, fontFamily: font.body, fontSize: 15, lineHeight: 22, color: color.ink }}>
            Jumlah barang dan nominal dibuat genap, hindari angka 4. Separuh buah dan kue dikembalikan ke pihak pria sebagai tanda diterima. Ketuk ikon (i) di tiap item untuk alasan lengkapnya.
          </Text>
        ) : null}
        <PrimaryButton
          label={state.sangjitDone ? 'Sangjit sudah ditandai selesai' : p.complete ? 'Tandai sangjit selesai' : `Tandai selesai (${p.total - p.done} item belum)`}
          disabled={state.sangjitDone}
          onPress={finish}
        />
      </Screen>
    </View>
  );
}
