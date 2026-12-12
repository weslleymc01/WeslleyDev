/* Animações: sticky nav, scroll reveal, spotlight, cursor magnético, tilt.
   Efeitos de mouse só em dispositivos com mouse; tudo respeita "reduzir movimento". */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ===== 1. Sticky nav: encolhe, ganha sombra e mostra progresso de leitura ===== */
  var header = $(".header");
  var sv = 0; // versão do scroll (invalida caches de posição)
  if (header) {
    var bar = doc.createElement("div");
    bar.className = "header__bar";
    bar.setAttribute("aria-hidden", "true");
    header.appendChild(bar);
    var ticking = false;
    var onScroll = function () {
      ticking = false;
      var y = window.pageYOffset || root.scrollTop;
      header.classList.toggle("is-stuck", y > 8);
      var max = root.scrollHeight - window.innerHeight;
      header.style.setProperty("--p", max > 0 ? clamp(y / max, 0, 1).toFixed(4) : "0");
    };
    window.addEventListener("scroll", function () {
      sv++;
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  } else {
    window.addEventListener("scroll", function () { sv++; }, { passive: true });
  }

  /* ===== 2. Scroll reveal ===== */
  if (!reduce && "IntersectionObserver" in window) {
    var vh = window.innerHeight;
    var items = $$(".section__head,.fe__box,.card,.tech li,.step,.faq details").filter(function (el) {
      if (el.closest(".hero,.header,.cookie")) return false;
      return el.getBoundingClientRect().top > vh * 0.92; // o que já está na tela não anima
    });
    var counts = new Map();
    items.forEach(function (el) {
      var n = counts.get(el.parentNode) || 0;
      counts.set(el.parentNode, n + 1);
      el.style.transitionDelay = Math.min(n, 5) * 80 + "ms";
      el.classList.add("sr");
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add("is-in");
        var d = parseFloat(el.style.transitionDelay) || 0;
        // depois de animar, devolve ao CSS original (hover, transições próprias)
        setTimeout(function () {
          el.classList.remove("sr", "is-in");
          el.style.transitionDelay = "";
        }, d + 900);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  if (!fine || reduce) return;

  /* ===== 3. Tilt nos cards ===== */
  $$(".service,#sobre .card").forEach(function (c) {
    var rect = null, ver = -1;
    c.classList.add("tilt");
    c.addEventListener("pointerenter", function () { rect = null; });
    c.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      if (!rect || ver !== sv) { rect = c.getBoundingClientRect(); ver = sv; }
      var x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      var y = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      c.style.setProperty("--ry", ((x - 0.5) * 16).toFixed(2) + "deg");
      c.style.setProperty("--rx", ((0.5 - y) * 16).toFixed(2) + "deg");
      c.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
      c.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    });
    c.addEventListener("pointerleave", function () {
      c.style.setProperty("--rx", "0deg");
      c.style.setProperty("--ry", "0deg");
    });
  });

  /* ===== 4. Spotlight + cursor magnético + botões magnéticos ===== */
  var spot = doc.createElement("div");
  spot.className = "fx-spot";
  var dot = doc.createElement("div");
  dot.className = "fx-dot";
  var ring = doc.createElement("div");
  ring.className = "fx-ring";
  [spot, dot, ring].forEach(function (n) { n.setAttribute("aria-hidden", "true"); doc.body.appendChild(n); });

  var SNAP = ".btn,.nav a,.logo,.menu-btn,.links a,summary";
  var mags = $$(".btn,.logo,.menu-btn").map(function (el) { return { el: el, x: 0, y: 0 }; });
  var mx = 0, my = 0, px = 0, py = 0, pw = 36, ph = 36, pr = 18;
  var active = false, snapEl = null, snapRad = 14, raf = 0;

  function tick() {
    raf = 0;
    var busy = false;

    mags.forEach(function (m) {
      var r = m.el.getBoundingClientRect();
      if (!r.width) return;
      var cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y, pad = 48;
      var near = active &&
        mx > r.left - m.x - pad && mx < r.right - m.x + pad &&
        my > r.top - m.y - pad && my < r.bottom - m.y + pad;
      var gx = near ? clamp((mx - cx) * 0.3, -12, 12) : 0;
      var gy = near ? clamp((my - cy) * 0.3, -12, 12) : 0;
      m.x += (gx - m.x) * 0.2;
      m.y += (gy - m.y) * 0.2;
      if (Math.abs(gx - m.x) < 0.05 && Math.abs(gy - m.y) < 0.05) { m.x = gx; m.y = gy; } else { busy = true; }
      m.el.style.translate = (m.x || m.y) ? m.x.toFixed(2) + "px " + m.y.toFixed(2) + "px" : "";
    });

    var tx = mx, ty = my, tw = 36, th = 36, tr = 18;
    if (snapEl && snapEl.isConnected) {
      var b = snapEl.getBoundingClientRect();
      if (b.width) {
        tx = mx + (b.left + b.width / 2 - mx) * 0.4;
        ty = my + (b.top + b.height / 2 - my) * 0.4;
        tw = b.width + 14; th = b.height + 14;
        tr = Math.min(snapRad + 7, th / 2);
        busy = true;
      }
    } else if (ring.classList.contains("is-link")) {
      tw = th = 52; tr = 26;
    }
    if (ring.classList.contains("is-down")) { tw *= 0.85; th *= 0.85; }
    px += (tx - px) * 0.25; py += (ty - py) * 0.25;
    pw += (tw - pw) * 0.25; ph += (th - ph) * 0.25; pr += (tr - pr) * 0.25;
    if (Math.abs(tx - px) > 0.1 || Math.abs(ty - py) > 0.1 || Math.abs(tw - pw) > 0.1 || Math.abs(th - ph) > 0.1) busy = true;
    ring.style.width = pw.toFixed(1) + "px";
    ring.style.height = ph.toFixed(1) + "px";
    ring.style.borderRadius = pr.toFixed(1) + "px";
    ring.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) translate(-50%,-50%)";

    if (busy) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (!active) {
      active = true; px = mx; py = my;
      root.classList.add("fx-cursor", "fx-on");
    }
    spot.style.setProperty("--sx", mx + "px");
    spot.style.setProperty("--sy", my + "px");
    dot.style.transform = "translate3d(" + mx + "px," + my + "px,0) translate(-50%,-50%)";

    var t = e.target && e.target.closest ? e.target : null;
    root.classList.toggle("fx-text", !!(t && t.closest("input,textarea,select")));
    var s = t ? t.closest(SNAP) : null;
    if (s !== snapEl) {
      snapEl = s;
      snapRad = s ? (parseFloat(getComputedStyle(s).borderTopLeftRadius) || 12) : 14;
    }
    ring.classList.toggle("is-snap", !!s);
    ring.classList.toggle("is-link", !s && !!(t && t.closest("a,button,label,[role='button']")));
    kick();
  }, { passive: true });

  window.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") { ring.classList.add("is-down"); kick(); } });
  window.addEventListener("pointerup", function () { ring.classList.remove("is-down"); kick(); });
  root.addEventListener("mouseleave", function () { root.classList.remove("fx-on"); });
  root.addEventListener("mouseenter", function () { if (active) root.classList.add("fx-on"); });
})();
