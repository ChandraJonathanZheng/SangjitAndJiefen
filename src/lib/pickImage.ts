import * as ImagePicker from 'expo-image-picker';

const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

// Returns { uri } or { error } in Indonesian; null when the user cancels.
export async function pickInvitationPhoto(aspect: [number, number]): Promise<{ uri: string } | { error: string } | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect, quality: 0.85 });
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  if (a.mimeType && !OK_TYPES.includes(a.mimeType)) return { error: 'Format harus JPG, PNG, atau WebP.' };
  if (a.fileSize && a.fileSize > MAX_BYTES) return { error: 'Ukuran file lebih dari 5 MB.' };
  return { uri: a.uri };
}
