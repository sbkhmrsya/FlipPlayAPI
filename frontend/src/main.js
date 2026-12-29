import './style.css';
import { api, token, role } from './api.js';

const app = document.querySelector('#app');
const msg = document.querySelector('#msg');
let user = null;

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const notify = (text = '', ok = false) => { msg.textContent = text; msg.className = ok ? 'ok' : ''; };
const loading = () => { app.innerHTML = '<p class="loading">Memuat…</p>'; };

function clearFieldErrors(form) {
  form?.querySelectorAll('[id^="error-"]').forEach((el) => { el.textContent = ''; });
}

function showFieldErrors(form, errors) {
  if (!form || !errors) return;
  Object.entries(errors).forEach(([field, messages]) => {
    const el = form.querySelector(`#error-${field}`);
    if (el) el.textContent = messages[0];
  });
}

function handleExpiredSession() {
  token.clear();
  user = null;
  renderNav();
  location.hash = '#/login';
  notify('Sesi kamu telah berakhir, silakan login kembali.');
}

// Loading pada tombol + penanganan error untuk setiap aksi kirim data.
async function run(button, task, { isAuth = false, form = null } = {}) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Memproses…';
  notify();
  clearFieldErrors(form);
  try {
    await task();
  } catch (e) {
    if (e.status === 401 && !isAuth) {
      handleExpiredSession();
    } else if (e.status === 403) {
      notify('Akses ditolak (403): kamu tidak memiliki izin untuk melakukan aksi ini.');
    } else if (e.status === 422 && e.errors && form) {
      showFieldErrors(form, e.errors);
      notify('Periksa kembali data yang kamu masukkan.');
    } else {
      notify(e.message);
    }
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

function renderNav() {
  document.querySelectorAll('.auth-nav').forEach((nav) => {
    const activeRole = user?.role || role.get();
    nav.innerHTML = user
      ? `<a href="#/collection">Koleksi Saya</a>
         ${activeRole === 'creator' ? '<a href="#/studio">Creator Studio</a>' : ''}
         <span>${esc(user.name)}</span><button class="logout">Keluar</button>`
      : '<a href="#/login">Masuk</a><a href="#/register">Daftar</a>';
  });
  document.querySelectorAll('.logout').forEach((b) => b.addEventListener('click', () => run(b, async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      token.clear();
      user = null;
      renderNav();
      location.hash = '#home';
      notify('Kamu sudah keluar.', true);
    }
  })));
}

const card = (m, actions) => `<article class="bg-white rounded-2xl p-3 shadow flex flex-col gap-2">
  ${m.thumbnail_url ? `<a href="${esc(m.thumbnail_url)}" target="_blank"><img class="w-full h-64 object-cover rounded-xl" src="${esc(m.thumbnail_url)}" alt="Cover ${esc(m.judul)}"></a>` : '<div class="w-full h-64 grid place-items-center rounded-xl bg-pastel-blue">Tanpa cover</div>'}
  <h3 class="font-semibold text-blue-900">${esc(m.judul)}</h3><p class="text-sm">${esc(m.jenis)}, ${esc(m.genre)}</p><div class="flex gap-2 mt-auto">${actions}</div></article>`;

const has = (m, names) => names.some((n) => m.genre.toLowerCase().includes(n));
const AURAS = {
  all: ['✨ Semua', () => true],
  energy: ['⚡ High Energy', (m) => has(m, ['action', 'sports', 'adventure', 'mecha'])],
  melancholy: ['🌧️ Melancholy', (m) => has(m, ['drama', 'psychological', 'suspense'])],
  binge: ['🍿 Binge Mode', (m) => m.episodes >= 24],
};
const $ = (id) => document.getElementById(id);
let items = [];
let aura = 'all';

