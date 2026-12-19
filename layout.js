// Konfigurasi "pg,pgk,bs,jd,o,jo": jumlah PG, PGK, Benar-Salah (pernyataan), Menjodohkan,
// pilihan PG/PGK (4-5), huruf pilihan menjodohkan (3-6). Jangan ubah angka setelah lembar dicetak.
const CFG0 = '10,5,8,6,5,6';
const parseCfg = s => { const [pg, pgk, bs, jd, o, jo] = (s || CFG0).split(',').map(Number); return { pg, pgk, bs, jd, o, jo }; };
const TT = { PG: 'PG (pilih satu jawaban)', PGK: 'PGK (pilih jawaban lebih dari satu)', BS: 'BENAR / SALAH', JD: 'MENJODOHKAN (tulis huruf kapital)' };
const LAYOUT = cfg => {
  const C = parseCfg(cfg);
  const L = { C, r: 2.5, id: [], q: [], boxes: [], rows: [], heads: [], want: C.pg + C.pgk + C.bs + C.jd,
    M: [{ id: 'TL', x: 15, y: 15, s: 10 }, { id: 'TR', x: 195, y: 15, s: 10 }, { id: 'BR', x: 195, y: 282, s: 14 }, { id: 'BL', x: 15, y: 282, s: 10 }] };
  for (let c = 0; c < 6; c++) for (let d = 0; d < 10; d++) L.id.push({ c, d, x: 30 + c * 8, y: 76 + d * 7 });
  const L5 = 'ABCDE'.slice(0, C.o);
  const sec = [['PG', C.pg, L5, false], ['PGK', C.pgk, L5, true], ['BS', C.bs, 'BS', false], ['JD', C.jd, 'ABCDEF'.slice(0, C.jo), false]].filter(s => s[1] > 0);
  const SL = 12, PX = 7.5; let col = 0, slot = 0;
  out: for (const [t, n, lb, multi] of sec) {
    let left = n, first = true;
    while (left > 0) {
      if (slot >= SL - 1) { col++; slot = 0; }
      if (col > 2) break out;
      L.heads.push({ t: first ? TT[t] : TT[t].split(' (')[0] + ' (lanjutan)', lb, ox: 25 + col * 55, y: 168 + slot * 8, box: t === 'JD' }); slot++; first = false;
      while (left > 0 && slot < SL) {
        const y = 168 + slot * 8;
        if (t === 'JD') { // menjodohkan: 2 kotak huruf per baris
          for (let h = 0; h < 2 && left > 0; h++) { const ox = 25 + col * 55 + h * 27.5, i = L.rows.length;
            L.rows.push({ i, t, lb, multi: false, box: true, n: i + 1, ox, y }); L.boxes.push({ i, x: ox + 13, y: y + 4 }); left--; }
        } else { const ox = 25 + col * 55, i = L.rows.length;
          L.rows.push({ i, t, lb, multi, n: i + 1, ox, y }); [...lb].forEach((_, k) => L.q.push({ i, k, x: ox + 10 + k * PX, y: y + 4 })); left--; }
        slot++;
      }
      if (left > 0) { col++; slot = 0; }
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
    'PG: satu jawaban. PGK: hitamkan SEMUA jawaban benar.', 'B/S: B = Benar, S = Salah. Menjodohkan: tulis huruf KAPITAL di kotak.']
    .forEach((t, i) => s += `<text x="85" y="${66 + i * 6}" font-size="${i ? 2.9 : 3.8}" ${i ? '' : 'font-weight="700"'}>${t}</text>`);
  s += `<circle cx="90" cy="108" r="2.5" fill="#000"/><text x="95" y="109.2" font-size="3.2">Benar</text><circle cx="125" cy="108" r="2.5" fill="#fff" stroke="#000" stroke-width=".35"/><path d="M123.6 108l1 1.2 2-2.6" stroke="#000" stroke-width=".4" fill="none"/><text x="130" y="109.2" font-size="3.2">Salah</text>`;
  L.heads.forEach(h => {
    s += `<text x="${h.ox}" y="${h.y + 3}" font-size="2.7" font-weight="700">${h.t}</text>`;
    if (h.box) s += `<text x="${h.ox}" y="${h.y + 6.6}" font-size="2.6">Huruf pilihan: ${[...h.lb].join(' ')}</text>`;
    else [...h.lb].forEach((l, k) => s += `<text x="${h.ox + 10 + k * 7.5}" y="${h.y + 6.8}" font-size="3.2" font-weight="700" text-anchor="middle">${l}</text>`);
  });
  L.rows.forEach(r => s += `<text x="${r.ox + (r.box ? 8 : 6)}" y="${r.y + 5.2}" font-size="3.4" text-anchor="end" ${K && !kk(r.i) ? 'fill="#c8372d" font-weight="700"' : ''}>${r.n}</text>`);
  L.q.forEach(b => { const on = kk(b.i).includes(L.rows[b.i].lb[b.k]);
    s += `<circle ${K ? `data-i="${b.i}" data-k="${b.k}"` : ''} cx="${b.x}" cy="${b.y}" r="2.5" fill="${on ? '#000' : '#fff'}" stroke="#000" stroke-width=".35"/>`; });
  L.boxes.forEach(b => s += `<rect ${K ? `data-i="${b.i}"` : ''} x="${b.x - 3.5}" y="${b.y - 3.5}" width="7" height="7" fill="#fff" stroke="#000" stroke-width=".4"/>` +
    (K ? `<text x="${b.x}" y="${b.y + 1.7}" font-size="5" text-anchor="middle" font-weight="700" pointer-events="none">${kk(b.i)}</text>` : ''));
  if (!K) s += `<text x="105" y="272" font-size="2.6" text-anchor="middle" fill="#555">KhafaScan · konfigurasi ${cfg} · cetak skala 100%</text>`;
  return s;
};
