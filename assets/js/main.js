(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Ano no rodapé */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Prazo de resposta configurável */
  if (cfg.responseTime) $$("[data-response-time]").forEach(function (el) { el.textContent = cfg.responseTime; });

  /* Canais de contato configuráveis */
  var s = cfg.social || {};
  $$("[data-social]").forEach(function (el) {
    var k = el.getAttribute("data-social"), v = s[k];
    if (!v) { el.hidden = true; return; }
    el.href = k === "email" ? "mailto:" + v : v;
    el.hidden = false;
  });

  /* Menu mobile */
  var btn = $(".menu-btn"), nav = $("#menu");
  if (btn && nav) {
    var close = function () { nav.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    var mq = window.matchMedia("(max-width:820px)");
    var sync = function () { if (mq.matches) close(); else { nav.hidden = false; } };
    sync();
    (mq.addEventListener ? mq.addEventListener("change", sync) : mq.addListener(sync));
    btn.addEventListener("click", function () {
      var open = nav.hidden;
      nav.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a") && mq.matches) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mq.matches && !nav.hidden) { close(); btn.focus(); } });
  }

  /* Link ativo conforme a seção visível */
  var links = $$(".nav a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.classList.remove("is-active"); });
          map[en.target.id].classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var sec = document.getElementById(id); if (sec) io.observe(sec); });
  }

  /* ===== Cookies + GA4 (respeita consentimento) ===== */
  var KEY = "wm_cookie_consent", banner = $("#cookie-banner");
  var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var write = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };

  function loadGA() {
    var id = cfg.ga4Id;
    if (!id || !/^G-[A-Z0-9]+$/i.test(id) || window.__gaLoaded) return;
    window.__gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true });
    var sc = document.createElement("script");
    sc.async = true;
    sc.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(sc);
  }
  function showBanner() { if (banner) { banner.hidden = false; var b = $("[data-cookie='accept']", banner); if (b) b.focus({ preventScroll: true }); } }
  function decide(v) { write(v); if (banner) banner.hidden = true; if (v === "accepted") loadGA(); }

  var saved = read();
  if (saved === "accepted") loadGA();
  else if (!saved) showBanner();
  $$("[data-cookie]").forEach(function (b) {
    b.addEventListener("click", function () { decide(b.getAttribute("data-cookie") === "accept" ? "accepted" : "rejected"); });
  });
  $$("[data-cookie-manage]").forEach(function (b) { b.addEventListener("click", showBanner); });

  /* ===== Formulário ===== */
  var form = $("#contact-form");
  if (form) {
    var status = $("#form-status");
    var next = $("input[name='_next']", form);
    if (next && cfg.thankYouUrl) next.value = cfg.thankYouUrl;
    if (cfg.formEndpoint) form.action = cfg.formEndpoint;
    form.addEventListener("submit", function (e) {
      if (cfg.formEndpoint) return; // envio real: o navegador faz o POST
      e.preventDefault();
      status.hidden = false;
      status.className = "form__status form__status--warn";
      status.textContent = "O envio por formulário ainda não está ativo neste site (falta configurar o serviço de recebimento). Por enquanto, fale comigo pelos canais ao lado.";
      status.focus();
    });
  }
})();
