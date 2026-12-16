import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { OutlineButton, Small, Warn } from '@/components/ui';
import { pickInvitationPhoto } from '@/lib/pickImage';
import { color, font, radius, space } from '@/theme';

// Empty: the whole area is one upload button. Filled: the photo with replace and delete buttons.
export function PhotoField({ uri, aspect, hint, onChange }: { uri: string; aspect: [number, number]; hint: string; onChange: (uri: string) => void }) {
  const [err, setErr] = useState('');
  const aspectRatio = aspect[0] / aspect[1];

  const pick = async () => {
    const r = await pickInvitationPhoto(aspect).catch(() => ({ error: 'Galeri foto tidak bisa dibuka. Coba lagi.' }));
    if (!r) return;
    if ('error' in r) return setErr(r.error);
    setErr('');
    onChange(r.uri);
  };

  return (
    <View style={{ gap: space.md }}>
      {uri ? (
        <>
          <Image source={{ uri }} style={{ width: '100%', aspectRatio, borderRadius: radius.control }} accessibilityIgnoresInvertColors />
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <OutlineButton icon="upload" label="Ganti foto" onPress={pick} />
            <OutlineButton icon="trash" tone="ink" label="Hapus foto" onPress={() => { setErr(''); onChange(''); }} />
          </View>
          <Small>{hint}</Small>
        </>
      ) : (
        <Pressable
          onPress={pick}
          accessibilityRole="button"
          accessibilityLabel="Tambah foto"
          accessibilityHint={hint}
          style={({ pressed }) => ({
            minHeight: 168, padding: space.lg, gap: space.sm, alignItems: 'center', justifyContent: 'center',
            borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.zhu, borderRadius: radius.control,
            backgroundColor: pressed ? color.zhuTint : color.rice,
          })}
        >
          <Icon name="upload" size={32} color={color.zhu} />
          <Text style={{ fontFamily: font.semibold, fontSize: 16, color: color.zhu }}>Tambah foto</Text>
          <Small style={{ textAlign: 'center' }}>{hint}</Small>
        </Pressable>
      )}
      {err ? <Warn>{err}</Warn> : null}
    </View>
  );
}
