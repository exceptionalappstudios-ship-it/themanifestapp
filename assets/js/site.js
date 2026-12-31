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

  /* ---------- Smooth inertia scrolling (Lenis, self-hosted); native on touch and for reduced motion ---------- */
  if (window.Lenis && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    try {
      var lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
      var lenisRaf = function (time) { lenis.raf(time); window.requestAnimationFrame(lenisRaf); };
      window.requestAnimationFrame(lenisRaf);
      // In-page links glide to their section, stopping just under the sticky header
      document.addEventListener("click", function (e) {
        var a = e.target.closest ? e.target.closest("a[href^='#']") : null;
        if (!a || a.getAttribute("href").length < 2) return;
        var target = document.getElementById(a.getAttribute("href").slice(1));
        if (!target) return;
        e.preventDefault();
        var y = target.getBoundingClientRect().top + window.scrollY - 84;
        lenis.scrollTo(Math.max(0, y), { duration: 1.25 });
        if (window.history && window.history.pushState) window.history.pushState(null, "", a.getAttribute("href"));
      });
    } catch (err) { /* fall back to native scrolling */ }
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

  /* ---------- Click-to-load YouTube (privacy-enhanced, nothing loads until pressed) ----------
     Each embed gets its own Pause/Play and Close buttons under the card (YouTube's own controls can be
     tiny in a narrow portrait player), auto-pauses when it scrolls out of view, and pauses the others
     when it starts. Commands go over postMessage to the player; no YouTube script is loaded. */
  var YT_ORIGIN = "https://www.youtube-nocookie.com";
  var players = [];
  var ytCmd = function (p, func) {
    if (p.video) { // self-hosted <video>: drive it directly
      if (func === "pauseVideo" || func === "stopVideo") p.video.pause();
      else if (func === "playVideo") { var pr = p.video.play(); if (pr && pr.catch) pr.catch(function () {}); }
      return;
    }
    try { p.iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: [] }), YT_ORIGIN); } catch (e) { /* not loaded yet */ }
  };
  var setState = function (p, state) {
    p.state = state;
    setPauseLabel(p);
    if (state === 1) players.forEach(function (o) { if (o !== p && (o.state === 1 || o.state === 3)) ytCmd(o, "pauseVideo"); });
  };
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var setPauseLabel = function (p) {
    var playing = p.state === 1;
    if (playing) p.pauseBtn.hidden = false; // shown once the player has really started (touch devices need YouTube's own first tap)
    p.pauseBtn.setAttribute("aria-pressed", String(playing));
    p.pauseText.textContent = playing ? "Pause" : "Play";
    p.pauseBtn.setAttribute("aria-label", playing ? "Pause video" : "Play video");
    p.pauseIcon.setAttribute("d", playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z");
  };
  var makeCtlButton = function (label, iconPath) {
    var b = document.createElement("button");
    b.type = "button";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", iconPath); path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
    var text = document.createElement("span"); text.textContent = label;
    b.setAttribute("aria-label", label);
    b.appendChild(svg); b.appendChild(text);
    return { btn: b, icon: path, text: text };
  };
  window.addEventListener("message", function (e) {
    if (e.origin !== YT_ORIGIN || typeof e.data !== "string") return;
    var data; try { data = JSON.parse(e.data); } catch (err) { return; }
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      if (e.source !== p.iframe.contentWindow) continue;
      if (data.event === "onReady") { p.ready = true; if (finePointer) ytCmd(p, "playVideo"); }
      if (data.event === "infoDelivery" && data.info && typeof data.info.playerState === "number") setState(p, data.info.playerState);
    }
  });
  var viewWatcher = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      players.forEach(function (p) {
        if (p.wrap === en.target && !en.isIntersecting && (p.state === 1 || p.state === 3)) ytCmd(p, "pauseVideo");
      });
    });
  }, { threshold: 0.25 }) : null;
  var ownVideo = /^\/assets\/video\/[A-Za-z0-9_-]+\.mp4$/; // only files served from this site
  document.querySelectorAll(".video-card[data-video-id], .video-card[data-video-src]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-video-id") || "";
      var src = btn.getAttribute("data-video-src") || "";
      var media, video = null, iframe = null;
      if (src) {
        if (!ownVideo.test(src)) return;
        var small = btn.getAttribute("data-video-src-small") || "";
        if (small && ownVideo.test(small) && window.matchMedia("(max-width: 940px)").matches) src = small;
        video = document.createElement("video");
        video.src = src;
        video.controls = true; video.playsInline = true; video.preload = "auto";
        video.setAttribute("playsinline", ""); video.setAttribute("controlslist", "nodownload");
        var posterImg = btn.querySelector("img");
        if (posterImg && posterImg.currentSrc) video.poster = posterImg.currentSrc;
        video.setAttribute("aria-label", btn.getAttribute("data-video-title") || "The Manifest App video");
        media = video;
      } else {
        if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return; // only well-formed YouTube IDs
        iframe = document.createElement("iframe");
        iframe.src = YT_ORIGIN + "/embed/" + id + "?rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=" + encodeURIComponent(window.location.origin);
        iframe.title = btn.getAttribute("data-video-title") || "The Manifest App video";
        iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.setAttribute("allowfullscreen", "");
        media = iframe;
      }
      var wrap = document.createElement("div");
      wrap.className = btn.className + " is-playing";
      wrap.appendChild(media);
      var ctl = document.createElement("div");
      ctl.className = "video-ctl" + (btn.classList.contains("video-card--hero") ? " video-ctl--dark" : "");
      ctl.setAttribute("aria-label", "Video controls");
      var pause = makeCtlButton("Play", "M8 5v14l11-7z");
      var close = makeCtlButton("Close", "M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z");
      ctl.appendChild(pause.btn); ctl.appendChild(close.btn);
      var p = { iframe: iframe, video: video, wrap: wrap, ctl: ctl, state: -1, ready: false, pauseBtn: pause.btn, pauseIcon: pause.icon, pauseText: pause.text };
      pause.btn.hidden = true;
      players.push(p);
      if (video) {
        video.addEventListener("playing", function () { setState(p, 1); });
        video.addEventListener("pause", function () { setState(p, 2); });
        video.addEventListener("ended", function () { setState(p, 0); });
        video.addEventListener("waiting", function () { setState(p, 3); });
        var started = video.play(); if (started && started.catch) started.catch(function () {}); // the click is the user gesture
      } else {
        iframe.addEventListener("load", function () {
          try { iframe.contentWindow.postMessage(JSON.stringify({ event: "listening", id: players.indexOf(p) + 1 }), YT_ORIGIN); } catch (e) { /* ignore */ }
        });
      }
      pause.btn.addEventListener("click", function () { ytCmd(p, p.state === 1 ? "pauseVideo" : "playVideo"); });
      close.btn.addEventListener("click", function () {
        ytCmd(p, "stopVideo");
        if (viewWatcher) viewWatcher.unobserve(wrap);
        players.splice(players.indexOf(p), 1);
        ctl.remove();
        wrap.replaceWith(btn);
        var art = btn.closest(".hero-art"); if (art) art.classList.remove("is-watching");
        btn.focus();
      });
      btn.replaceWith(wrap);
      wrap.insertAdjacentElement("afterend", ctl);
      var art = wrap.closest(".hero-art"); if (art) art.classList.add("is-watching");
      if (viewWatcher) viewWatcher.observe(wrap);
      media.focus();
    });
  });

  /* ---------- Store screenshot strip: drifts on its own, stops the moment you touch or scroll it ---------- */
  var strip = document.querySelector(".screens-viewport");
  if (strip && !reduceMotion && strip.querySelectorAll(".screens-track").length > 1) {
    var stripHold = 0, stripLast = null, stripHover = false;
    var stripSpeed = window.matchMedia("(max-width: 640px)").matches ? 34 : 42; // px per second
    var hold = function (ms) { stripHold = Math.max(stripHold, Date.now() + ms); };
    var stripStep = function (t) {
      var half = strip.scrollWidth / 2;
      if (half > 0) {
        if (stripLast !== null && !stripHover && Date.now() > stripHold && document.visibilityState === "visible") {
          strip.scrollLeft += stripSpeed * Math.min(0.05, (t - stripLast) / 1000);
        }
        if (strip.scrollLeft >= half) strip.scrollLeft -= half;        // seamless loop, both directions
        else if (strip.scrollLeft < 1 && Date.now() > stripHold) strip.scrollLeft += half;
      }
      stripLast = t;
      window.requestAnimationFrame(stripStep);
    };
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach(function (ev) { strip.addEventListener(ev, function () { hold(6000); }, { passive: true }); });
    ["touchend", "pointerup"].forEach(function (ev) { strip.addEventListener(ev, function () { hold(6000); }, { passive: true }); });
    strip.addEventListener("mouseenter", function () { stripHover = true; });
    strip.addEventListener("mouseleave", function () { stripHover = false; });
    strip.addEventListener("focusin", function () { stripHover = true; });
    strip.addEventListener("focusout", function () { stripHover = false; });
    window.requestAnimationFrame(stripStep);
  }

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
