// Line icons drawn on a 24×24 grid, so no icon font has to be bundled.
import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const PATHS = {
  plus: 'M12 5v14M5 12h14',
  scan: 'M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M8 12h8',
  search: 'M17.5 10.5a7 7 0 1 1-14 0a7 7 0 0 1 14 0ZM15.5 15.5 21 21',
  send: 'M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z',
  check: 'm5 12.5 4.5 4.5L19 7',
  user: 'M22 12a10 10 0 1 1-20 0a10 10 0 0 1 20 0ZM15.5 9.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0ZM5.5 19.5c.8-3 3.4-4.5 6.5-4.5s5.7 1.5 6.5 4.5',
  gear: 'M10.4 5.0L10.7 2.5L13.3 2.5L13.6 5.0L15.8 5.9L17.8 4.3L19.7 6.2L18.1 8.2L19.0 10.4L21.5 10.7L21.5 13.3L19.0 13.6L18.1 15.8L19.7 17.8L17.8 19.7L15.8 18.1L13.6 19.0L13.3 21.5L10.7 21.5L10.4 19.0L8.2 18.1L6.2 19.7L4.3 17.8L5.9 15.8L5.0 13.6L2.5 13.3L2.5 10.7L5.0 10.4L5.9 8.2L4.3 6.2L6.2 4.3L8.2 5.9ZM15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z',
  eye: 'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  chevron: 'm9 5 7 7-7 7',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no">
      <Path d={PATHS[name]} stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
