/* Pintura Decorativa · main.js — IIFE, sin módulos ni dependencias */
(function () {
  "use strict";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[web] init falló:", name, e); }
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = $("#nav"), burger = $("#nav-burger"), links = $("#nav-links");
    if (!nav) return;
    function onScroll() { nav.classList.toggle("is-solid", window.scrollY > 24); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!burger || !links) return;
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    }
    burger.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  }

  /* ---------- Comparadores antes / después ---------- */
  function setupSlider(ba) {
    var range = $(".ba-range", ba);
    if (!range) return null;
    var dragging = false;
    function setPos(v) { range.value = v; ba.style.setProperty("--pos", v + "%"); }
    range.addEventListener("input", function () { setPos(range.value); });
    function fromEvent(e) {
      var r = ba.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      setPos(Math.max(0, Math.min(100, (x / r.width) * 100)));
    }
    ba.addEventListener("pointerdown", function (e) { dragging = true; ba.dataset.touched = "1"; fromEvent(e); });
    window.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    window.addEventListener("pointerup", function () { dragging = false; });

    function animateTo(target, dur, cb) {
      var start = parseFloat(range.value), t0 = null;
      function step(ts) {
        if (ba.dataset.touched) return;
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1), k = 0.5 - Math.cos(p * Math.PI) / 2;
        setPos(start + (target - start) * k);
        if (p < 1) requestAnimationFrame(step); else if (cb) cb();
      }
      requestAnimationFrame(step);
    }
    function hint(delay) {
      if (reduced) return;
      setTimeout(function () {
        var seq = [22, 78, 50], i = 0;
        (function next() { if (i < seq.length) animateTo(seq[i++], 900, next); })();
      }, delay || 0);
    }
    return { setPos: setPos, hint: hint };
  }

  var OBRAS = {
    "suelo-patio": {
      ratio: "3/4",
      desc: "Suelo exterior gris y desgastado, pintado con pintura de clorocaucho en rojo.",
      altA: "Antes: suelo de patio gris y desgastado", altD: "Después: suelo de patio pintado al clorocaucho en rojo"
    },
    "mural-desierto": {
      ratio: "4/5",
      desc: "Instalación de un fotomural de desierto en la pared de una sala de pilates.",
      altA: "Antes: pared de la sala de pilates preparada", altD: "Después: fotomural de desierto en la sala de pilates"
    },
    "vigas": {
      ratio: "4/3",
      desc: "Techo y vigas de madera de una buhardilla con acabado decapé.",
      altA: "Antes: techo y vigas de madera natural", altD: "Después: techo y vigas con acabado decapé"
    },
    "fregadero": {
      ratio: "1/1",
      desc: "Esmalte de poliuretano de dos componentes sobre una pila cerámica. Sin cambiarla, queda como nueva.",
      altA: "Antes: pila cerámica manchada", altD: "Después: pila esmaltada en blanco"
    },
    "dormitorio-boadilla": {
      ratio: "3/4",
      desc: "Se retira el mural de árboles y pájaros y se instala un papel pintado de estilo damasco.",
      altA: "Antes: dormitorio con mural de árboles y pájaros", altD: "Después: dormitorio con papel pintado damasco"
    }
  };

  function initSliders() {
    // Portada: pista de movimiento al cargar
    var hero = $("#ba-hero");
    if (hero) { var h = setupSlider(hero); if (h) h.hint(1300); }

    // Sección: pestañas + pista al entrar en pantalla
    var ba = $("#ba");
    if (!ba) return;
    var s = setupSlider(ba);
    if (!s) return;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect(); s.hint(200);
      }, { threshold: 0.05 });
      io.observe(ba);
    }
    var imgA = $("#ba-before"), imgD = $("#ba-after"), desc = $("#ad-desc");
    var tabs = $$(".ad-list [data-ad]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-ad"), o = OBRAS[key];
        if (!o) return;
        tabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        ba.classList.add("is-swapping");
        setTimeout(function () {
          ba.style.setProperty("--ratio", o.ratio);
          imgA.src = "assets/img/ad-" + key + "-antes.webp"; imgA.alt = o.altA;
          imgD.src = "assets/img/ad-" + key + "-despues.webp"; imgD.alt = o.altD;
          if (desc) desc.textContent = o.desc;
          s.setPos(50);
          var done = 0;
          function loaded() { if (++done >= 2) ba.classList.remove("is-swapping"); }
          [imgA, imgD].forEach(function (im) {
            if (im.complete) loaded(); else { im.onload = loaded; im.onerror = loaded; }
          });
          setTimeout(function () { ba.classList.remove("is-swapping"); }, 1500);
        }, 260);
      });
    });
    setTimeout(function () {
      Object.keys(OBRAS).forEach(function (k) {
        ["antes", "despues"].forEach(function (x) { var i = new Image(); i.src = "assets/img/ad-" + k + "-" + x + ".webp"; });
      });
    }, 2500);
  }

  /* ---------- Galería: filtros + visor ---------- */
  function initGallery() {
    var gallery = $("#gallery");
    if (!gallery) return;
    var figs = $$("figure", gallery);
    var btns = $$(".filters [data-f]");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-f");
        btns.forEach(function (x) { x.classList.toggle("is-on", x === b); });
        figs.forEach(function (fig) { fig.classList.toggle("is-hidden", f !== "all" && fig.getAttribute("data-c") !== f); });
      });
    });

    var lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap");
    if (!lb || typeof lb.showModal !== "function") return;
    var current = 0;
    function visible() { return figs.filter(function (f) { return !f.classList.contains("is-hidden"); }); }
    function open(idx) {
      var list = visible(); if (!list.length) return;
      current = (idx + list.length) % list.length;
      var img = $("img", list[current]), cap = $("figcaption", list[current]);
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      if (lbCap) lbCap.textContent = cap ? cap.textContent : "";
      if (!lb.open) lb.showModal();
    }
    figs.forEach(function (fig) { fig.addEventListener("click", function () { open(visible().indexOf(fig)); }); });
    $("#lb-close").addEventListener("click", function () { lb.close(); });
    $("#lb-prev").addEventListener("click", function () { open(current - 1); });
    $("#lb-next").addEventListener("click", function () { open(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.open) return;
      if (e.key === "ArrowLeft") open(current - 1);
      if (e.key === "ArrowRight") open(current + 1);
    });
  }

  /* ---------- Formulario: correo (Web3Forms) con WhatsApp de respaldo ---------- */
  function initForm() {
    var form = $("#form");
    if (!form) return;
    var WA = "34629057453";
    var btn = $("button[type=submit]", form);
    var btnText = btn ? btn.textContent : "";

    function val(n) { var el = form.elements[n]; return el ? String(el.value || "").trim() : ""; }
    function waUrl() {
      var t = "Hola José María, soy " + val("nombre") + " (" + val("telefono") + ")." +
        (val("municipio") ? " Municipio: " + val("municipio") + "." : "") +
        " Necesito: " + val("servicio") + "." +
        (val("mensaje") ? " " + val("mensaje") + "." : "") + " Quería pedir presupuesto.";
      return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t);
    }
    function note(html) {
      var p = $(".form-note", form);
      if (!p) { p = document.createElement("p"); p.className = "form-note"; p.setAttribute("role", "status"); form.appendChild(p); }
      p.innerHTML = html;
    }
    function reset() { if (btn) { btn.disabled = false; btn.textContent = btnText; } }
    function viaWhatsApp(intro) {
      var url = waUrl();
      note(intro + ' <a href="' + url + '" target="_blank" rel="noopener">Abrir WhatsApp con mi mensaje</a>');
      try { window.open(url, "_blank", "noopener"); } catch (e) {}
      reset();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var hp = form.elements["_honey"];
      if (hp && hp.value) return;
      if (btn) { btn.disabled = true; btn.textContent = "Enviando…"; }
      var KEY = form.getAttribute("data-key") || "";

      if (!KEY || KEY.indexOf("REEMPLAZAR") === 0) {
        viaWhatsApp("Para que te llegue antes mi respuesta, envía el mensaje por WhatsApp.");
        return;
      }
      var payload = {
        access_key: KEY,
        subject: "Nueva petición de presupuesto desde la web",
        from_name: "Web Pintura Decorativa JM",
        nombre: val("nombre"), telefono: val("telefono"), municipio: val("municipio"),
        servicio: val("servicio"), mensaje: val("mensaje"), botcheck: ""
      };
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.success) {
          note("Mensaje enviado. Te llamo en cuanto pueda para ver el trabajo. Gracias, " + val("nombre") + ".");
          form.reset();
          reset();
        } else { throw new Error("fallo"); }
      }).catch(function () {
        viaWhatsApp("No se ha podido enviar por correo. Escríbeme por WhatsApp y te contesto igual.");
      });
    });
  }

  function initYear() { var y = $("#year"); if (y) y.textContent = new Date().getFullYear(); }

  function boot() {
    safe(initNav, "nav");
    safe(initSliders, "sliders");
    safe(initGallery, "gallery");
    safe(initForm, "form");
    safe(initYear, "year");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
