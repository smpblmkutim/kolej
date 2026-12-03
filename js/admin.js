/* ==========================================================================
   Kolej — Halaman Admin: Data Guru, Mapel, Kelas, Siswa (+ impor Excel),
   Pengaturan & Tema, Log Aktivitas.
   ========================================================================== */
'use strict';

/** Ambil boot terbaru setelah admin mengubah data master (v1.5: pakai data yang ikut di jawaban simpan bila ada). */
async function adminRefresh(prev) {
  if (prev && prev.boot) { AppState.boot = prev.boot; saveBootLocal(); buildMaps(); return prev; }
  const res = await api('boot');
  if (res.success) { AppState.boot = res.data; saveBootLocal(); buildMaps(); }
  return res;
}
function statusChip(s) { return s === 'Aktif' ? `<span class="chip ok">${ic('check')} Aktif</span>` : `<span class="chip out">Nonaktif</span>`; }
function formLayer(title, fields, onSubmit, opt = {}) {
  const L = openLayer(`<div class="sh-h"><div class="grow"><h3>${esc(title)}</h3>${opt.sub ? `<p class="muted small">${esc(opt.sub)}</p>` : ''}</div><button class="btn-icon" data-close>${ic('x')}</button></div>
    <form id="fl" novalidate>${fields}<div class="err-text" id="fl-e" style="min-height:18px"></div>
    <button class="btn btn-primary btn-block" type="submit" style="margin-top:6px">${ic('save')} <span>${esc(opt.ok || 'Simpan')}</span></button>
    ${opt.onDelete ? `<button class="btn btn-danger btn-block" type="button" id="fl-del" style="margin-top:8px">${ic('trash-2')} <span>${esc(opt.delLabel || 'Hapus')}</span></button>` : ''}</form>`);
  if (opt.onDelete) $('#fl-del', L.el).onclick = () => { L.close(); opt.onDelete(); };
  $('#fl', L.el).addEventListener('submit', e => {
    e.preventDefault();
    const btn = $('button[type=submit]', L.el), fd = {};
    $$('[name]', L.el).forEach(i => fd[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim());
    withBtn(btn, async () => {
      const err = await onSubmit(fd, L);
      if (err) $('#fl-e', L.el).innerHTML = ic('circle-x', 'sm') + ' ' + esc(err);
    });
  });
  const first = $('input:not([type=hidden]),select', L.el); if (first && !opt.noFocus) setTimeout(() => first.focus(), 60);
  return L;
}
const fieldHtml = (label, inner) => `<div class="field"><label>${esc(label)}</label>${inner}</div>`;
const segField = (name, val, opts) => `<input type="hidden" name="${name}" value="${esc(val)}"><div class="seg" data-seg="${name}">${opts.map(o => `<button type="button" data-v="${esc(o)}" class="${o === val ? 'on' : ''}">${esc(o)}</button>`).join('')}</div>`;
function bindSeg(root) { $$('[data-seg]', root).forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; $$('button', s).forEach(x => x.classList.toggle('on', x === b)); $(`[name="${s.dataset.seg}"]`, root).value = b.dataset.v; s.dispatchEvent(new Event('segchange')); })); }

/* ---------------- Hub Data (navigasi HP) ---------------- */
registerPage('data', {
  title: 'Data Master', admin: true,
  render(el) {
    const b = AppState.boot;
    const items = [['guru', 'Data Guru', 'graduation-cap', (b.users || []).filter(u => u.status === 'Aktif').length + ' akun aktif'], ['mapel', 'Data Mapel', 'book-open', activeMapel().length + ' mapel'], ['kelas', 'Data Kelas', 'building-2', activeKelas().length + ' kelas'], ['siswa', 'Data Siswa', 'users', b.siswa.filter(s => s[3] === 'Aktif').length + ' siswa aktif'], ['template', 'Template LJK', 'printer', 'A4 penuh, A4/F4 dibagi dua'], ['pengaturan', 'Pengaturan & Tema', 'palette', 'Sekolah, ujian aktif, warna'], ['log', 'Log Aktivitas', 'history', 'Riwayat tindakan pengguna']];
    el.innerHTML = `<div class="page-h"><h1>Data & Sistem</h1></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">${items.map(([r, t, i, s]) => `<a class="card" href="#/${r}" style="text-decoration:none;color:inherit;margin:0"><span class="stat" style="padding:10px;display:inline-grid;border:0;background:var(--primary-soft);color:var(--primary)">${ic(i)}</span><h3 style="margin-top:10px">${t}</h3><p class="muted small">${esc(s)}</p></a>`).join('')}</div>`;
  }
});

