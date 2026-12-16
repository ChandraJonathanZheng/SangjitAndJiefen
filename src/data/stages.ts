// Wedding customs after sangjit, in order (Hokkian / Peranakan practice).
export type Stage = {
  key: string;
  hz: string; // traditional Chinese name
  name: string;
  when: string;
  makna: string;
  siapa: string;
  tasks: string[]; // a task ending in " (opsional)" is not counted
  urutan?: string[];
  pantang?: string[];
  note?: string;
  optional?: boolean;
};

export const stages: Stage[] = [
  {
    key: 'anchuang', hz: '安床', name: 'An Chuang', when: 'H-7 sampai H-3',
    makna: 'Ranjang pengantin dipasang dan dihias sebelum hari H, sebagai lambang rumah tangga yang rukun dan diberkati anak.',
    siapa: 'Kerabat perempuan yang pernikahannya bahagia dan punya anak cucu.',
    tasks: ['Ranjang dan kasur baru', 'Seprai dan sarung bantal merah', 'Kerabat pemasang ranjang', 'Tanggal dan jam an chuang', 'Kamar pengantin dihias merah'],
    pantang: ['Ranjang tidak diubah lagi sampai hari H'],
  },
  {
    key: 'ciotao', hz: '上頭', name: 'Cio Tao', when: 'Malam atau pagi sebelum hari H',
    makna: 'Upacara dewasa Peranakan. Pengantin duduk di atas gantang di tampah merah, lalu disisir ibunya tiga kali sambil didoakan: jodoh panjang, rezeki, dan anak yang membanggakan.',
    siapa: 'Ibu masing-masing pengantin, di rumah masing-masing.',
    tasks: ['Tampah merah', 'Gantang takaran beras', 'Sisir', '12 mangkuk hidangan (opsional)'],
    note: 'Bisa di-skip kalau tidak sesuai agama keluarga.',
  },
  {
    key: 'jemput', hz: '迎親', name: 'Jemput pengantin', when: 'Hari H · pagi',
    makna: 'Pengantin pria dan pengiringnya menjemput pengantin wanita di rumahnya.',
    siapa: 'Pengantin pria, pengiring pria, dan saudara pengantin wanita yang menjaga pintu.',
    urutan: ['Rombongan pria tiba di rumah keluarga wanita', 'Permainan di pintu, pengiring memberi angpao ke penjaga pintu', 'Pengantin pria menjemput pengantin wanita', 'Bila ada adik perempuan, adik perempuan yang membuka dan menutup pintu mobil pengantin'],
    tasks: ['Mobil pengantin', 'Bunga tangan', 'Angpao penjaga pintu', 'Daftar pengiring pria'],
  },
  {
    key: 'sah', hz: '婚禮', name: 'Pemberkatan & catatan sipil', when: 'Hari H',
    makna: 'Pernikahan disahkan secara agama dan dicatat negara.',
    siapa: 'Pasangan, orang tua, dan dua saksi.',
    tasks: ['Jadwal di tempat ibadah', 'Berkas catatan sipil', 'Dua saksi', 'Cincin kawin'],
  },
  {
    key: 'teapai', hz: '敬茶', name: 'Tea Pai', when: 'Hari H · setelah sah, biasanya pagi',
    makna: 'Pengantin menyuguhkan teh kepada keluarga yang lebih tua sebagai tanda hormat dan permohonan izin masuk keluarga.',
    siapa: 'Anggota keluarga yang lebih tua dan sudah menikah.',
    urutan: ['Biasanya dimulai di keluarga mempelai wanita', 'Orang tua lebih dulu, lalu kakek-nenek, paman, dan bibi', 'Yang disuguhi memberi angpao atau perhiasan'],
    tasks: ['Set teko dan cangkir', 'Teh', 'Daftar urutan keluarga', 'Baju tea pai', 'Kantong untuk angpao dan perhiasan'],
  },
  {
    key: 'resepsi', hz: '宴客', name: 'Resepsi', when: 'Hari H · malam',
    makna: 'Jamuan untuk keluarga besar dan tamu undangan.',
    siapa: 'Kedua keluarga dan tamu undangan.',
    tasks: ['Venue dan katering', 'Undangan terkirim', 'Kotak angpao tamu', 'Pagar ayu'],
  },
  {
    key: 'pulangpria', hz: '入門', name: 'Pulang ke rumah pengantin pria', when: 'Hari H · setelah resepsi',
    makna: 'Selesai resepsi, pengantin pulang ke rumah pengantin pria dan mulai tinggal di kamar yang disiapkan saat An Chuang.',
    siapa: 'Pengantin berdua, disambut keluarga pria.',
    tasks: ['Transportasi pulang', 'Kamar pengantin siap', 'Keluarga pria di rumah menyambut'],
  },
  {
    key: 'pulang', optional: true, hz: '回娘家', name: 'Pulang ke rumah keluarga wanita', when: 'Hari ke-3 setelah menikah, bisa disesuaikan',
    makna: 'Pertama kalinya pengantin datang ke rumah keluarga wanita sebagai suami istri, untuk menghormati orang tua dan leluhur pihak wanita.',
    siapa: 'Pengantin berdua, dijamu keluarga wanita.',
    urutan: ['Pengantin wanita masuk rumah lebih dulu, suami menyusul', 'Hormat ke leluhur sesuai agama, lalu suguh teh ke orang tua', 'Makan siang dijamu keluarga wanita, suami duduk di kursi utama', 'Suami meninggalkan angpao untuk biaya jamuan', 'Pulang sebelum gelap. Di rumah suami, suami masuk lebih dulu'],
    tasks: ['Buah dan oleh-oleh, jumlah genap', 'Angpao jamuan dari suami', 'Jam makan siang disepakati', 'Jadwal pulang sebelum gelap'],
    pantang: ['Tidak menginap di rumah keluarga wanita', 'Jumlah oleh-oleh dan isi angpao genap, tanpa angka 4'],
    note: 'Urutan di atas mengikuti kebiasaan Hokkian/Taiwan. Pakem keluarga bisa beda.',
  },
];

export const taskKey = (st: Stage, i: number) => `st:${st.key}:${i}`;
export const isOptionalTask = (t: string) => / \(opsional\)$/.test(t);
const requiredIdx = (st: Stage) => st.tasks.map((t, i) => (isOptionalTask(t) ? -1 : i)).filter((i) => i >= 0);
export const stageDoneCount = (st: Stage, done: Record<string, boolean>) => requiredIdx(st).filter((i) => done[taskKey(st, i)]).length;
export const stageRequired = (st: Stage) => requiredIdx(st).length;
export const stageComplete = (st: Stage, done: Record<string, boolean>) => stageDoneCount(st, done) === stageRequired(st);