function renderGrid() {
  const keyword = $('vibe-search').value.trim().toLowerCase();
  const list = items.filter((m) => AURAS[aura][1](m) && m.judul.toLowerCase().includes(keyword));
  $('aura-buttons').innerHTML = Object.entries(AURAS).map(([key, [label]]) =>
    `<button data-aura="${key}" aria-pressed="${key === aura}" class="${key === aura ? '' : 'plain'}">${label}</button>`).join('');
  $('vibe-count').textContent = `Menampilkan ${list.length} dari ${items.length} judul`;
  $('vibe-status').innerHTML = list.length ? '' : '<p>Tidak ada judul yang cocok.</p>';
  $('vibe-cards').innerHTML = list.map((m) => card(m, `<button data-add="${m.id}">Tambah ke koleksi</button>`)).join('');
}

async function home() {
  $('vibe-cards').innerHTML = '';
  $('vibe-status').innerHTML = '<p class="loading">Memuat…</p>';
  try {
    items = (await api('/media')).data;
    renderGrid();
  } catch (e) {
    $('vibe-status').innerHTML = '<button id="retry">Coba lagi</button>';
    $('retry').onclick = home;
    notify(e.message);
  }
}

$('vibe-search').addEventListener('input', renderGrid);
$('aura-buttons').addEventListener('click', (e) => {
  if (!e.target.dataset.aura) return;
  aura = e.target.dataset.aura;
  renderGrid();
});
$('vibe-cards').addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  run(b, async () => {
    // Tamu tetap mengirim request supaya terlihat bahwa API menolaknya (401).
    await api(`/media/${b.dataset.add}/add-to-collection`, { method: 'POST', body: { user_id: user?.id } });
    notify('Ditambahkan ke koleksi.', true);
  });
});

function auth(mode) {
  const register = mode === 'register';
  app.innerHTML = `<h1>${register ? 'Daftar' : 'Masuk'}</h1><form novalidate>
    ${register ? '<label>Nama<input name="name"></label><p id="error-name" class="text-sm text-red-600"></p>' : ''}
    <label>Email<input name="email" type="email"></label><p id="error-email" class="text-sm text-red-600"></p>
    <label>Password<input name="password" type="password"></label><p id="error-password" class="text-sm text-red-600"></p>
    <button>${register ? 'Daftar' : 'Masuk'}</button></form>`;

  const form = app.querySelector('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(e.submitter || form.querySelector('button'), async () => {
      const body = Object.fromEntries(new FormData(form));
      if (register) {
        await api('/auth/register', { method: 'POST', body });
        location.hash = '#/login';
        notify('Akun dibuat. Silakan masuk.', true);
        return;
      }
      const res = await api('/auth/login', { method: 'POST', body });
      token.set(res.token);
      role.set(res.user.role);
      user = res.user;
      renderNav();
      location.hash = '#home';
    }, { isAuth: true, form });
  });
}

async function studio() {
  loading();
  const { data } = await api('/creator/media');
  app.innerHTML = `<h1>Creator Studio</h1><form novalidate>
    <h2 id="title">Tambah konten</h2>
    <label>Judul<input name="judul"></label><p id="error-judul" class="text-sm text-red-600"></p>
    <label>Jenis<input name="jenis" placeholder="Anime, Drama, Manga"></label><p id="error-jenis" class="text-sm text-red-600"></p>
    <label>Genre<input name="genre"></label><p id="error-genre" class="text-sm text-red-600"></p>
    <label>Deskripsi<textarea name="deskripsi"></textarea></label><p id="error-deskripsi" class="text-sm text-red-600"></p>
    <label>Cover (jpg, png, webp, maks. 2 MB)<input name="thumbnail" type="file" accept="image/jpeg,image/png,image/webp"></label><p id="error-thumbnail" class="text-sm text-red-600"></p>
    <button>Simpan</button><button type="reset" class="plain">Batal</button></form>
    <section class="grid gap-4 grid-cols-2 md:grid-cols-4">${data.map((m) =>
      card(m, `<button data-edit="${m.id}">Ubah</button><button data-del="${m.id}" class="plain">Hapus</button>`)).join('')}</section>`;

  const form = app.querySelector('form');
  const title = app.querySelector('#title');
  let editing = null;

  form.addEventListener('reset', () => { editing = null; title.textContent = 'Tambah konten'; clearFieldErrors(form); notify(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(form.querySelector('button'), async () => {
      const body = new FormData(form);
      if (!body.get('thumbnail')?.size) body.delete('thumbnail');
      // PHP tidak membaca multipart pada PATCH, jadi dipakai POST + _method.
      if (editing) body.append('_method', 'PATCH');
      await api(`/creator/media${editing ? `/${editing}` : ''}`, { method: 'POST', body });
      if (editing) await studio(); else location.hash = '#vibe-grid';
      notify('Konten disimpan.', true);
    }, { form });
  });

  app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    const item = data.find((m) => m.id == b.dataset.edit);
    editing = item.id;
    title.textContent = `Ubah: ${item.judul}`;
    for (const key of ['judul', 'jenis', 'genre', 'deskripsi']) form.elements[key].value = item[key] ?? '';
    form.scrollIntoView();
  }));
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    if (!confirm('Hapus konten ini?')) return;
    run(b, async () => {
      await api(`/creator/media/${b.dataset.del}`, { method: 'DELETE' });
      await studio();
      notify('Konten dihapus.', true);
    });
  }));
}

