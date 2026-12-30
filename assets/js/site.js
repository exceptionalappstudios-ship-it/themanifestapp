/* The Manifest App: small progressive enhancements. No dependencies, no trackers. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.remove("no-js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- WebMCP tools for in-browser agents (no-op where the API is absent) ---------- */
  try {
    var mc = navigator.modelContext;
    if (mc && typeof mc.registerTool === "function") {
      mc.registerTool({
        name: "start_manifestation_session",
        description: "Start the free five-minute manifestation session on themanifestapp.com with the user's goal filled in. Opens the online session page; the goal is kept only in the user's browser.",
        inputSchema: { type: "object", properties: { goal: { type: "string", description: "The user's goal in the present tense, with a date, up to 280 characters" } }, required: ["goal"] },
        execute: function (input) {
          var g = String(input && input.goal ? input.goal : "").slice(0, 280);
          window.location.href = "/manifest-online/" + (g ? "?goal=" + encodeURIComponent(g) : "");
          return { content: [{ type: "text", text: "Opening the online manifestation session" + (g ? " with the goal: " + g : "") + "." }] };
        }
      });
      mc.registerTool({
        name: "get_manifest_app_links",
        description: "Return the official App Store and Google Play links for the free Manifest law of attraction app, plus the free online session and the starter kit PDF.",
        inputSchema: { type: "object", properties: {} },
        execute: function () {
          return { content: [{ type: "text", text: JSON.stringify({
            ios: "https://apps.apple.com/us/app/manifest-law-of-attraction-app/id1542250872",
            android: "https://play.google.com/store/apps/details?id=justimaginestudio.com.mindset_achieveyourgoals",
            online_session: "https://themanifestapp.com/manifest-online/",
            starter_kit_pdf: "https://themanifestapp.com/assets/guides/manifestation-starter-kit.pdf",
            price: "Free, optional Pro upgrade"
          }) }] };
        }
      });
    }
  } catch (err) { /* agents are optional */ }

  /* ---------- Parallax: a few decorative elements drift with scroll (desktop, transforms only) ---------- */
  var plx = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var plxProg = Array.prototype.slice.call(document.querySelectorAll("[data-plx-progress]"));
  if ((plx.length || plxProg.length) && !reduceMotion && window.matchMedia("(min-width: 761px) and (hover: hover)").matches) {
    var plxTick = false;
    var plxUpdate = function () {
      plxTick = false;
      var vh = window.innerHeight;
      var refRects = {};
      plx.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var f = parseFloat(el.getAttribute("data-parallax")) || 0;
        var refSel = el.getAttribute("data-plx-ref");
        if (refSel) {
          if (!refRects[refSel]) { var refEl = document.querySelector(refSel); refRects[refSel] = refEl ? refEl.getBoundingClientRect() : r; }
          r = refRects[refSel];
        }
        var y = (r.top + r.height / 2 - vh / 2) * -f;
        el.style.setProperty("--py", y.toFixed(1) + "px");
      });
      plxProg.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = (vh * 0.95 - r.top) / (vh * 0.55);
        p = p < 0 ? 0 : p > 1 ? 1 : p;
        el.style.setProperty("--p", p.toFixed(3));
      });
    };
    var plxRequest = function () { if (!plxTick) { plxTick = true; window.requestAnimationFrame(plxUpdate); } };
    window.addEventListener("scroll", plxRequest, { passive: true });
    window.addEventListener("resize", plxRequest, { passive: true });
    plxUpdate();
  }

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var scrolled = null;
    var onScroll = function () {
      var next = window.scrollY > 8;
      if (next === scrolled) { return; }
      scrolled = next;
      window.requestAnimationFrame(function () { header.classList.toggle("is-scrolled", next); });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Click-to-load YouTube (privacy-enhanced, nothing loads until pressed) ---------- */
  document.querySelectorAll(".video-card[data-video-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-video-id") || "";
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return; // only well-formed YouTube IDs
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&modestbranding=1&playsinline=1";
      iframe.title = btn.getAttribute("data-video-title") || "The Manifest App video";
      iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.setAttribute("allowfullscreen", "");
      var wrap = document.createElement("div");
      wrap.className = btn.className + " is-playing";
      wrap.appendChild(iframe);
      btn.replaceWith(wrap);
      iframe.focus();
    });
  });

  /* ---------- FAQ tabs (WAI-ARIA tabs pattern) ---------- */
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  }

  /* ---------- Reviews marquee ---------- */
  var marquee = document.getElementById("reviews-marquee");
  if (marquee) {
    var track = marquee.querySelector(".marquee-track");
    var group = marquee.querySelector(".marquee-group");
    if (track && group) {
      var clone = group.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("a, button").forEach(function (el) { el.tabIndex = -1; });
      track.appendChild(clone);
    }
    var btn = document.getElementById("marquee-toggle");
    if (btn) {
      if (reduceMotion) {
        btn.hidden = true;
      } else {
        btn.addEventListener("click", function () {
          var paused = marquee.classList.toggle("is-paused");
          btn.setAttribute("aria-pressed", String(paused));
          btn.querySelector(".pill-label").textContent = paused ? "Play" : "Pause";
          btn.querySelector(".pill-ico").textContent = paused ? "▶" : "❚❚";
        });
      }
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

/* ---------- Typing animation for the sample goal ---------- */
(function () {
  "use strict";
  var els = document.querySelectorAll("[data-type]");
  if (!els.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var typeInto = function (el) {
    var full = el.getAttribute("data-type") || "";
    var i = 0, timer = null;
    var tick = function () {
      i += 1;
      el.textContent = full.slice(0, i);
      if (i < full.length) {
        var ch = full.charAt(i - 1);
        timer = setTimeout(tick, ch === " " ? 90 : (ch === "," || ch === "." ? 260 : 55));
      } else {
        timer = setTimeout(function () { i = 0; el.textContent = ""; timer = setTimeout(tick, 500); }, 4200);
      }
    };
    el.textContent = "";
    timer = setTimeout(tick, 400);
    return function () { clearTimeout(timer); };
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { typeInto(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(typeInto);
  }
})();

/* ---------- Count-up numbers ---------- */
(function () {
  "use strict";
  var els = document.querySelectorAll("[data-count]");
  if (!els.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmt = function (v, d) { return d ? v.toFixed(d) : Math.round(v).toLocaleString("en-US"); };
  var run = function (el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (reduce) { el.textContent = fmt(target, dec); return; }
    var start = null, dur = 1800;
    var step = function (t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, dec);
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(run);
  }
})();

/* ---------- Mobile install bar: one button, the right store for this phone ---------- */
(function () {
  "use strict";
  if (!window.matchMedia("(max-width: 760px)").matches) return;
  var appStore = document.querySelector('a[href*="apps.apple.com"]');
  var play = document.querySelector('a[href*="play.google.com"]');
  if (!appStore || !play) return;
  var dismissed = false;
  try { dismissed = window.sessionStorage.getItem("install-bar") === "off"; } catch (err) { /* storage blocked */ }
  if (dismissed) return;

  var ua = navigator.userAgent;
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua);
  var href = isAndroid ? play.getAttribute("href") : (isIOS ? appStore.getAttribute("href") : (document.getElementById("download") ? "#download" : "/#download"));
  var label = isAndroid ? "Free on Google Play" : (isIOS ? "Free on the App Store" : "Get the free app");

  var bar = document.createElement("div");
  bar.className = "install-bar";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Get the app");
  bar.setAttribute("data-placement", "install_bar");
  bar.hidden = true;

  var icon = document.createElement("img");
  icon.src = "/assets/img/app-icon-112.webp"; icon.alt = ""; icon.width = 40; icon.height = 40; icon.loading = "lazy";

  var text = document.createElement("div");
  text.className = "install-bar__text";
  var strong = document.createElement("strong"); strong.textContent = "Manifest";
  var small = document.createElement("span"); small.textContent = "4.6★ · 1M+";
  text.appendChild(strong); text.appendChild(small);

  var link = document.createElement("a");
  link.className = "btn btn--sm install-bar__btn";
  link.href = href;
  link.textContent = label;
  if (isAndroid || isIOS) { link.target = "_blank"; link.rel = "noopener noreferrer"; }

  var close = document.createElement("button");
  close.type = "button"; close.className = "install-bar__close"; close.setAttribute("aria-label", "Hide this bar");
  close.textContent = "×";
  close.addEventListener("click", function () {
    bar.hidden = true; document.body.classList.remove("has-install-bar");
    try { window.sessionStorage.setItem("install-bar", "off"); } catch (err) { /* ignore */ }
  });

  bar.appendChild(icon); bar.appendChild(text); bar.appendChild(link); bar.appendChild(close);
  document.body.appendChild(bar);

  var targets = document.querySelectorAll(".store-badges");
  var badgesInView = function () {
    return Array.prototype.some.call(targets, function (t) {
      var r = t.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight - 70;
    });
  };
  var shown = null;
  var ticking = false;
  var show = function () {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var on = window.scrollY > 420 && !badgesInView();
      if (on === shown) { return; }
      shown = on;
      bar.hidden = !on;
      document.body.classList.toggle("has-install-bar", on);
    });
  };
  window.addEventListener("scroll", show, { passive: true });
  show();
})();
