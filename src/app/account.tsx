import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { List, Row, Screen, Small, TextButton } from '@/components/ui';
import { color, font, space } from '@/theme';

const PROVIDER_LABEL = { email: 'Email & password', google: 'Google', apple: 'Apple' } as const;

export default function Account() {
  const { user, provider, signOut } = useAuth();

  const confirmSignOut = () =>
    Alert.alert('Keluar dari akun?', 'Data pernikahan tetap tersimpan di akun ini dan muncul lagi saat kamu masuk.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => { signOut(); } },
    ]);

  return (
    <Screen>
      <View style={{ gap: 2 }}>
        <Text style={{ fontFamily: font.display, fontSize: 22, color: color.ink }}>{user?.email ?? 'Akun'}</Text>
        {provider ? <Small>{`Masuk dengan ${PROVIDER_LABEL[provider]}`}</Small> : null}
      </View>
      <List>
        <Row title="Data pasangan & shio" sub="Nama, shio, tanggal sangjit" onPress={() => router.push('/onboarding/shio')} right={<Text style={{ color: color.inkMuted, fontSize: 20 }}>›</Text>} />
      </List>
      <View style={{ marginTop: space.lg }}>
        <TextButton label="Keluar" tone="danger" onPress={confirmSignOut} />
      </View>
    </Screen>
  );
}
