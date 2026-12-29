const BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export const token = {
  get: () => localStorage.getItem('token'),
  set: (t) => localStorage.setItem('token', t),
  clear: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  },
};

export const role = {
  get: () => localStorage.getItem('userRole'),
  set: (r) => localStorage.setItem('userRole', r),
  clear: () => localStorage.removeItem('userRole'),
};

// Semua request lewat sini agar token selalu terlampir.
export async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  if (token.get()) headers.Authorization = `Bearer ${token.get()}`;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body });
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Pastikan API sedang berjalan.');
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(data?.errors
      ? Object.values(data.errors).flat().join('\n')
      : `${res.status}: ${data?.message || 'Permintaan gagal'}`);
    error.status = res.status;
    error.errors = data?.errors || null;
    throw error;
  }
  return data;
}
