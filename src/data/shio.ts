export const SHIO = ['Tikus', 'Kerbau', 'Macan', 'Kelinci', 'Naga', 'Ular', 'Kuda', 'Kambing', 'Monyet', 'Ayam', 'Anjing', 'Babi'] as const;
export type Shio = (typeof SHIO)[number];

// Six clashing pairs (六沖).
const CIONG: [Shio, Shio][] = [
  ['Tikus', 'Kuda'], ['Kerbau', 'Kambing'], ['Macan', 'Monyet'],
  ['Kelinci', 'Ayam'], ['Naga', 'Anjing'], ['Ular', 'Babi'],
];

export const clashOf = (s: Shio): Shio => {
  const pair = CIONG.find(([a, b]) => a === s || b === s)!;
  return pair[0] === s ? pair[1] : pair[0];
};

// Sample Tong Shu picks. In production these come from the backend almanac.
// `clash` is the shio that clashes with the day itself.
export const sampleDates = [
  { id: 'd1', day: 'Sabtu, 13 Mar 2027', iso: '2027-03-13', lunar: 'Bulan lunar ke-2 · tanggal 6', clash: 'Anjing' as Shio, tong: 'Tong Shu: baik untuk lamaran' },
  { id: 'd2', day: 'Sabtu, 3 Apr 2027', iso: '2027-04-03', lunar: 'Bulan lunar ke-2 · tanggal 27', clash: 'Babi' as Shio, tong: 'Tong Shu: baik untuk lamaran' },
  { id: 'd3', day: 'Minggu, 21 Mar 2027', iso: '2027-03-21', lunar: 'Bulan lunar ke-2 · tanggal 14', clash: 'Ayam' as Shio, tong: 'Tong Shu: baik' },
];
