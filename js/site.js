/* ==========================================================================
   Denver Protective Service · site.js (version 2)
   Motion is progressive enhancement: content is fully visible without JS.
   - Lenis smooth scroll (ported from the Artista build), synced to GSAP
   - Character-stagger headings with cubic-bezier(0.86, 0, 0.07, 1)
   - IntersectionObserver reveals
   - GSAP ScrollTrigger: checklist progress line, photos settling from a zoom
   - Services dropdown, mobile menu, always-on hero video, pinned hero handoff
   ========================================================================== */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canObserve = "IntersectionObserver" in window;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var motionOK = !reduceMotion && canObserve;
  var lenis = null;

  /* ---------- Years in business + current year ---------- */
  var now = new Date();
  document.querySelectorAll("[data-years-since]").forEach(function (el) {
    var parts = el.getAttribute("data-years-since").split("-").map(Number);
    var years = now.getFullYear() - parts[0] - (now.getMonth() + 1 < (parts[1] || 1) ? 1 : 0);
    if (years > 0) el.textContent = String(years);
  });
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(now.getFullYear());
  });

  /* ---------- Split headings into characters (Artista technique) ---------- */
  function splitChars(el) {
    if (el.getAttribute("data-split-done")) return;
    var plain = el.textContent.replace(/\s+/g, " ").trim();
    var visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    var ci = 0;

    function addWords(text, wrapperTag, wrapperClass) {
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { visual.appendChild(document.createTextNode(" ")); return; }
        var wrap = document.createElement("span");
        wrap.className = "word-wrap";
        var host = wrap;
        if (wrapperTag) {
          host = document.createElement(wrapperTag);
          if (wrapperClass) host.className = wrapperClass;
          wrap.appendChild(host);
        }
        Array.from(part).forEach(function (ch) {
          var c = document.createElement("span");
          c.className = "char";
          c.textContent = ch;
          c.style.setProperty("--ci", ci++);
          host.appendChild(c);
        });
        visual.appendChild(wrap);
      });
    }

    Array.from(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) addWords(node.textContent);
      else if (node.nodeType === 1 && node.tagName === "BR") visual.appendChild(document.createElement("br"));
      else if (node.nodeType === 1) addWords(node.textContent, node.tagName.toLowerCase(), node.className);
    });

    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = plain;
    el.textContent = "";
    el.appendChild(sr);
    el.appendChild(visual);
    el.setAttribute("data-split-done", "1");
  }

  if (motionOK) {
    doc.classList.add("motion-ok");
    window.__dpsMotion = true;
    document.querySelectorAll("[data-split]").forEach(splitChars);
  } else {
    doc.classList.remove("motion-ok");
  }

  /* ---------- Reveal on enter ---------- */
  if (motionOK) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll("[data-split], [data-reveal], [data-reveal-group]").forEach(function (el) {
      if (el.hasAttribute("data-split-now")) {
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); }); });
      } else {
        io.observe(el);
      }
    });
  }

  /* ---------- Lenis smooth scroll, synced with GSAP ---------- */
  if (!reduceMotion && typeof window.Lenis === "function") {
    try {
      lenis = new window.Lenis({
        duration: 1.1,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        syncTouch: false,
        autoRaf: !hasGsap
      });
      if (hasGsap) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        window.gsap.ticker.lagSmoothing(0);
      }
    } catch (e) { lenis = null; }
  }

  function headerOffset() {
    var h = parseFloat(getComputedStyle(doc).getPropertyValue("--header-h")) || 84;
    return h + 24;
  }
  function samePage(url) {
    var norm = function (p) { return p.replace(/index\.html$/, "").replace(/\.html$/, "").replace(/\/$/, ""); };
    return norm(url.pathname) === norm(location.pathname);
  }

  /* In-page anchors use Lenis when available */
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    if (!samePage(url)) return;
    var id = decodeURIComponent(url.hash.slice(1));
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    closeMenu(true);
    if (lenis) lenis.scrollTo(target, { offset: -headerOffset() });
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerOffset(), behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", "#" + id);
  });

  /* ---------- Header shadow via sentinel (no scroll listeners) ---------- */
  var header = document.querySelector(".site-header");
  var sentinel = document.querySelector("[data-header-sentinel]");
  if (header && sentinel && canObserve) {
    new IntersectionObserver(function (entries) {
      header.classList.toggle("is-scrolled", !entries[0].isIntersecting);
    }).observe(sentinel);
  }

  /* ---------- Services dropdown ---------- */
  document.querySelectorAll("[data-dropdown]").forEach(function (item) {
    var btn = item.querySelector(".nav__trigger");
    var timer = null;
    function open() { clearTimeout(timer); item.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
    function close() { clearTimeout(timer); item.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      if (item.classList.contains("is-open")) close(); else open();
    });
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      item.addEventListener("pointerenter", function () { clearTimeout(timer); timer = setTimeout(open, 70); });
      item.addEventListener("pointerleave", function () { clearTimeout(timer); timer = setTimeout(close, 220); });
    }
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && item.classList.contains("is-open")) { close(); btn.focus(); }
      if (e.key === "ArrowDown" && document.activeElement === btn) {
        e.preventDefault(); open();
        var first = item.querySelector(".dropdown a");
        if (first) first.focus();
      }
    });
    item.addEventListener("focusout", function (e) { if (!item.contains(e.relatedTarget)) close(); });
    document.addEventListener("click", function (e) { if (!item.contains(e.target)) close(); });
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  function openMenu() {
    if (!menu) return;
    document.body.classList.add("menu-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menu.removeAttribute("inert");
    menu.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    var first = menu.querySelector(".mobile-menu__close");
    if (first) setTimeout(function () { first.focus(); }, 60);
  }
  function closeMenu(silent) {
    if (!menu || !document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menu.setAttribute("inert", "");
    menu.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
    if (!silent) menuBtn.focus();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      if (document.body.classList.contains("menu-open")) closeMenu(); else openMenu();
    });
    menu.querySelectorAll("[data-menu-close]").forEach(function (b) { b.addEventListener("click", function () { closeMenu(); }); });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { closeMenu(true); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* ---------- Hero background video: always autoplays, no controls ----------
     Same approach as the full-bleed video on the Artista site: muted, inline, looping,
     played straight away, and played again on the first tap, click, key press or scroll
     and whenever the tab comes back into view. A watchdog restarts the video if it ever
     stalls while there is data to play. */
  var video = document.querySelector("[data-hero-video]");
  if (video) {
    var forcePlay = function () {
      try {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        video.setAttribute("webkit-playsinline", "");
        var p = video.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } catch (e) {}
    };
    forcePlay();
    ["pointerdown", "touchstart", "click", "keydown", "scroll", "wheel"].forEach(function (evt) {
      window.addEventListener(evt, function () { if (video.paused) forcePlay(); }, { once: true, passive: true });
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && video.paused) forcePlay(); });
    video.addEventListener("ended", function () { video.currentTime = 0; forcePlay(); });
    var lastTime = -1, stuck = 0;
    setInterval(function () {
      if (document.hidden) return;
      if (video.paused) { forcePlay(); return; }
      if (video.readyState >= 3 && video.currentTime === lastTime) {
        stuck++;
        if (stuck >= 3) { stuck = 0; try { video.load(); } catch (e) {} forcePlay(); }
      } else {
        stuck = 0;
        lastTime = video.currentTime;
      }
    }, 1500);
  }

  /* ---------- GSAP ScrollTrigger ---------- */
  if (motionOK && hasGsap) {
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);

    /* Checklist progress line fills as the steps scroll past */
    document.querySelectorAll(".steps").forEach(function (steps) {
      var fill = steps.querySelector(".steps__line span");
      if (!fill) return;
      gsap.to(fill, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: steps, start: "top 72%", end: "bottom 72%", scrub: 0.4 }
      });
    });

    /* Pinned hero (desktop): as the next section slides up over the video, the video
       blurs and dims and the hero text eases away. CSS pins the hero; this sets --cover. */
    var heroEl = document.querySelector(".hero-stack > .hero");
    var coverEl = document.querySelector(".hero-stack > .section");
    if (heroEl && coverEl) {
      var mmHero = gsap.matchMedia();
      mmHero.add("(min-width: 1024px)", function () {
        var st = ST.create({
          trigger: coverEl,
          start: "top bottom",
          end: function () { return "top " + (parseFloat(getComputedStyle(doc).getPropertyValue("--header-h")) || 84); },
          scrub: true,
          onUpdate: function (self) {
            var p = self.progress;
            heroEl.style.setProperty("--cover", p.toFixed(3));
            heroEl.classList.toggle("is-covering", p > 0.002);
            heroEl.classList.toggle("is-covered", p > 0.998);
          }
        });
        return function () {
          st.kill();
          heroEl.style.removeProperty("--cover");
          heroEl.classList.remove("is-covering", "is-covered");
        };
      });
    }

    /* Photos settle from a slight zoom as they enter */
    document.querySelectorAll("[data-zoom]").forEach(function (frame) {
      var img = frame.querySelector("img");
      if (!img) return;
      gsap.fromTo(img, { scale: 1.12 }, {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: frame, start: "top bottom", end: "center 45%", scrub: true }
      });
    });

    window.addEventListener("load", function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }
})();
