import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui';
import { color, font, space } from '@/theme';

// The one celebratory moment: a 成 seal stamped when sangjit is done.
export default function Celebrate() {
  return (
    <Pressable style={{ flex: 1, backgroundColor: color.zhuDeep, alignItems: 'center', justifyContent: 'center', padding: 32 }} onPress={() => router.back()} accessibilityLabel="Tutup">
      <View style={{ width: 112, height: 112, backgroundColor: color.zhu, borderWidth: 3, borderColor: color.onZhu, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-4deg' }] }}>
        <Text style={{ fontFamily: font.hanzi, fontSize: 64, color: color.onZhu }}>成</Text>
      </View>
      <Text style={{ fontFamily: font.display, fontSize: 32, color: color.onZhu, marginTop: space.xxl }}>Sangjit beres.</Text>
      <Text style={{ fontFamily: font.body, fontSize: 16, color: color.onZhu, textAlign: 'center', marginTop: space.sm, marginBottom: space.xxl }}>Tab Pernikahan sudah terbuka: An Chuang sampai 回娘家.</Text>
      <View style={{ alignSelf: 'stretch' }}>
        <PrimaryButton label="Lihat urutan pernikahan" tone="danger" onPress={() => { router.back(); router.navigate('/(tabs)/nikah'); }} />
      </View>
    </Pressable>
  );
}
