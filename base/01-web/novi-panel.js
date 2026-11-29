/* JB NOVA · Novi en el panel (Panel Pro) · solo lectura
   Responde con los datos que el panel ya cargó: ventas, turnos de caja, cajeros, stock, precios y gastos.
   Solo lo ve el dueño. Funciona igual en la demo y conectado al Apps Script (usa los datos en memoria del panel).
   Requiere novi-avatar.js. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); };
  var D = function () { return window.JBN_DATA ? window.JBN_DATA() : null; };
  var ar = function () { var d = D(); return d && d.config && d.config.pais === "AR"; };
  var m = function (n) { return window.usd ? window.usd(n) : "$" + n; };
  var vale = function (o) { return o.estado === "Pagado" || o.estado === "Entregado"; };
  var pn = function (p) { return p.nombre + (p.sabor ? " " + p.sabor : ""); };
  var hhmm = function (v) { var d = new Date(v); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  var fdia = function (v) { var d = new Date(v); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1); };
  function hoy0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function ventas(d, desde, hasta) {
    var L = d.orders.filter(function (o) { var t = Date.parse(o.fecha_pago || o.fecha); return vale(o) && t >= desde && (!hasta || t < hasta); });
    var t = r2(L.reduce(function (a, o) { return a + o.total; }, 0)), g = r2(L.reduce(function (a, o) { return a + o.items.reduce(function (x, i) { return x + (i.p - (i.c || 0)) * i.q; }, 0); }, 0));
    return { n: L.length, t: t, g: g, prom: L.length ? Math.round(t / L.length) : 0, L: L };
  }
  function porPago(L) { var pm = {}; L.forEach(function (o) { pm[o.pago] = r2((pm[o.pago] || 0) + o.total); }); return pm; }
  function lista(obj) { return Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; }).map(function (k) { return "• " + esc(k) + ": " + m(obj[k]); }).join("\n"); }
  function calcTurno(d, t) {
    var vs = d.orders.filter(function (o) { return o.turno === t.id && vale(o); });
    var cash = r2(vs.filter(function (o) { return /efectivo/i.test(o.pago); }).reduce(function (a, o) { return a + o.total; }, 0));
    var gef = r2(d.expenses.filter(function (g) { return g.turno === t.id && /efectivo/i.test(g.pago || "Efectivo"); }).reduce(function (a, g) { return a + g.monto; }, 0));
    var ret = r2((d.movs || []).filter(function (x) { return x.tipo === "retiro_efectivo" && x.turno === t.id; }).reduce(function (a, x) { return a + x.monto; }, 0));
    return { vs: vs, ventas: r2(vs.reduce(function (a, o) { return a + o.total; }, 0)), cash: cash, esp: r2(t.fondo + cash - gef - ret), pm: porPago(vs) };
  }
  function buscarProd(d, txt) {
    var q = norm(txt).replace(/\b(precio|cuanto|cuesta|sale|vale|codigo|del|de|el|la|los|las|un|una|producto|stock|hay|tengo|queda|quedan|cuantos|cuantas|que)\b/g, " ").replace(/\s+/g, " ").trim();
    if (!q) return [];
    var num = /^\d+$/.test(q) ? +q : null;
    return d.products.filter(function (p) {
      if (num !== null && /^\d+$/.test(String(p.codigo || "")) && +p.codigo === num) return true;
      var n = norm(pn(p) + " " + (p.codigo || ""));
      return q.split(" ").every(function (w) { return n.indexOf(w) >= 0 || (w.length > 4 && /es$/.test(w) && n.indexOf(w.slice(0, -2)) >= 0) || (w.length > 3 && /s$/.test(w) && n.indexOf(w.slice(0, -1)) >= 0); });
    }).slice(0, 6);
  }
  var A = {
    hoy: function (d) {
      var v = ventas(d, hoy0()), a = ventas(d, hoy0() - 864e5, hoy0()), pm = porPago(v.L), dif = a.t ? Math.round((v.t - a.t) / a.t * 100) : null;
      return "📊 <b>Hoy llevás " + m(v.t) + "</b> en " + v.n + " ventas\nTicket promedio: " + m(v.prom) + "\nGanancia estimada: " + m(v.g) +
        (Object.keys(pm).length ? "\n\nPor forma de pago:\n" + lista(pm) : "") + (a.t ? "\n\nAyer cerraste el día en " + m(a.t) + "." : "");
    },
    turno: function (d) {
      var t = d.turno; if (!t) return "🔒 No hay ningún turno abierto ahora.\nEl próximo cajero lo abre desde <b>Mi turno</b> con el efectivo inicial.";
      var c = calcTurno(d, t), h = (Date.now() - Date.parse(t.inicio)) / 36e5;
      return "🟢 <b>Turno de " + esc(t.nombre) + "</b> · abierto a las " + hhmm(t.inicio) + " (" + (h >= 1 ? Math.floor(h) + " h " : "") + Math.round((h % 1) * 60) + " min)\n\nVendido: <b>" + m(c.ventas) + "</b> en " + c.vs.length + " ventas\nEn efectivo: " + m(c.cash) + " · por otros medios: " + m(r2(c.ventas - c.cash)) + "\nEn la caja debería haber: <b>" + m(c.esp) + "</b>\n(inicial " + m(t.fondo) + " + efectivo − gastos − retiros)" +
        (Object.keys(c.pm).length ? "\n\nPor forma de pago:\n" + lista(c.pm) : "");
    },
    cierres: function (d) {
      var L = (d.turnos || []).filter(function (t) { return t.estado === "Cerrado"; }).sort(function (a, b) { return String(b.fin).localeCompare(String(a.fin)); }).slice(0, 8);
      if (!L.length) return "Todavía no hay turnos cerrados.";
      var falt = L.filter(function (t) { return t.diferencia < 0; }), tf = r2(falt.reduce(function (a, t) { return a + t.diferencia; }, 0));
      return "💵 <b>Últimos cierres de caja</b>\n" + L.map(function (t) { return "• " + fdia(t.inicio) + " " + esc(t.nombre) + ": vendió " + m(t.ventas) + " · " + (t.diferencia === 0 ? "✅ justo" : t.diferencia > 0 ? "sobró " + m(t.diferencia) : "⚠️ faltó " + m(-t.diferencia)); }).join("\n") +
        (falt.length ? "\n\nEn estos " + L.length + " turnos faltaron " + m(-tf) + " en total." : "\n\n¡Todas las cajas cerraron bien! 👏");
    },
    cajeros: function (d) {
      var desde = hoy0() - 6 * 864e5, c = {}, n = {};
      d.orders.filter(function (o) { return vale(o) && o.usuario && Date.parse(o.fecha) >= desde; }).forEach(function (o) { c[o.usuario] = r2((c[o.usuario] || 0) + o.total); n[o.usuario] = (n[o.usuario] || 0) + 1; });
      var dif = {}; (d.turnos || []).filter(function (t) { return t.estado === "Cerrado" && Date.parse(t.inicio) >= desde; }).forEach(function (t) { dif[t.nombre] = r2((dif[t.nombre] || 0) + t.diferencia); });
      var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
      if (!ks.length) return "Todavía no hay ventas con cajero en los últimos 7 días.";
      return "👥 <b>Cajeros · últimos 7 días</b>\n" + ks.map(function (k, i) { return (i + 1) + ". " + esc(k) + ": " + m(c[k]) + " (" + n[k] + " ventas)" + (dif[k] ? " · caja " + (dif[k] < 0 ? "−" + m(-dif[k]) : "+" + m(dif[k])) : ""); }).join("\n");
    },
    stock: function (d) {
      var L = d.products.filter(function (p) { return p.activo !== false && p.stock <= (p.minimo || 0); }).sort(function (a, b) { return a.stock - b.stock; });
      return L.length ? "⚠️ <b>" + L.length + " producto(s) para reponer</b>\n" + L.map(function (p) { return "• " + (p.codigo ? p.codigo + " · " : "") + esc(pn(p)) + ": " + (p.stock <= 0 ? "SIN STOCK" : "quedan " + p.stock) + " (mín. " + p.minimo + ")"; }).join("\n") : "✅ Todo el stock está por encima del mínimo.";
    },
    compra: function (d) {
      var L = d.products.filter(function (p) { return p.activo !== false && p.stock <= (p.minimo || 0); });
      if (!L.length) return "No hace falta reponer nada por ahora ✅";
      var tot = 0;
      return "🛒 <b>Lista para el proveedor</b> (para llegar al doble del mínimo)\n" + L.map(function (p) { var q = Math.max(1, p.minimo * 2 - Math.max(0, p.stock)); tot += q * (p.costo || 0); return "• " + esc(pn(p)) + ": " + q + " u. · " + m(q * (p.costo || 0)); }).join("\n") + "\n\nTotal aproximado: <b>" + m(tot) + "</b>";
    },
    top: function (d) {
      var t = {}; d.orders.filter(function (o) { return vale(o) && Date.parse(o.fecha) >= hoy0() - 6 * 864e5; }).forEach(function (o) { o.items.forEach(function (i) { t[i.n] = (t[i.n] || 0) + i.q; }); });
      var L = Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).slice(0, 8);
      return L.length ? "🏆 <b>Lo más vendido · últimos 7 días</b>\n" + L.map(function (k, i) { return (i + 1) + ". " + esc(k) + " · " + t[k] + " u."; }).join("\n") : "Todavía no hay ventas en la semana.";
    },
    horas: function (d) {
      var h = {}, L = ventas(d, hoy0() - 6 * 864e5).L; L.forEach(function (o) { var k = new Date(o.fecha).getHours(); h[k] = r2((h[k] || 0) + o.total); });
      var ks = Object.keys(h).sort(function (a, b) { return h[b] - h[a]; });
      if (!ks.length) return "Todavía no hay ventas para calcular los horarios.";
      var mx = h[ks[0]];
      return "⏰ <b>Horarios que más venden</b> (últimos 7 días)\n" + ks.slice(0, 6).map(function (k) { return "• " + pad(k) + ":00 a " + pad((+k + 1) % 24) + ":00 " + "▮".repeat(Math.max(1, Math.round(h[k] / mx * 8))) + " " + m(h[k]); }).join("\n");
    },
    semana: function (d) {
      var v = ventas(d, hoy0() - 6 * 864e5), dias = {};
      v.L.forEach(function (o) { var k = fdia(o.fecha_pago || o.fecha); dias[k] = r2((dias[k] || 0) + o.total); });
      return "📈 <b>Últimos 7 días: " + m(v.t) + "</b>\n" + v.n + " ventas · ganancia estimada " + m(v.g) + "\n\n" + Object.keys(dias).map(function (k) { return "• " + k + ": " + m(dias[k]); }).join("\n");
    },
    mes: function (d) {
      var ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
      var v = ventas(d, ini.getTime()), mk = ini.getFullYear() + "-" + pad(ini.getMonth() + 1), G = d.expenses.filter(function (e) { return String(e.fecha).slice(0, 7) === mk; }), tg = r2(G.reduce(function (a, e) { return a + e.monto; }, 0)), c = {};
      G.forEach(function (e) { c[e.categoria] = r2((c[e.categoria] || 0) + e.monto); });
      return "💸 <b>Este mes</b>\nVentas: " + m(v.t) + "\nGanancia de mercadería: " + m(v.g) + "\nGastos: " + m(tg) + (Object.keys(c).length ? "\n" + lista(c) : "") + "\n\nTe queda: <b>" + m(r2(v.g - tg)) + "</b>";
    },
    valor: function (d) {
      var L = d.products.filter(function (p) { return p.activo !== false; });
      return "📦 <b>Mercadería en el local</b>\nA costo: " + m(L.reduce(function (a, p) { return a + Math.max(0, p.stock) * (p.costo || 0); }, 0)) + "\nA precio de venta: " + m(L.reduce(function (a, p) { return a + Math.max(0, p.stock) * p.precio; }, 0)) + "\nProductos: " + L.length;
    },
    precio: function (d, txt) {
      var L = buscarProd(d, txt);
      if (!L.length) return "No encontré ese producto 🤔\nProbá con el nombre (ej. «precio alfajor») o el código (ej. «código 0005»).";
      return L.map(function (p) { return "🏷️ <b>" + (p.codigo ? p.codigo + " · " : "") + esc(pn(p)) + "</b>\nPrecio: <b>" + m(p.precio) + "</b> · costo " + m(p.costo || 0) + (p.costo > 0 ? " (gana " + Math.round((p.precio - p.costo) / p.costo * 100) + "%)" : "") + "\nStock: " + p.stock + (p.stock <= (p.minimo || 0) ? " ⚠️ reponer" : ""); }).join("\n\n");
    },
    mp: function (d) {
      var s = {};
      d.orders.forEach(function (o) { if (vale(o) && o.turno && o.pago && !/efectivo/i.test(o.pago)) s[o.pago] = r2((s[o.pago] || 0) + o.total); });
      (d.movs || []).forEach(function (x) { if (x.tipo === "retiro_digital") s[x.medio] = r2((s[x.medio] || 0) - x.monto); });
      var desde = (d.turnos || []).reduce(function (m, t) { var i = String(t.inicio).slice(0, 10); return !m || i < m ? i : m; }, "");
      (d.expenses || []).forEach(function (g) { if (desde && String(g.fecha) >= desde && g.pago && !/efectivo/i.test(g.pago) && !/^otro/i.test(g.pago)) s[g.pago] = r2((s[g.pago] || 0) - g.monto); });
      var ks = Object.keys(s);
      var u = (d.turnos || []).filter(function (t) { return t.estado === "Cerrado"; }).sort(function (a, b) { return String(b.fin).localeCompare(String(a.fin)); })[0];
      return "💙 <b>Plata en cuentas</b> (se acumula hasta que retirás)\n" + (ks.length ? ks.map(function (k) { return "• " + esc(k) + ": <b>" + m(s[k]) + "</b>"; }).join("\n") : "Todavía no hay cobros por Mercado Pago.") +
        (u ? "\n\n💵 En la caja quedaron " + m(u.queda) + " al cerrar el turno de " + esc(u.nombre) + (u.retiro ? " (te llevaste " + m(u.retiro) + ")" : "") + "." : "") + "\n\nLos retiros se registran en la solapa <b>Caja</b>.";
    },
    ayer: function (d) {
      var v = ventas(d, hoy0() - 864e5, hoy0()), pm = porPago(v.L);
      return "📅 <b>Ayer vendiste " + m(v.t) + "</b> en " + v.n + " ventas\nTicket promedio: " + m(v.prom) + "\nGanancia estimada: " + m(v.g) + (Object.keys(pm).length ? "\n\nPor forma de pago:\n" + lista(pm) : "");
    },
    comparar: function (d) {
      var esta = ventas(d, hoy0() - 6 * 864e5), ant = ventas(d, hoy0() - 13 * 864e5, hoy0() - 6 * 864e5);
      if (!ant.t) return "Todavía no tengo una semana anterior para comparar.\nEsta semana vas " + m(esta.t) + ".";
      var p = Math.round((esta.t - ant.t) / ant.t * 100);
      return (p >= 0 ? "📈" : "📉") + " <b>Esta semana " + m(esta.t) + "</b> vs. la anterior " + m(ant.t) + "\n" + (p >= 0 ? "Vendés " + p + "% más 💪" : "Vendés " + (-p) + "% menos") + "\nVentas: " + esta.n + " vs " + ant.n + " · ticket " + m(esta.prom) + " vs " + m(ant.prom);
    },
    dias: function (d) {
      var nom = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], t = {}, c = {};
      ventas(d, hoy0() - 27 * 864e5).L.forEach(function (o) { var k = new Date(o.fecha).getDay(); t[k] = r2((t[k] || 0) + o.total); });
      var ks = Object.keys(t).sort(function (a, b) { return t[b] - t[a]; });
      return ks.length ? "🗓️ <b>Mejores días</b> (últimas 4 semanas)\n" + ks.map(function (k, i) { return (i + 1) + ". " + nom[k] + ": " + m(t[k]); }).join("\n") : "Todavía no hay ventas suficientes.";
    },
    quietos: function (d) {
      var vend = {}; d.orders.filter(function (o) { return vale(o) && Date.parse(o.fecha) >= hoy0() - 13 * 864e5; }).forEach(function (o) { o.items.forEach(function (i) { vend[i.id] = 1; vend[i.n] = 1; }); });
      var L = d.products.filter(function (p) { return p.activo !== false && p.stock > 0 && !vend[p.id] && !vend[pn(p)]; });
      return L.length ? "😴 <b>" + L.length + " producto(s) sin ventas en 14 días</b>\n" + L.slice(0, 12).map(function (p) { return "• " + (p.codigo ? p.codigo + " · " : "") + esc(pn(p)) + " (stock " + p.stock + ", " + m(p.stock * (p.costo || 0)) + " parados)"; }).join("\n") + "\n\nPodés armar una promo o dejar de comprarlos." : "✅ Todo lo que tenés en stock se vendió en las últimas 2 semanas.";
    },
    margen: function (d) {
      var L = d.products.filter(function (p) { return p.activo !== false && p.costo > 0; }).map(function (p) { return {p: p, g: Math.round((p.precio - p.costo) / p.costo * 100)}; }).sort(function (a, b) { return a.g - b.g; });
      if (!L.length) return "Cargá el costo de los productos para calcular la ganancia.";
      var bajos = L.filter(function (x) { return x.g < 25; });
      return "💰 <b>Ganancia por producto</b>\n" + (bajos.length ? "Los que menos te dejan:\n" + bajos.slice(0, 8).map(function (x) { return "• " + esc(pn(x.p)) + ": " + x.g + "% (costo " + m(x.p.costo) + " → " + m(x.p.precio) + ")"; }).join("\n") + "\n\nRevisá si conviene subirles el precio." : "Todos dejan 25% o más ✅") + "\n\nLos que más te dejan:\n" + L.slice(-4).reverse().map(function (x) { return "• " + esc(pn(x.p)) + ": " + x.g + "%"; }).join("\n");
    },
    salidas: function (d) {
      var L = d.expenses.filter(function (e) { return e.turno && Date.parse(e.fecha + "T12:00:00") >= hoy0() - 6 * 864e5; });
      if (!L.length) return "No hubo salidas de caja en los últimos 7 días.";
      return "🧾 <b>Salidas de caja · 7 días</b>: " + m(L.reduce(function (a, e) { return a + e.monto; }, 0)) + "\n" + L.slice(-10).reverse().map(function (e) { return "• " + fdia(e.fecha + "T12:00:00") + " " + esc(e.usuario || "") + ": " + esc(e.descripcion) + " · " + m(e.monto); }).join("\n");
    },
    pagos: function (d) {
      var pm = porPago(ventas(d, hoy0() - 6 * 864e5).L), tot = Object.keys(pm).reduce(function (a, k) { return a + pm[k]; }, 0);
      return tot ? "💳 <b>Cómo te pagan</b> (7 días)\n" + Object.keys(pm).sort(function (a, b) { return pm[b] - pm[a]; }).map(function (k) { return "• " + esc(k) + ": " + m(pm[k]) + " (" + Math.round(pm[k] / tot * 100) + "%)"; }).join("\n") : "Todavía no hay ventas en la semana.";
    },
    proyeccion: function (d) {
      var ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
      var v = ventas(d, ini.getTime()), dia = new Date().getDate(), tot = new Date(ini.getFullYear(), ini.getMonth() + 1, 0).getDate();
      return "🔮 <b>Proyección del mes</b>\nLlevás " + m(v.t) + " en " + dia + " días (" + m(Math.round(v.t / dia)) + " por día).\nSi seguís así, cerrás el mes en <b>" + m(Math.round(v.t / dia * tot)) + "</b>.";
    },
    reporte: function (d) {
      var mail = d.config.reporte_email || d.config.correo, wa = d.config.wa_dueno;
      return "📩 <b>Reportes</b>\nTe puedo mandar el resumen:\n• Al correo" + (mail ? " (" + esc(mail) + ")" : " (cargalo en Ajustes)") + "\n• Al WhatsApp" + (wa ? " (+" + esc(wa) + ")" : " (cargalo en Ajustes)") +
        '\n\n<span class="q"><button data-nvr="mail:hoy">📧 Hoy al correo</button><button data-nvr="mail:ayer">📧 Ayer al correo</button><button data-nvr="mail:semana">📧 Semana al correo</button><button data-nvr="wa:hoy">📱 Hoy al WhatsApp</button><button data-nvr="wa:semana">📱 Semana al WhatsApp</button></span>' +
        (d.config.reporte_cierre !== "NO" ? "\n\n✅ Además te llega un correo cada vez que se cierra un turno." : "") + (d.config.reporte_diario !== "NO" ? "\n✅ Y el resumen del día anterior todas las mañanas." : "");
    },
    cobrar: function (d, txt) {
      var t = norm(String(txt).replace(/[+,]/g, " mas ")), paga = null, mp = /paga(?:n)? con (\d[\d.]*)/.exec(t);
      if (mp) { paga = +mp[1].replace(/\./g, ""); t = t.replace(mp[0], " "); }
      t = t.replace(/\b(el|la|los|las|un|una|unos|unas|cliente|quiere|lleva|llevan|cuanto|le|cobro|cobrar|cobra|es|son|total|suma|sumame|me|da|de|del|que|precio|x)\b/g, function (w) { return w === "x" ? " x" : " "; });
      var partes = t.split(/\s+(?:mas|y)\s+|\+|,/).map(function (x) { return x.trim(); }).filter(Boolean), L = [], nf = [];
      var nums = { uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
      partes.forEach(function (pt) {
        var q = 1, w = pt.split(" ").filter(Boolean);
        // cantidad: "2 0002", "0002 x2", "dos alfajores"
        var xi = w.findIndex(function (z) { return /^x\d+$/.test(z); }); if (xi >= 0) { q = +w[xi].slice(1); w.splice(xi, 1); }
        else if (w.length > 1 && (/^\d{1,2}$/.test(w[0]) || nums[w[0]])) { q = nums[w[0]] || +w[0]; w.shift(); }
        else if (w.length > 1 && w[w.length - 2] === "x") { q = +w[w.length - 1] || 1; w.splice(-2, 2); }
        var k = w.join(" "), p = null;
        if (/^\d+$/.test(k)) p = d.products.filter(function (x) { return /^\d+$/.test(String(x.codigo || "")) && +x.codigo === +k; })[0];
        if (!p && k) p = buscarProd(d, k)[0];
        if (p) { var ex = L.filter(function (l) { return l.p === p; })[0]; if (ex) ex.q += q; else L.push({ p: p, q: q }); } else if (k) nf.push(k);
      });
      if (!L.length) return "No encontré esos productos 🤔\nEscribilos con el código, por ejemplo: «0002 + 0008 + 2 0015» o «2 alfajores y una gaseosa».";
      var tot = L.reduce(function (a, l) { return a + l.p.precio * l.q; }, 0);
      return "🧾 <b>Cobrale " + m(tot) + "</b>\n" + L.map(function (l) { return "• " + (l.q > 1 ? l.q + " × " : "") + (l.p.codigo ? l.p.codigo + " " : "") + esc(pn(l.p)) + ": " + m(l.p.precio * l.q) + (l.p.stock < l.q ? " ⚠️ stock " + l.p.stock : ""); }).join("\n") +
        (paga !== null ? (paga >= tot ? "\n\n💵 Paga con " + m(paga) + " → vuelto <b>" + m(paga - tot) + "</b>" : "\n\n⚠️ Con " + m(paga) + " no alcanza: faltan " + m(tot - paga)) : "\n\n<small>Tip: agregá «paga con 5000» y te calculo el vuelto.</small>") +
        (nf.length ? "\n\n<small>No encontré: " + esc(nf.join(", ")) + "</small>" : "");
    },
    ayuda: function () { return "Preguntame cosas como:\n• ¿Cuánto vendí hoy?\n• ¿Cómo va el turno?\n• ¿Cómo cerraron las cajas?\n• ¿Qué cajero vendió más?\n• ¿Qué tengo que reponer?\n• ¿A qué hora se vende más?\n• Precio del alfajor · código 0005\n• Cuánto le cobro: 0002 + 0008 + 2 0015 (paga con 10000)\n• ¿Cuánto me queda este mes?\n• ¿Cómo vengo vs. la semana pasada?\n• ¿Qué productos no se venden?\n• ¿Cuáles me dejan poca ganancia?\n• ¿Cómo me pagan los clientes?\n• Mandame el reporte al celu / al correo"; }
  };
  var INT = [
    ["mp", ["mercado pago", "mp", "saldo", "cuenta", "cuentas", "acumulado", "en la caja", "quedo", "quedaron", "retire", "retiro"]],
    ["reporte", ["reporte", "reportes", "resumen", "mandame", "manda", "envia", "enviame", "mail", "correo", "gmail", "celu", "celular", "whatsapp", "wsp"]],
    ["comparar", ["comparar", "compara", "semana pasada", "vs", "vengo", "mejor o peor", "crecimiento"]],
    ["ayer", ["ayer"]],
    ["dias", ["mejor dia", "mejores dias", "que dia", "dias de la semana"]],
    ["quietos", ["no se vende", "no se venden", "sin ventas", "parado", "parados", "quieto", "quietos", "sin movimiento"]],
    ["margen", ["margen", "poca ganancia", "dejan", "deja", "rentable", "subir precio", "porcentaje"]],
    ["salidas", ["salida", "salidas", "saco plata", "sacaron"]],
    ["pagos", ["me pagan", "forma de pago", "formas de pago", "efectivo", "transferencia", "debito", "tarjeta"]],
    ["proyeccion", ["proyeccion", "cierro el mes", "voy a cerrar", "estimado", "si sigo"]],
    ["turno", ["turno", "turno abierto", "quien esta", "quien atiende", "caja ahora", "como va"]],
    ["cierres", ["cierre", "cierres", "cerraron", "falto", "faltante", "faltantes", "sobro", "diferencia", "arqueo", "cajas"]],
    ["cajeros", ["cajero", "cajeros", "empleado", "empleados", "quien vendio", "chicos", "chicas"]],
    ["hoy", ["hoy", "vendi", "ventas", "venta", "cuanto llevo", "facture", "recaude"]],
    ["semana", ["semana", "7 dias", "ultimos dias"]],
    ["mes", ["mes", "gasto", "gastos", "gaste", "ganancia", "me queda", "gane", "utilidad"]],
    ["top", ["mas vendido", "mas vende", "top", "mas sale", "lo que mas"]],
    ["horas", ["hora", "horas", "horario", "horarios", "pico"]],
    ["stock", ["stock", "sin stock", "acabando", "bajo", "reponer", "falta", "faltan"]],
    ["compra", ["comprar", "compra", "proveedor", "pedido al proveedor", "lista"]],
    ["valor", ["valor", "mercaderia", "inventario"]],
    ["precio", ["precio", "cuanto cuesta", "cuanto sale", "cuanto vale", "codigo"]],
    ["ayuda", ["ayuda", "que podes", "que sabes", "hola", "buenas", "buen dia"]]
  ];
  function intent(t) {
    if (/^\d{1,6}$/.test(t)) return "precio";
    if (/\b(cobro|cobrar|cobra|cuanto es|cuanto son|sumame|suma|vuelto|paga con|le cobro)\b/.test(t) || (t.match(/\b\d{3,6}\b/g) || []).length >= 2 || /\b\d{3,6}\b.*\b(mas|\+)\b/.test(t)) return "cobrar";
    var best = null, sc = 0;
    INT.forEach(function (x) { var s = 0; x[1].forEach(function (w) { if ((" " + t + " ").indexOf(" " + w) >= 0) s += w.split(" ").length + 1; }); if (s > sc) { sc = s; best = x[0]; } });
    if (!best) { var d = D(); if (d && buscarProd(d, t).length) return "precio"; }
    return best;
  }
  var BTNS = [["📊 Ventas de hoy", "hoy"], ["🟢 Turno actual", "turno"], ["💵 Cierres de caja", "cierres"], ["👥 Cajeros", "cajeros"], ["⚠️ Para reponer", "stock"], ["🛒 Lista proveedor", "compra"], ["🏆 Más vendido", "top"], ["⏰ Horarios pico", "horas"], ["💸 Este mes", "mes"], ["📈 Vs. semana pasada", "comparar"], ["😴 No se venden", "quietos"], ["💰 Ganancia x producto", "margen"], ["💙 Saldo Mercado Pago", "mp"], ["📩 Mandar reporte", "reporte"], ["❓ Qué te puedo preguntar", "ayuda"]];

  var css = "#nvp{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0));z-index:35;font-family:inherit}" +
    "#nvp .fab{width:60px;height:60px;border-radius:50%;border:0;padding:0;background:#10141c;display:grid;place-items:center;box-shadow:0 0 0 2px var(--nvp),0 8px 24px #0006;position:relative;cursor:pointer;animation:nvpIn .5s ease}" +
    "#nvp .fab i{position:absolute;top:-3px;right:-3px;background:#e5383b;color:#fff;border-radius:99px;font:700 11px/18px sans-serif;min-width:18px;padding:0 4px;font-style:normal}" +
    "#nvp .tip{position:absolute;right:70px;bottom:12px;background:#fff;color:#111;padding:8px 12px;border-radius:12px;font-size:13px;white-space:nowrap;box-shadow:0 6px 18px #0003}#nvp.open .tip{display:none}" +
    "@keyframes nvpIn{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}" +
    "#nvp .bx{position:absolute;right:0;bottom:72px;width:min(380px,calc(100vw - 20px));height:min(540px,calc(100vh - 180px));background:#fff;color:#111;border:1px solid rgba(0,0,0,.1);border-radius:18px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px #0005}#nvp.open .bx{display:flex}" +
    "#nvp .hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--nvp);color:#fff}#nvp .hd b{display:block;font-size:16px}#nvp .hd small{opacity:.85;font-size:12px}#nvp .hd button{margin-left:auto;background:#fff3;border:0;color:#fff;border-radius:8px;width:32px;height:32px;cursor:pointer}" +
    "#nvp .ms{flex:1;overflow:auto;position:relative;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f6f7fb}#nvp .m{max-width:90%;padding:9px 12px;border-radius:14px;white-space:pre-line;font-size:14px;line-height:1.45}#nvp .m.n{background:#fff;border:1px solid rgba(0,0,0,.06);align-self:flex-start}#nvp .m.u{background:var(--nvp);color:#fff;align-self:flex-end}" +
    "#nvp .qk{background:#fff;border-bottom:1px solid rgba(0,0,0,.08)}#nvp .qk>button{width:100%;display:flex;justify-content:space-between;align-items:center;background:none;border:0;padding:10px 14px;font:600 14px inherit;color:#111;cursor:pointer}#nvp .qk>button span{transition:transform .2s}#nvp .qk.on>button span{transform:rotate(180deg)}#nvp .qkl{display:none;padding:0 12px 12px;max-height:210px;overflow:auto}#nvp .qk.on .qkl{display:flex}#nvp .m .q{margin-top:6px}#nvp .m small{color:#666}#nvp .q{display:flex;flex-wrap:wrap;gap:6px}#nvp .q button{border:1px solid var(--nvp);background:#fff;color:#111;border-radius:99px;padding:6px 11px;font-size:13px;cursor:pointer}#nvp form{display:flex;gap:6px;padding:8px;border-top:1px solid rgba(0,0,0,.08)}#nvp input{flex:1;padding:10px 12px;border-radius:99px;border:1px solid rgba(0,0,0,.15);font-size:15px}#nvp form button{border:0;background:var(--nvp);color:#fff;border-radius:99px;padding:0 16px;font-weight:700;cursor:pointer}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement("div"); root.id = "nvp"; root.style.display = "none"; document.body.appendChild(root);
  var last = 0;
  var IDLE = 3 * 60e3, ultU = null;
  // Mensajes: la pregunta baja al fondo; la respuesta se muestra desde su comienzo (sin tener que subir)
  function msg(c, h) {
    var box = $("nvpm"), e = document.createElement("div"); e.className = "m " + c; e.innerHTML = h; box.appendChild(e); last = Date.now();
    if (c === "u") { ultU = e; box.scrollTop = box.scrollHeight; }
    else { var top = (ultU && ultU.parentNode ? ultU.offsetTop : e.offsetTop) - 8; box.scrollTop = e.offsetHeight + (e.offsetTop - top) > box.clientHeight ? top : box.scrollHeight; }
  }
  function qk(on) { var q = root.querySelector(".qk"); if (q) q.classList.toggle("on", on === undefined ? !q.classList.contains("on") : on); }
  function btns() {}
  function answer(k, txt) { var d = D(); if (!d) return; msg("n", (A[k] || function () { return "No te entendí 🤔\nTocá <b>💡 Preguntas rápidas</b> arriba o escribí «ayuda»."; })(d, txt || "")); }
  function reiniciar() { $("nvpm").innerHTML = ""; ultU = null; msg("n", saludo(D())); qk(true); }
  function saludo(d) {
    var h = new Date().getHours(), s = h < 12 ? "¡Buen día!" : h < 20 ? "¡Buenas tardes!" : "¡Buenas noches!", v = ventas(d, hoy0()), bajo = d.products.filter(function (p) { return p.activo !== false && p.stock <= (p.minimo || 0); }).length;
    return s + " Soy <b>Novi</b> 👋\nHoy " + (ar() ? "llevás" : "llevas") + " <b>" + m(v.t) + "</b> en " + v.n + " ventas." + (d.turno ? "\nTurno abierto: " + esc(d.turno.nombre) + "." : "") + (bajo ? "\n⚠️ Hay " + bajo + " producto(s) para reponer." : "") + "\n\n¿Qué querés saber?";
  }
  function visible() { var d = D(); return !!(d && d.admin && d.yo && d.yo.rol === "dueno" && d.config && d.config.mod_turnos === "SI"); }
  function draw() {
    var d = D(), on = visible();
    root.style.display = on ? "" : "none"; if (!on) { root.classList.remove("open"); return; }
    var c = (d.config && /^#[0-9a-f]{6}$/i.test(d.config.color || "")) ? d.config.color : "#2563eb";
    document.documentElement.style.setProperty("--nvp", c);
    var bajo = d.products.filter(function (p) { return p.activo !== false && p.stock <= (p.minimo || 0); }).length;
    if (!root.innerHTML) {
      var av = function (col, sz) { return window.NoviAvatar ? NoviAvatar.svg({ color: col, rubro: "bodega", size: sz }) : "🤖"; };
      root.innerHTML = '<span class="tip">¿Cómo va el negocio? Preguntame 💬</span><button class="fab" id="nvpf" aria-label="Abrir a Novi">' + av(c, 52) + '<span id="nvpb"></span></button><div class="bx"><div class="hd">' + av("#ffffff", 40) + '<div><b>Novi</b><small>Tu asistente del negocio</small></div><button id="nvpx" aria-label="Cerrar">✕</button></div><div class="qk"><button type="button" id="nvpq">💡 Preguntas rápidas <span>▾</span></button><div class="qkl q">' + BTNS.map(function (b) { return '<button data-nvp="' + b[1] + '">' + b[0] + "</button>"; }).join("") + '</div></div><div class="ms" id="nvpm"></div><form id="nvpfm"><input id="nvpi" placeholder="Escribí tu pregunta…" autocomplete="off"><button>Enviar</button></form></div>';
      setTimeout(function () { var t = root.querySelector(".tip"); if (t) t.style.display = "none"; }, 7000);
      $("nvpf").onclick = function () { root.classList.toggle("open"); if (root.classList.contains("open") && (Date.now() - last > IDLE || !$("nvpm").children.length)) reiniciar(); if (root.classList.contains("open") && matchMedia("(hover:hover)").matches) $("nvpi").focus(); };
      $("nvpx").onclick = function () { root.classList.remove("open"); };
      $("nvpq").onclick = function () { qk(); };
      $("nvpi").addEventListener("input", function () { last = Date.now(); });
      // 3 minutos sin hablar: la charla vuelve a empezar
      setInterval(function () { if (root.classList.contains("open") && $("nvpm").children.length > 1 && Date.now() - last > IDLE && !$("nvpi").value) reiniciar(); }, 15000);
      root.addEventListener("click", function (e) { var r = e.target.closest("[data-nvr]"); if (r) { msg("u", esc(r.textContent)); enviar(r.dataset.nvr); return; } var b = e.target.closest("[data-nvp]"); if (!b) return; qk(false); msg("u", esc(b.textContent)); answer(b.dataset.nvp); });
      $("nvpfm").onsubmit = function (e) { e.preventDefault(); var v = $("nvpi").value.trim(); if (!v) return; qk(false); msg("u", esc(v)); $("nvpi").value = ""; answer(intent(norm(v)) || "x", v); };
    }
    $("nvpb").innerHTML = bajo ? "<i>" + bajo + "</i>" : "";
  }
  function textoWA(d, tipo) {
    var desde = tipo === "semana" ? hoy0() - 6 * 864e5 : hoy0(), v = ventas(d, desde), pm = porPago(v.L), c = {};
    v.L.forEach(function (o) { if (o.usuario) c[o.usuario] = r2((c[o.usuario] || 0) + o.total); });
    var T = (d.turnos || []).filter(function (t) { return t.estado === "Cerrado" && Date.parse(t.inicio) >= desde; });
    var bajo = d.products.filter(function (p) { return p.activo !== false && p.stock <= (p.minimo || 0); });
    var L = ["*" + d.config.negocio + " · " + (tipo === "semana" ? "Últimos 7 días" : "Hoy " + fdia(Date.now())) + "*", "", "💰 Ventas: *" + m(v.t) + "* (" + v.n + ")", "🎟️ Ticket promedio: " + m(v.prom), "📈 Ganancia estimada: " + m(v.g)];
    if (Object.keys(pm).length) { L.push("", "*Formas de pago*"); Object.keys(pm).forEach(function (k) { L.push("• " + k + ": " + m(pm[k])); }); }
    if (Object.keys(c).length) { L.push("", "*Cajeros*"); Object.keys(c).forEach(function (k) { L.push("• " + k + ": " + m(c[k])); }); }
    if (T.length) { L.push("", "*Cierres de caja*"); T.forEach(function (t) { L.push("• " + t.nombre + ": " + (t.diferencia === 0 ? "justo ✅" : t.diferencia > 0 ? "sobró " + m(t.diferencia) : "faltó " + m(-t.diferencia) + " ⚠️")); }); }
    if (d.turno) L.push("", "🟢 Turno abierto: " + d.turno.nombre);
    L.push("", bajo.length ? "⚠️ Para reponer: " + bajo.slice(0, 10).map(function (p) { return pn(p); }).join(", ") + (bajo.length > 10 ? " y " + (bajo.length - 10) + " más" : "") : "✅ Stock OK");
    L.push("", "_Enviado por Novi · JB NOVA_");
    return L.join("\n");
  }
  function enviar(tipo) {
    var d = D(), p = tipo.split(":");
    if (p[0] === "wa") {
      var t = textoWA(d, p[1]), n = d.config.wa_dueno;
      window.open((n ? "https://wa.me/" + n : "https://wa.me/") + "?text=" + encodeURIComponent(t), "_blank");
      msg("n", "📱 Te abrí WhatsApp con el resumen listo" + (n ? " para +" + esc(n) : " (elegí a quién mandarlo)") + ". Solo tocá enviar.");
      btns(); return;
    }
    msg("n", "📧 Enviando el reporte…");
    (window.JBN_API ? window.JBN_API("report_send", {tipo: p[1]}) : Promise.reject(new Error("Sin conexión"))).then(function (j) {
      msg("n", "✅ Listo, mandé el reporte de " + (p[1] === "semana" ? "la semana" : p[1]) + " a <b>" + esc(j.enviado) + "</b>." + (j.demo ? "\n<small>(En la demo no sale ningún correo; en el panel real llega a tu Gmail con tablas y colores.)</small>" : ""));
      btns();
    }).catch(function (e) { msg("n", "😕 No pude mandarlo: " + esc(e.message)); btns(); });
  }
  window.NoviPanel = { draw: draw, intent: intent, answer: function (t) { var d = D(); return d ? (A[intent(norm(t))] || A.ayuda)(d, t) : ""; } };
  setInterval(draw, 3000); document.addEventListener("click", function () { setTimeout(draw, 50); });
  draw();
})();
