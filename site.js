/* Sitios de Memoria de Artigas · todo el contenido sale de los .json (editables desde /admin) */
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
  function load(name) { return fetch(name + ".json").then(function (r) { if (!r.ok) throw new Error(name); return r.json(); }).catch(function () { return {}; }); }
  function ytId(u) { var m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(String(u || "")); return m ? m[1] : ""; }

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
  var NAV = [["inicio", "index.html", "Inicio"], ["sitios", "sitios.html", "Los sitios"], ["recorrido", "recorrido.html", "Recorrido"], ["noticias", "noticias.html", "Noticias"], ["articulos", "articulos.html", "Artículos"], ["multimedia", "multimedia.html", "Multimedia"]];
  function chrome(S) {
    var nav = NAV.map(function (n) { return '<a href="' + n[1] + '"' + (n[0] === PAGE ? ' aria-current="page"' : "") + ">" + n[2] + "</a>"; }).join("");
    $("#top").innerHTML = '<div class="wrap"><a class="brand" href="index.html"><img src="logo1.png" alt="" onerror="this.style.display=\'none\'"><span>Sitios de Memoria<small>DE ARTIGAS · URUGUAY</small></span></a>' +
      '<button class="burger" id="burger" aria-label="Abrir menú" aria-expanded="false">☰</button><nav class="nav" id="nav" aria-label="Principal">' + nav + "</nav></div>";
    $("#burger").onclick = function () { var o = $("#nav").classList.toggle("open"); this.setAttribute("aria-expanded", o); this.textContent = o ? "✕" : "☰"; };
    var soc = [];
    if (S.instagram_url) soc.push('<a href="' + esc(url(S.instagram_url)) + '" target="_blank" rel="noopener">Instagram ' + esc(S.instagram_usuario || "") + "</a>");
    if (S.facebook_url) soc.push('<a href="' + esc(url(S.facebook_url)) + '" target="_blank" rel="noopener">Facebook</a>');
    if (S.email) soc.push('<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>");
    $("#foot").innerHTML = '<div class="wrap"><div><div class="logos"><img src="logo1.png" alt="Grupo pro Sitios de Memoria" onerror="this.remove()"><img src="logo2.png" alt="Red Nacional de Sitios de Memoria" onerror="this.remove()"></div><p style="margin:0">Sitios de Memoria de Artigas · Uruguay</p></div>' +
      "<div><h4>Navegar</h4>" + NAV.map(function (n) { return '<a href="' + n[1] + '">' + n[2] + "</a>"; }).join("") + "</div>" +
      "<div><h4>Seguinos</h4>" + (soc.join("") || "<span>Próximamente</span>") + (S.folleto_url ? '<a href="' + esc(url(S.folleto_url)) + '" target="_blank" rel="noopener">Folleto digital</a>' : "") + "</div>" +
      '<div class="small">Circuito de Memoria Ciudad de Artigas · Ley 19.641 · 13 de junio de 1968 al 28 de febrero de 1985</div></div>';
  }

  /* ---------- Listados ---------- */
  function siteCard(s, i) {
    var det = s.grupo === "detencion";
    return '<button type="button" class="card ' + (det ? "det" : "res") + '" data-i="' + i + '"><div class="ph' + (s.imagen ? "" : " empty") + '"><span class="badge">' + (i + 1) + "</span>" +
      (s.imagen ? '<img src="' + esc(img(s.imagen)) + '" alt="" loading="lazy" onerror="this.remove()">' : "") + '</div><div class="body"><span class="tag">' + esc(s.tipo || (det ? "Detención y tortura" : "Resistencia y memoria")) + "</span><h3>" + esc(s.titulo) + "</h3><p>" + esc(s.lugar) + "</p></div></button>";
  }
  function entries(data, key) {
    return ((data && data[key]) || []).filter(function (a) { return a && a.publicado !== false && a.titulo; })
      .map(function (a) { a._id = (a.fecha || "") + "-" + slug(a.titulo); return a; })
      .sort(function (x, y) { return String(y.fecha).localeCompare(String(x.fecha)); });
  }
  function entryCard(a, base) {
    return '<a class="card" href="' + base + "?a=" + encodeURIComponent(a._id) + '"><div class="ph' + (a.imagen ? "" : " empty") + '">' + (a.imagen ? '<img src="' + esc(img(a.imagen)) + '" alt="" loading="lazy" onerror="this.remove()">' : "") + '</div><div class="body">' +
      (a.etiqueta ? '<span class="tag">' + esc(a.etiqueta) + "</span>" : "") + "<h3>" + esc(a.titulo) + '</h3><span class="date">' + esc(fdate(a.fecha)) + (a.autor ? " · " + esc(a.autor) : "") + "</span><p>" + esc(a.resumen || "") + "</p></div></a>";
  }
  function singleEntry(a, base, label) {
    return '<div class="wrap"><div class="article"><a class="back" href="' + base + '">← Todas las ' + label + "</a>" + (a.imagen ? '<img class="cover" src="' + esc(img(a.imagen)) + '" alt="">' : "") +
      (a.etiqueta ? '<span class="eyebrow" style="color:var(--blue-2);display:block">' + esc(a.etiqueta) + "</span>" : "") + "<h1>" + esc(a.titulo) + '</h1><div class="meta">' + esc(fdate(a.fecha)) + (a.autor ? " · Por " + esc(a.autor) : "") + '</div><div class="prose">' + md(a.cuerpo) + "</div></div></div>";
  }
  function igBlock(I) {
    var h = "", pubs = (I.publicaciones || []).filter(function (p) { return p && p.imagen; });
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

  /* ---------- Ventana: ficha de sitio y foto ---------- */
  function closeLb() { var lb = $("#lb"); lb.className = "lb"; document.body.style.overflow = ""; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  function openPhoto(f) {
    var lb = $("#lb"); lb.className = "lb open photo";
    $("#lbBox").innerHTML = '<button class="lb-x" id="lbX" aria-label="Cerrar">&times;</button><img src="' + esc(img(f.imagen)) + '" alt="' + esc(f.pie || "") + '">' + (f.pie ? '<div class="cap">' + esc(f.pie) + "</div>" : "");
    $("#lbX").onclick = closeLb; document.body.style.overflow = "hidden";
  }
  function siteModal(list) {
    var lb = $("#lb"), cur = 0;
    function show(i) {
      cur = (i + list.length) % list.length; var s = list[cur], det = s.grupo === "detencion";
      lb.className = "lb open" + (det ? " det" : "");
      var facts = (s.datos || []).map(function (d) { return "<li>" + (d.etiqueta ? "<b>" + esc(d.etiqueta) + "</b>" : "") + esc(d.texto) + "</li>"; }).join("");
      var links = (s.enlaces || []).filter(function (e) { return url(e.url); }).map(function (e) { return '<a href="' + esc(url(e.url)) + '" target="_blank" rel="noopener">▶ ' + esc(e.texto) + "</a>"; }).join("");
      $("#lbBox").innerHTML = '<button class="lb-x" id="lbX" aria-label="Cerrar">&times;</button><div class="lb-img">' + (s.imagen ? '<img src="' + esc(img(s.imagen)) + '" alt="' + esc(s.titulo) + '" onerror="this.remove()">' : "") + "</div>" +
        '<div class="lb-text"><span class="lb-kicker">Sitio ' + (cur + 1) + " · " + esc(s.tipo || "") + "</span><h2>" + esc(s.titulo) + '</h2><p class="place">' + esc(s.lugar) + '</p><p class="lead">' + esc(s.resumen) + "</p>" +
        (facts ? "<ul>" + facts + "</ul>" : "") + (links ? '<div class="links">' + links + "</div>" : "") +
        '<div class="lb-foot"><button id="lbP" aria-label="Sitio anterior">←</button><span>' + (cur + 1) + " de " + list.length + '</span><button id="lbN" aria-label="Sitio siguiente">→</button></div></div>';
      $("#lbX").onclick = closeLb; $("#lbP").onclick = function () { show(cur - 1); }; $("#lbN").onclick = function () { show(cur + 1); };
      try { history.replaceState(null, "", "#sitio-" + (cur + 1)); } catch (e) {}
      document.body.style.overflow = "hidden";
    }
    function fromHash() { var m = /^#sitio-(\d+)$/.exec(location.hash); if (m && +m[1] >= 1 && +m[1] <= list.length) show(+m[1] - 1); }
    window.addEventListener("hashchange", fromHash); fromHash();
    return show;
  }
  function bindLbClose() {
    var lb = $("#lb"); if (!lb) return;
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
    });
  }

  /* ---------- Carrusel de fotos ---------- */
  function carouselHtml(list) {
    if (!list.length) return '<p class="empty-note">Pronto vamos a sumar fotografías.</p>';
    return '<div class="car"><div class="car-track" id="carTrack">' + list.map(function (f, i) {
      return '<figure class="car-item" data-i="' + i + '"><img src="' + esc(img(f.imagen)) + '" alt="' + esc(f.pie || "") + '" loading="lazy" onerror="this.closest(\'figure\').remove()"><figcaption>' + esc(f.pie || "") + (f.fecha ? " · " + esc(f.fecha) : "") + "</figcaption></figure>";
    }).join("") + '</div><div class="car-nav"><button type="button" id="carPrev" aria-label="Anterior">←</button><div class="car-dots" id="carDots"></div><button type="button" id="carNext" aria-label="Siguiente">→</button></div></div>';
  }
  function initCarousel(list) {
    var tr = $("#carTrack"); if (!tr) return;
    var items = Array.prototype.slice.call(tr.children), dd = $("#carDots"), pv = $("#carPrev"), nx = $("#carNext"), cur = 0;
    var dots = items.map(function () { var d = document.createElement("i"); dd.appendChild(d); return d; });
    function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : items[0].offsetWidth; }
    function upd() {
      var best = 0, bd = 1e9, c = tr.scrollLeft + tr.clientWidth / 2;
      items.forEach(function (it, k) { var d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - c); if (d < bd) { bd = d; best = k; } });
      cur = best; dots.forEach(function (d, k) { d.className = k === cur ? "on" : ""; });
      pv.disabled = tr.scrollLeft <= 4; nx.disabled = tr.scrollLeft >= tr.scrollWidth - tr.clientWidth - 4;
    }
    pv.onclick = function () { tr.scrollBy({ left: -step(), behavior: "smooth" }); };
    nx.onclick = function () { tr.scrollBy({ left: step(), behavior: "smooth" }); };
    tr.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    items.forEach(function (it, k) { it.onclick = function () { openPhoto(list[k]); }; });
    window.addEventListener("resize", upd);
    upd();
  }

  /* ---------- Videos ---------- */
  function videosHtml(list) {
    var ok = list.filter(function (v) { return v && v.url && url(v.url); });
    if (!ok.length) return '<p class="empty-note">Pronto vamos a sumar videos de testimonios y actividades.</p>';
    return '<div class="vids">' + ok.map(function (v) {
      var id = ytId(v.url);
      var frame = id ? '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + esc(v.titulo) + '" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>' : "";
      return '<article class="vid"><div class="vid-frame">' + frame + '</div><div class="vid-body"><h3>' + esc(v.titulo) + "</h3>" + (v.descripcion ? "<p>" + esc(v.descripcion) + "</p>" : "") +
        (id ? "" : '<p><a href="' + esc(url(v.url)) + '" target="_blank" rel="noopener">Ver video ↗</a></p>') + "</div></article>";
    }).join("") + "</div>";
  }

  /* ---------- Páginas ---------- */
  Promise.all([load("sitio"), load("sitios"), load("noticias"), load("articulos"), load("instagram"), load("galeria"), load("videos")]).then(function (r) {
    var S = r[0], SIT = r[1].sitios || [], NEWS = entries(r[2], "noticias"), ARTS = entries(r[3], "articulos");
    var IG = r[4], GAL = (r[5].fotos || []).filter(function (f) { return f && f.imagen; }), VID = r[6].videos || [];
    chrome(S);
    bindLbClose();

    if (PAGE === "inicio") {
      $("#heroTitle").textContent = S.titulo || "Sitios de Memoria de Artigas";
      $("#heroLead").textContent = S.bajada || "";
      if (S.folleto_url) { var f = $("#btnFolleto"); f.href = url(S.folleto_url); f.hidden = false; }
      $("#routeBox").innerHTML = SIT.map(function (s, i) { return '<a class="' + (s.grupo === "detencion" ? "det" : "res") + '" href="sitios.html#sitio-' + (i + 1) + '" title="' + esc(s.titulo) + '" aria-label="Sitio ' + (i + 1) + ": " + esc(s.titulo) + '">' + (i + 1) + "</a>"; }).join("");
      $("#aboutBox").innerHTML = md(S.quienes_somos);
      $("#newsBox").innerHTML = NEWS.length ? NEWS.slice(0, 3).map(function (a) { return entryCard(a, "noticias.html"); }).join("") : '<p class="empty-note">Pronto publicaremos novedades.</p>';
      $("#artsBox").innerHTML = ARTS.length ? ARTS.slice(0, 3).map(function (a) { return entryCard(a, "articulos.html"); }).join("") : '<p class="empty-note">Pronto publicaremos artículos.</p>';
      $("#igTitle").textContent = IG.titulo || "En Instagram";
      $("#igBox").innerHTML = igBlock(IG) || '<p class="empty-note">Seguinos en Instagram para ver las novedades.</p>';
      $("#igLink").innerHTML = S.instagram_url ? '<a class="more" href="' + esc(url(S.instagram_url)) + '" target="_blank" rel="noopener">' + esc(S.instagram_usuario || "Ver perfil") + " ↗</a>" : "";
      mountWidget(IG.widget_codigo);
      if (S.mapa_url) $("#ctaMapa").href = url(S.mapa_url);
      if (S.folleto_url) $("#ctaFolleto").href = url(S.folleto_url);
    }

    if (PAGE === "sitios") {
      $("#siteGrid").innerHTML = SIT.map(siteCard).join("") || '<p class="empty-note">Próximamente.</p>';
      var show = siteModal(SIT);
      Array.prototype.forEach.call(document.querySelectorAll("#siteGrid .card"), function (c) { c.onclick = function () { show(+c.getAttribute("data-i")); }; });
    }

    if (PAGE === "recorrido") {
      var m = url(S.mapa_url), fo = url(S.folleto_url), views = {};
      if (m) views.mapa = m; if (fo) views.folleto = fo;
      $("#recTabs").innerHTML = (m ? '<button class="btn solid" data-v="mapa">Mapa interactivo</button>' : "") + (fo ? '<button class="btn line" data-v="folleto">Folleto digital</button>' : "") + (m ? '<a class="btn line" id="openOut" href="' + esc(m) + '" target="_blank" rel="noopener">Abrir en pantalla completa ↗</a>' : "");
      function set(v) {
        $("#recFrame").src = views[v] || ""; if ($("#openOut")) $("#openOut").href = views[v] || "#";
        Array.prototype.forEach.call(document.querySelectorAll("#recTabs button"), function (b) { b.className = "btn " + (b.getAttribute("data-v") === v ? "solid" : "line"); });
      }
      Array.prototype.forEach.call(document.querySelectorAll("#recTabs button"), function (b) { b.onclick = function () { set(b.getAttribute("data-v")); }; });
      if (m) set("mapa"); else if (fo) set("folleto");
    }

    if (PAGE === "noticias" || PAGE === "articulos") {
      var isN = PAGE === "noticias", list = isN ? NEWS : ARTS, base = isN ? "noticias.html" : "articulos.html", label = isN ? "noticias" : "artículos";
      var id = new URLSearchParams(location.search).get("a"), one = list.filter(function (a) { return a._id === id; })[0];
      if (id && one) {
        document.title = one.titulo + " · Sitios de Memoria de Artigas";
        $("#pageTitle").hidden = true; $("#list").hidden = true; $("#one").hidden = false;
        $("#one").innerHTML = singleEntry(one, base, label);
      } else {
        $("#artGrid").innerHTML = list.length ? list.map(function (a) { return entryCard(a, base); }).join("") : '<p class="empty-note">Todavía no hay ' + label + " publicados.</p>";
      }
    }

    if (PAGE === "multimedia") {
      $("#carBox").innerHTML = carouselHtml(GAL);
      initCarousel(GAL);
      $("#vidBox").innerHTML = videosHtml(VID);
    }
  });
})();
