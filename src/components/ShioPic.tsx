import { Image, Text, View } from 'react-native';

import { SHIO_ART, SHIO_HZ } from '@/data/shioArt';
import type { Shio } from '@/data/shio';
import { color, font } from '@/theme';

export function ShioPic({ shio, size = 56, dim }: { shio: Shio; size?: number; dim?: boolean }) {
  const art = SHIO_ART[shio];
  if (art) return <Image source={art} style={{ width: size, height: size, opacity: dim ? 0.35 : 1 }} accessibilityIgnoresInvertColors />;
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: color.zhuTint, alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.35 : 1 }}>
      <Text style={{ fontFamily: font.hanzi, fontSize: size * 0.5, color: color.zhu }}>{SHIO_HZ[shio]}</Text>
    </View>
  );
}
