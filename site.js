/* Sitios de Memoria Artigas · todo el contenido sale de /content/*.json (editable desde /admin) */
(function () {
  "use strict";
  var PAGE = document.body.getAttribute("data-page") || "inicio";
  var $ = function (s, r) { return (r || document).querySelector(s); };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function url(u) { u = String(u || "").trim(); return /^(https?:\/\/|mailto:|#|\/|[\w.\-]+(\/|\.[a-z]{2,5}(\?|#|$)))/i.test(u) && !/^javascript:/i.test(u) ? u : ""; }
  function img(src) { src = String(src || "").trim(); return /^https?:\/\//i.test(src) ? src : src.replace(/^\/+/, ""); }
  function slug(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70); }
  function fdate(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ""); if (!m) return "";
    var M = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
    return +m[3] + " de " + M[+m[2] - 1] + " de " + m[1];
  }
  function load(name) {
    return fetch(name + ".json").then(function (r) { if (!r.ok) throw new Error(name); return r.json(); }).catch(function () { return {}; });
  }

  /* ---------- Markdown básico y seguro ---------- */
  function inline(t) {
    t = esc(t);
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, a, u) { return '<img src="' + esc(img(u)) + '" alt="' + a + '" loading="lazy">'; });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, a, u) { var s = url(u.replace(/&amp;/g, "&")); return s ? '<a href="' + esc(s) + '"' + (/^https?:/i.test(s) ? ' target="_blank" rel="noopener"' : "") + ">" + a + "</a>" : a; });
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    return t;
  }
  function md(src) {
    var lines = String(src || "").replace(/\r/g, "").split("\n"), out = [], i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (!l.trim()) { i++; continue; }
      var h = /^(#{1,4})\s+(.*)$/.exec(l);
      if (h) { var n = Math.min(4, h[1].length + 1); out.push("<h" + n + ">" + inline(h[2]) + "</h" + n + ">"); i++; continue; }
      if (/^>\s?/.test(l)) { var q = []; while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, "")); i++; } out.push("<blockquote>" + inline(q.join(" ")) + "</blockquote>"); continue; }
      if (/^\s*[-*]\s+/.test(l)) { var u = []; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { u.push("<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>"); i++; } out.push("<ul>" + u.join("") + "</ul>"); continue; }
      if (/^\s*\d+[.)]\s+/.test(l)) { var o = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { o.push("<li>" + inline(lines[i].replace(/^\s*\d+[.)]\s+/, "")) + "</li>"); i++; } out.push("<ol>" + o.join("") + "</ol>"); continue; }
      var p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|>|\s*[-*]\s|\s*\d+[.)]\s)/.test(lines[i])) { p.push(lines[i]); i++; }
      out.push("<p>" + inline(p.join(" ")) + "</p>");
    }
    return out.join("\n");
  }

  /* ---------- Estructura común ---------- */
  var NAV = [["inicio", "index.html", "Inicio"], ["sitios", "sitios.html", "Los sitios"], ["recorrido", "recorrido.html", "Recorrido"], ["noticias", "noticias.html", "Noticias"], ["fotos", "fotos.html", "Fotos"]];
  function chrome(S) {
    var nav = NAV.map(function (n) { return '<a href="' + n[1] + '"' + (n[0] === PAGE ? ' aria-current="page"' : "") + ">" + n[2] + "</a>"; }).join("");
    $("#top").innerHTML = '<div class="wrap"><a class="brand" href="index.html"><img src="logo1.png" alt="" onerror="this.style.display=\'none\'"><span>Sitios de Memoria<small>ARTIGAS · URUGUAY</small></span></a>' +
      '<button class="burger" id="burger" aria-label="Abrir menú" aria-expanded="false">☰</button><nav class="nav" id="nav" aria-label="Principal">' + nav + "</nav></div>";
    $("#burger").onclick = function () { var o = $("#nav").classList.toggle("open"); this.setAttribute("aria-expanded", o); this.textContent = o ? "✕" : "☰"; };
    var soc = [];
    if (S.instagram_url) soc.push('<a href="' + esc(url(S.instagram_url)) + '" target="_blank" rel="noopener">Instagram ' + esc(S.instagram_usuario || "") + "</a>");
    if (S.facebook_url) soc.push('<a href="' + esc(url(S.facebook_url)) + '" target="_blank" rel="noopener">Facebook</a>');
    if (S.email) soc.push('<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>");
    $("#foot").innerHTML = '<div class="wrap"><div><div class="logos"><img src="logo1.png" alt="Grupo pro Sitios de Memoria" onerror="this.remove()"><img src="logo2.png" alt="Red Nacional de Sitios de Memoria" onerror="this.remove()"></div><p style="margin:0">Grupo pro Sitios de Memoria · Artigas, Uruguay</p></div>' +
      "<div><h4>Navegar</h4>" + NAV.map(function (n) { return '<a href="' + n[1] + '">' + n[2] + "</a>"; }).join("") + "</div>" +
      "<div><h4>Seguinos</h4>" + (soc.join("") || "<span>Próximamente</span>") + (S.folleto_url ? '<a href="' + esc(url(S.folleto_url)) + '" target="_blank" rel="noopener">Folleto digital</a>' : "") + "</div>" +
      '<div class="small">Circuito de Memoria Ciudad de Artigas · Ley 19.641 · 13 de junio de 1968 al 28 de febrero de 1985</div></div>';
  }

  function siteCard(s, i) {
    var det = s.grupo === "detencion";
    return '<button type="button" class="card ' + (det ? "det" : "res") + '" data-i="' + i + '"><div class="ph' + (s.imagen ? "" : " empty") + '"><span class="badge">' + (i + 1) + "</span>" +
      (s.imagen ? '<img src="' + esc(img(s.imagen)) + '" alt="" loading="lazy" onerror="this.remove()">' : "") + '</div><div class="body"><span class="tag">' + esc(s.tipo || (det ? "Detención y tortura" : "Resistencia y memoria")) + "</span><h3>" + esc(s.titulo) + "</h3><p>" + esc(s.lugar) + "</p></div></button>";
  }
  function articleCard(a) {
    return '<a class="card" href="noticias.html?a=' + encodeURIComponent(a._id) + '"><div class="ph' + (a.imagen ? "" : " empty") + '">' + (a.imagen ? '<img src="' + esc(img(a.imagen)) + '" alt="" loading="lazy">' : "") + '</div><div class="body">' +
      (a.etiqueta ? '<span class="tag">' + esc(a.etiqueta) + "</span>" : "") + "<h3>" + esc(a.titulo) + '</h3><span class="date">' + esc(fdate(a.fecha)) + "</span><p>" + esc(a.resumen || "") + "</p></div></a>";
  }
  function articles(data) {
    return (data.articulos || []).filter(function (a) { return a && a.publicado !== false && a.titulo; }).map(function (a) { a._id = (a.fecha || "") + "-" + slug(a.titulo); return a; })
      .sort(function (x, y) { return String(y.fecha).localeCompare(String(x.fecha)); });
  }
  function igBlock(I, S) {
    var h = "";
    var pubs = (I.publicaciones || []).filter(function (p) { return p && p.imagen; });
    if (pubs.length) h += '<div class="grid">' + pubs.map(function (p) { var u = url(p.enlace); return "<" + (u ? 'a href="' + esc(u) + '" target="_blank" rel="noopener"' : "div") + ' class="card"><div class="ph"><img src="' + esc(img(p.imagen)) + '" alt="" loading="lazy"></div><div class="body"><p style="color:var(--ink)">' + esc(p.texto || "") + '</p><span class="tag">Ver en Instagram ↗</span></div></' + (u ? "a" : "div") + ">"; }).join("") + "</div>";
    if (I.widget_codigo) h += '<div id="igWidget" style="margin-top:20px"></div>';
    return h;
  }
  function mountWidget(code) {
    var box = $("#igWidget"); if (!box || !code) return;
    var t = document.createElement("template"); t.innerHTML = code;
    Array.prototype.slice.call(t.content.childNodes).forEach(function (n) {
      if (n.nodeName === "SCRIPT") { var s = document.createElement("script"); Array.prototype.slice.call(n.attributes).forEach(function (a) { s.setAttribute(a.name, a.value); }); s.text = n.textContent; box.appendChild(s); }
      else box.appendChild(n.cloneNode(true));
    });
  }

  /* ---------- Ficha de cada sitio ---------- */
  function siteModal(list) {
    var lb = $("#lb"), cur = 0;
    if (!lb) return function () {};
    function show(i) {
      cur = (i + list.length) % list.length; var s = list[cur], det = s.grupo === "detencion";
      lb.className = "lb open" + (det ? " det" : "");
      var facts = (s.datos || []).map(function (d) { return "<li>" + (d.etiqueta ? "<b>" + esc(d.etiqueta) + "</b>" : "") + esc(d.texto) + "</li>"; }).join("");
      var links = (s.enlaces || []).filter(function (e) { return url(e.url); }).map(function (e) { return '<a href="' + esc(url(e.url)) + '" target="_blank" rel="noopener">▶ ' + esc(e.texto) + "</a>"; }).join("");
      $("#lbBox").innerHTML = '<button class="lb-x" id="lbX" aria-label="Cerrar">&times;</button><div class="lb-img">' + (s.imagen ? '<img src="' + esc(img(s.imagen)) + '" alt="' + esc(s.titulo) + '" onerror="this.remove()">' : "") + "</div>" +
        '<div class="lb-text"><span class="lb-kicker">Sitio ' + (cur + 1) + " · " + esc(s.tipo || "") + "</span><h2>" + esc(s.titulo) + '</h2><p class="place">' + esc(s.lugar) + '</p><p class="lead">' + esc(s.resumen) + "</p>" +
        (facts ? "<ul>" + facts + "</ul>" : "") + (links ? '<div class="links">' + links + "</div>" : "") +
        '<div class="lb-foot"><button id="lbP" aria-label="Sitio anterior">←</button><span>' + (cur + 1) + " de " + list.length + '</span><button id="lbN" aria-label="Sitio siguiente">→</button></div></div>';
      $("#lbX").onclick = close; $("#lbP").onclick = function () { show(cur - 1); }; $("#lbN").onclick = function () { show(cur + 1); };
      try { history.replaceState(null, "", "#sitio-" + (cur + 1)); } catch (e) {}
      document.body.style.overflow = "hidden";
    }
    function close() { lb.className = "lb"; document.body.style.overflow = ""; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) { if (!lb.classList.contains("open")) return; if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1); });
    function fromHash() { var m = /^#sitio-(\d+)$/.exec(location.hash); if (m && +m[1] >= 1 && +m[1] <= list.length) show(+m[1] - 1); }
    window.addEventListener("hashchange", fromHash); fromHash();
    return show;
  }

  /* ---------- Páginas ---------- */
  Promise.all([load("sitio"), load("sitios"), load("articulos"), load("instagram"), load("galeria")]).then(function (r) {
    var S = r[0], SIT = (r[1].sitios || []), ART = articles(r[2]), IG = r[3], GAL = (r[4].fotos || []).filter(function (f) { return f && f.imagen; });
    chrome(S);
    var main = $("#main");

    if (PAGE === "inicio") {
      var route = SIT.map(function (s, i) { return '<a class="' + (s.grupo === "detencion" ? "det" : "res") + '" href="sitios.html#sitio-' + (i + 1) + '" title="' + esc(s.titulo) + '" aria-label="Sitio ' + (i + 1) + ": " + esc(s.titulo) + '">' + (i + 1) + "</a>"; }).join("");
      $("#heroTitle").textContent = S.titulo || "Grupo pro Sitios de Memoria Artigas";
      $("#heroLead").textContent = S.bajada || "";
      if (S.folleto_url) { var f = $("#btnFolleto"); f.href = url(S.folleto_url); f.hidden = false; }
      $("#routeBox").innerHTML = route;
      $("#aboutBox").innerHTML = md(S.quienes_somos);
      var recent = ART.slice(0, 3);
      $("#newsBox").innerHTML = recent.length ? recent.map(articleCard).join("") : '<p class="empty-note">Pronto publicaremos novedades.</p>';
      var igh = igBlock(IG, S);
      $("#igTitle").textContent = IG.titulo || "En Instagram";
      $("#igBox").innerHTML = igh || '<p class="empty-note">Seguinos en Instagram para ver las novedades.</p>';
      $("#igLink").innerHTML = S.instagram_url ? '<a class="more" href="' + esc(url(S.instagram_url)) + '" target="_blank" rel="noopener">' + esc(S.instagram_usuario || "Ver perfil") + " ↗</a>" : "";
      mountWidget(IG.widget_codigo);
      if (S.mapa_url) { $("#ctaMapa").href = url(S.mapa_url); }
      if (S.folleto_url) { $("#ctaFolleto").href = url(S.folleto_url); }
    }

    if (PAGE === "sitios") {
      $("#siteGrid").innerHTML = SIT.map(siteCard).join("") || '<p class="empty-note">Próximamente.</p>';
      var show = siteModal(SIT);
      Array.prototype.forEach.call(document.querySelectorAll("#siteGrid .card"), function (c) { c.onclick = function () { show(+c.getAttribute("data-i")); }; });
    }

    if (PAGE === "recorrido") {
      var m = url(S.mapa_url), fo = url(S.folleto_url);
      var views = {};
      if (m) views.mapa = m; if (fo) views.folleto = fo;
      $("#recTabs").innerHTML = (m ? '<button class="btn solid" data-v="mapa">Mapa interactivo</button>' : "") + (fo ? '<button class="btn line" data-v="folleto">Folleto digital</button>' : "") + (m ? '<a class="btn line" id="openOut" href="' + esc(m) + '" target="_blank" rel="noopener">Abrir en pantalla completa ↗</a>' : "");
      function set(v) {
        $("#recFrame").src = views[v] || ""; $("#openOut").href = views[v] || "#";
        Array.prototype.forEach.call(document.querySelectorAll("#recTabs button"), function (b) { var on = b.getAttribute("data-v") === v; b.className = "btn " + (on ? "solid" : "line"); });
      }
      Array.prototype.forEach.call(document.querySelectorAll("#recTabs button"), function (b) { b.onclick = function () { set(b.getAttribute("data-v")); }; });
      if (m) set("mapa"); else if (fo) set("folleto");
    }

    if (PAGE === "noticias") {
      var id = new URLSearchParams(location.search).get("a"), art = ART.filter(function (a) { return a._id === id; })[0];
      if (id && art) {
        document.title = art.titulo + " · Sitios de Memoria Artigas";
        $("#list").hidden = true; $("#one").hidden = false; $("#pageTitle").hidden = true;
        $("#one").innerHTML = '<div class="wrap"><div class="article"><a class="back" href="noticias.html">← Todas las noticias</a>' + (art.imagen ? '<img class="cover" src="' + esc(img(art.imagen)) + '" alt="">' : "") +
          (art.etiqueta ? '<span class="eyebrow" style="color:var(--blue-2);display:block">' + esc(art.etiqueta) + "</span>" : "") + "<h1>" + esc(art.titulo) + '</h1><div class="meta">' + esc(fdate(art.fecha)) + '</div><div class="prose">' + md(art.cuerpo) + "</div></div></div>";
      } else {
        $("#artGrid").innerHTML = ART.length ? ART.map(articleCard).join("") : '<p class="empty-note">Todavía no hay artículos publicados.</p>';
      }
    }

    if (PAGE === "fotos") {
      $("#gal").innerHTML = GAL.length ? GAL.map(function (f, i) { return '<figure data-i="' + i + '"><img src="' + esc(img(f.imagen)) + '" alt="' + esc(f.pie || "") + '" loading="lazy">' + (f.pie ? "<figcaption>" + esc(f.pie) + (f.fecha ? " · " + esc(f.fecha) : "") + "</figcaption>" : "") + "</figure>"; }).join("") : '<p class="empty-note">Pronto vamos a compartir fotografías.</p>';
      var lb = $("#lb");
      function closeP() { lb.className = "lb"; document.body.style.overflow = ""; }
      Array.prototype.forEach.call(document.querySelectorAll("#gal figure"), function (fg) {
        fg.onclick = function () { var f = GAL[+fg.getAttribute("data-i")]; lb.className = "lb open photo"; $("#lbBox").innerHTML = '<button class="lb-x" id="lbX" aria-label="Cerrar">&times;</button><img src="' + esc(img(f.imagen)) + '" alt="' + esc(f.pie || "") + '">' + (f.pie ? '<div class="cap">' + esc(f.pie) + "</div>" : ""); $("#lbX").onclick = closeP; document.body.style.overflow = "hidden"; };
      });
      lb.addEventListener("click", function (e) { if (e.target === lb) closeP(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeP(); });
    }
  });
})();
