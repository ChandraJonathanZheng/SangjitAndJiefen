import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TabHeader } from '@/components/TabHeader';
import { Accent, H2, List, PrimaryButton, Row, Screen, Segmented, StatusText } from '@/components/ui';
import { isItemDone, partKey, partKeys, seserahan, type ChecklistItem, type Side } from '@/data/seserahan';
import { useStore } from '@/store/AppStore';
import { sangjitProgress } from '@/store/selectors';
import { color, font, space, type } from '@/theme';

const SIDES: { id: Side; label: string }[] = [
  { id: 'pria', label: '男方 Pria' },
  { id: 'wanita', label: '女方 Wanita' },
  { id: 'acara', label: 'Acara' },
];

function Item({ item }: { item: ChecklistItem }) {
  const { state, update } = useStore();
  const [why, setWhy] = useState(false);
  const done = isItemDone(item, state.done);
  const keys = partKeys(item);
  const partDone = keys.filter((k) => state.done[k]).length;

  const toggleAll = () =>
    update((s) => {
      const next = { ...s.done };
      if (item.parts) keys.forEach((k) => { next[k] = !done; });
      else next[item.id] = !done;
      return { done: next };
    });

  return (
    <Row
      title={item.title}
      sub={item.meta}
      muted={done}
      onPress={toggleAll}
      accessibilityLabel={`${item.title}, ${done ? 'siap' : 'belum'}`}
      right={<StatusText done={done} label={done ? 'Siap' : item.parts && partDone ? `${partDone}/${keys.length}` : 'Belum'} />}
    >
      {item.parts ? (
        <View style={{ marginLeft: space.lg, marginBottom: space.sm, borderTopWidth: 1, borderTopColor: color.hairline }}>
          {item.parts.map((p, i) => {
            const k = partKey(item, i);
            const d = !!state.done[k];
            return (
              <Pressable
                key={k}
                onPress={() => update((s) => ({ done: { ...s.done, [k]: !d } }))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: d }}
                style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: color.hairline }}
              >
                <Text style={[type.body, d && { color: color.inkMuted }]}>{p}</Text>
                <StatusText done={d} />
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <Pressable onPress={() => setWhy(!why)} accessibilityRole="button" accessibilityState={{ expanded: why }} style={{ paddingBottom: space.md }}>
        <Text style={{ fontFamily: font.medium, fontSize: 14, color: color.zhu }}>{why ? 'Tutup' : 'Kenapa begitu?'}</Text>
        {why ? <Text style={[type.small, { color: color.ink, marginTop: 4 }]}>{item.why}</Text> : null}
      </Pressable>
    </Row>
  );
}

export default function SangjitTab() {
  const { state, update } = useStore();
  const [side, setSide] = useState<Side>(state.role);
  const p = sangjitProgress(state);

  const finish = () => {
    if (state.sangjitDone) return;
    update({ sangjitDone: true });
    router.push('/celebrate');
  };

  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      <Screen
        footer={
          <PrimaryButton
            label={state.sangjitDone ? 'Sangjit sudah ditandai selesai' : p.complete ? 'Tandai sangjit selesai' : `Tandai selesai (${p.total - p.done} item belum)`}
            disabled={state.sangjitDone}
            onPress={finish}
          />
        }
      >
        <H2 right={<Accent>{`${p.done} dari ${p.total} siap`}</Accent>}>Seserahan</H2>
        <Segmented value={side} options={SIDES} onChange={setSide} />
        <List>
          {seserahan[side].map((item) => <Item key={item.id} item={item} />)}
        </List>
      </Screen>
    </View>
  );
}