/* ---------------- Data Guru / Pengguna ---------------- */
registerPage('guru', {
  title: 'Data Guru', admin: true,
  render(el) {
    let q = '', peran = '';
    const draw = () => {
      const users = (AppState.boot.users || []).filter(u => (!peran || u.peran === peran) && (!q || u.nama.toLowerCase().includes(q) || (u.username || '').includes(q))).sort((a, b) => a.peran.localeCompare(b.peran) || a.nama.localeCompare(b.nama));
      el.innerHTML = `<div class="page-h"><div class="grow"><h1>Data Guru & Pengguna</h1><p class="muted">Guru login dengan memilih nama + password. Admin login dengan username.</p></div><button class="btn btn-primary" id="u-add">${ic('user-plus')} <span class="hide-mob">Tambah</span></button></div>
        <div class="toolbar"><div class="input-wrap">${ic('search')}<input class="input" id="u-q" placeholder="Cari nama atau username…" value="${esc(q)}"></div></div>
        <div class="chips" style="margin-bottom:12px">${[['', 'Semua'], ['Guru', 'Guru'], ['Admin', 'Admin']].map(([v, t]) => `<button class="chip pick ${peran === v ? 'on' : ''}" data-p="${v}">${t}</button>`).join('')}</div>
        <div class="list">${users.map(u => `<div class="li" style="cursor:default"><span class="avatar sm" style="${u.status === 'Aktif' ? '' : 'background:var(--surface-3);color:var(--muted)'}">${esc(fmt.initials(u.nama))}</span>
          <div class="grow"><div class="nm ellip">${esc(u.nama)}</div><div class="sub">${esc(u.peran)}${u.username ? ' · @' + esc(u.username) : ''}${u.wajibGanti ? ' · <span style="color:var(--warn-ink)">belum ganti password</span>' : ''}</div>${u.peran === 'Guru' ? ajarSummary(u.id) : ''}</div>
          <span class="hide-mob">${statusChip(u.status)}</span>
          ${u.peran === 'Guru' ? `<button class="btn btn-soft btn-sm" data-a="${esc(u.id)}" title="Atur mapel & kelas yang diajar">${ic('book-open', 'sm')} <span class="hide-mob">Mengajar</span></button>` : ''}<button class="btn-icon" data-r="${esc(u.id)}" aria-label="Reset password" title="Reset password">${ic('key-round')}</button><button class="btn-icon" data-e="${esc(u.id)}" aria-label="Ubah">${ic('pencil')}</button></div>`).join('') || `<div class="empty">${ic('users')}<p>Tidak ada pengguna.</p></div>`}</div>`;
      $('#u-q', el).oninput = e => { q = e.target.value.toLowerCase(); const p = e.target.selectionStart; draw(); const i = $('#u-q', el); i.focus(); i.setSelectionRange(p, p); };
      $$('[data-p]', el).forEach(b => b.onclick = () => { peran = b.dataset.p; draw(); });
      $('#u-add', el).onclick = () => edit(null);
      $$('[data-e]', el).forEach(b => b.onclick = () => edit(AppState.boot.users.find(u => u.id === b.dataset.e)));
      $$('[data-a]', el).forEach(b => b.onclick = () => ajarSheet(AppState.boot.users.find(u => u.id === b.dataset.a), draw));
      $$('[data-r]', el).forEach(b => b.onclick = () => reset(AppState.boot.users.find(u => u.id === b.dataset.r)));
    };
    const edit = u => {
      const L = formLayer(u ? 'Ubah Pengguna' : 'Tambah Pengguna',
        fieldHtml('Nama lengkap', `<input class="input" name="nama" value="${esc(u ? u.nama : '')}" placeholder="mis. Siti Aminah, S.Pd.">`) +
        fieldHtml('Peran', segField('peran', u ? u.peran : 'Guru', ['Guru', 'Admin'])) +
        `<div id="un-wrap">${fieldHtml('Username (khusus Admin)', `<input class="input" name="username" autocapitalize="off" value="${esc(u ? u.username : '')}">`)}</div>` +
        (u ? fieldHtml('Status', segField('status', u.status, ['Aktif', 'Nonaktif'])) : fieldHtml('Password awal', `<input class="input" name="password" type="text" value="${esc(Math.random().toString(36).slice(2, 8))}">`) + '<p class="muted small" style="margin:-6px 0 12px">Catat & berikan ke guru. Wajib diganti saat login pertama.</p>'),
        async fd => {
          // cek di HP (sama dengan server) → simpan instan, kirim di latar
          if (!fd.nama) return 'Nama wajib diisi.';
          const un = (fd.username || '').toLowerCase();
          if (fd.peran === 'Admin' && !un) return 'Username wajib untuk Admin.';
          if (un && AppState.boot.users.some(x => (x.username || '').toLowerCase() === un && x.id !== (u && u.id))) return 'Username sudah dipakai.';
          if (!u && String(fd.password || '').length < 6) return 'Password awal minimal 6 karakter.';
          if (u && u.id === AppState.me.id && fd.status === 'Nonaktif') return 'Anda tidak dapat menonaktifkan akun sendiri.';
          const id = u ? u.id : cid(fd.peran === 'Admin' ? 'A' : 'G');
          const er = await saveFast('userSave', Object.assign({ id: u && u.id, newId: u ? undefined : id }, fd), b => {
            upsertBy(b.users, x => x.id === id, { id, nama: fd.nama, peran: fd.peran, username: un, status: u ? (fd.status || u.status) : 'Aktif', wajibGanti: u ? u.wajibGanti : true });
            b.guruNama[id] = fd.nama;
          });
          if (er) return er;
          L.close(); toast(u ? 'Data pengguna tersimpan.' : 'Pengguna ditambahkan. Password awal wajib diganti saat login pertama.'); draw();
          if (!u && fd.peran !== 'Admin') { const nu = AppState.boot.users.find(x => x.id === id) || AppState.boot.users.filter(x => x.nama === fd.nama).pop(); if (nu) ajarSheet(nu, draw); }
        }, u && u.id !== AppState.me.id ? {
          delLabel: 'Hapus pengguna',
          onDelete: async () => {
            const r = await deleteFlow({ title: 'Hapus ' + u.nama + '?', text: 'Akun ini dihapus permanen dan tidak bisa login lagi.', action: 'userDelete', data: { id: u.id },
              onDeactivate: async () => { const er = await saveFast('userSave', { id: u.id, nama: u.nama, peran: u.peran, username: u.username, status: 'Nonaktif' }, b => { const x = b.users.find(y => y.id === u.id); if (x) x.status = 'Nonaktif'; }); toast(er || 'Akun dinonaktifkan.', er ? 'bad' : 'ok'); draw(); } });
            if (r) { await adminRefresh(r); draw(); }
          }
        } : {});
      bindSeg(L.el);
      const sync = () => { $('#un-wrap', L.el).hidden = $('[name=peran]', L.el).value !== 'Admin'; };
      $('[data-seg=peran]', L.el).addEventListener('segchange', sync); sync();
    };
    const reset = u => {
      const L = formLayer('Reset Password', fieldHtml('Password baru untuk ' + u.nama, `<input class="input" name="password" type="text" value="${esc(Math.random().toString(36).slice(2, 8))}">`) + '<p class="muted small" style="margin:-6px 0 12px">Sesi lama pengguna ini otomatis keluar. Ia wajib mengganti password saat login berikutnya.</p>',
        async fd => {
          if (String(fd.password || '').length < 6) return 'Password minimal 6 karakter.';
          const er = await saveFast('resetPassword', { id: u.id, password: fd.password }, b => { const x = b.users.find(y => y.id === u.id); if (x) x.wajibGanti = true; });
          if (er) return er;
          L.close(); toast('Password ' + u.nama + ' direset. Wajib diganti saat login.'); draw();
        }, { ok: 'Reset Password' });
    };
    draw();
  }
});

/* ---------------- Penugasan mengajar (guru × mapel × kelas) ---------------- */
function ajarSummary(gid) {
  const list = AppState.maps.pengajar[gid] || [];
  if (!list.length) return `<div class="small" style="color:var(--warn-ink);margin-top:2px">${ic('triangle-alert', 'sm')} Belum ditugaskan mengajar</div>`;
  const by = {}; list.forEach(([m, k]) => (by[m] = by[m] || []).push(kelasNama(k)));
  return `<div class="row" style="gap:4px;flex-wrap:wrap;margin-top:4px">${Object.keys(by).sort((a, b) => mapelNama(a).localeCompare(mapelNama(b))).map(m => `<span class="chip a" style="height:24px">${esc(mapelNama(m))}: ${esc(by[m].sort((a, b) => a.localeCompare(b, 'id', { numeric: true })).join(', '))}</span>`).join('')}</div>`;
}
/** Admin memilih mapel & kelas yang diajar guru. Guru hanya bisa memakai kombinasi ini. */
function ajarSheet(u, onDone) {
  const sel = new Set((AppState.maps.pengajar[u.id] || []).map(([m, k]) => m + '|' + k));
  const L = openLayer(`<div class="sh-h"><div class="grow"><h2>Tugas Mengajar</h2><p class="muted small">${esc(u.nama)} · ketuk kelas untuk tiap mapel yang diajar</p></div><button class="btn-icon" data-close>${ic('x')}</button></div>
    <div id="aj-b"></div><div class="sticky-act" style="bottom:0"><button class="btn btn-primary btn-block" id="aj-save">${ic('save')} <span>Simpan Tugas Mengajar</span></button></div>`, { wide: true });
  const draw = () => {
    const kel = activeKelas();
    $('#aj-b', L.el).innerHTML = activeMapel().map(m => {
      const n = kel.filter(k => sel.has(m.id + '|' + k.id)).length;
      return `<div class="card" style="padding:12px;${n ? 'border-color:var(--primary-line);background:var(--primary-soft)' : ''}"><div class="row between" style="margin-bottom:8px"><b style="font:700 15px var(--font-h)">${esc(m.nama)} ${n ? `<span class="chip p" style="height:22px">${n} kelas</span>` : ''}</b>
        <div class="row" style="gap:4px"><button class="btn btn-ghost btn-sm" data-all="${esc(m.id)}">Semua</button><button class="btn btn-ghost btn-sm" data-none="${esc(m.id)}">Kosongkan</button></div></div>
        <div class="chips" style="flex-wrap:wrap">${kel.map(k => `<button class="chip pick ${sel.has(m.id + '|' + k.id) ? 'on' : ''}" data-mk="${esc(m.id + '|' + k.id)}">${esc(k.nama)}</button>`).join('')}</div></div>`;
    }).join('') || '<p class="muted">Belum ada mapel/kelas aktif.</p>';
    $$('[data-mk]', L.el).forEach(b => b.onclick = () => { sel.has(b.dataset.mk) ? sel.delete(b.dataset.mk) : sel.add(b.dataset.mk); draw(); });
    $$('[data-all]', L.el).forEach(b => b.onclick = () => { kel.forEach(k => sel.add(b.dataset.all + '|' + k.id)); draw(); });
    $$('[data-none]', L.el).forEach(b => b.onclick = () => { kel.forEach(k => sel.delete(b.dataset.none + '|' + k.id)); draw(); });
  };
  $('#aj-save', L.el).onclick = e => withBtn(e.currentTarget, async () => {
    const pairs = [...sel].map(x => x.split('|')).filter(([m, k]) => AppState.maps.mapel.has(m) && AppState.maps.kelas.has(k));
    const er = await saveFast('pengajarSave', { guru: u.id, pairs }, b => { b.pengajar = (b.pengajar || []).filter(p => p[0] !== u.id).concat(pairs.map(([m, k]) => [u.id, m, k])); });
    if (er) return toast(er, 'bad');
    L.close(); toast('Penugasan ' + u.nama + ' tersimpan (' + pairs.length + ' mapel·kelas).'); onDone && onDone();
  });
  draw();
}

