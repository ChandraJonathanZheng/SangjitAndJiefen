import { Stack, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';

import { QrCode } from '@/components/QrCode';
import { guestCode, qrPayload } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { color, font, space, type } from '@/theme';

// What a guest sees when they open the link: printed-stationery feel, one column, no chrome.
export default function InvitationPreview() {
  const { guest, draft } = useLocalSearchParams<{ guest?: string; draft?: string }>();
  const { state } = useStore();
  const inv = draft && state.invitationDraft ? state.invitationDraft : state.invitation;
  const g = state.guests.find((x) => String(x.id) === guest) ?? state.guests[0];
  const names = inv.names || `${state.nameA} & ${state.nameB}`;
  const modules = inv.order.filter((k) => k !== 'qr' || inv.showQr);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.rice }} contentContainerStyle={{ paddingBottom: 48 }}>
      <Stack.Screen options={{ title: draft ? 'Pratinjau draft' : 'Pratinjau' }} />
      <View style={{ aspectRatio: 4 / 3, backgroundColor: color.zhuDeep, justifyContent: 'flex-end' }}>
        {inv.photo ? <Image source={{ uri: inv.photo }} style={{ position: 'absolute', width: '100%', height: '100%' }} accessibilityIgnoresInvertColors /> : null}
        <View style={{ margin: space.page, padding: space.lg, backgroundColor: 'rgba(35,27,23,0.55)', alignSelf: 'flex-start' }}>
          <Text style={{ fontFamily: font.medium, fontSize: 13, color: color.onZhu }}>{inv.title}</Text>
          <Text style={{ fontFamily: font.display, fontSize: 30, lineHeight: 36, color: color.onZhu }}>{names}</Text>
        </View>
      </View>

      <View style={{ padding: space.page, gap: space.xl }}>
        {g ? (
          <View style={{ gap: 2 }}>
            <Text style={type.caption}>Kepada Yth.</Text>
            <Text style={[type.bodyMedium, { fontSize: 18 }]}>{g.name}</Text>
          </View>
        ) : null}

        {modules.map((k) => {
          if (k === 'intro') return (
            <View key={k} style={{ gap: space.sm, borderTopWidth: 1, borderTopColor: color.hairline, paddingTop: space.lg }}>
              <Text style={type.body}>{inv.opening}</Text>
              {inv.parentsA ? <Text style={type.small}>{`Putra dari ${inv.parentsA}`}</Text> : null}
              {inv.parentsB ? <Text style={type.small}>{`Putri dari ${inv.parentsB}`}</Text> : null}
            </View>
          );
          if (k === 'event') return (
            <View key={k} style={{ gap: 4, borderTopWidth: 1, borderTopColor: color.hairline, paddingTop: space.lg }}>
              <Text style={{ fontFamily: font.hanzi, fontSize: 18, color: color.zhu }}>宴客</Text>
              <Text style={type.h2}>{inv.date}</Text>
              <Text style={type.body}>{inv.time}</Text>
              <Text style={type.bodyMedium}>{state.venue.name || '[Nama gedung]'}</Text>
              <Text style={type.small}>{state.venue.address || '[Alamat lengkap]'}</Text>
            </View>
          );
          if (k === 'qr') return g ? (
            <View key={k} style={{ alignItems: 'center', gap: space.sm, borderTopWidth: 1, borderTopColor: color.hairline, paddingTop: space.lg }}>
              <QrCode value={qrPayload(g)} size={180} label={`QR code tamu ${guestCode(g)}`} />
              <Text style={{ fontFamily: font.semibold, letterSpacing: 2, color: color.ink }}>{`${guestCode(g)} · ${g.pax} orang`}</Text>
              <Text style={type.small}>Tunjukkan saat datang ke meja penerima tamu.</Text>
            </View>
          ) : null;
          const sec = inv.sections.find((x) => `sec:${x.id}` === k);
          return sec ? (
            <View key={k} style={{ gap: space.sm, borderTopWidth: 1, borderTopColor: color.hairline, paddingTop: space.lg }}>
              <Text style={type.h2}>{sec.title}</Text>
              {sec.photo ? <Image source={{ uri: sec.photo }} style={{ width: '100%', aspectRatio: 3 / 2 }} accessibilityIgnoresInvertColors /> : null}
              {sec.body ? <Text style={type.body}>{sec.body}</Text> : null}
            </View>
          ) : null;
        })}

        <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center', borderTopWidth: 1, borderTopColor: color.hairline, paddingTop: space.lg }}>
          <Text style={{ fontFamily: font.hanzi, fontSize: 18, color: color.zhu }}>囍</Text>
          <Text style={type.small}>{names}</Text>
        </View>
      </View>
    </ScrollView>
  );
}
