import { router } from 'expo-router';
import { Alert, Share, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { List, Row, Screen, Small, TextButton } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { color, font, space, type } from '@/theme';

const PROVIDER_LABEL = { email: 'Email & password', google: 'Google', apple: 'Apple' } as const;
const ROLE_LABEL = { pria: 'Pihak pria', wanita: 'Pihak wanita' } as const;
const fmtCode = (c: string) => `${c.slice(0, 3)}-${c.slice(3)}`;

export default function Account() {
  const { user, provider, signOut } = useAuth();
  const { space: home, state, syncError } = useStore();
  const partner = home?.members.find((m) => !m.me);

  const confirmSignOut = () =>
    Alert.alert('Keluar dari akun?', 'Data pernikahan tetap tersimpan di server dan muncul lagi saat kamu masuk.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => { signOut(); } },
    ]);

  const shareCode = () => {
    if (!home) return;
    Share.share({ message: `Gabung ke rumah pernikahan ${state.nameA} & ${state.nameB} di app Sangjit. Kode: ${fmtCode(home.inviteCode)}` }).catch(() => {});
  };

  return (
    <Screen>
      <View style={{ gap: 2 }}>
        <Text style={{ fontFamily: font.display, fontSize: 22, color: color.ink }}>{user?.email ?? 'Akun'}</Text>
        {provider ? <Small>{`Masuk dengan ${PROVIDER_LABEL[provider]}`}</Small> : null}
      </View>

      {home ? (
        <View style={{ gap: space.sm }}>
          <Text style={type.label}>Rumah pernikahan</Text>
          <List>
            {home.members.map((m) => (
              <Row key={m.email} title={m.me ? `${m.email} (kamu)` : m.email} sub={ROLE_LABEL[m.role]} />
            ))}
          </List>
          {partner ? null : (
            <View style={{ gap: 4, marginTop: space.sm }}>
              <Small>Pasanganmu belum gabung. Bagikan kode ini, lalu dia pilih “Gabung” setelah masuk.</Small>
              <Text selectable accessibilityLabel={`Kode undangan ${home.inviteCode.split('').join(' ')}`} style={{ fontFamily: font.semibold, fontSize: 28, letterSpacing: 4, color: color.ink }}>{fmtCode(home.inviteCode)}</Text>
              <TextButton label="Bagikan kode" onPress={shareCode} />
            </View>
          )}
        </View>
      ) : null}

      <List>
        <Row title="Data pasangan & shio" sub="Nama, shio, tanggal sangjit" onPress={() => router.push('/onboarding/shio')} right={<Text style={{ color: color.inkMuted, fontSize: 20 }}>›</Text>} />
      </List>
      {syncError ? <Small style={{ color: color.amber }}>{`Belum tersimpan ke server: ${syncError} Akan dicoba lagi otomatis.`}</Small> : null}
      <View style={{ marginTop: space.lg }}>
        <TextButton label="Keluar" tone="danger" onPress={confirmSignOut} />
      </View>
    </Screen>
  );
}
