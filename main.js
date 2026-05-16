(function () {
  "use strict";

  var data       = window.__JO__ || {};
  var reduced    = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover  = matchMedia("(hover: hover) and (pointer: fine)").matches;

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.from((scope || document).querySelectorAll(sel)); };
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ──────────────────────────────────────────────────────────────────
     SPLASH
  ────────────────────────────────────────────────────────────────── */
  function initSplash() {
    var splash = $("[data-splash]");
    if (!splash) return;

    function hide() {
      splash.classList.add("is-out");
      setTimeout(function () {
        if (splash.parentNode) splash.parentNode.removeChild(splash);
      }, 900);
    }

    if (document.readyState === "complete") {
      setTimeout(hide, 700);
    } else {
      window.addEventListener("load", function () { setTimeout(hide, 400); });
    }

    // JS safety net at 4s (CSS also has 4.5s safety)
    setTimeout(hide, 4000);
  }

  /* ──────────────────────────────────────────────────────────────────
     NAV
  ────────────────────────────────────────────────────────────────── */
  function initNav() {
    var nav     = $("#nav");
    var burger  = $("#navBurger");
    var overlay = $("#navOverlay");
    if (!nav) return;

    window.addEventListener("scroll", function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 50);
    }, { passive: true });

    if (burger && overlay) {
      burger.addEventListener("click", function () {
        var isOpen = burger.getAttribute("aria-expanded") === "true";
        var next   = !isOpen;
        burger.setAttribute("aria-expanded", String(next));
        burger.classList.toggle("is-open", next);
        overlay.hidden = !next;
        document.body.style.overflow = next ? "hidden" : "";
      });

      $$("a", overlay).forEach(function (a) {
        a.addEventListener("click", function () {
          burger.setAttribute("aria-expanded", "false");
          burger.classList.remove("is-open");
          overlay.hidden = true;
          document.body.style.overflow = "";
        });
      });
    }
  }

  /* ──────────────────────────────────────────────────────────────────
     CUSTOM CURSOR
  ────────────────────────────────────────────────────────────────── */
  function initCursor() {
    if (!fineHover) return;

    var dot  = $("#cursorDot");
    var ring = $("#cursorRing");
    if (!dot || !ring) return;

    var dx = 0, dy = 0, rx = 0, ry = 0;
    var firstMove = false;

    function lerp(a, b, t) { return a + (b - a) * t; }

    window.addEventListener("mousemove", function (e) {
      dx = e.clientX;
      dy = e.clientY;
      dot.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";

      if (!firstMove) {
        firstMove = true;
        rx = dx; ry = dy;
        ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        dot.classList.add("is-ready");
        ring.classList.add("is-ready");
      }
    });

    (function animRing() {
      rx = lerp(rx, dx, 0.12);
      ry = lerp(ry, dy, 0.12);
      ring.style.transform = "translate3d(" + rx.toFixed(2) + "px," + ry.toFixed(2) + "px,0)";
      requestAnimationFrame(animRing);
    })();

    var hoverSel = "a, button, [data-tilt], [data-video], .btn, .nav-burger, .video-card, .service-card";

    document.addEventListener("mouseover", function (e) {
      if (e.target.closest(hoverSel)) {
        dot.classList.add("is-hover");
        ring.classList.add("is-hover");
      }
    });

    document.addEventListener("mouseout", function (e) {
      if (e.target.closest(hoverSel)) {
        dot.classList.remove("is-hover");
        ring.classList.remove("is-hover");
      }
    });
  }

  /* ──────────────────────────────────────────────────────────────────
     MOUSE-REACTIVE GRADIENT (HERO)
  ────────────────────────────────────────────────────────────────── */
  function initMouseGradient() {
    var mx = 50, my = 50;
    var tx = 50, ty = 50;

    function lerp(a, b, t) { return a + (b - a) * t; }

    window.addEventListener("mousemove", function (e) {
      tx = (e.clientX / window.innerWidth)  * 100;
      ty = (e.clientY / window.innerHeight) * 100;
    }, { passive: true });

    (function animGrad() {
      mx = lerp(mx, tx, 0.05);
      my = lerp(my, ty, 0.05);
      document.documentElement.style.setProperty("--mx", mx.toFixed(2) + "%");
      document.documentElement.style.setProperty("--my", my.toFixed(2) + "%");
      requestAnimationFrame(animGrad);
    })();
  }

  /* ──────────────────────────────────────────────────────────────────
     TILT 3D (service cards & portfolio featured)
  ────────────────────────────────────────────────────────────────── */
  function initTilt() {
    if (!fineHover) return;

    var MAX = 7;

    $$("[data-tilt]").forEach(function (card) {
      var glow = card.querySelector(".card-glow");

      card.addEventListener("mousemove", function (e) {
        var r  = card.getBoundingClientRect();
        var cx = r.left + r.width  / 2;
        var cy = r.top  + r.height / 2;
        var px = ((e.clientX - cx) / (r.width  / 2)) * MAX;
        var py = ((e.clientY - cy) / (r.height / 2)) * MAX;

        card.style.transform = "perspective(800px) rotateX(" + (-py).toFixed(2) + "deg) rotateY(" + px.toFixed(2) + "deg) translateZ(6px)";

        if (glow) {
          var gx = ((e.clientX - r.left) / r.width)  * 100;
          var gy = ((e.clientY - r.top)  / r.height) * 100;
          glow.style.background = "radial-gradient(circle 220px at " + gx.toFixed(1) + "% " + gy.toFixed(1) + "%, rgba(124,92,252,0.22), transparent 70%)";
        }
      });

      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
        if (glow) glow.style.background = "";
      });
    });
  }

  /* ──────────────────────────────────────────────────────────────────
     SCROLL REVEALS (IntersectionObserver + optional GSAP)
  ────────────────────────────────────────────────────────────────── */
  function initReveals() {
    var allReveal   = $$(".reveal");
    var allStagger  = $$("[data-stagger]");

    // IntersectionObserver for .reveal
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -2% 0px" });

    allReveal.forEach(function (el) { io.observe(el); });

    // IntersectionObserver for [data-stagger] groups
    var ioStagger = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        ioStagger.unobserve(e.target);
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -2% 0px" });

    allStagger.forEach(function (el) { ioStagger.observe(el); });

    // 6-second safety timeout — reveal anything still hidden in viewport
    setTimeout(function () {
      allReveal.forEach(function (el) {
        if (!el.classList.contains("is-visible") &&
            el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
      allStagger.forEach(function (el) {
        if (!el.classList.contains("is-visible") &&
            el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ──────────────────────────────────────────────────────────────────
     VIDEO THUMBNAILS (canvas capture or CSS fallback)
  ────────────────────────────────────────────────────────────────── */
  function initVideoThumbnails() {
    $$(".video-card").forEach(function (card, idx) {
      var src   = card.dataset.video;
      var thumb = card.querySelector(".video-thumb-placeholder");
      if (!src || !thumb) return;

      var vid = document.createElement("video");
      vid.preload    = "metadata";
      vid.muted      = true;
      vid.playsInline = true;
      vid.crossOrigin = "anonymous";
      vid.style.cssText = "position:absolute;left:-9999px;visibility:hidden;";
      document.body.appendChild(vid);

      vid.addEventListener("loadeddata", function () {
        vid.currentTime = 0.5;
      }, { once: true });

      vid.addEventListener("seeked", function () {
        try {
          var canvas = document.createElement("canvas");
          canvas.width  = 640;
          canvas.height = 360;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(vid, 0, 0, 640, 360);
          var url = canvas.toDataURL("image/jpeg", 0.82);
          thumb.style.backgroundImage   = "url('" + url + "')";
          thumb.style.backgroundSize    = "cover";
          thumb.style.backgroundPosition = "center";
        } catch (err) {
          // CSS gradient fallback already applied via CSS
        }
        if (vid.parentNode) vid.parentNode.removeChild(vid);
      }, { once: true });

      vid.addEventListener("error", function () {
        if (vid.parentNode) vid.parentNode.removeChild(vid);
      }, { once: true });

      // Stagger loads
      setTimeout(function () { vid.src = src; }, idx * 300);
    });
  }

  /* ──────────────────────────────────────────────────────────────────
     LIGHTBOX
  ────────────────────────────────────────────────────────────────── */
  function initLightbox() {
    var lb   = $("#lightbox");
    var wrap = $("#lightboxVideoWrap");
    if (!lb || !wrap) return;

    function openLightbox(src) {
      wrap.innerHTML = "";
      var vid = document.createElement("video");
      vid.controls    = true;
      vid.autoplay    = true;
      vid.playsInline = true;
      vid.style.cssText = "width:100%;display:block;max-height:78vh;";
      vid.src = src;
      wrap.appendChild(vid);

      lb.hidden = false;
      document.body.style.overflow = "hidden";

      vid.play().catch(function () {});
    }

    function closeLightbox() {
      lb.hidden = true;
      wrap.innerHTML = ""; // remove video → stops playback & releases memory
      document.body.style.overflow = "";
    }

    // Open on video card click
    $$("[data-video]").forEach(function (card) {
      card.addEventListener("click", function () {
        openLightbox(card.dataset.video);
      });

      // Keyboard: Enter or Space
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(card.dataset.video);
        }
      });
    });

    // Close on backdrop or close button
    $$("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lb.hidden) closeLightbox();
    });
  }

  /* ──────────────────────────────────────────────────────────────────
     COUNT-UP
  ────────────────────────────────────────────────────────────────── */
  function initCountUp() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var el     = entry.target;
        var target = parseInt(el.dataset.countTo, 10);
        if (isNaN(target)) return;

        var start     = 0;
        var duration  = 1400;
        var startTime = performance.now();

        (function tick(now) {
          var progress = Math.min((now - startTime) / duration, 1);
          var ease     = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
          el.textContent = Math.round(start + (target - start) * ease);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = target;
          }
        })(performance.now());
      });
    }, { threshold: 0.5 });

    $$("[data-count-to]").forEach(function (el) { io.observe(el); });
  }

  /* ──────────────────────────────────────────────────────────────────
     SMOOTH SCROLL (native, no Lenis)
  ────────────────────────────────────────────────────────────────── */
  function setupSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      var navOffset  = 80;
      var scrollOpts = {
        top:      target.getBoundingClientRect().top + window.scrollY - navOffset,
        behavior: reduced ? "auto" : "smooth"
      };
      window.scrollTo(scrollOpts);
    });
  }

  /* ──────────────────────────────────────────────────────────────────
     GSAP + ScrollTrigger enhancements (optional — degrades gracefully)
  ────────────────────────────────────────────────────────────────── */
  function initGSAP() {
    if (!window.gsap || !window.ScrollTrigger) return;

    try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}

    // Parallax subtle on hero title
    var heroTitle = $(".hero-title");
    if (heroTitle) {
      gsap.to(heroTitle, {
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6
        }
      });
    }
  }

  /* ──────────────────────────────────────────────────────────────────
     BOOT
  ────────────────────────────────────────────────────────────────── */
  function boot() {
    safe(initSplash,       "initSplash");
    safe(initNav,          "initNav");
    safe(initCursor,       "initCursor");
    safe(initMouseGradient, "initMouseGradient");
    safe(initTilt,         "initTilt");
    safe(initReveals,      "initReveals");
    safe(initVideoThumbnails, "initVideoThumbnails");
    safe(initLightbox,     "initLightbox");
    safe(initCountUp,      "initCountUp");
    safe(setupSmoothScroll, "setupSmoothScroll");
    safe(initGSAP,         "initGSAP");

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
