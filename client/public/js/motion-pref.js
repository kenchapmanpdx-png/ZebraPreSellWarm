/* ZebraThrive motion flag (Playbook v10 §25.4). Runs before first paint.
   Sets <html data-motion="full|reduce"> from the site switch (localStorage
   zt-motion) or, if unset, the OS reduced-motion setting. CSS animates only
   under data-motion="full"; with no JS the attribute is absent and the page
   is static. The footer switch dispatches "motion-pref-change". */
(function () {
  var root = document.documentElement;
  function apply() {
    var stored = null;
    try { stored = localStorage.getItem('zt-motion'); } catch (e) {}
    var osReduce = false;
    try { osReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var reduce = stored === 'reduce' || stored === 'full' ? stored === 'reduce' : osReduce;
    root.setAttribute('data-motion', reduce ? 'reduce' : 'full');
  }
  apply();
  // Device tier (Playbook §26.3): low-power devices get the complete page
  // with no reveals or scroll scenes (tier C).
  try {
    var cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
    root.setAttribute('data-tier', cores <= 2 || mem <= 2 ? 'c' : cores >= 8 ? 'a' : 'b');
  } catch (e) {}
  window.addEventListener('motion-pref-change', apply);
  try { window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', apply); } catch (e) {}
})();
