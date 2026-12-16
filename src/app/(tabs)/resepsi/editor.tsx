import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, Switch, Text, View } from 'react-native';

import { Field, List, PrimaryButton, Screen, Section, Small, TextButton, Warn } from '@/components/ui';
import { pickInvitationPhoto } from '@/lib/pickImage';
import { useStore } from '@/store/AppStore';
import type { Invitation, InvModule, InvSection } from '@/store/types';
import { color, font, space, type } from '@/theme';

const moduleLabel = (k: InvModule, secs: InvSection[]) =>
  k === 'intro' ? 'Pembuka & orang tua' : k === 'event' ? 'Waktu & tempat' : k === 'qr' ? 'Kode masuk (QR)' : secs.find((x) => `sec:${x.id}` === k)?.title || 'Bagian';

const move = <T,>(a: T[], i: number, dir: number) => {
  const j = i + dir;
  if (j < 0 || j >= a.length) return a;
  const b = a.slice();
  [b[i], b[j]] = [b[j], b[i]];
  return b;
};

function SectionEditor({ sec, onSave, onCancel }: { sec: InvSection; onSave: (s: InvSection) => void; onCancel: () => void }) {
  const [d, setD] = useState(sec);
  const [err, setErr] = useState('');
  return (
    <View style={{ gap: space.md, paddingVertical: space.md }}>
      <Field label="Judul bagian" value={d.title} onChangeText={(v) => setD({ ...d, title: v })} />
      <Field label="Isi" value={d.body} onChangeText={(v) => setD({ ...d, body: v })} multiline />
      {d.photo ? <Image source={{ uri: d.photo }} style={{ width: '100%', aspectRatio: 3 / 2 }} accessibilityIgnoresInvertColors /> : null}
      <View style={{ flexDirection: 'row', gap: space.xl }}>
        <TextButton tone="ink" label={d.photo ? 'Ganti foto' : 'Tambah foto'} onPress={async () => {
          const r = await pickInvitationPhoto([3, 2]);
          if (!r) return;
          if ('error' in r) setErr(r.error); else { setErr(''); setD({ ...d, photo: r.uri }); }
        }} />
        {d.photo ? <TextButton tone="ink" label="Hapus foto" onPress={() => setD({ ...d, photo: '' })} /> : null}
      </View>
      <Small>Foto 3:2, minimal 1200×800 px, JPG/PNG/WebP, maks 5 MB.</Small>
      {err ? <Warn>{err}</Warn> : null}
      <View style={{ flexDirection: 'row', gap: space.xl, justifyContent: 'flex-end' }}>
        <TextButton tone="ink" label="Batal" onPress={onCancel} />
        <TextButton label="Simpan bagian" onPress={() => d.title.trim() && onSave({ ...d, title: d.title.trim() })} />
      </View>
    </View>
  );
}

