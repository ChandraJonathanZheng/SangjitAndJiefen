import type { ImageSourcePropType } from 'react-native';

import type { Shio } from './shio';

// Woodcut illustrations from the prototype. Animals without art fall back to a Hanzi seal.
export const SHIO_ART: Partial<Record<Shio, ImageSourcePropType>> = {
  Naga: require('../../assets/shio/naga.png'),
  Kelinci: require('../../assets/shio/kelinci.png'),
  Monyet: require('../../assets/shio/monyet.png'),
  Ular: require('../../assets/shio/ular.png'),
  Ayam: require('../../assets/shio/ayam.png'),
  Kambing: require('../../assets/shio/kambing.png'),
};

export const SHIO_HZ: Record<Shio, string> = {
  Tikus: '鼠', Kerbau: '牛', Macan: '虎', Kelinci: '兔', Naga: '龍', Ular: '蛇',
  Kuda: '馬', Kambing: '羊', Monyet: '猴', Ayam: '雞', Anjing: '狗', Babi: '豬',
};