/* ---------------- Mapel & Kelas (pola sama) ---------------- */
function masterPage(kind) {
  const cfg = kind === 'mapel'
    ? { title: 'Data Mapel', icon: 'book-open', list: () => [...AppState.maps.mapel.values()], action: 'mapelSave', del: 'mapelDelete', label: 'Nama mata pelajaran', ph: 'mis. Matematika' }
    : { title: 'Data Kelas', icon: 'building-2', list: () => [...AppState.maps.kelas.values()], action: 'kelasSave', del: 'kelasDelete', label: 'Nama kelas', ph: 'mis. 8A' };
  return {
    title: cfg.title, admin: true,
    render(el) {
      const draw = () => {
        const items = cfg.list().sort((a, b) => a.nama.localeCompare(b.nama, 'id', { numeric: true }));
        el.innerHTML = `<div class="page-h"><div class="grow"><h1>${cfg.title}</h1><p class="muted">Data dinonaktifkan, bukan dihapus, agar riwayat hasil tetap utuh.</p></div><button class="btn btn-primary" id="m-add">${ic('plus')} <span class="hide-mob">Tambah</span></button></div>
          <div class="list">${items.map(x => {
            const extra = kind === 'kelas' ? ` · Tingkat ${esc(x.tingkat || '-')}${jenjang(x.tingkat) ? ' ' + jenjang(x.tingkat) : ''} · ${(AppState.maps.siswaByKelas[x.id] || []).length} siswa aktif` : '';
            const kk = kind === 'mapel' ? `<span class="chip ${x.kkm === '' ? 'out' : 'a'} tnum" title="KKM">KKM ${kkmOf(x.id)}${x.kkm === '' ? ' (bawaan)' : ''}</span>` : '';
            return `<div class="li" style="cursor:default"><span class="stat" style="padding:8px;margin:0;border:0;background:var(--primary-soft);color:var(--primary)">${ic(cfg.icon)}</span><div class="grow"><div class="nm">${kind === 'kelas' ? 'Kelas ' : ''}${esc(x.nama)}</div><div class="sub mono">${esc(x.id)}${extra}</div></div>${kk}<span class="hide-mob">${statusChip(x.status)}</span><button class="btn-icon" data-e="${esc(x.id)}" aria-label="Ubah">${ic('pencil')}</button><button class="btn-icon" data-d="${esc(x.id)}" aria-label="Hapus" style="color:var(--bad)">${ic('trash-2')}</button></div>`;
          }).join('') || `<div class="empty">${ic(cfg.icon)}<p>Belum ada data.</p></div>`}</div>`;
        $('#m-add', el).onclick = () => edit(null);
        $$('[data-e]', el).forEach(b => b.onclick = () => edit(cfg.list().find(x => x.id === b.dataset.e)));
        $$('[data-d]', el).forEach(b => b.onclick = () => del(cfg.list().find(x => x.id === b.dataset.d)));
      };
      const del = async x => {
        const nm = (kind === 'kelas' ? 'Kelas ' : '') + x.nama;
        const r = await deleteFlow({ title: 'Hapus ' + nm + '?', text: nm + ' dihapus permanen dari data master.', action: cfg.del, data: { id: x.id },
          onDeactivate: async () => { const er = await saveFast(cfg.action, { id: x.id, nama: x.nama, tingkat: x.tingkat, kkm: x.kkm, status: 'Nonaktif' }, b => { const row = b[kind].find(y => y[0] === x.id); if (row) row[kind === 'mapel' ? 2 : 3] = 'Nonaktif'; }); toast(er || nm + ' dinonaktifkan.', er ? 'bad' : 'ok'); draw(); } });
        if (r) { await adminRefresh(r); draw(); }
      };
      const edit = x => {
        const L = formLayer(x ? 'Ubah ' + cfg.title.replace('Data ', '') : 'Tambah ' + cfg.title.replace('Data ', ''),
          fieldHtml(cfg.label, `<input class="input" name="nama" value="${esc(x ? x.nama : '')}" placeholder="${cfg.ph}">`) +
          (kind === 'kelas' ? fieldHtml('Tingkat', `<select class="input" name="tingkat">${tingkatOptions(x ? (x.tingkat || tingkatDari(x.nama)) : '7')}</select>`) : '') +
          (kind === 'mapel' ? fieldHtml('KKM (0–100)', `<input class="input tnum" name="kkm" inputmode="numeric" value="${esc(x ? x.kkm : '')}" placeholder="Kosong = KKM bawaan (${kkmDefault()})">`) + '<p class="muted small" style="margin:-6px 0 12px">Guru mapel juga bisa mengatur KKM dari halaman Kunci Jawaban.</p>' : '') +
          (x ? fieldHtml('Status', segField('status', x.status, ['Aktif', 'Nonaktif'])) : ''),
          async fd => {
            const nama = kind === 'kelas' ? fd.nama.toUpperCase() : fd.nama;
            if (!nama) return (kind === 'mapel' ? 'Nama mapel' : 'Nama kelas') + ' wajib diisi.';
            if (cfg.list().some(y => y.nama.toUpperCase() === nama.toUpperCase() && y.id !== (x && x.id))) return (kind === 'mapel' ? 'Mapel "' : 'Kelas "') + nama + '" sudah ada.';
            let kkm = '';
            if (kind === 'mapel' && String(fd.kkm || '').trim() !== '') { kkm = Number(String(fd.kkm).replace(',', '.')); if (!(kkm >= 0 && kkm <= 100)) return 'KKM harus angka 0–100 (atau kosong = KKM bawaan).'; }
            const id = x ? x.id : cid(kind === 'mapel' ? 'M' : 'K'), st = fd.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif';
            const er = await saveFast(cfg.action, Object.assign({ id: x && x.id, newId: x ? undefined : id }, fd), b => {
              const row = kind === 'mapel' ? [id, nama, st, kkm === '' ? '' : String(kkm)] : [id, nama, fd.tingkat || tingkatDari(nama), st];
              upsertBy(b[kind], y => y[0] === id, row);
            });
            if (er) return er;
            L.close(); toast(kind === 'mapel' ? 'Mapel tersimpan.' : 'Kelas tersimpan.'); draw();
          },
          x ? { delLabel: 'Hapus ' + (kind === 'mapel' ? 'mapel' : 'kelas'), onDelete: () => del(x) } : {});
        bindSeg(L.el);
        if (kind === 'kelas') { const nm = $('[name=nama]', L.el), tk = $('[name=tingkat]', L.el); nm.addEventListener('input', () => { const t = tingkatDari(nm.value); if (t) tk.value = t; }); }
      };
      draw();
    }
  };
}
registerPage('mapel', masterPage('mapel'));
registerPage('kelas', masterPage('kelas'));

