/* The Manifest App: Google Tag Manager / Google Analytics 4.
   Reads two optional meta tags in the page head:
     <meta name="gtm-id" content="GTM-XXXXXXX">   Google Tag Manager container (preferred)
     <meta name="ga4-id" content="G-XXXXXXXXXX">  direct GA4, used only when no GTM id is set
   Nothing loads when both are empty, or when the visitor has asked not to be tracked
   (Do Not Track or Global Privacy Control).
   Pushes the actions that matter to the dataLayer: store clicks, completed online
   sessions, starter-kit downloads, blog clicks and video plays. */
(function () {
  "use strict";

  function metaValue(name) {
    var m = document.querySelector('meta[name="' + name + '"]');
    return m ? (m.getAttribute("content") || "").trim() : "";
  }
  var gtmId = metaValue("gtm-id");
  var ga4Id = metaValue("ga4-id");
  var useGtm = /^GTM-[A-Z0-9]{4,12}$/.test(gtmId);
  var useGa4 = !useGtm && /^G-[A-Z0-9]{4,14}$/.test(ga4Id);
  if (!useGtm && !useGa4) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag("js", new Date());

  var s = document.createElement("script");
  s.async = true;
  if (useGtm) {
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(gtmId);
  } else {
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted"
    });
    gtag("config", ga4Id, { anonymize_ip: true, allow_google_signals: false });
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4Id);
  }
  var inject = function () { document.head.appendChild(s); };
  if (document.readyState === "complete") { inject(); }
  else { window.addEventListener("load", function () { setTimeout(inject, 1200); }); }

  /* One event API for both modes. With GTM the event lands as a dataLayer object
     ({event: "store_click", store: ...}) so a Custom Event trigger can pick it up. */
  function track(name, params) {
    if (useGtm) {
      var row = { event: name };
      Object.keys(params || {}).forEach(function (k) { row[k] = params[k]; });
      window.dataLayer.push(row);
    } else {
      gtag("event", name, params || {});
    }
  }

  function placementOf(el) {
    var p = el.closest("[data-placement]");
    if (p) return p.getAttribute("data-placement") || "";
    var sec = el.closest("section, aside, header, footer, main");
    if (!sec) return "page";
    return sec.id || (sec.className || "").split(" ")[0] || sec.tagName.toLowerCase();
  }

  function storeOf(href) {
    if (href.indexOf("apps.apple.com") !== -1) return "app_store";
    if (href.indexOf("play.google.com") !== -1) return "google_play";
    return "";
  }

  var device = /Android/i.test(navigator.userAgent) ? "android" : (/iPhone|iPad|iPod/i.test(navigator.userAgent) ? "ios" : "desktop");

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var store = storeOf(href);
    if (store) {
      track("store_click", { store: store, placement: placementOf(a), device: device, link_url: href.split("?")[0] });
    } else if (/\.pdf($|\?)/i.test(href)) {
      track("kit_download", { placement: placementOf(a), file_name: href.split("/").pop() });
    } else if (href.indexOf("thelawofattractionapp.com") !== -1) {
      track("blog_click", { placement: placementOf(a), link_url: href });
    }
  }, true);

  document.addEventListener("click", function (e) {
    if (e.target.closest(".video-card[data-video-id]")) track("video_play", { placement: "video" });
  }, true);

  /* Pages may announce their own milestones: document.dispatchEvent(new CustomEvent("manifest:track", {detail: {name, params}})) */
  document.addEventListener("manifest:track", function (e) {
    var d = e.detail || {};
    if (typeof d.name === "string" && /^[a-z_]{3,40}$/.test(d.name)) track(d.name, d.params || {});
  });
})();
