import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { TabHeader } from '@/components/TabHeader';
import { Body, H2, Hanzi, Screen, TextButton } from '@/components/ui';
import { stageComplete, stageDoneCount, stageRequired, stages } from '@/data/stages';
import { useStore } from '@/store/AppStore';
import { sangjitDay, weddingProgress } from '@/store/selectors';
import { color, font, space, type } from '@/theme';

type Node = { key?: string; hz: string; name: string; when: string; st: 'done' | 'now' | 'next'; prog: string };

// The red thread (紅線): one vertical line, a knot per stage. The big knot is the next step.
function Thread({ nodes }: { nodes: Node[] }) {
  return (
    <View>
      <View style={{ position: 'absolute', left: 45, top: 14, bottom: 14, width: 2, backgroundColor: color.zhu }} />
      {nodes.map((n) => {
        const knot = n.st === 'now' ? 16 : 12;
        const content = (
          <View style={{ flexDirection: 'row', gap: space.md, paddingVertical: 10 }}>
            <Text style={{ width: 22, fontFamily: font.hanzi, fontSize: 15, lineHeight: 18, color: n.st === 'now' ? color.zhu : color.inkMuted }}>{n.hz.split('').join('\n')}</Text>
            <View style={{ width: 24, alignItems: 'center', paddingTop: n.st === 'now' ? 4 : 6 }}>
              <View style={{ width: knot, height: knot, transform: [{ rotate: '45deg' }], backgroundColor: n.st === 'next' ? color.paper : color.zhu, borderWidth: n.st === 'next' ? 2 : 0, borderColor: color.zhu }} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyMedium, { fontSize: 17 }, n.st === 'done' && { color: color.inkMuted }]}>{n.name}</Text>
              <Text style={type.small}>{n.when}</Text>
              {n.prog ? <Text style={{ fontFamily: font.medium, fontSize: 12, color: n.st === 'done' ? color.jade : color.zhu }}>{n.prog}</Text> : null}
            </View>
          </View>
        );
        return n.key ? (
          <Pressable key={n.name} onPress={() => router.push({ pathname: '/(tabs)/nikah/[stage]', params: { stage: n.key! } })} accessibilityRole="button" accessibilityLabel={`${n.name}, ${n.prog}`}>
            {content}
          </Pressable>
        ) : <View key={n.name}>{content}</View>;
      })}
    </View>
  );
}

export default function NikahTab() {
  const { state, update } = useStore();
  const day = sangjitDay(state)?.label ?? '—';

  if (!state.sangjitDone && !state.peek) {
    return (
      <View style={{ flex: 1 }}>
        <TabHeader />
        <Screen>
          <Hanzi style={{ fontSize: 22, color: color.inkMuted }}>待</Hanzi>
          <Text style={type.title}>Tab ini terbuka penuh setelah sangjit beres</Text>
          <Body muted>Mau lihat dulu urutan adat sampai hari ke-3?</Body>
          <TextButton label="Intip urutannya" onPress={() => update({ peek: true })} />
        </Screen>
      </View>
    );
  }

  const { firstOpen, allDone } = weddingProgress(state);
  const nodes: Node[] = [
    { hz: '定親', name: 'Tingjing', when: 'Selesai', st: 'done', prog: '' },
    { hz: '送日', name: 'Sangjit', when: state.sangjitDone ? `Selesai · ${day}` : day, st: state.sangjitDone ? 'done' : 'now', prog: '' },
    ...stages.map((st, i): Node => ({
      key: st.key, hz: st.hz, name: st.name, when: st.when,
      st: stageComplete(st, state.done) ? 'done' : i === firstOpen ? 'now' : 'next',
      prog: `${st.optional ? 'Opsional · ' : ''}${stageDoneCount(st, state.done)} dari ${stageRequired(st)} siap`,
    })),
  ];

  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      <Screen>
        {allDone ? <Text style={[type.h2, { color: color.zhu }]}>Semua tahap adat selesai.</Text> : null}
        <H2>Urutan adat</H2>
        <Thread nodes={nodes} />
      </Screen>
    </View>
  );
}
