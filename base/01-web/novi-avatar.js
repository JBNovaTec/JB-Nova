/* JB NOVA · Avatar de Novi
   Novi toma el color de la página y un accesorio según el rubro del cliente.
   Uso: NoviAvatar.svg({color:"#ff4b1f", rubro:"pizzeria", size:64})
   Rubros: pizzeria, restaurante, gym, barberia, belleza, medico, ropa, bodega, tecnologia, general */
(function () {
  "use strict";
  function shade(hex, f) {
    var n = parseInt(String(hex).replace("#", ""), 16); if (isNaN(n)) n = 0x2b6fd6;
    var c = function (x) { return Math.max(0, Math.min(255, Math.round(f < 0 ? x * (1 + f) : x + (255 - x) * f))); };
    return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (x) { return c(x).toString(16).padStart(2, "0"); }).join("");
  }
  /* Accesorios por rubro (dibujados sobre un viewBox de 120x120, cabeza centrada en 60,62) */
  var ACC = {
    pizzeria: function (c) { /* gorro de pizzero + mini pizza */
      return '<g class="nv-acc"><path d="M36 34c-8-2-12-10-6-16 4-5 12-4 15-1 3-8 15-10 21-3 6-5 17-2 18 6 8 0 12 9 6 14l-2 4H38z" fill="#fff" stroke="#e7e2da" stroke-width="1.5"/>' +
        '<rect x="37" y="34" width="46" height="9" rx="3" fill="#f4f1ec" stroke="#e1dbd2" stroke-width="1.5"/>' +
        '<g transform="translate(88 82) rotate(18)"><path d="M0 0l16-6-4 18z" fill="#f2c46b"/><path d="M1.5 0.5l13-5-3 14z" fill="#e8563a"/><circle cx="7" cy="1" r="1.6" fill="#a32416"/><circle cx="11" cy="5" r="1.4" fill="#a32416"/><path d="M0 0l16-6" stroke="#c98a3a" stroke-width="2.5" stroke-linecap="round"/></g></g>';
    },
    restaurante: function () { /* gorro de chef + tenedor y cuchillo */
      return ACC.pizzeria().replace(/<g transform.*<\/g><\/g>$/, "</g>").replace(/<\/g>$/, '<g transform="translate(90 72)"><rect x="0" y="0" width="3" height="30" rx="1.5" fill="#c9ced6"/><rect x="-3" y="-8" width="1.6" height="10" fill="#c9ced6"/><rect x="0.7" y="-8" width="1.6" height="10" fill="#c9ced6"/><rect x="4.4" y="-8" width="1.6" height="10" fill="#c9ced6"/><path d="M12 -8c5 4 5 14 0 18v20h-3V-8z" fill="#c9ced6"/></g></g>'); },
    comidarapida: function (c) { /* gorra de lado + mini hamburguesa */
      return '<g class="nv-acc"><path d="M34 42c2-16 20-22 34-18 10 3 16 10 18 18z" fill="' + shade(c, -0.25) + '"/><path d="M34 42c-8 0-15 2-17 5 6 2 13 1 19-1z" fill="' + shade(c, -0.45) + '"/><circle cx="60" cy="23" r="3" fill="#e5383b"/><path d="M48 36h24" stroke="#e5383b" stroke-width="3"/>' +
        '<g transform="translate(86 80)"><path d="M0 6a11 7 0 0 1 22 0z" fill="#e3a43c"/><circle cx="7" cy="3" r=".9" fill="#fff6dc"/><circle cx="13" cy="2" r=".9" fill="#fff6dc"/><rect x="-1" y="6" width="24" height="3" rx="1.5" fill="#5bb043"/><rect x="0" y="9" width="22" height="4" rx="2" fill="#6b3a1f"/><path d="M0 13h22l-2 3H2z" fill="#ffc21a"/><rect x="0" y="16" width="22" height="4" rx="2" fill="#e3a43c"/></g></g>';
    },
    gym: function (c) { /* pesa + cinta en la frente */
      return '<g class="nv-acc"><rect x="34" y="40" width="52" height="6" rx="3" fill="' + shade(c, -0.35) + '"/><path d="M86 43l8 5-8 1z" fill="' + shade(c, -0.35) + '"/>' +
        '<g transform="translate(84 84) rotate(-25)"><rect x="-4" y="-2" width="30" height="4" rx="2" fill="#9aa3ad"/><rect x="-8" y="-9" width="6" height="18" rx="2" fill="#2b2f36"/><rect x="22" y="-9" width="6" height="18" rx="2" fill="#2b2f36"/><rect x="-12" y="-6" width="4" height="12" rx="1.5" fill="#3a3f48"/><rect x="28" y="-6" width="4" height="12" rx="1.5" fill="#3a3f48"/></g></g>';
    },
    barberia: function () { /* tijeras + peine */
      return '<g class="nv-acc"><g transform="translate(90 80) rotate(30)"><circle cx="-4" cy="10" r="4" fill="none" stroke="#2b2f36" stroke-width="2.5"/><circle cx="6" cy="10" r="4" fill="none" stroke="#2b2f36" stroke-width="2.5"/><path d="M-2 7L8-12M4 7L-6-12" stroke="#b9c1ca" stroke-width="2.5" stroke-linecap="round"/></g>' +
        '<g transform="translate(14 78) rotate(-20)"><rect width="20" height="5" rx="1.5" fill="#2b2f36"/>' + [2, 5, 8, 11, 14, 17].map(function (x) { return '<rect x="' + x + '" y="5" width="1.6" height="5" fill="#2b2f36"/>'; }).join("") + '</g></g>';
    },
    belleza: function (c) { /* esmalte + lazo */
      return '<g class="nv-acc"><path d="M48 30c-8-6-14 4-6 6 3 1 6-2 6-6zm24 0c8-6 14 4 6 6-3 1-6-2-6-6z" fill="#ff6fa3"/><circle cx="60" cy="31" r="4" fill="#e4497f"/>' +
        '<g transform="translate(88 80)"><rect x="2" y="-12" width="6" height="8" rx="1.5" fill="#2b2f36"/><rect x="-1" y="-4" width="12" height="14" rx="4" fill="#ff4f8b"/></g></g>';
    },
    medico: function () { /* estetoscopio + cruz */
      return '<g class="nv-acc"><path d="M42 92c0 10 8 14 14 14s12-4 12-12" fill="none" stroke="#2b2f36" stroke-width="3"/><circle cx="68" cy="92" r="4" fill="#9aa3ad"/>' +
        '<g transform="translate(52 24)"><rect x="5" y="0" width="6" height="16" rx="1" fill="#e5383b"/><rect x="0" y="5" width="16" height="6" rx="1" fill="#e5383b"/></g></g>';
    },
    ropa: function (c) { /* gorra de lado */
      return '<g class="nv-acc"><path d="M34 42c2-16 20-22 34-18 10 3 16 10 18 18z" fill="' + shade(c, -0.3) + '"/><path d="M84 42c8 0 16 2 18 5-6 2-14 1-20-1z" fill="' + shade(c, -0.45) + '"/><circle cx="60" cy="23" r="3" fill="' + shade(c, -0.5) + '"/></g>';
    },
    bodega: function () { /* bolsa de compras */
      return '<g class="nv-acc"><g transform="translate(84 76)"><path d="M0 6h22l-2 22H2z" fill="#f2c46b"/><path d="M6 8V3a5 5 0 0 1 10 0v5" fill="none" stroke="#9a6a1e" stroke-width="2"/><rect x="4" y="12" width="14" height="3" fill="#e5383b"/></g></g>';
    },
    tecnologia: function () { return '<g class="nv-acc"><path d="M36 50c0-18 48-18 48 0" fill="none" stroke="#2b2f36" stroke-width="4"/><rect x="28" y="48" width="10" height="16" rx="4" fill="#2b2f36"/><rect x="82" y="48" width="10" height="16" rx="4" fill="#2b2f36"/></g>'; },
    general: function () { return ""; }
  };
  /* Cuerpo del robot. Los ojos parpadean y la antena brilla con el color de la página. */
  function svg(o) {
    o = o || {}; var c = o.color || "#2b6fd6", rub = ACC[o.rubro] ? o.rubro : "general", s = o.size || 64;
    var dk = shade(c, -0.45), lt = shade(c, 0.35), id = "nv" + Math.random().toString(36).slice(2, 7);
    var hatOn = /pizzeria|restaurante|ropa|tecnologia|belleza/.test(rub);
    return '<svg class="novi-av" width="' + s + '" height="' + s + '" viewBox="0 0 120 120" role="img" aria-label="Novi">' +
      '<defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + lt + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient></defs>' +
      (hatOn ? "" : '<line x1="60" y1="22" x2="60" y2="34" stroke="' + dk + '" stroke-width="3"/><circle class="nv-ant" cx="60" cy="19" r="5" fill="' + lt + '"/>') +
      '<rect x="22" y="56" width="10" height="20" rx="5" fill="' + dk + '"/><rect x="88" y="56" width="10" height="20" rx="5" fill="' + dk + '"/>' +
      '<rect x="30" y="34" width="60" height="52" rx="20" fill="url(#' + id + 'b)"/>' +
      '<rect x="37" y="45" width="46" height="30" rx="13" fill="#0e1420"/>' +
      '<g class="nv-eyes"><ellipse cx="50" cy="59" rx="5" ry="6" fill="' + lt + '"/><ellipse cx="70" cy="59" rx="5" ry="6" fill="' + lt + '"/></g>' +
      '<path d="M53 68q7 5 14 0" fill="none" stroke="' + lt + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="44" y="88" width="32" height="18" rx="8" fill="' + c + '"/><circle cx="60" cy="97" r="3.5" fill="' + lt + '"/>' +
      ACC[rub](c) + '</svg>';
  }
  var CSS = '.novi-av .nv-eyes{transform-origin:60px 59px;animation:nvBlink 4.5s infinite}.novi-av .nv-ant{animation:nvGlow 1.8s ease-in-out infinite}' +
    '@keyframes nvBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes nvGlow{50%{opacity:.35}}';
  if (typeof document !== "undefined" && !document.getElementById("novi-av-css")) { var st = document.createElement("style"); st.id = "novi-av-css"; st.textContent = CSS; document.head.appendChild(st); }
  window.NoviAvatar = { svg: svg, rubros: Object.keys(ACC), shade: shade };
})();
