import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import { emailOk, FormError, PasswordField, SocialButtons, SubmitButton, useAuthRunner } from '@/components/AuthForm';
import { Body, Field, Hanzi, Screen, TextButton, Title } from '@/components/ui';
import { color, space } from '@/theme';

export default function Login() {
  const { signInWithEmail } = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, setError, run } = useAuthRunner();

  const submit = () => {
    if (!emailOk(email)) return setError('Format email belum benar.');
    if (!password) return setError('Isi password dulu.');
    run(() => signInWithEmail(email, password));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, paddingTop: insets.top, backgroundColor: color.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <View style={{ gap: space.sm, marginTop: space.xxl }}>
          <Hanzi style={{ fontSize: 40 }}>囍</Hanzi>
          <Title>Masuk</Title>
          <Body muted>Persiapan sangjit sampai resepsi, tersimpan di akunmu.</Body>
        </View>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" autoComplete="email" />
        <PasswordField label="Password" value={password} onChange={setPassword} />
        <FormError text={error} />
        <SubmitButton label="Masuk" busy={busy} onPress={submit} />
        <SocialButtons busy={busy} run={run} />
        <TextButton align="center" label="Belum punya akun? Daftar" onPress={() => router.push('/(auth)/register')} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
