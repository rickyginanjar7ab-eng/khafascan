// KhafaScan: analisis butir soal (Arikunto). Murni perhitungan, tanpa DOM. Format mengikuti ekspor "Analisis" Agenda Guru.
// Satu baris lembar = satu butir. Bobot PGK = jumlah kunci pada metode poin, selain itu 1. Butir menjodohkan dianalisis per butir (mis. 26a, 26b).
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const vari = a => { const m = mean(a); return mean(a.map(x => (x - m) ** 2)); };   // varians populasi
function pearson(x, y) {
  const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}
// r tabel 5% dua sisi: r = t / sqrt(df + t^2), t kuantil 0,975 (hampiran Cornish-Fisher)
function rTabel(df) {
  const z = 1.959964, t = z + (z ** 3 + z) / (4 * df) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * df ** 2) + (3 * z ** 7 + 19 * z ** 5 + 17 * z ** 3 - 15 * z) / (384 * df ** 3);
  return t / Math.sqrt(df + t * t);
}
const catTK = tk => { const p = Math.round(tk * 100); return p <= 30 ? 'Sukar' : p >= 71 ? 'Mudah' : 'Sedang'; };
const catDP = dp => { const d = Math.round(dp * 100) / 100; return d < 0 ? 'Negatif' : d < .20 ? 'Jelek' : d < .40 ? 'Cukup' : d <= .70 ? 'Baik' : 'Baik Sekali'; };
const catR = r => r < 0 ? 'Negatif' : r < .2 ? 'Sangat Rendah' : r < .4 ? 'Rendah' : r < .6 ? 'Cukup' : r < .8 ? 'Tinggi' : 'Sangat Tinggi';
const catRel = a => a >= .8 ? 'Sangat Tinggi' : a >= .6 ? 'Tinggi' : a >= .4 ? 'Cukup' : a >= .2 ? 'Rendah' : 'Sangat Rendah';
const jenjangDari = kelas => String(kelas || '').split('-')[0].trim().toUpperCase();

