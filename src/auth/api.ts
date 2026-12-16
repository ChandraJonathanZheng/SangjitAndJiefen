// Thin client for the Sangjit ASP.NET Core auth API (see backend/README.md).
// Every token response has the shape ASP.NET Core Identity's bearer handler writes.
export type TokenResponse = { tokenType: 'Bearer'; accessToken: string; expiresIn: number; refreshToken: string };
export type Me = { id: string; email: string; providers: string[] };

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5080').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Identity returns ProblemDetails; validation errors come as { errors: { Code: [msg] } }.
// Map the codes users will actually hit to Indonesian.
const CODES: Record<string, string> = {
  DuplicateUserName: 'Email ini sudah terdaftar. Coba masuk.',
  DuplicateEmail: 'Email ini sudah terdaftar. Coba masuk.',
  InvalidEmail: 'Format email belum benar.',
  PasswordTooShort: 'Password minimal 8 karakter.',
  PasswordRequiresDigit: 'Password harus ada angkanya.',
  LockedOut: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
  // `detail` values from our Google/Apple endpoints
  InvalidToken: 'Login tidak bisa diverifikasi. Coba lagi.',
  EmailNotVerified: 'Email di akun Google/Apple ini belum terverifikasi.',
  LinkFailed: 'Akun ini tidak bisa dihubungkan. Coba masuk dengan email.',
  ProviderUnavailable: 'Layanan Google/Apple sedang tidak bisa dihubungi. Coba lagi sebentar.',
  // Rumah Pernikahan (space) endpoints
  CodeNotFound: 'Kode undangan tidak ditemukan. Cek lagi ke pasanganmu.',
  SpaceFull: 'Rumah pernikahan ini sudah berisi dua orang.',
  AlreadyInSpace: 'Akun ini sudah tergabung di rumah pernikahan lain.',
  PremiumRequired: 'Fitur ini perlu Premium.',
  SeatsFull: 'Kursi penuh. Ubah kapasitas di venue.',
  GuestLocked: 'Undangan sudah terkirim, data tamu ini tidak bisa diubah lagi.',
  GuestNotFound: 'Kode tamu tidak ada di daftar.',
};

export async function readError(res: Response): Promise<ApiError> {
  let msg = '';
  try {
    const body = await res.json();
    const codes = body?.errors ? Object.keys(body.errors) : [];
    msg = codes.map((c) => CODES[c]).find(Boolean) ?? (typeof body?.detail === 'string' ? CODES[body.detail] ?? '' : '');
  } catch {
    // empty body
  }
  if (!msg) {
    if (res.status === 401) msg = 'Email atau password salah.';
    else if (res.status === 403) msg = 'Kamu tidak punya akses ke data ini.';
    else if (res.status === 429) msg = 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    else if (res.status >= 500) msg = 'Server sedang bermasalah. Coba lagi sebentar.';
    else msg = 'Permintaan tidak bisa diproses.';
  }
  return new ApiError(res.status, msg);
}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Tidak bisa terhubung ke server. Cek koneksi internet.');
  }
  if (!res.ok) throw await readError(res);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const authApi = {
  register: (email: string, password: string) => post<void>('/auth/register', { email, password }),
  login: (email: string, password: string) => post<TokenResponse>('/auth/login', { email, password }),
  refresh: (refreshToken: string) => post<TokenResponse>('/auth/refresh', { refreshToken }),
  google: (idToken: string) => post<TokenResponse>('/auth/google', { idToken }),
  apple: (identityToken: string, rawNonce: string, fullName?: string) =>
    post<TokenResponse>('/auth/apple', { identityToken, rawNonce, fullName }),
  me: async (accessToken: string): Promise<Me> => {
    let res: Response;
    try {
      res = await fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' } });
    } catch {
      throw new ApiError(0, 'Tidak bisa terhubung ke server. Cek koneksi internet.');
    }
    if (!res.ok) throw await readError(res);
    return res.json();
  },
};
