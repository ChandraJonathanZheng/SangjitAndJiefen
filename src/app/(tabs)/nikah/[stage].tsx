import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Body, List, PrimaryButton, Screen, Section, Small, StatusText } from '@/components/ui';
import { isOptionalTask, stageDoneCount, stageRequired, stages, taskKey } from '@/data/stages';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';
import { color, font, space, type } from '@/theme';

export default function StageDetail() {
  const { stage } = useLocalSearchParams<{ stage: string }>();
  const { state, update } = useStore();
  const st = stages.find((x) => x.key === stage);
  if (!st) return <Screen><Body>Tahap tidak ditemukan.</Body></Screen>;
  const s = seats(state);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' }}>
        <Text style={{ fontFamily: font.hanzi, fontSize: 26, lineHeight: 30, color: color.zhu }}>{st.hz.split('').join('\n')}</Text>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.title}>{st.name}</Text>
          <Small>{st.when}{st.optional ? ' · Opsional' : ''}</Small>
        </View>
      </View>
      <Body>{st.makna}</Body>

      {st.key === 'resepsi' ? (
        <PrimaryButton label="Buka tab Resepsi" onPress={() => router.navigate('/(tabs)/resepsi')} />
      ) : null}
      {st.key === 'resepsi' ? (
        <Small>{state.premium ? `${s.sent} dari ${state.guests.length} undangan terkirim` : 'Venue, undangan & buku tamu · Premium'}</Small>
      ) : null}

      <Section label="Siapa"><Body>{st.siapa}</Body></Section>

      {st.urutan ? (
        <Section label="Urutan">
          {st.urutan.map((u, i) => (
            <View key={u} style={{ flexDirection: 'row', gap: space.sm }}>
              <Text style={[type.body, { color: color.zhu, width: 20 }]}>{i + 1}.</Text>
              <Body style={{ flex: 1 }}>{u}</Body>
            </View>
          ))}
        </Section>
      ) : null}

      <Section label={`Persiapan · ${stageDoneCount(st, state.done)} dari ${stageRequired(st)} siap`}>
        <List>
          {st.tasks.map((t, i) => {
            const k = taskKey(st, i);
            const d = !!state.done[k];
            return (
              <Pressable
                key={k}
                onPress={() => update((x) => ({ done: { ...x.done, [k]: !d } }))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: d }}
                style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: color.hairline }}
              >
                <Text style={[type.body, d && { color: color.inkMuted }]}>{isOptionalTask(t) ? t : t}</Text>
                <StatusText done={d} />
              </Pressable>
            );
          })}
        </List>
      </Section>

      {st.pantang ? (
        <Section label="Pantangan">
          {st.pantang.map((p) => <Body key={p}>{p}</Body>)}
        </Section>
      ) : null}
      {st.note ? <Small>{st.note}</Small> : null}
    </Screen>
  );
}
