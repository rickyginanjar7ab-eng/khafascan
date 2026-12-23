/* KhafaScan · bilah atas bersama. Halaman menandai dirinya lewat <body data-page="...">. */
(function () {
  var P = document.body.dataset.page || '';
  if (!P || P === 'index') return;   // beranda punya tampilan sendiri
  var I = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    sheet: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="9" cy="8" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="16" r="1"/><path d="M13 8h3M13 12h3M13 16h3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'
  };
  var items = [['index.html', 'Beranda', 'home', 'index'], ['pindai.html', 'Pindai', 'scan', 'pindai'], ['lembar.html', 'Lembar', 'sheet', 'lembar'], ['kunci.html', 'Kunci', 'key', 'kunci'], ['analisis.html', 'Analisis', 'chart', 'analisis']];
  var h = document.createElement('header');
  h.className = 'topbar';
  h.innerHTML = '<a class="brand" href="index.html" aria-label="KhafaScan, ke beranda"><img src="assets/khafatech-mark.png" alt=""><span>Khafa<b>Scan</b></span></a><nav aria-label="Menu utama">' +
    items.map(function (x) { return '<a href="' + x[0] + '"' + (x[3] === P ? ' class="on" aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + I[x[2]] + '</svg><span>' + x[1] + '</span></a>'; }).join('') + '</nav>';
  document.body.insertBefore(h, document.body.firstChild);
})();