async function collection() {
  loading();
  const { data } = await api(`/users/${user.id}/collection`);
  app.innerHTML = `<h1>Koleksi Saya</h1>
    ${data.length
      ? `<section class="grid gap-4 grid-cols-2 md:grid-cols-4">${data.map((m) =>
          card(m, `<button data-remove="${m.id}" class="plain">Hapus dari koleksi</button>`)).join('')}</section>`
      : '<p>Koleksimu masih kosong. Tambahkan konten dari <a href="#vibe-grid">halaman utama</a>.</p>'}`;

  app.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
    if (!confirm('Hapus konten ini dari koleksi?')) return;
    run(b, async () => {
      await api(`/media/${b.dataset.remove}/remove-from-collection`, {
        method: 'DELETE',
        body: { user_id: user.id },
      });
      await collection();
      notify('Konten dihapus dari koleksi.', true);
    });
  }));
}

let onLanding = false;

async function route() {
  const page = location.hash.startsWith('#/') ? location.hash.slice(2) : '';
  const isApp = ['login', 'register', 'studio', 'collection'].includes(page);
  app.hidden = !isApp;
  $('landing').hidden = isApp;
  if (!isApp) {
    if (onLanding) return;
    onLanding = true;
    await home();
    $(location.hash.slice(1))?.scrollIntoView();
    return;
  }
  onLanding = false;
  window.scrollTo(0, 0);
  if (page === 'login' || page === 'register') return auth(page);
  if (page === 'collection') {
    if (!user) {
      location.hash = '#/login';
      notify('Silakan masuk terlebih dahulu untuk melihat koleksi kamu.');
      return;
    }
    try {
      await collection();
    } catch (e) {
      if (e.status === 401) {
        handleExpiredSession();
        return;
      }
      app.innerHTML = '<p>Koleksi gagal dimuat.</p><button id="retry">Coba lagi</button>';
      $('retry').onclick = route;
      notify(e.message);
    }
    return;
  }
  if (user?.role !== 'creator') {
    const msgText = user
      ? 'Akses ditolak: hanya creator yang dapat membuka Creator Studio.'
      : 'Silakan masuk sebagai creator untuk membuka Creator Studio.';
    location.hash = '#/login';
    notify(msgText);
    return;
  }
  try {
    await studio();
  } catch (e) {
    if (e.status === 401) {
      handleExpiredSession();
      return;
    }
    if (e.status === 403) {
      location.hash = '#/login';
      notify('Akses ditolak (403): hanya creator yang dapat membuka Creator Studio.');
      return;
    }
    app.innerHTML = '<p>Halaman gagal dimuat.</p><button id="retry">Coba lagi</button>';
    $('retry').onclick = route;
    notify(e.message);
  }
}

async function start() {
  if (token.get()) {
    try {
      user = (await api('/auth/me')).user; // role selalu diambil dari server
    } catch (e) {
      if (e.status === 401) token.clear();
      notify(e.message);
    }
  }
  renderNav();
  window.addEventListener('hashchange', route);
  document.querySelector('header').addEventListener('click', (e) => { if (e.target.tagName === 'A') notify(); });
  route();
}

start();
