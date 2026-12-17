// Design tokens from the "Sangjit" design system and the JieFen design principles:
// warm ivory paper, Chinese ink text, restrained cinnabar accents, fine dividers.
import { Platform } from 'react-native';

export const color = {
  paper: '#ffffff', // page background
  sand: '#ece4d7', // quiet fills: search field, notes, role seals
  rice: '#fffdf8', // inputs, sheets
  ink: '#231b17', // body text
  inkMuted: '#6e5e52', // secondary text
  hairline: '#e2d5c0', // dividers
  border: '#cdbfa8', // inputs, chips, secondary buttons
  lineStrong: '#cdbfa8', // stronger border for form controls
  zhu: '#b8231b', // cinnabar accent
  zhuDeep: '#7e1712', // destructive / pressed
  zhuTint: '#f6e1da',
  onZhu: '#fff8ee',
  jade: '#2f6b4f', // done / success
  amber: '#9a5b00', // warnings
} as const;

export const font = {
  display: 'YoungSerif_400Regular',
  body: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  // Traditional Chinese serif from the system: Songti TC on iOS, Noto Serif CJK on Android.
  hanzi: Platform.select({ ios: 'Songti TC', android: 'serif', default: 'serif' }),
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, page: 20 } as const;

// Seals stay sharp; controls are softly rounded, dialogs more so (from the updated prototype).
export const radius = { seal: 2, control: 12, panel: 16, sheet: 24 } as const;

export const type = {
  title: { fontFamily: font.display, fontSize: 28, lineHeight: 34, color: color.ink },
  h2: { fontFamily: font.display, fontSize: 22, lineHeight: 28, color: color.ink },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.ink },
  bodyMedium: { fontFamily: font.medium, fontSize: 16, lineHeight: 22, color: color.ink },
  small: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  label: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  caption: { fontFamily: font.body, fontSize: 12, lineHeight: 16, color: color.inkMuted },
} as const;
