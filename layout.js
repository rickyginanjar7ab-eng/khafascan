// Satu sumber kebenaran untuk posisi (mm) di lembar jawaban. Dipakai lembar.html DAN index.html.
// Jangan ubah angka di sini setelah lembar dicetak, atau pembacaan akan meleset.
const LAYOUT = (n = 20, o = 5) => {
  // Marker sudut: pusat (x,y) dan sisi (s). BR sengaja lebih besar = penanda orientasi.
  const M = [
    { id: 'TL', x: 15, y: 15, s: 10 }, { id: 'TR', x: 195, y: 15, s: 10 },
    { id: 'BR', x: 195, y: 282, s: 14 }, { id: 'BL', x: 15, y: 282, s: 10 }
  ];
  const id = [];
  for (let c = 0; c < 6; c++) for (let d = 0; d < 10; d++) id.push({ c, d, x: 30 + c * 8, y: 76 + d * 7 });
  const q = [];
  for (let i = 0; i < n; i++) {
    const b = Math.floor(i / 10), r = i % 10, ox = 25 + b * 55;
    for (let k = 0; k < o; k++) q.push({ i, k, x: ox + 10 + k * 8, y: 168 + r * 9, ox });
  }
  return { M, id, q, n, o, r: 2.5 };
};
