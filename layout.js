// Konfigurasi "pg,pgk,bs,jd,o,jo": jumlah PG, PGK, Benar-Salah (pernyataan), Menjodohkan,
// pilihan PG/PGK (4-5), pilihan menjodohkan (3-6). Semua baris = deretan bulatan; beda tipe hanya beda huruf & mode.
// Jangan ubah angka setelah lembar dicetak.
const CFG0 = '10,5,8,6,5,6';
const parseCfg = s => { const [pg, pgk, bs, jd, o, jo] = (s || CFG0).split(',').map(Number); return { pg, pgk, bs, jd, o, jo }; };
const LAYOUT = cfg => {
  const C = parseCfg(cfg);
  const L = { C, r: 2.5, id: [], q: [], rows: [], heads: [], want: C.pg + C.pgk + C.bs + C.jd,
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
      L.heads.push({ t: first ? t : t + '+', lb, ox: 25 + col * 55, y: 168 + slot * 8 }); slot++; first = false;
      while (left > 0 && slot < SL) {
        const ox = 25 + col * 55, y = 168 + slot * 8, i = L.rows.length;
        L.rows.push({ i, t, lb, multi, n: i + 1, ox, y });
        [...lb].forEach((_, k) => L.q.push({ i, k, x: ox + 10 + k * PX, y: y + 4 }));
        slot++; left--;
      }
      if (left > 0) { col++; slot = 0; }
    }
  }
  return L;
};
