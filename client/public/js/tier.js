/* Device tier for motion (playbook file 15 §26.4; parallax-depth-guide file 07).
   A = all parallax recipes. B and C = rest frame only.
   ?tier=A|B|C forces a tier (mockup / testing only). */
(function () {
  try {
    var d = document.documentElement, n = navigator;
    var mem = n.deviceMemory || 8, cores = n.hardwareConcurrency || 8;
    var saveData = n.connection && n.connection.saveData;
    var t = 'A';
    if (saveData || mem <= 2 || cores <= 2) t = 'C';
    else if (mem <= 4 && cores <= 4) t = 'B';
    var qs = new URLSearchParams(location.search).getAll('tier'), q = qs[qs.length - 1];
    if (q && /^[ABC]$/.test(q)) t = q;
    d.setAttribute('data-tier', t);
  } catch (e) {}
})();
