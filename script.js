(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Responsive video source selection ---------- */
  var isSmall = window.matchMedia("(max-width: 820px)").matches;
  var isSlow = navigator.connection && (navigator.connection.saveData ||
    /2g/.test(navigator.connection.effectiveType || ""));

  var videos = Array.prototype.slice.call(document.querySelectorAll(".js-bg-video"));

  function sourceFor(v) {
    return isSmall ? v.dataset.mobile : v.dataset.desktop;
  }

  videos.forEach(function (v) {
    if (isSlow) return; // stay on poster only for very constrained connections
    var src = sourceFor(v);
    if (src && !v.dataset.assigned) {
      v.src = src;
      v.dataset.assigned = "1";
    }
  });

  /* ---------- Play only videos near the viewport; pause the rest ---------- */
  var mediaObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var v = entry.target;
      if (entry.isIntersecting) {
        if (v.dataset.assigned && v.paused) {
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* autoplay blocked; poster remains */ });
        }
      } else {
        if (!v.paused) v.pause();
      }
    });
  }, { rootMargin: "60% 0px 60% 0px", threshold: 0.01 });

  videos.forEach(function (v) { mediaObserver.observe(v); });

  /* Resume playback on first user interaction if autoplay was blocked */
  function resumeBlocked() {
    videos.forEach(function (v) {
      if (v.paused && v.dataset.assigned) v.play().catch(function () {});
    });
    window.removeEventListener("touchstart", resumeBlocked);
    window.removeEventListener("click", resumeBlocked);
  }
  window.addEventListener("touchstart", resumeBlocked, { passive: true, once: true });
  window.addEventListener("click", resumeBlocked, { once: true });

  /* ---------- Scroll reveal ---------- */
  var revealTargets = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });
  revealTargets.forEach(function (t) { revealObserver.observe(t); });

  /* ---------- Nav scroll state ---------- */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    if (window.scrollY > 40) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
    updateKeylight();
  };
  window.addEventListener("scroll", throttle(onScroll, 60), { passive: true });

  /* ---------- Mobile nav ---------- */
  var toggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("navMobile");
  toggle.addEventListener("click", function () {
    var open = mobileMenu.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  Array.prototype.slice.call(document.querySelectorAll("[data-nav-mobile]")).forEach(function (a) {
    a.addEventListener("click", function () {
      mobileMenu.classList.remove("is-open");
      toggle.classList.remove("is-open");
      document.body.style.overflow = "";
    });
  });

  /* ---------- Active nav link on scroll ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var id = "#" + entry.target.id;
      var link = navLinks.find(function (a) { return a.getAttribute("href") === id; });
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(function (l) { l.classList.remove("is-active"); });
        link.classList.add("is-active");
      }
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  sections.forEach(function (s) { sectionObserver.observe(s); });

  /* ---------- Key-light scroll progress (signature element) ---------- */
  var keylightFill = document.getElementById("keylightFill");
  function updateKeylight() {
    var doc = document.documentElement;
    var scrolled = doc.scrollTop;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? Math.min(100, (scrolled / max) * 100) : 0;
    if (keylightFill) keylightFill.style.height = pct + "%";
  }
  updateKeylight();

  /* ---------- utils ---------- */
  function throttle(fn, wait) {
    var last = 0, timeout = null;
    return function () {
      var now = Date.now();
      var args = arguments, ctx = this;
      if (now - last >= wait) {
        last = now;
        fn.apply(ctx, args);
      } else {
        clearTimeout(timeout);
        timeout = setTimeout(function () { last = Date.now(); fn.apply(ctx, args); }, wait - (now - last));
      }
    };
  }

  /* ---------- Register service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
