// Sangjit checklist content. Weights and counts avoid the number 4 (sounds like "death").
export type Side = 'pria' | 'wanita' | 'acara';

export type ChecklistItem = {
  id: string;
  title: string;
  meta: string;
  why: string;
  parts?: string[];
  optional?: boolean;
};

export const seserahan: Record<Side, ChecklistItem[]> = {
  pria: [
    { id: 'p1', title: 'Perhiasan set emas', meta: 'Emas kuning kadar 99,9%', parts: ['Kalung 18 g', 'Cincin 3 g', 'Anting 2 g', 'Gelang 10 g'], why: 'Tanda pengikat. Berat dan jumlah dipilih tanpa angka 4 karena bunyinya mirip kata mati.' },
    { id: 'p2', title: 'Angpao uang susu', meta: 'Untuk mama mempelai wanita', why: 'Terima kasih kepada ibu yang membesarkan. Nominal sesuai kesepakatan keluarga.' },
    { id: 'p3', title: 'Angpao uang pesta', meta: 'Diambil angka paling belakang saja', why: 'Kontribusi biaya pesta. Kalau diambil semua, biaya pesta ditanggung pihak wanita.' },
    { id: 'p4', title: 'Buah 18 buah', meta: 'Separuh dikembalikan', parts: ['Apel 6 buah', 'Pir 6 buah', 'Jeruk 6 buah'], why: 'Lambang rezeki dan kedamaian. Separuh kembali ke pihak pria.' },
    { id: 'p5', title: '2 botol anggur merah', meta: 'Sudah dibeli · PIC Koh Andi', why: 'Lambang kebahagiaan, berpasangan.' },
    { id: 'p6', title: 'Pakaian & kosmetik', meta: 'Bebas, sesuai kemampuan', parts: ['Pakaian', 'Kosmetik', 'Perlengkapan mandi'], why: 'Bekal kehidupan baru calon istri.' },
  ],
  wanita: [
    { id: 'w1', title: 'Kembalikan separuh buah', meta: '9 buah', why: 'Berbagi berkah kembali ke keluarga pria.' },
    { id: 'w2', title: 'Pakaian calon suami', meta: 'Sudah dibungkus', parts: ['Kemeja', 'Celana', 'Ikat pinggang'], why: 'Balasan untuk calon suami.' },
    { id: 'w3', title: 'Jam tangan & sepatu', meta: 'PIC Mama Lina', parts: ['Jam tangan', 'Sepatu'], why: 'Balasan untuk calon suami.' },
    { id: 'w4', title: 'Angpao pembawa baki', meta: '6 amplop untuk 6 pembawa baki', why: 'Terima kasih untuk saudara pihak pria yang membawa baki.' },
  ],
  acara: [
    { id: 'a1', title: 'Wedding organizer', meta: 'Opsional', optional: true, why: 'Membantu mengatur jalannya acara dan pembawa baki. Boleh tanpa WO.' },
    { id: 'a2', title: 'MC', meta: 'Pembawa acara sangjit', why: 'Memandu urutan acara di depan kedua keluarga.' },
    { id: 'a3', title: 'Dekorasi', meta: 'Dominan merah', parts: ['Backdrop', 'Meja baki', 'Lambang 囍'], why: 'Merah melambangkan kebahagiaan.' },
  ],
};

export const partKey = (item: ChecklistItem, i: number) => `${item.id}:${i}`;
export const partKeys = (item: ChecklistItem) => (item.parts ?? []).map((_, i) => partKey(item, i));

export const isItemDone = (item: ChecklistItem, done: Record<string, boolean>) =>
  item.parts ? partKeys(item).every((k) => done[k]) : !!done[item.id];

export const requiredItems = (): ChecklistItem[] =>
  [...seserahan.pria, ...seserahan.wanita, ...seserahan.acara].filter((x) => !x.optional);
