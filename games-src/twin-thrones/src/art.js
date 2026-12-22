// Art slots: every picture is a NAMED SLOT (assets.json stem). A file media/<stem>.webp that existed at build time fills the slot; else the code placeholder shows. (FLAG: none)
var TTA = (function () {
  var A = (typeof TT_ASSETS !== 'undefined') ? TT_ASSETS : {}, H = (typeof TT_HAVE !== 'undefined') ? TT_HAVE : {};
  var FIT = { card: 'cover', board: 'cover', bg: 'cover', portrait: 'cover', token: 'contain', icon: 'contain', ui: 'contain', fx: 'contain' };
  // The printed token family: one drawn set for coins, shields, points, resources and science, so a symbol looks the same everywhere.
  // Shape AND colour differ. shortcut: these beat the free 3D renders of the same stems; delete an entry here when owner art for it arrives.
  var O = 'stroke="#2b1d0e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"', W = 'fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var HEX = '<path d="M24 2.500l18.600 10.700v21.600L24 45.500 5.400 34.800V13.200z" fill="#1f7a45" ' + O + '/>';
  var TOK = {
    'coin': '<circle cx="24" cy="24" r="21.500" fill="#f2c02e" ' + O + '/><circle cx="24" cy="24" r="17" fill="#ffd95e" stroke="#c08a10" stroke-width="1.600"/>',
    'icon-shield': '<path d="M24 2.500l18.500 6v13.500c0 11.500-8 19-18.500 23.500C13.500 41 5.500 33.500 5.500 22V8.500z" fill="#c0322a" ' + O + '/>',
    'icon-vp': '<path d="M24 2.500l6 4 7.200-.4 3.300 6.400 6 4-.4 7.500.4 7.500-6 4-3.300 6.400-7.200-.4-6 4-6-4-7.200.4-3.300-6.400-6-4 .4-7.500-.4-7.500 6-4 3.300-6.400 7.200.4z" fill="#2360b0" ' + O + '/>',
    'res-wood': '<rect x="3" y="12" width="42" height="24" rx="12" fill="#9a5b26" ' + O + '/><path d="M10 19h20M8 24h20M10 30h20" stroke="#6b3a12" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="36" cy="24" rx="7.500" ry="10.500" fill="#e2b277" ' + O + '/><ellipse cx="36" cy="24" rx="2.500" ry="4.500" fill="none" stroke="#9a5b26" stroke-width="2"/>',
    'res-clay': '<rect x="4" y="9" width="40" height="30" rx="2.500" fill="#e2632f" ' + O + '/><path d="M4 19h40M4 29h40M18 9v10M31 19v10M18 29v10" stroke="#ffd9bf" stroke-width="2.600"/>',
    'res-stone': '<path d="M14 7l19-2 12 16-6 20-24 2L3 27z" fill="#8f979f" ' + O + '/><path d="M14 7l7 14L3 27M21 21l18-7M21 21l-6 22M21 21l18 20" fill="none" stroke="#dfe4e8" stroke-width="2.200" stroke-linejoin="round"/>',
    'res-glass': '<path d="M18 3h12v11l9 12v14a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5V26l9-12z" fill="#7fd6f5" ' + O + '/><path d="M10 29h28v11a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#1f9bd0"/><path d="M15 27v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M16 3h16" ' + O + '/>',
    'res-papyrus': '<path d="M11 6h26v36H11z" fill="#fff3c4" ' + O + '/><rect x="5" y="3" width="38" height="8.500" rx="4.200" fill="#8bb04a" ' + O + '/><rect x="5" y="36.500" width="38" height="8.500" rx="4.200" fill="#8bb04a" ' + O + '/><path d="M17 18h14M17 24h14M17 30h9" stroke="#6b5a1f" stroke-width="2.600" stroke-linecap="round"/>',
    'sci-wheel': HEX + '<g ' + W + '><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="1.500"/><path d="M24 14v20M14 24h20M17 17l14 14M31 17L17 31" stroke-width="2"/></g>',
    'sci-scale': HEX + '<g ' + W + '><path d="M24 12v23M17 35h14M13 16h22"/><path d="M13 16l-4 10h8zM35 16l-4 10h8z" stroke-width="2.400"/></g>',
    'sci-quill': HEX + '<g ' + W + '><path d="M15 35c2-12 8-20 19-23-1 11-7 17-16 18" fill="#fff" fill-opacity=".35"/><path d="M13 37l12-14"/></g>',
    'sci-mortar': HEX + '<g ' + W + '><path d="M12 22h24c0 8-4 12-8 12h-8c-4 0-8-4-8-12z" fill="#fff" fill-opacity=".35"/><path d="M17 37h14M26 20l7-9"/></g>',
    'sci-sundial': HEX + '<g ' + W + '><path d="M12 32h24M16 32a8 8 0 0 1 16 0" fill="#fff" fill-opacity=".35"/><path d="M24 12v6M12.500 19l4 3.500M35.500 19l-4 3.500"/></g>',
    'sci-globe': HEX + '<g ' + W + '><circle cx="24" cy="22" r="10"/><path d="M14 22h20M24 12c-6 6-6 14 0 20M24 12c6 6 6 14 0 20" stroke-width="2.200"/><path d="M18 37h12"/></g>',
    'sci-law': HEX + '<g ' + W + '><path d="M14 34V19a5 5 0 0 1 10 0 5 5 0 0 1 10 0v15z" fill="#fff" fill-opacity=".35"/><path d="M24 19v15M17.500 25h3M27.500 25h3" stroke-width="2.200"/></g>'
  };
  Object.keys(TOK).forEach(function (k) { TOK[k] = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48">' + TOK[k] + '</svg>'); });
  function url(stem) { return TOK[stem] || H[stem] || (window.gxExp && gxExp(stem)) || TT_BOXART.url(stem); }
  // el: the .art element of the slot. Never stretched: cover for pictures that fill their frame, contain for single objects.
  function fill(el, stem) {
    var u = url(stem); if (!u || !el) return false;
    if (TOK[stem]) { el.style.backgroundImage = 'url("' + u + '")'; el.classList.add('contain'); return true; }
    var it = A[stem] || {}, host = el.parentNode;
    var im = new Image(); im.onload = function () { el.style.backgroundImage = 'url("' + u + '")'; el.classList.add(FIT[it.kind] || 'cover'); if (host && host.classList.contains('tok')) { var big = host.offsetWidth >= 110; el.style.backgroundPosition = big ? 'left 3px center' : 'center'; el.style.backgroundSize = big ? 'auto 88%' : 'auto 100%'; if (big) host.style.paddingLeft = (host.offsetHeight + 2) + 'px'; else el.style.opacity = '.3'; }
    if (host) { host.classList.add('has-art'); for (var i = 0; i < host.children.length; i++) { var c = host.children[i]; if (c !== el && !c.style.zIndex && !c.classList.contains('art')) c.style.zIndex = 1; } } }; im.onerror = function () { }; im.src = u; return true;
  }
  return { url: url, fill: fill, items: A, have: H };
})();