export default function InvitationEditor() {
  const { state, update } = useStore();
  useEffect(() => {
    update((s) => ({ invitationDraft: { ...s.invitation, sections: s.invitation.sections.slice(), order: s.invitation.order.slice() } }));
  }, [update]);
  const d: Invitation = state.invitationDraft ?? state.invitation;
  const setD = (patch: Partial<Invitation>) => update((s) => ({ invitationDraft: { ...(s.invitationDraft ?? s.invitation), ...patch } }));
  const dirty = JSON.stringify(d) !== JSON.stringify(state.invitation);
  const [editSec, setEditSec] = useState<number | null>(null);
  const [heroErr, setHeroErr] = useState('');

  const addSection = () => {
    const id = state.nextSectionId;
    const order = d.order.slice();
    const qi = order.indexOf('qr');
    order.splice(qi < 0 ? order.length : qi, 0, `sec:${id}`);
    setD({ sections: [...d.sections, { id, title: 'Bagian baru', body: '', photo: '' }], order });
    update({ nextSectionId: id + 1 });
    setEditSec(id);
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <TextButton label="Pratinjau" onPress={() => router.push({ pathname: '/(tabs)/resepsi/preview', params: { draft: '1' } })} />
          <View style={{ flex: 1 }}>
            <PrimaryButton label={dirty ? 'Simpan' : 'Tersimpan'} disabled={!dirty} onPress={() => update({ invitation: d })} />
          </View>
        </View>
      }
    >
      <Section label="Foto utama">
        {d.photo ? <Image source={{ uri: d.photo }} style={{ width: '100%', aspectRatio: 4 / 3 }} accessibilityIgnoresInvertColors /> : <View style={{ aspectRatio: 4 / 3, backgroundColor: color.zhuTint, alignItems: 'center', justifyContent: 'center' }}><Small>Belum ada foto</Small></View>}
        <View style={{ flexDirection: 'row', gap: space.xl }}>
          <TextButton tone="ink" label={d.photo ? 'Ganti foto' : 'Pilih foto'} onPress={async () => {
            const r = await pickInvitationPhoto([4, 3]);
            if (!r) return;
            if ('error' in r) setHeroErr(r.error); else { setHeroErr(''); setD({ photo: r.uri }); }
          }} />
          {d.photo ? <TextButton tone="ink" label="Hapus foto" onPress={() => setD({ photo: '' })} /> : null}
        </View>
        <Small>Foto 4:3, minimal 1600×1200 px, JPG/PNG/WebP, maks 5 MB.</Small>
        {heroErr ? <Warn>{heroErr}</Warn> : null}
      </Section>

      <Section label="Isi utama">
        <Field label="Judul" value={d.title} onChangeText={(v) => setD({ title: v })} />
        <Field label="Nama mempelai" value={d.names} onChangeText={(v) => setD({ names: v })} placeholder={`${state.nameA} & ${state.nameB}`} />
        <Field label="Kalimat pembuka" value={d.opening} onChangeText={(v) => setD({ opening: v })} multiline />
        <Field label="Orang tua mempelai pria" value={d.parentsA} onChangeText={(v) => setD({ parentsA: v })} placeholder="Nama ayah & ibu" />
        <Field label="Orang tua mempelai wanita" value={d.parentsB} onChangeText={(v) => setD({ parentsB: v })} placeholder="Nama ayah & ibu" />
      </Section>

      <Section label="Waktu">
        <Field label="Tanggal" value={d.date} onChangeText={(v) => setD({ date: v })} />
        <Field label="Jam" value={d.time} onChangeText={(v) => setD({ time: v })} />
        <Small>{`Tempat diambil dari venue: ${state.venue.name || 'belum diisi'}.`}</Small>
      </Section>

      <Section>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyMedium}>QR tamu di undangan</Text>
            <Small>Tiap tamu dapat kode masuk sendiri.</Small>
          </View>
          <Switch value={d.showQr} onValueChange={(v) => setD({ showQr: v })} trackColor={{ true: color.zhu, false: color.hairline }} accessibilityLabel="Tampilkan QR tamu" />
        </View>
      </Section>

      <Section label="Bagian tambahan">
        <List>
          {d.sections.map((sec) => (
            <View key={sec.id} style={{ borderBottomWidth: 1, borderBottomColor: color.hairline }}>
              {editSec === sec.id ? (
                <SectionEditor
                  sec={sec}
                  onCancel={() => setEditSec(null)}
                  onSave={(n) => { setD({ sections: d.sections.map((x) => (x.id === n.id ? n : x)) }); setEditSec(null); }}
                />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52 }}>
                  <Pressable style={{ flex: 1 }} onPress={() => setEditSec(sec.id)} accessibilityRole="button" accessibilityLabel={`Ubah ${sec.title}`}>
                    <Text style={type.bodyMedium}>{sec.title}</Text>
                    <Small>{sec.body ? sec.body.slice(0, 60) : 'Belum ada isi'}</Small>
                  </Pressable>
                  <TextButton tone="danger" label="Hapus" onPress={() => setD({ sections: d.sections.filter((x) => x.id !== sec.id), order: d.order.filter((k) => k !== `sec:${sec.id}`) })} />
                </View>
              )}
            </View>
          ))}
        </List>
        {d.sections.length === 0 ? <Small>Belum ada bagian tambahan. Contoh: dress code, susunan acara, catatan parkir.</Small> : null}
        <TextButton label="Tambah bagian" onPress={addSection} />
      </Section>

      <Section label="Urutan di undangan">
        <Small>Foto utama selalu di atas.</Small>
        <List>
          {d.order.map((k, i) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
              <Text style={[type.body, { flex: 1 }]}>{moduleLabel(k, d.sections)}</Text>
              <Pressable onPress={() => setD({ order: move(d.order, i, -1) })} disabled={i === 0} accessibilityRole="button" accessibilityLabel={`Naikkan ${moduleLabel(k, d.sections)}`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: font.medium, fontSize: 18, color: i === 0 ? color.hairline : color.ink }}>↑</Text>
              </Pressable>
              <Pressable onPress={() => setD({ order: move(d.order, i, 1) })} disabled={i === d.order.length - 1} accessibilityRole="button" accessibilityLabel={`Turunkan ${moduleLabel(k, d.sections)}`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: font.medium, fontSize: 18, color: i === d.order.length - 1 ? color.hairline : color.ink }}>↓</Text>
              </Pressable>
            </View>
          ))}
        </List>
      </Section>
    </Screen>
  );
}
