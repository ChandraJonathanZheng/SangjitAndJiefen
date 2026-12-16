import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Body, Field, PrimaryButton, Screen, Title, Warn } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { space } from '@/theme';

// The partner joins the wedding their fiancé(e) already set up, using the 6-letter code.
export default function JoinScreen() {
  const { joinSpace } = useStore();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clean = code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

  const join = async () => {
    setBusy(true);
    setError('');
    try {
      await joinSpace(clean);
      router.replace('/');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={<PrimaryButton label={busy ? 'Menghubungkan…' : 'Gabung'} disabled={busy || clean.length !== 6} onPress={join} />}>
      <View style={{ gap: space.sm }}>
        <Title>Gabung ke rumah pernikahan</Title>
        <Body muted>Minta kode ke pasanganmu. Kodenya ada di halaman Akun di HP dia.</Body>
      </View>
      <Field label="Kode undangan" value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setError(''); }} placeholder="ABC-123" autoCapitalize="characters" autoCorrect={false} autoFocus maxLength={7} onSubmitEditing={() => clean.length === 6 && join()} returnKeyType="done" />
      {error ? <Warn>{error}</Warn> : null}
    </Screen>
  );
}
