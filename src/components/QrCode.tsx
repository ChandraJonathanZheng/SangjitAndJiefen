import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

import { qrPath } from '@/lib/qr';
import { color } from '@/theme';

export function QrCode({ value, size = 200, label }: { value: string; size?: number; label?: string }) {
  const d = useMemo(() => qrPath(value), [value]);
  return (
    <Svg width={size} height={size} viewBox="0 0 37 37" accessibilityLabel={label ?? 'QR code'} accessibilityRole="image">
      <Rect width={37} height={37} fill="#ffffff" />
      <Path d={d} fill={color.ink} />
    </Svg>
  );
}
