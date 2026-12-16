import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { emailOk, FormError, PasswordField, passwordProblem, SubmitButton, useAuthRunner } from '@/components/AuthForm';
import { Body, Field, Screen, Title } from '@/components/ui';
import { color } from '@/theme';

// Sign-up asks for email and password only. Names and shio come later in onboarding.
export default function Register() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, setError, run } = useAuthRunner();

  const submit = () => {
    if (!emailOk(email)) return setError('Format email belum benar.');
    const p = passwordProblem(password);
    if (p) return setError(`Password: ${p}`);
    run(() => register(email, password));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Title>Buat akun</Title>
        <Body muted>Cukup email dan password.</Body>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" autoComplete="email" />
        <PasswordField label="Password" value={password} onChange={setPassword} newPassword hint="Minimal 8 karakter dan ada angkanya." />
        <FormError text={error} />
        <SubmitButton label="Daftar" busy={busy} onPress={submit} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
