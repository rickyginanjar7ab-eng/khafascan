// Konfigurasi "pg,pgk,bs,o,jd": jumlah PG, PGK, Benar-Salah (pernyataan), pilihan PG/PGK (4-5),
// dan menjodohkan "butirxpilihan" per nomor dipisah + (mis. 3x4+5x5: nomor 1 = 3 butir 4 pilihan, nomor 2 = 5 butir 5 pilihan).
// Butir dan pilihan menjodohkan dibatasi 3-5. Jangan ubah setelah lembar dicetak.
const CFG0 = '10,5,6,5,3x4+3x4';
const jdNorm = t => (String(t).match(/\d+\s*[x×*]\s*\d+/gi) || []).map(g => { const [i, p] = g.split(/[x×*]/i).map(Number); return Math.min(5, Math.max(3, i)) + 'x' + Math.min(5, Math.max(3, p)); }).join('+');
const parseCfg = s => {
  const a = (s || CFG0).split(',');
  const old = a.length >= 6;   // format lama (kotak huruf): menjodohkan diabaikan
  const [pg, pgk, bs] = a.slice(0, 3).map(Number), o = +(old ? a[4] : a[3]) || 5;
  const jd = old ? [] : jdNorm(a[4] || '').split('+').filter(Boolean).map(g => { const [items, opts] = g.split('x').map(Number); return { items, opts }; });
  return { pg, pgk, bs, o, jd };
};
const TT = { PG: 'PG (pilih satu jawaban)', PGK: 'PGK (pilih jawaban lebih dari satu)', BS: 'BENAR / SALAH' };
const LAYOUT = cfg => {
  const C = parseCfg(cfg);
  const L = { C, r: 2.5, id: [], q: [], rows: [], heads: [], want: C.pg + C.pgk + C.bs + C.jd.reduce((s, g) => s + g.items, 0),
    M: [{ id: 'TL', x: 15, y: 15, s: 10 }, { id: 'TR', x: 195, y: 15, s: 10 }, { id: 'BR', x: 195, y: 282, s: 14 }, { id: 'BL', x: 15, y: 282, s: 10 }] };
  for (let c = 0; c < 6; c++) for (let d = 0; d < 10; d++) L.id.push({ c, d, x: 30 + c * 8, y: 76 + d * 7 });
  const L5 = 'ABCDE'.slice(0, C.o), SL = 12, PX = 7.5; let col = 0, slot = 0, num = 0;
  const addRow = (t, lb, multi, n, g) => { const ox = 25 + col * 55, y = 168 + slot * 8, i = L.rows.length;
    L.rows.push({ i, t, lb, multi, n, ox, y, g }); [...lb].forEach((_, k) => L.q.push({ i, k, x: ox + 10 + k * PX, y: y + 4 })); slot++; };
  out: {
    for (const [t, n, lb, multi] of [['PG', C.pg, L5, false], ['PGK', C.pgk, L5, true], ['BS', C.bs, 'BS', false]].filter(s => s[1] > 0)) {
      let left = n, first = true;
      while (left > 0) {
        if (slot >= SL - 1) { col++; slot = 0; }
        if (col > 2) break out;
        L.heads.push({ t: first ? TT[t] : TT[t].split(' (')[0] + ' (lanjutan)', lb, ox: 25 + col * 55, y: 168 + slot * 8 }); slot++; first = false;
        while (left > 0 && slot < SL) { addRow(t, lb, multi, ++num); left--; }
        if (left > 0) { col++; slot = 0; }
      }
    }
    for (const g of C.jd) {   // satu nomor menjodohkan = satu blok utuh (judul + butir-butirnya)
      const lb = 'ABCDE'.slice(0, g.opts);
      if (slot + 1 + g.items > SL) { col++; slot = 0; }
      if (col > 2) break out;
      const nomor = ++num;
      L.heads.push({ t: 'MENJODOHKAN no. ' + nomor, lb, ox: 25 + col * 55, y: 168 + slot * 8 }); slot++;
      for (let j = 0; j < g.items; j++) addRow('JD', lb, false, nomor + 'abcde'[j], nomor);
    }
  }
  return L;
};
// Gambar lembar (key = array kunci per baris -> mode editor kunci; tanpa key = lembar kosong untuk dicetak)
const sheetSVG = (L, cfg, key) => {
  const K = !!key, kk = i => (key && key[i]) || '';
  let s = '';
  L.M.forEach(m => s += `<rect x="${m.x - m.s / 2}" y="${m.y - m.s / 2}" width="${m.s}" height="${m.s}" fill="#000"/>`);
  s += `<text x="105" y="26" text-anchor="middle" font-size="7" font-weight="700">${K ? 'KUNCI JAWABAN' : 'LEMBAR JAWABAN'}</text>`;
  [['Nama', 38], ['Kelas', 46], ['Tanggal', 54]].forEach(([t, y]) => s += `<text x="25" y="${y}" font-size="3.6">${t}</text><line x1="42" y1="${y + .8}" x2="185" y2="${y + .8}" stroke="#000" stroke-width=".3"/>`);
  s += `<text x="30" y="61" font-size="3.6" font-weight="700">NIS</text>`;
  for (let c = 0; c < 6; c++) s += `<rect x="${26.5 + c * 8}" y="63" width="7" height="8" fill="none" stroke="#000" stroke-width=".3"/>`;
  for (let d = 0; d < 10; d++) s += `<text x="23" y="${77.2 + d * 7}" font-size="3" text-anchor="middle">${d}</text>`;
  L.id.forEach(b => s += `<circle cx="${b.x}" cy="${b.y}" r="2.5" fill="#fff" stroke="#000" stroke-width=".35"/>`);
  ['Cara mengisi', 'Pakai pensil 2B atau pulpen hitam. Hitamkan bulatan penuh,', 'jangan dicoret/dicentang. Hapus bersih jika salah.', 'NIS: tulis angka di kotak, hitamkan angka yang sama.',
    'PG: satu jawaban. PGK: hitamkan SEMUA jawaban benar.', 'B/S: B = Benar, S = Salah. Menjodohkan: hitamkan huruf pasangan tiap butir.']
    .forEach((t, i) => s += `<text x="85" y="${66 + i * 6}" font-size="${i ? 2.9 : 3.8}" ${i ? '' : 'font-weight="700"'}>${t}</text>`);
  s += `<circle cx="90" cy="108" r="2.5" fill="#000"/><text x="95" y="109.2" font-size="3.2">Benar</text><circle cx="125" cy="108" r="2.5" fill="#fff" stroke="#000" stroke-width=".35"/><path d="M123.6 108l1 1.2 2-2.6" stroke="#000" stroke-width=".4" fill="none"/><text x="130" y="109.2" font-size="3.2">Salah</text>`;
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
