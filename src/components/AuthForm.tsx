import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';

import { useAuth } from '@/auth/AuthProvider';
import { appleAvailable, googleConfigured, SignInCancelled } from '@/auth/providers';
import { Field, PrimaryButton, Warn } from '@/components/ui';
import { color, font, radius, space, type } from '@/theme';

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
// Mirrors the API's Identity password options: 8+ characters with a digit.
export const passwordProblem = (v: string) =>
  v.length < 8 ? 'Minimal 8 karakter.' : !/\d/.test(v) ? 'Harus ada angkanya.' : '';

export function errorText(e: unknown) {
  if (e instanceof SignInCancelled) return '';
  return e instanceof Error && e.message ? e.message : 'Ada yang salah. Coba lagi.';
}

export function PasswordField({ label, value, onChange, hint, newPassword }: { label: string; value: string; onChange: (v: string) => void; hint?: string; newPassword?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <View>
      <Field
        label={label}
        value={value}
        onChangeText={onChange}
        secureTextEntry={!show}
        autoCapitalize="none"
        autoCorrect={false}
        textContentType={newPassword ? 'newPassword' : 'password'}
        autoComplete={newPassword ? 'new-password' : 'current-password'}
        hint={hint}
      />
      <Pressable onPress={() => setShow(!show)} accessibilityRole="button" accessibilityLabel={show ? 'Sembunyikan password' : 'Tampilkan password'} hitSlop={8} style={{ position: 'absolute', right: 12, top: 24, height: 46, justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.medium, fontSize: 14, color: color.inkMuted }}>{show ? 'Sembunyikan' : 'Lihat'}</Text>
      </Pressable>
    </View>
  );
}

// Google and Apple buttons follow each company's own branding rules, so they use the official buttons.
export function SocialButtons({ busy, run }: { busy: boolean; run: (fn: () => Promise<void>) => void }) {
  const { signInWithApple, signInWithGoogle } = useAuth();
  const [apple, setApple] = useState(false);
  const [GoogleButton, setGoogleButton] = useState<null | typeof import('@react-native-google-signin/google-signin').GoogleSigninButton>(null);

  useEffect(() => {
    appleAvailable().then(setApple);
    if (googleConfigured) {
      import('@react-native-google-signin/google-signin').then((m) => setGoogleButton(() => m.GoogleSigninButton)).catch(() => {});
    }
  }, []);

  if (!apple && !GoogleButton) return null;
  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1, height: 1, backgroundColor: color.hairline }} />
        <Text style={type.caption}>atau</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: color.hairline }} />
      </View>
      {apple ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={radius.control}
          style={{ height: 48, opacity: busy ? 0.5 : 1 }}
          onPress={() => !busy && run(signInWithApple)}
        />
      ) : null}
      {GoogleButton ? (
        <GoogleButton
          size={GoogleButton.Size.Wide}
          color="light"
          disabled={busy}
          onPress={() => run(signInWithGoogle)}
          style={{ height: 48, width: '100%' }}
          accessibilityLabel="Lanjut dengan Google"
        />
      ) : null}
    </View>
  );
}

export function useAuthRunner() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    fn().catch((e) => setError(errorText(e))).finally(() => setBusy(false));
  };
  return { busy, error, setError, run };
}

export function FormError({ text }: { text: string }) {
  return text ? <Warn>{text}</Warn> : null;
}

export function SubmitButton({ label, busy, disabled, onPress }: { label: string; busy: boolean; disabled?: boolean; onPress: () => void }) {
  if (busy) {
    return (
      <View style={{ minHeight: 52, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={color.zhu} accessibilityLabel="Memproses" />
      </View>
    );
  }
  return <PrimaryButton label={label} disabled={disabled} onPress={onPress} />;
}