/* ---------------- Data Siswa + Impor Excel ---------------- */
registerPage('siswa', {
  title: 'Data Siswa', admin: true,
  render(el) {
    let kelas = Store.get('admKelas', ''), q = '', showOff = false, sel = null;   // sel: Set NISN saat mode pilih
    const draw = () => {
      const all = [...AppState.maps.siswa.values()];
      const list = all.filter(s => (!kelas || s.kelas === kelas) && (showOff || s.status === 'Aktif') && (!q || s.nama.toLowerCase().includes(q) || s.nisn.includes(q)))
        .sort((a, b) => kelasNama(a.kelas).localeCompare(kelasNama(b.kelas), 'id', { numeric: true }) || a.nama.localeCompare(b.nama));
      const shown = list.slice(0, 300);
      el.innerHTML = `<div class="page-h"><div class="grow"><h1>Data Siswa</h1><p class="muted">${all.filter(s => s.status === 'Aktif').length} siswa aktif · NISN disimpan sebagai teks (angka 0 di depan aman)</p></div></div>
        <div class="toolbar"><div class="input-wrap">${ic('search')}<input class="input" id="s-q" placeholder="Cari nama atau NISN…" value="${esc(q)}"></div>
          <button class="btn btn-outline" id="s-tpl">${ic('file-spreadsheet')} <span>Unduh Template</span></button>
          <button class="btn btn-soft" id="s-imp">${ic('upload')} <span>Impor Excel</span></button>
          <button class="btn ${sel ? 'btn-primary' : 'btn-outline'}" id="s-sel">${ic('square-check-big')} <span>${sel ? 'Selesai' : 'Pilih'}</span></button>
          <button class="btn btn-primary" id="s-add">${ic('user-plus')} <span class="hide-mob">Tambah</span></button></div>
        <div class="filters"><select class="input" id="s-k"><option value="">Semua Kelas</option>${activeKelas().map(k => `<option value="${esc(k.id)}" ${k.id === kelas ? 'selected' : ''}>Kelas ${esc(k.nama)} (${(AppState.maps.siswaByKelas[k.id] || []).length})</option>`).join('')}</select>
          <label class="check chip pick" style="height:40px"><input type="checkbox" id="s-off" ${showOff ? 'checked' : ''} style="width:16px;height:16px"> Tampilkan nonaktif</label></div>
        ${sel ? `<label class="check" style="margin-bottom:8px"><input type="checkbox" id="s-all" ${shown.length && shown.every(x => sel.has(x.nisn)) ? 'checked' : ''}> Pilih semua yang tampil (${shown.length})</label>` : ''}
        <div class="hide-desk list">${shown.map(s => `<button class="li" data-n="${esc(s.nisn)}">${sel ? `<input type="checkbox" tabindex="-1" ${sel.has(s.nisn) ? 'checked' : ''}>` : ''}<span class="avatar sm" style="${s.status === 'Aktif' ? '' : 'background:var(--surface-3);color:var(--muted)'}">${esc(fmt.initials(s.nama))}</span><div class="grow"><div class="nm ellip">${esc(s.nama)}</div><div class="sub mono">${esc(s.nisn)} · Kelas ${esc(kelasNama(s.kelas))}</div></div>${s.status === 'Aktif' ? '' : statusChip(s.status)}${ic('chevron-right')}</button>`).join('') || `<div class="empty">${ic('users')}<h3>Belum ada siswa</h3><p>Gunakan Impor Excel untuk memasukkan banyak siswa sekaligus.</p></div>`}</div>
        <div class="hide-mob tbl-wrap"><table class="tbl"><thead><tr>${sel ? '<th></th>' : ''}<th>NISN</th><th>Nama Siswa</th><th>Kelas</th><th>Status</th><th></th></tr></thead><tbody>${shown.map(s => `<tr data-n="${sel ? esc(s.nisn) : ''}" style="${sel ? 'cursor:pointer' : ''}">${sel ? `<td><input type="checkbox" tabindex="-1" ${sel.has(s.nisn) ? 'checked' : ''}></td>` : ''}<td class="mono">${esc(s.nisn)}</td><td><b>${esc(s.nama)}</b></td><td><span class="chip">${esc(kelasNama(s.kelas))}</span></td><td>${statusChip(s.status)}</td><td style="text-align:right">${sel ? '' : `<button class="btn-icon" data-n="${esc(s.nisn)}" aria-label="Ubah">${ic('pencil')}</button>`}</td></tr>`).join('') || '<tr><td colspan="5" class="muted" style="text-align:center;padding:30px">Belum ada siswa.</td></tr>'}</tbody></table></div>
        ${list.length > 300 ? `<p class="muted small" style="margin-top:8px">Menampilkan 300 dari ${list.length}. Gunakan filter kelas atau pencarian.</p>` : ''}
        ${sel ? `<div class="selbar"><b class="grow tnum">${sel.size} siswa dipilih</b><button class="btn btn-danger btn-sm" id="s-del" ${sel.size ? '' : 'disabled'}>${ic('trash-2', 'sm')} <span>Hapus</span></button></div>` : ''}`;
      $('#s-q', el).oninput = e => { q = e.target.value.toLowerCase(); const p = e.target.selectionStart; draw(); const i = $('#s-q', el); i.focus(); i.setSelectionRange(p, p); };
      $('#s-k', el).onchange = e => { kelas = e.target.value; Store.set('admKelas', kelas); draw(); };
      $('#s-off', el).onchange = e => { showOff = e.target.checked; draw(); };
      $('#s-add', el).onclick = () => edit(null);
      $('#s-sel', el).onclick = () => { sel = sel ? null : new Set(); draw(); };
      $$('[data-n]', el).forEach(b => b.onclick = e => {
        const n = b.dataset.n; if (!n) return;
        if (sel) { e.preventDefault(); sel.has(n) ? sel.delete(n) : sel.add(n); draw(); return; }
        edit(AppState.maps.siswa.get(n));
      });
      const sa = $('#s-all', el); if (sa) sa.onchange = e => { shown.forEach(x => e.target.checked ? sel.add(x.nisn) : sel.delete(x.nisn)); draw(); };
      const sd = $('#s-del', el); if (sd) sd.onclick = async () => {
        const ids = [...sel];
        const r = await deleteFlow({ title: 'Hapus ' + ids.length + ' siswa?', text: 'Data siswa terpilih dihapus permanen. Untuk siswa lulus/pindah, Anda juga bisa memilih Nonaktif lewat tombol ubah.', action: 'siswaDelete', data: { ids } });
        if (r) { sel = null; await adminRefresh(r); draw(); }
      };
      $('#s-tpl', el).onclick = e => withBtn(e.currentTarget, downloadSiswaTemplate);
      $('#s-imp', el).onclick = () => importSiswa(draw);
    };
    const edit = s => {
      const L = formLayer(s ? 'Ubah Siswa' : 'Tambah Siswa',
        fieldHtml('NISN', `<input class="input mono" name="nisn" inputmode="numeric" value="${esc(s ? s.nisn : '')}" placeholder="10 digit">`) +
        fieldHtml('Nama lengkap', `<input class="input" name="nama" value="${esc(s ? s.nama : '')}">`) +
        fieldHtml('Kelas', `<select class="input" name="kelas">${activeKelas().map(k => `<option value="${esc(k.id)}" ${(s ? s.kelas : kelas) === k.id ? 'selected' : ''}>Kelas ${esc(k.nama)}</option>`).join('')}</select>`) +
        (s ? fieldHtml('Status', segField('status', s.status, ['Aktif', 'Nonaktif'])) : ''),
        async fd => {
          if (!/^\d+$/.test(fd.nisn)) return 'NISN hanya boleh angka.';
          if (fd.nisn.length !== 10 && !(await confirmDlg({ title: 'NISN bukan 10 digit', text: 'NISN "' + fd.nisn + '" berisi ' + fd.nisn.length + ' digit. Tetap simpan?', ok: 'Tetap simpan' }))) return;
          if (!fd.nama) return 'Nama siswa wajib diisi.';
          if (!AppState.maps.kelas.has(fd.kelas)) return 'Kelas tidak ditemukan.';
          if (s && s.nisn !== fd.nisn && AppState.maps.siswa.has(fd.nisn)) return 'NISN ' + fd.nisn + ' sudah dipakai siswa lain.';
          const key = s ? s.nisn : fd.nisn;
          const er = await saveFast('siswaSave', Object.assign({ oldNisn: s && s.nisn }, fd), b => upsertBy(b.siswa, y => y[0] === key, [fd.nisn, fd.nama, fd.kelas, fd.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif']));
          if (er) return er;
          L.close(); toast('Data siswa tersimpan.'); draw();
        }, s ? { delLabel: 'Hapus siswa', onDelete: async () => {
          const r = await deleteFlow({ title: 'Hapus ' + s.nama + '?', text: 'Data siswa dihapus permanen. Bila siswa pindah/lulus, Anda bisa memilih status Nonaktif saja.', action: 'siswaDelete', data: { ids: [s.nisn] } });
          if (r) { await adminRefresh(r); draw(); }
        } } : {});
      bindSeg(L.el);
    };
    draw();
  }
});
async function downloadSiswaTemplate() {
  try {
    const X = await loadXLSX(), wb = X.utils.book_new();
    const ws = X.utils.aoa_to_sheet([['NISN', 'Nama', 'Kelas'], ['0012345678', 'Contoh Nama Siswa', activeKelas()[0] ? activeKelas()[0].nama : '7A']]);
    for (let r = 1; r <= 1000; r++) { const a = X.utils.encode_cell({ r, c: 0 }); if (!ws[a]) ws[a] = { t: 's', v: '' }; ws[a].t = 's'; ws[a].z = '@'; }
    ws['!ref'] = 'A1:C1001'; ws['!cols'] = [{ wch: 16 }, { wch: 36 }, { wch: 10 }];
    X.utils.book_append_sheet(wb, ws, 'Siswa');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Daftar Kelas yang valid (isi kolom Kelas persis seperti ini)'], []].concat(activeKelas().map(k => [k.nama]))), 'Daftar Kelas');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['PETUNJUK'], ['1. Isi mulai baris 2 di sheet "Siswa". Jangan ubah judul kolom.'], ['2. Kolom NISN berformat teks agar angka 0 di depan tidak hilang. NISN seharusnya 10 digit.'], ['3. Kolom Kelas harus sama dengan nama di sheet "Daftar Kelas".'], ['4. NISN yang sudah ada akan DIPERBARUI (tidak digandakan).']]), 'Petunjuk');
    X.writeFile(wb, 'Template Impor Siswa - Kolej.xlsx');
    toast('Template diunduh.');
  } catch (e) { toast(e.message, 'bad'); }
}
function importSiswa(onDone) {
  let rows = [];
  const L = openLayer(`<div class="sh-h"><span class="stat" style="padding:10px;margin:0;border:0;background:var(--primary-soft);color:var(--primary)">${ic('file-spreadsheet')}</span><div class="grow"><h2>Impor Data Siswa</h2><p class="muted small">Tinjau kecocokan data file Excel sebelum disimpan</p></div><button class="btn-icon" data-close>${ic('x')}</button></div>
    <div class="row" id="im-steps" style="gap:8px;margin-bottom:14px;flex-wrap:wrap"></div><div id="im-body"></div>`, { wide: true, sticky: true });
  const steps = n => { $('#im-steps', L.el).innerHTML = ['Unggah Berkas', 'Pratinjau & Validasi', 'Simpan'].map((t, i) => `<span class="chip ${i + 1 < n ? 'ok' : i + 1 === n ? 'p' : 'out'}">${i + 1 < n ? ic('check') : (i + 1) + '.'} ${t}</span>`).join(ic('chevron-right', 'sm')); };
  const step1 = () => {
    steps(1);
    $('#im-body', L.el).innerHTML = `<label class="card empty" style="display:block;cursor:pointer;border-style:dashed;border-width:2px">${ic('upload')}<h3>Pilih file Excel (.xlsx / .xls / .csv)</h3><p>Kolom wajib: NISN, Nama, Kelas</p><input type="file" id="im-f" accept=".xlsx,.xls,.csv" hidden></label>
      <button class="btn btn-ghost btn-block" id="im-tpl">${ic('download')} Belum punya? Unduh template</button>`;
    $('#im-tpl', L.el).onclick = e => withBtn(e.currentTarget, downloadSiswaTemplate);
    $('#im-f', L.el).onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      $('#im-body', L.el).innerHTML = '<div class="skel" style="height:200px"></div>';
      try {
        const X = await loadXLSX(), wb = X.read(await f.arrayBuffer(), { type: 'array', raw: false, cellText: true });
        const ws = wb.Sheets['Siswa'] || wb.Sheets[wb.SheetNames[0]];
        const aoa = X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
        const hi = aoa.findIndex(r => r.some(c => /nisn/i.test(c)));
        if (hi < 0) throw new Error('Kolom "NISN" tidak ditemukan. Gunakan template.');
        const H = aoa[hi].map(c => String(c).trim().toLowerCase());
        const ci = { nisn: H.findIndex(h => h.includes('nisn')), nama: H.findIndex(h => h.includes('nama')), kelas: H.findIndex(h => h.includes('kelas')) };
        if (ci.nama < 0 || ci.kelas < 0) throw new Error('Kolom "Nama" dan "Kelas" wajib ada.');
        rows = aoa.slice(hi + 1).map((r, i) => ({ line: hi + i + 2, nisn: String(r[ci.nisn] || '').replace(/\s/g, ''), nama: String(r[ci.nama] || '').trim(), kelas: String(r[ci.kelas] || '').trim() })).filter(r => r.nisn || r.nama);
        if (!rows.length) throw new Error('File tidak berisi data siswa.');
        step2(f.name);
      } catch (err) { $('#im-body', L.el).innerHTML = `<div class="info bad">${ic('circle-x')}<div>${esc(err.message)}</div></div>`; setTimeout(step1, 2600); }
    };
  };
  const step2 = fname => {
    steps(2);
    const kel = {}; [...AppState.maps.kelas.values()].forEach(k => kel[k.nama.toUpperCase()] = k);
    const seen = {};
    rows.forEach(r => {
      r.err = ''; r.warn = '';
      if (!/^\d+$/.test(r.nisn)) r.err = 'NISN kosong/bukan angka';
      else if (seen[r.nisn]) r.err = 'NISN ganda di file (baris ' + seen[r.nisn] + ')';
      else if (!r.nama) r.err = 'Nama kosong';
      else if (!kel[r.kelas.toUpperCase()] || kel[r.kelas.toUpperCase()].status !== 'Aktif') r.err = 'Kelas "' + r.kelas + '" tidak ditemukan (' + activeKelas().slice(0, 6).map(k => k.nama).join(', ') + (activeKelas().length > 6 ? ', …' : '') + ')';
      if (/^\d+$/.test(r.nisn) && !seen[r.nisn]) seen[r.nisn] = r.line;
      if (!r.err && r.nisn.length !== 10) r.warn = 'NISN ' + r.nisn.length + ' digit (seharusnya 10)';
      r.st = r.err ? 'Error' : AppState.maps.siswa.has(r.nisn) ? 'Diperbarui' : 'Baru';
    });
    const ok = rows.filter(r => !r.err), nb = ok.filter(r => r.st === 'Baru').length, nu = ok.length - nb, ne = rows.length - ok.length;
    const sorted = rows.slice().sort((a, b) => (b.err ? 2 : b.warn ? 1 : 0) - (a.err ? 2 : a.warn ? 1 : 0));
    $('#im-body', L.el).innerHTML = `<div class="row between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px"><span class="chip out" style="height:36px">${ic('file-text')} <b class="mono">${esc(fname)}</b> · ${rows.length} baris dibaca</span>
        <div class="row" style="gap:6px;flex-wrap:wrap"><span class="chip a">${ic('plus')} ${nb} Baru</span><span class="chip p">${ic('refresh-cw')} ${nu} Diperbarui</span><span class="chip bad">${ic('circle-x')} ${ne} Perlu Perbaikan</span></div></div>
      <div class="tbl-wrap" style="max-height:50vh"><table class="tbl"><thead><tr><th>Baris</th><th>NISN</th><th>Nama Siswa</th><th>Kelas</th><th>Status</th><th>Keterangan</th></tr></thead><tbody>
        ${sorted.map(r => `<tr style="${r.err ? 'background:var(--bad-soft)' : ''}"><td class="muted tnum">${r.line}</td><td class="mono">${r.warn || (r.err && /NISN/.test(r.err)) ? `<b style="color:var(--bad-ink)">${esc(r.nisn || '—')}</b>` : esc(r.nisn)}</td><td><b>${esc(r.nama)}</b></td><td><span class="chip ${r.err && /Kelas/.test(r.err) ? 'bad' : ''}">${esc(r.kelas)}</span></td>
          <td>${r.err ? `<span class="chip bad">${ic('circle-x')} Error</span>` : r.st === 'Baru' ? '<span class="chip a">● Baru</span>' : '<span class="chip p">● Diperbarui</span>'}</td>
          <td class="small" style="color:${r.err ? 'var(--bad-ink)' : r.warn ? 'var(--warn-ink)' : 'var(--muted)'}">${esc(r.err || r.warn || (r.st === 'Baru' ? 'Siswa baru siap ditambahkan' : 'Data lama akan diperbarui'))}</td></tr>`).join('')}</tbody></table></div>
      <div class="row between" style="margin-top:14px;flex-wrap:wrap;gap:10px">${ne ? `<button class="btn btn-ghost" id="im-csv">${ic('download')} Unduh laporan kesalahan (${ne} baris .csv)</button>` : '<span></span>'}
        <div class="row" style="gap:8px"><button class="btn btn-outline" id="im-back">Batal</button><button class="btn btn-primary" id="im-save" ${ok.length ? '' : 'disabled'}>${ic('circle-check')} <span>Simpan ${ok.length} Data Valid</span></button></div></div>`;
    const csv = $('#im-csv', L.el); if (csv) csv.onclick = () => downloadBlob(new Blob(['﻿Baris;NISN;Nama;Kelas;Kesalahan\n' + rows.filter(r => r.err).map(r => [r.line, "'" + r.nisn, r.nama, r.kelas, r.err].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(';')).join('\n')], { type: 'text/csv' }), 'laporan-kesalahan-impor.csv');
    $('#im-back', L.el).onclick = () => L.close();
    $('#im-save', L.el).onclick = e => withBtn(e.currentTarget, async () => {
      const send = ok.map(r => ({ line: r.line, nisn: r.nisn, nama: r.nama, kelas: kel[r.kelas.toUpperCase()].id }));
      await Outbox.drain();
      const res = await api('siswaImport', { rows: send }, { timeout: 120000, boot: true });
      if (!res.success) return toast(res.message, 'bad', 5000);
      await adminRefresh(res);
      steps(3);
      $('#im-body', L.el).innerHTML = `<div class="empty">${ic('circle-check')}<h3>Impor selesai</h3><p><b>${res.data.baru}</b> siswa baru · <b>${res.data.diperbarui}</b> diperbarui${res.data.errors.length ? ' · ' + res.data.errors.length + ' ditolak server' : ''}</p></div>
        ${res.data.errors.length ? tableHtml(['Baris', 'Kesalahan'], res.data.errors.map(x => [x.line, x.msg])) : ''}<button class="btn btn-primary btn-block" data-close style="margin-top:12px">Selesai</button>`;
      $('[data-close]', L.el).onclick = () => { L.close(); onDone(); };
    });
  };
  step1();
}

/* ---------------- Pengaturan & Tema ---------------- */
const PRESET_P = [['Biru', '#2563EB'], ['Hijau', '#15803D'], ['Ungu', '#7C3AED'], ['Oranye', '#C2410C'], ['Marun', '#BE123C'], ['Tosca', '#0F766E']];
const PRESET_A = [['Tosca', '#14B8A6'], ['Cyan', '#06B6D4'], ['Emerald', '#10B981'], ['Amber', '#F59E0B'], ['Indigo', '#6366F1'], ['Rose', '#F43F5E']];
registerPage('pengaturan', {
  title: 'Pengaturan', admin: true,
  render(el) {
    const s = AppState.boot.settings, S = Object.assign({}, s);
    const draw = () => {
      el.innerHTML = `<div class="label-sm" style="margin-bottom:4px">Desain & Identitas · ${esc(s.nama_sekolah)}</div>
      <div class="page-h"><div class="grow"><h1>Pengaturan</h1><p class="muted">Perubahan berlaku untuk semua guru setelah disimpan.</p></div></div>
      <div class="grid-2c"><div>
      <div class="card"><h3 style="margin-bottom:12px">Sekolah & Ujian</h3>
        ${fieldHtml('Nama sekolah', `<input class="input" id="p-sek" value="${esc(S.nama_sekolah)}">`)}
        ${fieldHtml('Ujian aktif', `<input class="input" id="p-ujian" value="${esc(S.ujian_aktif)}" placeholder="mis. PAS Genap 2025/2026">`)}
        <p class="muted small" style="margin:-6px 0 12px">Mengganti ujian aktif = kunci & hasil baru terpisah. Hasil ujian lama tetap tersimpan sebagai arsip (bisa dipilih di filter Hasil).</p>
        ${fieldHtml('Batas bawah nilai (opsional)', `<input class="input tnum" id="p-bb" inputmode="decimal" placeholder="mis. 40 — kosongkan bila tidak dipakai" value="${esc(S.batas_bawah || '')}">`)}
        <p class="muted small" style="margin:-6px 0 12px">Siswa dengan nilai <b>di bawah</b> angka ini diberi tanda ${ic('flag', 'sm')} merah di daftar nilai, detail, ringkasan, dan file Excel/PDF.</p>
        <div class="grid2">${fieldHtml('KKM bawaan', `<input class="input tnum" id="p-kkm" inputmode="numeric" value="${esc(S.kkm)}">`)}${fieldHtml('Simpan foto bukti', `<div class="seg" id="p-foto"><button data-v="Ya" class="${S.simpan_foto === 'Ya' ? 'on' : ''}">Ya</button><button data-v="Tidak" class="${S.simpan_foto !== 'Ya' ? 'on' : ''}">Tidak</button></div>`)}</div>
        ${fieldHtml('Sensitivitas pembacaan tanda X', `<div class="seg" id="p-sens">${['rendah', 'sedang', 'tinggi'].map(v => `<button data-v="${v}" class="${S.sensitivitas === v ? 'on' : ''}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div>`)}
        <p class="muted small">Tinggi = tanda tipis lebih mudah terbaca (risiko bekas hapusan terbaca). Rendah = hanya tanda tegas yang dihitung.</p></div>
      <div class="card"><div class="row" style="gap:12px;margin-bottom:14px"><span class="stat" style="padding:10px;margin:0;border:0;background:var(--primary-soft);color:var(--primary)">${ic('palette')}</span><div><h3>Palet Warna & Tampilan</h3><p class="muted small">Warna institusi sekolah dan mode tampilan bawaan guru</p></div></div>
        ${colorBlock('Warna Utama (Primary)', 'Tombol aksi, cincin skor, navigasi', 'p', S.warna_utama, PRESET_P)}
        <div id="p-ctr"></div><hr style="border:0;border-top:1px solid var(--border);margin:16px 0">
        ${colorBlock('Warna Aksen', 'Status terdeteksi, progres, sorotan', 'a', S.warna_aksen, PRESET_A)}
        <hr style="border:0;border-top:1px solid var(--border);margin:16px 0">
        <h3>Mode Tampilan Bawaan</h3><p class="muted small" style="margin-bottom:10px">Saat guru pertama kali membuka aplikasi. Guru tetap bisa mengganti sendiri.</p>
        <div class="seg" id="p-tema">${[['Terang', 'sun'], ['Gelap', 'moon'], ['Sistem', 'monitor']].map(([v, i]) => `<button data-v="${v}" class="${S.tema_bawaan === v ? 'on' : ''}">${ic(i, 'sm')} ${v === 'Sistem' ? 'Ikuti Sistem' : v}</button>`).join('')}</div></div>
      </div><div>
      <div class="card" style="background:var(--surface-2)"><div class="row between"><div class="row">${ic('eye')}<h3>Pratinjau Langsung</h3></div><span class="chip a">Live</span></div>
        <p class="muted small" style="margin:4px 0 14px">Layar hasil koreksi di HP guru</p><div class="preview-wrap" id="p-prev"></div></div>
      </div></div>
      <div class="sticky-act row" style="gap:10px"><button class="btn btn-soft" id="p-def">${ic('rotate-ccw')} <span>Kembalikan Bawaan</span></button><button class="btn btn-primary grow" id="p-save">${ic('save')} <span>Simpan Pengaturan</span></button></div>`;
      bind(); preview();
    };
    const colorBlock = (t, d, k, v, presets) => `<div class="row between"><div><b>${t}</b><div class="muted small">${d}</div></div><span class="chip p mono">HEX</span></div>
      <div class="colorrow" style="margin:10px 0"><input type="color" id="c-${k}" value="${esc(v)}" aria-label="${t}"><div class="input-wrap grow"><span style="position:absolute;left:14px;color:var(--muted)">#</span><input class="input mono" id="h-${k}" value="${esc(v.replace('#', '').toUpperCase())}" maxlength="6" style="padding-left:30px"></div></div>
      <div class="swatches">${presets.map(([n, c]) => `<button class="sw ${c.toLowerCase() === v.toLowerCase() ? 'on' : ''}" data-k="${k}" data-c="${c}"><i style="background:${c}">${c.toLowerCase() === v.toLowerCase() ? ic('check', 'sm') : ''}</i>${n}</button>`).join('')}</div>`;
    const setColor = (k, c) => {
      if (!/^#[0-9a-f]{6}$/i.test(c)) return;
      if (k === 'p') S.warna_utama = c.toUpperCase(); else S.warna_aksen = c.toUpperCase();
      $('#c-' + k, el).value = c; $('#h-' + k, el).value = c.replace('#', '').toUpperCase();
      $$(`.sw[data-k="${k}"]`, el).forEach(b => { const on = b.dataset.c.toLowerCase() === c.toLowerCase(); b.classList.toggle('on', on); $('i', b).innerHTML = on ? ic('check', 'sm') : ''; });
      applyBrand(S.warna_utama, S.warna_aksen); preview();
    };
    const bind = () => {
      ['p', 'a'].forEach(k => {
        $('#c-' + k, el).oninput = e => setColor(k, e.target.value);
        $('#h-' + k, el).oninput = e => { const v = '#' + e.target.value.replace(/[^0-9a-f]/gi, ''); if (v.length === 7) setColor(k, v); };
      });
      $$('.sw', el).forEach(b => b.onclick = () => setColor(b.dataset.k, b.dataset.c));
      const seg = (id, key) => $$('#' + id + ' button', el).forEach(b => b.onclick = () => { S[key] = b.dataset.v; $$('#' + id + ' button', el).forEach(x => x.classList.toggle('on', x === b)); preview(); });
      seg('p-foto', 'simpan_foto'); seg('p-sens', 'sensitivitas'); seg('p-tema', 'tema_bawaan');
      $('#p-def', el).onclick = () => { setColor('p', '#2563EB'); setColor('a', '#14B8A6'); };
      $('#p-save', el).onclick = e => withBtn(e.currentTarget, async () => {
        S.nama_sekolah = $('#p-sek', el).value.trim(); S.ujian_aktif = $('#p-ujian', el).value.trim(); S.kkm = $('#p-kkm', el).value.trim();
        if (!S.nama_sekolah || !S.ujian_aktif) return toast('Nama sekolah & ujian aktif wajib diisi.', 'warn');
        if (!(Number(S.kkm) >= 0 && Number(S.kkm) <= 100)) return toast('KKM harus 0–100.', 'warn');
        S.batas_bawah = $('#p-bb', el).value.trim().replace(',', '.');
        if (S.batas_bawah !== '' && !(Number(S.batas_bawah) >= 0 && Number(S.batas_bawah) <= 100)) return toast('Batas bawah nilai harus angka 0–100 (atau dikosongkan).', 'warn');
        if (S.batas_bawah !== '') S.batas_bawah = String(Number(S.batas_bawah));
        if (S.ujian_aktif !== s.ujian_aktif && !(await confirmDlg({ title: 'Ganti ujian aktif?', html: `Dari <b>${esc(s.ujian_aktif)}</b> ke <b>${esc(S.ujian_aktif)}</b>. Guru perlu mengisi kunci jawaban baru untuk ujian ini. Hasil lama tetap aman sebagai arsip.`, ok: 'Ya, ganti' }))) return;
        const data = { nama_sekolah: S.nama_sekolah, ujian_aktif: S.ujian_aktif, kkm: S.kkm, batas_bawah: S.batas_bawah, simpan_foto: S.simpan_foto, sensitivitas: S.sensitivitas, warna_utama: S.warna_utama, warna_aksen: S.warna_aksen, tema_bawaan: S.tema_bawaan };
        if (S.ujian_aktif !== s.ujian_aktif) {                 // ganti ujian aktif: daftar kunci & hasil berubah → tunggu server (1 panggilan, data ikut)
          const res = await api('settingsSave', data, { boot: true });
          if (!res.success) return toast(res.message, 'bad');
          if (res.boot) { AppState.boot = res.boot; saveBootLocal(); } else Object.assign(AppState.boot.settings, res.data.settings), saveBootLocal();
          Store.del('pub'); toast(res.message); startApp(); return;
        }
        const er = await saveFast('settingsSave', data, b => Object.assign(b.settings, data));
        if (er) return toast(er, 'bad');
        Store.del('pub'); toast('Pengaturan tersimpan dan langsung berlaku.'); startApp();
      });
    };
    const preview = () => {
      const cr = contrast('#FFFFFF', S.warna_utama), crA = contrast('#0F172A', S.warna_aksen);
      const good = cr >= 4.5;
      $('#p-ctr', el).innerHTML = `<div class="info ${good ? 'ok' : 'warn'}">${ic(good ? 'circle-check' : 'triangle-alert')}<div><b>Rasio kontras teks putih ${cr.toFixed(1)}:1 (${cr >= 7 ? 'Lulus WCAG AAA' : good ? 'Lulus WCAG AA' : 'Kurang dari AA 4,5:1'})</b><br>${good ? 'Tombol & teks mudah dibaca di bawah cahaya kelas.' : 'Teks putih di atas warna ini sulit dibaca. Pilih warna lebih gelap.'}</div></div>`;
      const phone = dark => {
        const bg = dark ? '#0B1220' : '#F8FAFC', sf = dark ? '#111A2E' : '#FFFFFF', tx = dark ? '#E5E7EB' : '#0F172A', p = S.warna_utama, a = S.warna_aksen;
        const r = 46, C = 2 * Math.PI * r;
        return `<div><div class="muted small" style="text-align:center;margin-bottom:6px">${ic(dark ? 'moon' : 'sun', 'sm')} Mode ${dark ? 'Gelap' : 'Terang'}</div><div class="phone" style="--pv-bg:${bg};--pv-surface:${sf};--pv-text:${tx}">
          <div class="row" style="gap:6px;font-size:12px;font-weight:700"><span style="width:18px;height:18px;border-radius:5px;background:${p};color:#fff;display:grid;place-items:center;font-size:10px">K</span>Hasil Koreksi</div>
          <div class="pc"><div class="row between"><div><b style="font-size:12px">Ahmad Rizky</b><div style="font-size:10px;opacity:.6">Kelas 8A</div></div><span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;background:${a};color:${contrast('#FFFFFF', a) >= 3 ? '#fff' : '#0F172A'}">Selesai</span></div></div>
          <div style="position:relative;width:110px;height:110px;margin:10px auto"><svg width="110" height="110" style="transform:rotate(-90deg)"><circle cx="55" cy="55" r="${r}" fill="none" stroke="${dark ? '#1E293B' : '#E2E8F0'}" stroke-width="9"/><circle cx="55" cy="55" r="${r}" fill="none" stroke="${p}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * .16}"/></svg><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><b style="font-size:28px">84</b><div style="font-size:8px;opacity:.7">NILAI AKHIR</div></div></div></div>
          <div class="row" style="gap:5px">${[['42', 'Benar', a], ['6', 'Salah', '#DC2626'], ['2', 'Kosong', '#94A3B8']].map(([v, t, c]) => `<div class="pc" style="flex:1;text-align:center;margin:0;padding:6px"><b style="color:${c};font-size:13px">${v}</b><div style="font-size:9px;opacity:.6">${t}</div></div>`).join('')}</div>
          <div style="margin-top:8px;background:${p};color:#fff;border-radius:10px;text-align:center;font-size:11px;font-weight:700;padding:8px">Lanjut Scan</div></div></div>`;
      };
      $('#p-prev', el).innerHTML = phone(false) + phone(true);
    };
    draw();
  }
});

/* ---------------- Log Aktivitas ---------------- */
registerPage('log', {
  title: 'Log Aktivitas', admin: true,
  render(el) {
    let rows = null, q = '';
    const draw = () => {
      const nm = AppState.boot.guruNama || {};
      const list = (rows || []).filter(r => !q || (r.join(' ') + ' ' + (nm[r[1]] || '')).toLowerCase().includes(q));
      $('#lg-b', el).innerHTML = rows === null ? '<div class="skel" style="height:300px"></div>' : list.length ? `<div class="list">${list.slice(0, 400).map(r => `<div class="li" style="cursor:default;align-items:flex-start"><span class="avatar sm" style="background:var(--surface-3);color:var(--muted)">${esc(fmt.initials(nm[r[1]] || r[1]))}</span><div class="grow"><div class="row between"><b>${esc(r[2].replace(/_/g, ' '))}</b><span class="muted small">${fmt.dt(r[0])}</span></div><div class="sub">${esc(nm[r[1]] || r[1])}${r[3] ? ' · ' + esc(r[3]) : ''}</div></div></div>`).join('')}</div>` : `<div class="empty">${ic('history')}<p>Belum ada log.</p></div>`;
    };
    el.innerHTML = `<div class="page-h"><div class="grow"><h1>Log Aktivitas</h1><p class="muted">400 aktivitas terbaru (login, scan, koreksi, perubahan data)</p></div><button class="btn-icon solid" id="lg-r" aria-label="Segarkan">${ic('refresh-cw')}</button></div>
      <div class="toolbar"><div class="input-wrap">${ic('search')}<input class="input" id="lg-q" placeholder="Cari nama, aksi, detail…"></div></div><div id="lg-b"></div>`;
    $('#lg-q', el).oninput = e => { q = e.target.value.toLowerCase(); draw(); };
    const load = force => swr('log', 'logList', {}, d => { rows = d.rows; draw(); }, { fresh: force ? 0 : 20000, force, onError: r => { $('#lg-b', el).innerHTML = `<div class="info bad">${ic('circle-x')}<div>${esc(r.message)}</div></div>`; } });
    $('#lg-r', el).onclick = e => withBtn(e.currentTarget, () => load(true));
    draw(); load();
  }
});
