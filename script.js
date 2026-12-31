/* ==========================================================================
   Nexo — landing page scripts
   Idioma, menú móvil, revelado al scroll, formulario y toast
   ========================================================================== */

(function () {
  "use strict";

  // ---------- Idioma ----------
  var STORAGE_KEY = "nexo-lang";
  var supported = ["es", "en"];
  var defaultLang = "es";

  var langSwitch = document.querySelector(".lang-switch");
  var langButtons = document.querySelectorAll(".lang-btn");
  var translatable = document.querySelectorAll("[data-es], [data-en]");
  var placeholders = document.querySelectorAll(
    "[data-es-placeholder], [data-en-placeholder]"
  );

  var savedLang = null;
  try {
    savedLang = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    savedLang = null;
  }

  var lang = supported.indexOf(savedLang) !== -1 ? savedLang : defaultLang;

  function applyLang(nextLang) {
    lang = nextLang;
    document.documentElement.lang = lang;

    langButtons.forEach(function (btn) {
      var isActive = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive);
    });

    translatable.forEach(function (node) {
      var es = node.getAttribute("data-es");
      var en = node.getAttribute("data-en");

      if (lang === "en" && en) {
        node.innerHTML = en;
      } else if (es) {
        node.innerHTML = es;
      }
    });

    placeholders.forEach(function (input) {
      if (lang === "en") {
        var enPh = input.getAttribute("data-en-placeholder");
        if (enPh) input.placeholder = enPh;
      } else {
        var esPh = input.getAttribute("data-es-placeholder");
        if (esPh) input.placeholder = esPh;
      }
    });

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // ignorar
    }
  }

  if (langSwitch) {
    langSwitch.addEventListener("click", function (event) {
      var btn = event.target.closest(".lang-btn");
      if (btn) {
        applyLang(btn.getAttribute("data-lang"));
      }
    });
  }

  applyLang(lang);

  // ---------- Menú móvil ----------
  var menuToggle = document.getElementById("menuToggle");
  var nav = document.getElementById("nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", !expanded);
      nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
      });
    });
  }

  // ---------- Scroll suave para anclas internos ----------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      var targetId = this.getAttribute("href").slice(1);
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ---------- Revelado al scroll (Intersection Observer) ----------
  var revealTargets = document.querySelectorAll(
    ".reveal, [reveal], .card, .step, .work-card, .section-head, section, .site-footer"
  );

  revealTargets.forEach(function (el, index) {
    el.classList.add("reveal");
    // Delay escalonado para que las secciones aparezcan una tras otra
    if (el.tagName === "SECTION" || el.classList.contains("site-footer")) {
      el.style.transitionDelay = (index * 0.12) + "s";
    }
  });

  var observerOptions = {
    root: null,
    rootMargin: "0px 0px -90px 0px",
    threshold: 0.1,
  };

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealTargets.forEach(function (el) {
    observer.observe(el);
  });

  // ---------- Formulario y toast ----------
  var form = document.getElementById("form-contacto");
  var toast = document.getElementById("toast");

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    toast.removeAttribute("hidden");
    setTimeout(function () {
      toast.classList.remove("visible");
      setTimeout(function () {
        toast.setAttribute("hidden", "");
      }, 400);
    }, 4000);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.textContent;

      btn.textContent = lang === "en" ? "Sending…" : "Enviando…";
      btn.disabled = true;
      btn.classList.add("pulse");

      setTimeout(function () {
        btn.textContent = originalText;
        btn.disabled = false;
        btn.classList.remove("pulse");
        form.reset();

        var msg =
          lang === "en"
            ? "Thanks. This form is ready to connect to your email sending service."
            : "Gracias. Este formulario está listo para conectarse a tu servicio de envío de correo.";
        showToast(msg);
      }, 900);
    });
  }
})();
