/* Art slots: every picture the game shows is a NAMED slot (assets.json). games/deep-signal/media/<stem>.webp fills it when present (build.py lists
   the files that exist, so a missing picture is never requested); else the code-drawn placeholder shows. Never stretched: bg/board cover, the rest contain. */
var ART = { items: {}, img: {}, have: window.DS_HAVE || [] };
(window.DS_ASSETS && DS_ASSETS.items || []).forEach(function (it) { ART.items[it.stem] = it; });
function artFit(stem) { var it = ART.items[stem]; return it && (it.kind === 'bg' || it.kind === 'board' || it.kind === 'card' || it.kind === 'portrait') ? 'cover' : 'contain'; }
function artHas(stem) { return !!ART.img[stem]; }
function artApply(root) {
  (root || document).querySelectorAll('[data-art]').forEach(function (e) {
    var s = e.getAttribute('data-art'); if (!ART.img[s] || e.classList.contains('hasart')) return;
    e.style.backgroundImage = 'url(media/' + s + '.webp)'; e.style.backgroundSize = artFit(s); e.style.backgroundRepeat = 'no-repeat'; e.style.backgroundPosition = 'center'; e.classList.add('hasart');
  });
}
function artLoad() {
  ART.have.forEach(function (s) { var im = new Image(); im.onload = function () { ART.img[s] = im; artApply(); }; im.src = 'media/' + s + '.webp'; });
  if (window.MutationObserver) new MutationObserver(function () { if (ART.have.length) artApply(); }).observe(document.body, { childList: true, subtree: true });
}
/* Crew faces drawn here where the picture set had none of its own (Ines and Kito shared one frog; Bram and the drone were fish). */
var FACE = {
  kito: '<rect width="100" height="100" fill="#3d5a3a"/><circle cx="24" cy="34" r="11" fill="#7a4a24"/><circle cx="76" cy="34" r="11" fill="#7a4a24"/><circle cx="24" cy="34" r="5" fill="#c98f5c"/><circle cx="76" cy="34" r="5" fill="#c98f5c"/><ellipse cx="50" cy="54" rx="35" ry="33" fill="#8f5a2e"/><ellipse cx="50" cy="67" rx="23" ry="17" fill="#f0d9b5"/><circle cx="35" cy="47" r="6" fill="#1d120a"/><circle cx="65" cy="47" r="6" fill="#1d120a"/><circle cx="37" cy="45" r="2" fill="#fff"/><circle cx="67" cy="45" r="2" fill="#fff"/><ellipse cx="50" cy="58" rx="8" ry="6" fill="#2b1a10"/><path d="M50 64v6M42 73q8 5 16 0M28 64l-14-3M28 69l-14 3M72 64l14-3M72 69l14 3" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  bram: '<rect width="100" height="100" fill="#27506b"/><ellipse cx="50" cy="50" rx="36" ry="37" fill="#9aa7b3"/><path d="M39 62l4 28q3 4 5-1l1-26zM61 62l-4 28q-3 4-5-1l-1-26z" fill="#fffbe9"/><ellipse cx="38" cy="60" rx="17" ry="13" fill="#d5dce2"/><ellipse cx="62" cy="60" rx="17" ry="13" fill="#d5dce2"/><ellipse cx="50" cy="51" rx="8" ry="6" fill="#2a3038"/><circle cx="33" cy="38" r="5" fill="#1b2026"/><circle cx="67" cy="38" r="5" fill="#1b2026"/><circle cx="35" cy="36" r="1.8" fill="#fff"/><circle cx="69" cy="36" r="1.8" fill="#fff"/><g fill="#6c7883"><circle cx="30" cy="59" r="1.8"/><circle cx="36" cy="64" r="1.8"/><circle cx="40" cy="57" r="1.8"/><circle cx="70" cy="59" r="1.8"/><circle cx="64" cy="64" r="1.8"/><circle cx="60" cy="57" r="1.8"/></g>',
  drone: '<rect width="100" height="100" fill="#56351f"/><path d="M50 12v14" stroke="#e8d9b0" stroke-width="4"/><circle cx="50" cy="12" r="6" fill="#e2574c"/><rect x="18" y="26" width="64" height="56" rx="22" fill="#d9dee2"/><rect x="8" y="44" width="12" height="20" rx="5" fill="#8d98a1"/><rect x="80" y="44" width="12" height="20" rx="5" fill="#8d98a1"/><circle cx="50" cy="52" r="18" fill="#22343f"/><circle cx="50" cy="52" r="10" fill="#4cc3bd"/><circle cx="54" cy="48" r="3.5" fill="#fff"/><path d="M38 75h24" stroke="#8d98a1" stroke-width="4" stroke-linecap="round"/>' };
function portraitUrl(n) { return FACE[n] ? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + FACE[n] + '</svg>') : artHas('portrait-' + n) ? 'media/portrait-' + n + '.webp' : null; }
