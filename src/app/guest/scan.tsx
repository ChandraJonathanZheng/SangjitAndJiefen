import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { Body, OutlineButton, PrimaryButton, Screen, Title } from '@/components/ui';
import { useGuestActions } from '@/lib/useGuestActions';
import { codeFromQr, guestCode } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { color, font, radius, space } from '@/theme';

type Result = { ok: boolean; title: string; text: string };

export default function ScanGuest() {
  const { state } = useStore();
  const { checkIn } = useGuestActions();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<Result | null>(null);
  // The camera reports the same QR many times a second; only the first one counts until "Pindai berikutnya".
  const locked = useRef(false);

  const onScan = (data: string) => {
    if (locked.current) return;
    locked.current = true;
    const code = codeFromQr(data);
    const g = code ? state.guests.find((x) => guestCode(x) === code) : undefined;
    if (!g) {
      setResult({ ok: false, title: 'QR tidak dikenali', text: code ? `Kode ${code} tidak ada di daftar tamu.` : 'Ini bukan QR undangan dari aplikasi ini.' });
    } else if (g.arrivedAt) {
      setResult({ ok: false, title: g.name, text: `Sudah check-in pukul ${g.arrivedAt}.` });
    } else {
      checkIn(g);
      setResult({ ok: true, title: g.name, text: `${g.pax} orang hadir. Check-in berhasil.` });
    }
  };

  if (!permission) return <View style={{ flex: 1, backgroundColor: color.paper }} />;

  if (!permission.granted) {
    return (
      <Screen footer={<PrimaryButton label={permission.canAskAgain ? 'Izinkan kamera' : 'Buka Pengaturan'} onPress={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())} />}>
        <Title>Izinkan akses kamera</Title>
        <Body muted>Kamera dipakai untuk memindai QR di undangan tamu. Tanpa kamera, kamu tetap bisa check-in dari daftar tamu.</Body>
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.paper }}>
      <View style={{ flex: 1, backgroundColor: color.ink }}>
        <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={result ? undefined : ({ data }) => onScan(data)} />
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 240, height: 240, borderWidth: 3, borderColor: color.onZhu, borderRadius: radius.sheet }} />
        </View>
      </View>
      <View style={{ padding: space.page, paddingBottom: 36, gap: space.lg }}>
        {result ? (
          <>
            <View accessibilityRole="alert" style={{ gap: space.xs }}>
              <Text style={{ fontFamily: font.display, fontSize: 22, color: color.ink }}>{result.title}</Text>
              <Text style={{ fontFamily: font.medium, fontSize: 15, color: result.ok ? color.jade : color.amber }}>{result.text}</Text>
            </View>
            <PrimaryButton icon="scan" label="Pindai berikutnya" onPress={() => { locked.current = false; setResult(null); }} />
            <OutlineButton tone="ink" label="Selesai" onPress={() => router.back()} />
          </>
        ) : (
          <Body muted style={{ textAlign: 'center' }}>Arahkan kamera ke QR di undangan tamu.</Body>
        )}
      </View>
    </View>
  );
}
