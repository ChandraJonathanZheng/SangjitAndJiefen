export const rupiah = (n: string | number) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

export const digitsOnly = (v: string) => v.replace(/\D/g, '');
export const phoneChars = (v: string) => v.replace(/[^0-9+ ]/g, '');

export const fmtDay = (d: Date) =>
  d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).replace(/^(\w+)\s/, '$1, ');

// Lunar month/day from the platform's Chinese calendar (Hermes ships ICU on both platforms).
export const lunarOf = (d: Date) => {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d);
    const m = parts.find((x) => x.type === 'month')?.value;
    const dd = parts.find((x) => x.type === 'day')?.value;
    return m && dd ? `Bulan lunar ke-${m} · tanggal ${dd}` : '';
  } catch {
    return '';
  }
};

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromIso = (s: string) => new Date(s + 'T12:00:00');

export const nowHHMM = () => {
  const n = new Date();
  return String(n.getHours()).padStart(2, '0') + '.' + String(n.getMinutes()).padStart(2, '0');
};