// data ujian -> daftar scan unik (satu siswa satu kali, ambil yang terbaru) pada konfigurasi lembar yang sama
function ambilScan(ujian, recs, jn) {
  const m = new Map();
  recs.forEach(r => {
    if (r.ujianId != ujian.id || !r.ans || r.cfg !== ujian.cfg) return;
    const k = r.kelas + '|' + r.absen, o = m.get(k);
    if (!o || r.waktu > o.waktu) m.set(k, r);
  });
  let list = [...m.values()];
  if (jn && jn !== 'Semua') list = list.filter(r => jenjangDari(r.kelas) === jn);
  return list;
}
function daftarJenjang(ujian, recs) {
  const s = new Set(ambilScan(ujian, recs, 'Semua').map(r => jenjangDari(r.kelas)).filter(Boolean));
  const urut = ['VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  return ['Semua', ...[...s].sort((a, b) => (urut.indexOf(a) < 0 ? 9 : urut.indexOf(a)) - (urut.indexOf(b) < 0 ? 9 : urut.indexOf(b)) || a.localeCompare(b))];
}

function analisis(ujian, recs, jn, mode) {
  const L = LAYOUT(ujian.cfg), key = ujian.key || [], es = ujian.essayOn ? ujian.essay || [] : [];
  // bila ujian ber-essay, hanya siswa yang semua skor essaynya terisi yang dianalisis
  const semua = ambilScan(ujian, recs, jn), list = semua.filter(r => es.every((_, i) => r.es && r.es[i] != null));
  const items = [...L.rows.filter(r => key[r.i]), ...es.map((b, i) => ({ n: 'E' + (i + 1), t: 'ES', es: i, m: b }))];
  const N = list.length;
  if (items.length < 2) return { error: 'Kunci jawaban belum lengkap (minimal 2 butir berkunci).' };
  if (N < 10) return { error: 'Data terlalu sedikit: ' + N + ' siswa' + (jn && jn !== 'Semua' ? ' pada jenjang ' + jn : '') + ' (minimal 10).' + (semua.length > N ? ' ' + (semua.length - N) + ' siswa belum lengkap skor essaynya.' : '') };
  const K = items.length, P = list.map(r => items.map(it => it.t == 'ES' ? { p: Math.min(r.es[it.es], it.m), m: it.m } : poinButir(it, r.ans[it.i], key[it.i], mode)));
  const S = P.map(row => row.map(x => x.p)), M = items.map((_, j) => P[0][j].m);   // S = poin per butir, M = poin maksimum (bobot)
  const T = S.map(row => row.reduce((a, b) => a + b, 0)), Tmax = M.reduce((a, b) => a + b, 0), nilai = T.map(t => t / Tmax * 100);
  const pct = N >= 100 ? .27 : .5, g = pct == .5 ? Math.floor(N / 2) : Math.round(pct * N);   // Arikunto: N >= 100 -> 27%, selain itu 50%
  const ord = T.map((_, i) => i).sort((a, b) => T[b] - T[a]), top = ord.slice(0, g), bot = ord.slice(N - g);
  const rt = rTabel(N - 2), vT = vari(T);
  const rows = items.map((it, j) => {
    const bb = M[j], col = S.map(s => s[j]), tk = mean(col) / bb, dp = (mean(top.map(i => col[i])) - mean(bot.map(i => col[i]))) / bb, r = pearson(col, T);
    const isEs = it.t == 'ES', lb = it.lb || '';
    const cnt = {}; [...lb].forEach(l => cnt[l] = 0); let tj = 0, ganda = 0;
    if (!isEs) list.forEach(rr => { const a = rr.ans[it.i]; if (a == '-') tj++; else if (a == '*') ganda++; else [...a].forEach(l => { if (l in cnt) cnt[l]++; }); });
    let sebaran = [...lb].map(l => l + ':' + cnt[l]).join(' '); const cat = [];
    if (isEs) {
      const penuh = col.filter(x => x >= bb).length, nol = col.filter(x => x <= 0).length;
      sebaran = 'penuh ' + penuh + ', sebagian ' + (N - penuh - nol) + ', nol ' + nol;
    } else if (it.multi) {
      const penuh = col.filter(x => x >= bb).length, nol = col.filter(x => x <= 0).length;
      sebaran += ' | penuh ' + penuh + ', sebagian ' + (N - penuh - nol) + ', nol ' + nol;
    } else {
      const kl = key[it.i][0], pen = [...it.lb].filter(l => l != kl);
      if (pen.some(l => cnt[l] > cnt[kl])) cat.push('Ada pengecoh lebih banyak dipilih dari kunci');
      const lemah = pen.filter(l => cnt[l] / N < .05); if (lemah.length) cat.push('Pengecoh kurang berfungsi: ' + lemah.join(','));
    }
    if (ganda) cat.push('Terisi ganda: ' + ganda);
    const valid = r > rt, dp2 = Math.round(dp * 100) / 100;
    let rek;
    if (dp2 < 0 || r < 0) rek = 'Periksa kunci / buang'; else if (!valid) rek = 'Buang / ganti'; else if (dp2 < .20) rek = 'Revisi';
    else if (tk >= .90 || tk < .15) rek = 'Tinjau tingkat kesulitan'; else if (dp2 < .40) rek = 'Perbaiki sedikit'; else rek = 'Pertahankan';
    const al = [];
    if (dp2 < 0) al.push('DP negatif (' + dp.toFixed(2) + ')'); else if (dp2 < .20) al.push('DP jelek (' + dp.toFixed(2) + ')');
    if (r < 0) al.push('r negatif (' + r.toFixed(2) + ')'); else if (!valid) al.push('tidak valid (r ' + r.toFixed(2) + ' ≤ r tabel ' + rt.toFixed(2) + ')');
    if (tk < .15) al.push('terlalu sukar (TK ' + Math.round(tk * 100) + '%)'); if (tk >= .90) al.push('terlalu mudah (TK ' + Math.round(tk * 100) + '%)');
    if (dp2 >= .20 && dp2 < .40) al.push('DP cukup (' + dp.toFixed(2) + ')');
    if (rek == 'Pertahankan') al.push(dp2 > .70 ? 'DP baik sekali, valid' : 'DP baik, valid');
    return { n: it.n, tipe: it.t, kunci: isEs ? '-' : it.multi ? [...key[it.i]].join(',') : key[it.i], bobot: bb, tk, katTK: catTK(tk), dp, katDP: catDP(dp), r, katR: catR(r), valid, tj, sebaran, catatan: cat.join('; '), rek, alasan: al.join('; '), varI: vari(col) };
  });
  const alpha = K / (K - 1) * (1 - rows.reduce((s, x) => s + x.varI, 0) / vT);
  const hitung = (arr, f, urut) => urut.map(k => [k, arr.filter(x => f(x) == k).length]);
  const tipeUrut = ['PG', 'PGK', 'BS', 'JD', 'ES'], nmTipe = { ES: 'Essay', PG: 'PG', PGK: 'PGK', BS: 'BS', JD: 'MJ' };
  return {
    N, K, g, pct, jn: jn || 'Semua', rt, alpha, catAlpha: catRel(alpha), nama: ujian.nama,
    mean: mean(nilai), sd: Math.sqrt(vari(nilai)), min: Math.min(...nilai), max: Math.max(...nilai),
    avgTK: mean(rows.map(x => x.tk)) * 100, avgDP: mean(rows.map(x => x.dp)),
    nValid: rows.filter(x => x.valid).length, nInvalid: rows.filter(x => !x.valid).length,
    tkTab: hitung(rows, x => x.katTK, ['Mudah', 'Sedang', 'Sukar']), dpTab: hitung(rows, x => x.katDP, ['Baik Sekali', 'Baik', 'Cukup', 'Jelek', 'Negatif']),
    valTab: hitung(rows, x => x.katR, ['Sangat Tinggi', 'Tinggi', 'Cukup', 'Rendah', 'Sangat Rendah', 'Negatif']),
    rekTab: hitung(rows, x => x.rek, ['Pertahankan', 'Perbaiki sedikit', 'Revisi', 'Buang / ganti', 'Periksa kunci / buang', 'Tinjau tingkat kesulitan']),
    tipeTab: tipeUrut.map(t => { const a = rows.filter(x => x.tipe == t); return a.length ? [nmTipe[t], a.length, mean(a.map(x => x.tk)) * 100] : null; }).filter(Boolean),
    rows
  };
}

const KRITERIA = 'Arikunto (TK, DP, reliabilitas); pengecoh berfungsi bila dipilih >= 5%. Kelompok atas/bawah: 27% bila N >= 100, selain itu 50%. Validitas butir: korelasi product moment butir-skor total, valid bila r hitung > r tabel 5% (df = N-2, dua sisi). Kolom Rekomendasi menggabungkan TK, DP, dan validitas butir (aturan turunan, bukan bagian dari buku), berurutan: 1) DP atau r negatif = Periksa kunci / buang; 2) tidak valid (r <= r tabel) = Buang / ganti; 3) DP < 0,20 = Revisi; 4) TK >= 0,90 atau < 0,15 = Tinjau tingkat kesulitan; 5) DP 0,20-0,40 = Perbaiki sedikit; 6) selain itu = Pertahankan. Keputusan akhir tetap pada guru. Satu baris lembar = satu butir; bobot PGK = jumlah kunci pada metode poin (benar +1, salah -1, minimal 0), selain itu 1. Butir menjodohkan dianalisis per butir. Essay (ES): bobot = skor maksimum per nomor; hanya siswa dengan skor essay lengkap yang dianalisis.';
function csvAnalisis(a, tanggal) {
  const q = s => '"' + String(s).replace(/"/g, '""') + '"', L = r => r.map(q).join(',');
  const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
  const o = [L(['RINGKASAN ANALISIS BUTIR SOAL']), L(['Ujian', a.nama]), L(['Jenis Ujian', 'KhafaScan (lembar cetak)']), L(['Jenjang', a.jn == 'Semua' ? 'Semua' : a.jn]), L(['Tanggal Analisis', tanggal]),
    L(['Jumlah Siswa', a.N]), L(['Jumlah Soal', a.K]), L(['Rata-rata Nilai', f1(a.mean)]), L(['Simpangan Baku', f1(a.sd)]), L(['Nilai Terendah', f1(a.min)]), L(['Nilai Tertinggi', f1(a.max)]),
    L(['Rata-rata TK (%)', f1(a.avgTK)]), L(['Rata-rata DP', f2(a.avgDP)]), L(['Validitas Butir (Arikunto)', 'r tabel 5% (df = ' + (a.N - 2) + ')', f3(a.rt)]),
    L(['Jumlah Soal Valid', a.nValid]), L(['Jumlah Soal Tidak Valid', a.nInvalid]), L(['Reliabilitas (Alpha)', f2(a.alpha), a.catAlpha]),
    L(['Kelompok Atas/Bawah', Math.round(a.pct * 100) + '%', a.g + ' siswa per kelompok']), ''];
  o.push(L(['Tingkat Kesukaran', 'Jumlah Soal']), ...a.tkTab.map(x => L(x)), '', L(['Daya Pembeda', 'Jumlah Soal']), ...a.dpTab.map(x => L(x)), '');
  o.push(L(['Tipe Soal', 'Jumlah Soal', 'TK Rata-rata (%)']), ...a.tipeTab.map(x => L([x[0], x[1], f1(x[2])])), '');
  o.push(L(['Validitas Butir (kategori)', 'Jumlah Soal']), ...a.valTab.map(x => L(x)), '', L(['Rekomendasi', 'Jumlah Soal']), ...a.rekTab.map(x => L(x)), '', L(['Kriteria', KRITERIA]), '', L(['TABEL PER SOAL']));
  o.push(L(['No', 'Tipe', 'Kunci', 'Bobot', 'TK (%)', 'Kategori TK', 'DP', 'Kategori DP', 'r Hitung', 'Kategori Validitas', 'Validitas', 'Tidak Jawab', 'Sebaran', 'Catatan', 'Rekomendasi', 'Alasan Rekomendasi']));
  a.rows.forEach(x => o.push(L([x.n, x.tipe == 'JD' ? 'MJ' : x.tipe, x.kunci, x.bobot, f1(x.tk * 100), x.katTK, f3(x.dp), x.katDP, f3(x.r), x.katR, x.valid ? 'Valid' : 'Tidak valid', x.tj, x.sebaran, x.catatan, x.rek, x.alasan])));
  return o.join('\n');
}
