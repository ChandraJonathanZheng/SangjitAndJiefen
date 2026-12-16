// Copied from the app (src/lib/qr.ts) so the printed QR matches the one in the app.
// Minimal QR encoder: version 3 (29×29), error correction L, byte mode, mask 0.
// Holds up to 53 bytes, enough for a guest code + name. Verified with OpenCV's QR decoder.
// Swap for a full library if payloads ever grow (e.g. signed URLs).
export function qrMatrix(text: string): number[][] {
  const N = 29, DATA = 55, EC = 15;
  const bytes = Array.from(unescape(encodeURIComponent(text))).map((c) => c.charCodeAt(0)).slice(0, 53);
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map((b) => b.toString(2).padStart(8, '0')).join('');
  bits += '0000'.slice(0, Math.max(0, Math.min(4, DATA * 8 - bits.length)));
  while (bits.length % 8) bits += '0';
  const cw: number[] = [];
  for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8), 2));
  for (let p = 0; cw.length < DATA; p++) cw.push(p % 2 ? 0x11 : 0xec);

  // Reed–Solomon over GF(256).
  const EXP = new Array<number>(512), LOG = new Array<number>(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  let gen = [1];
  for (let i = 0; i < EC; i++) {
    const next = new Array<number>(gen.length + 1).fill(0);
    gen.forEach((g, j) => { next[j] ^= g; next[j + 1] ^= mul(g, EXP[i]); });
    gen = next;
  }
  const rem = cw.concat(new Array<number>(EC).fill(0));
  for (let i = 0; i < DATA; i++) {
    const f = rem[i];
    if (f) gen.forEach((g, j) => { rem[i + j] ^= mul(g, f); });
  }
  const all = cw.concat(rem.slice(DATA));

  const m: number[][] = [], res: boolean[][] = [];
  for (let r = 0; r < N; r++) { m.push(new Array<number>(N).fill(0)); res.push(new Array<boolean>(N).fill(false)); }
  const set = (r: number, c: number, v: boolean | number) => { m[r][c] = v ? 1 : 0; res[r][c] = true; };
  const finder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const rr = r0 + r, cc = c0 + c;
      if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue;
      const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      set(rr, cc, on);
    }
  };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(22 + r, 22 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  set(N - 8, 8, 1);
  const fmt = '111011111000100'; // ECC L + mask 0
  const fv = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  for (let i = 0; i < 15; i++) set(fv[i][0], fv[i][1], fmt[i] === '1');
  for (let i = 0; i < 15; i++) {
    const b = fmt[i] === '1';
    if (i < 7) set(N - 1 - i, 8, b); else set(8, N - 15 + i, b);
  }
  let bi = 0;
  const dbits = all.map((b) => b.toString(2).padStart(8, '0')).join('');
  for (let col = N - 1, up = true; col > 0; col -= 2, up = !up) {
    if (col === 6) col--;
    for (let k = 0; k < N; k++) {
      const r = up ? N - 1 - k : k;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (res[r][c]) continue;
        let v = bi < dbits.length ? dbits[bi] === '1' : false;
        bi++;
        if ((r + c) % 2 === 0) v = !v;
        m[r][c] = v ? 1 : 0;
      }
    }
  }
  return m;
}

// SVG path for a 37×37 viewBox (29 modules + 4-module quiet zone).
export function qrPath(text: string): string {
  let d = '';
  qrMatrix(text).forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${c + 4} ${r + 4}h1v1h-1z`; }));
  return d;
}
