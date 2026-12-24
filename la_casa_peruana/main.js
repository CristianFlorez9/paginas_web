(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const safe = (fn) => { try { fn(); } catch (e) { console.warn("[" + fn.name + "]", e); } };

  function initNav() {
    const nav = $("[data-nav]"), btn = $("[data-nav-btn]"), links = $("#nav-links");
    const abrir = (si) => { btn.setAttribute("aria-expanded", si); links.classList.toggle("abierto", si); };
    btn.addEventListener("click", () => abrir(btn.getAttribute("aria-expanded") !== "true"));
    links.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && links.classList.contains("abierto")) { abrir(false); btn.focus(); }
    });
    const borde = () => nav.classList.toggle("baja", scrollY > 10);
    addEventListener("scroll", borde, { passive: true });
    borde();
  }

  function initCarta() {
    const lista = $("[data-tabs]"), tabs = $$("[data-tab]"), panels = $$("[data-panel]");
    lista.setAttribute("role", "tablist");
    lista.setAttribute("aria-label", "Categorías del menú");
    const elegir = (i, foco) => {
      tabs.forEach((t, k) => {
        t.setAttribute("aria-selected", k === i);
        t.tabIndex = k === i ? 0 : -1;
        panels[k].hidden = k !== i;
      });
      const t = tabs[i];
      lista.scrollTo({ left: t.offsetLeft - (lista.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
      if (foco) t.focus({ preventScroll: true });
    };
    tabs.forEach((t, i) => {
      t.setAttribute("role", "tab");
      t.setAttribute("aria-controls", panels[i].id);
      panels[i].setAttribute("role", "tabpanel");
      panels[i].setAttribute("aria-labelledby", t.id);
      t.addEventListener("click", (e) => { e.preventDefault(); elegir(i); });
      t.addEventListener("keydown", (e) => {
        const n = tabs.length;
        const k = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (e.key === " ") { e.preventDefault(); elegir(i); }
        if (k !== undefined) { e.preventDefault(); elegir(k, true); }
      });
    });
    elegir(Math.max(0, panels.findIndex((p) => "#" + p.id === location.hash)));
  }

  function initApariciones() {
    const els = $$("[data-ver], .dibuja");
    const mostrar = (el) => el.classList.add("visto");
    if (!("IntersectionObserver" in window)) return els.forEach(mostrar);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { mostrar(e.target); io.unobserve(e.target); }
    }), { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => io.observe(el));
    setTimeout(() => els.forEach(mostrar), 6000);
  }

  function initHoy() {
    const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bogota" })).getDay();
    const fila = $('tr[data-dia="' + d + '"]');
    fila.classList.add("hoy");
    $("th", fila).append(" (hoy)");
  }

  [initApariciones, initNav, initCarta, initHoy].forEach(safe);
})();
