// Konfigurasi "pg,pgk,bs,o,jd": jumlah PG, PGK, Benar-Salah (pernyataan), pilihan PG/PGK (4-5),
// dan menjodohkan "butirxpilihan" per nomor dipisah + (mis. 3x4+5x5: nomor 1 = 3 butir 4 pilihan, nomor 2 = 5 butir 5 pilihan).
// Butir dan pilihan menjodohkan dibatasi 3-5. Jangan ubah setelah lembar dicetak.
const CFG0 = '10,5,6,5,3x4+3x4';
const jdNorm = t => (String(t).match(/\d+\s*[x×*]\s*\d+/gi) || []).map(g => { const [i, p] = g.split(/[x×*]/i).map(Number); return Math.min(5, Math.max(3, i)) + 'x' + Math.min(5, Math.max(3, p)); }).join('+');
// Akhiran ";jenjang;jumlahKelas" hanya ditulis bila bukan bawaan (SMP, 4 kelas), agar lembar lama tetap cocok.
const buatCfg = (main, jg, nk) => main + (jg === 'SMA' || +nk !== 4 ? ';' + jg + ';' + nk : '');
const parseCfg = s => {
  const [main, j, n] = (s || CFG0).split(';');
  const a = main.split(','), jg = j === 'SMA' ? 'SMA' : 'SMP', nk = Math.min(8, Math.max(1, +n || 4));
  const old = a.length >= 6;   // format lama (kotak huruf): menjodohkan diabaikan
  const [pg, pgk, bs] = a.slice(0, 3).map(Number), o = +(old ? a[4] : a[3]) || 5;
  const jd = old ? [] : jdNorm(a[4] || '').split('+').filter(Boolean).map(g => { const [items, opts] = g.split('x').map(Number); return { items, opts }; });
  return { pg, pgk, bs, o, jd, main, jg, nk };
};
const TT = { PG: 'PG (pilih satu jawaban)', PGK: 'PGK (pilih jawaban lebih dari satu)', BS: 'BENAR / SALAH' };
const Y0 = 106, SL = 20;   // huruf kelas A..D, soal mulai y=106mm, 20 slot per kolom
const LAYOUT = cfg => {
  const C = parseCfg(cfg);
  const L = { C, r: 2.5, abs: [], kls: [], q: [], rows: [], heads: [], want: C.pg + C.pgk + C.bs + C.jd.reduce((s, g) => s + g.items, 0),
    M: [{ id: 'TL', x: 15, y: 15, s: 10 }, { id: 'TR', x: 195, y: 15, s: 10 }, { id: 'BR', x: 195, y: 282, s: 14 }, { id: 'BL', x: 15, y: 282, s: 10 }] };
  // No. absen: 2 baris (r=0 puluhan, r=1 satuan) x 10 digit (urutan 1 2 3 4 5 6 7 8 9 0)
  for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) L.abs.push({ r, k, d: (k + 1) % 10, x: 38 + k * 8, y: 69 + r * 8 });
  // Kelas: angka romawi lewat 5 bulatan V I I I X (VII = V+I+I, VIII = V+I+I+I, IX = I+X), lalu 1 huruf kelas
  (C.jg === 'SMA' ? ['X', 'I', 'I'] : ['V', 'I', 'I', 'I', 'X']).forEach((sym, k) => L.kls.push({ g: 'R', k, sym, x: 124 + k * 8, y: 43 }));
  for (let k = 0; k < C.nk; k++) L.kls.push({ g: 'L', k, ch: 'ABCDEFGH'[k], x: 170 + (k % 4) * 8, y: 43 + Math.floor(k / 4) * 12 });
  const L5 = 'ABCDE'.slice(0, C.o), PX = 7.5; let col = 0, slot = 0, num = 0;
  const addRow = (t, lb, multi, n, g) => { const ox = 25 + col * 55, y = Y0 + slot * 8, i = L.rows.length;
    L.rows.push({ i, t, lb, multi, n, ox, y, g }); [...lb].forEach((_, k) => L.q.push({ i, k, x: ox + 10 + k * PX, y: y + 4 })); slot++; };
  out: {
    for (const [t, n, lb, multi] of [['PG', C.pg, L5, false], ['PGK', C.pgk, L5, true], ['BS', C.bs, 'BS', false]].filter(s => s[1] > 0)) {
      let left = n, first = true;
      while (left > 0) {
        if (slot >= SL - 1) { col++; slot = 0; }
        if (col > 2) break out;
        L.heads.push({ t: first ? TT[t] : TT[t].split(' (')[0] + ' (lanjutan)', lb, ox: 25 + col * 55, y: Y0 + slot * 8 }); slot++; first = false;
        while (left > 0 && slot < SL) { addRow(t, lb, multi, ++num); left--; }
        if (left > 0) { col++; slot = 0; }
      }
    }
    for (const g of C.jd) {   // satu nomor menjodohkan = satu blok utuh (judul + butir-butirnya)
      const lb = 'ABCDE'.slice(0, g.opts);
      if (slot + 1 + g.items > SL) { col++; slot = 0; }
      if (col > 2) break out;
      const nomor = ++num;
      L.heads.push({ t: 'MENJODOHKAN no. ' + nomor, lb, ox: 25 + col * 55, y: Y0 + slot * 8 }); slot++;
      for (let j = 0; j < g.items; j++) addRow('JD', lb, false, nomor + 'abcde'[j], nomor);
    }
  }
  return L;
};
// Gambar lembar (key = array kunci per baris -> mode editor kunci; tanpa key = lembar kosong untuk dicetak)
const sheetSVG = (L, cfg, key) => {
  const K = !!key, kk = i => (key && key[i]) || '';
  let s = '';
  const T = (x, y, t, a = '', sz = 3.2) => `<text x="${x}" y="${y}" font-size="${sz}" ${a}>${t}</text>`;
  const bub = b => `<circle cx="${b.x}" cy="${b.y}" r="2.5" fill="#fff" stroke="#000" stroke-width=".35"/>`;
  L.M.forEach(m => s += `<rect x="${m.x - m.s / 2}" y="${m.y - m.s / 2}" width="${m.s}" height="${m.s}" fill="#000"/>`);
  s += T(105, 26, K ? 'KUNCI JAWABAN' : 'LEMBAR JAWABAN', 'text-anchor="middle" font-weight="700"', 7);
  [['Nama', 38], ['Tanggal', 46]].forEach(([t, y]) => s += T(25, y, t, '', 3.6) + `<line x1="42" y1="${y + .8}" x2="100" y2="${y + .8}" stroke="#000" stroke-width=".3"/>`);
  s += T(106, 44.6, 'Kelas', 'font-weight="700"', 3.6) + T(163, 44.2, '–', 'text-anchor="middle"', 4);
  L.kls.forEach(b => s += T(b.x, b.y - 5, b.sym || b.ch, 'text-anchor="middle" font-weight="700"', 3.4) + bub(b));
  s += T(25, 58, 'No. Absen', 'font-weight="700"', 3.6) + T(48, 58, '(satu bulatan puluhan, satu bulatan satuan)', '', 2.4);
  for (let k = 0; k < 10; k++) s += T(38 + k * 8, 64.3, (k + 1) % 10, 'text-anchor="middle"', 3.2);
  s += T(34, 70.3, 'Puluhan', 'text-anchor="end"', 2.6) + T(34, 78.3, 'Satuan', 'text-anchor="end"', 2.6);
  L.abs.forEach(b => s += bub(b));
  ['Cara mengisi', 'Pakai pensil 2B atau pulpen hitam.', 'Hitamkan bulatan penuh, jangan dicoret.', 'Hapus bersih jika salah.', L.C.jg === 'SMA' ? 'Kelas: X = X, XI = X+I, XII = X+I+I.' : 'Kelas: VII = V+I+I, VIII = V+I+I+I, IX = I+X.',
    'PGK: hitamkan SEMUA jawaban benar.', 'B/S: B = Benar, S = Salah.', 'Menjodohkan: hitamkan huruf pasangan.']
    .forEach((t, i) => s += T(118, 58 + i * 5, t, i ? '' : 'font-weight="700"', i ? 2.8 : 3.6));
  s += `<circle cx="121" cy="100" r="2.5" fill="#000"/>` + T(126, 101.2, 'Benar') + `<circle cx="152" cy="100" r="2.5" fill="#fff" stroke="#000" stroke-width=".35"/><path d="M150.6 100l1 1.2 2-2.6" stroke="#000" stroke-width=".4" fill="none"/>` + T(157, 101.2, 'Salah');
  L.heads.forEach(h => {
    s += `<text x="${h.ox}" y="${h.y + 3}" font-size="2.7" font-weight="700">${h.t}</text>`;
    [...h.lb].forEach((l, k) => s += `<text x="${h.ox + 10 + k * 7.5}" y="${h.y + 6.8}" font-size="3.2" font-weight="700" text-anchor="middle">${l}</text>`);
  });
  L.rows.forEach(r => s += `<text x="${r.ox + 6}" y="${r.y + 5.2}" font-size="3.4" text-anchor="end" ${K && !kk(r.i) ? 'fill="#c8372d" font-weight="700"' : ''}>${r.n}</text>`);
  L.q.forEach(b => { const on = kk(b.i).includes(L.rows[b.i].lb[b.k]);
    s += `<circle ${K ? `data-i="${b.i}" data-k="${b.k}"` : ''} cx="${b.x}" cy="${b.y}" r="2.5" fill="${on ? '#000' : '#fff'}" stroke="#000" stroke-width=".35"/>`; });
  if (!K) s += `<text x="105" y="272" font-size="2.6" text-anchor="middle" fill="#555">KhafaScan · konfigurasi ${cfg} · cetak skala 100%</text>`;
  return s;
};

// Penilaian satu baris lembar (dipakai scanner dan analisis). p = poin diperoleh, m = poin maksimum (bobot).
// mode 'poin' (utama): PGK = tiap jawaban benar +1, tiap jawaban salah -1, minimal 0; maksimum = jumlah kunci.
// mode 'part': PGK pecahan (benar-salah)/jumlah kunci dengan bobot 1. mode 'full': PGK hanya benar bila semua tepat.
const poinButir = (row, a, k, mode) => {
  if (!k) return { p: 0, m: 1 };
  if (row.multi) {
    const K = new Set(k), A = new Set(a == '-' || a == '*' ? [] : a); let ok = 0, bad = 0;
    A.forEach(x => K.has(x) ? ok++ : bad++);
    if (mode == 'part') return { p: Math.max(0, (ok - bad) / K.size), m: 1 };
    if (mode == 'full') return { p: ok == K.size && !bad ? 1 : 0, m: 1 };
    return { p: Math.max(0, ok - bad), m: K.size };
  }
  return { p: a == k[0] ? 1 : 0, m: 1 };
};
