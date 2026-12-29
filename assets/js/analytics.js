/* The Manifest App: optional Google Analytics 4.
   Loads only when <meta name="ga4-id" content="G-XXXXXXX"> is set, and never when the
   visitor has asked not to be tracked (Do Not Track or Global Privacy Control).
   Tracks the handful of actions that matter: store clicks, the online session,
   starter-kit downloads, blog clicks and video plays. */
(function () {
  "use strict";

  var meta = document.querySelector('meta[name="ga4-id"]');
  var id = meta ? (meta.getAttribute("content") || "").trim() : "";
  if (!/^G-[A-Z0-9]{4,14}$/.test(id)) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted"
  });
  gtag("js", new Date());
  gtag("config", id, { anonymize_ip: true, allow_google_signals: false });

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(s);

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

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var store = storeOf(href);
    var device = /Android/i.test(navigator.userAgent) ? "android" : (/iPhone|iPad|iPod/i.test(navigator.userAgent) ? "ios" : "desktop");
    if (store) {
      gtag("event", "store_click", { store: store, placement: placementOf(a), device: device, link_url: href.split("?")[0] });
    } else if (/\.pdf($|\?)/i.test(href)) {
      gtag("event", "kit_download", { placement: placementOf(a), file_name: href.split("/").pop() });
    } else if (href.indexOf("thelawofattractionapp.com") !== -1) {
      gtag("event", "blog_click", { placement: placementOf(a), link_url: href });
    }
  }, true);

  document.addEventListener("click", function (e) {
    if (e.target.closest(".video-card[data-video-id]")) gtag("event", "video_play", { placement: "video" });
  }, true);

  /* Pages may announce their own milestones: document.dispatchEvent(new CustomEvent("manifest:track", {detail: {name, params}})) */
  document.addEventListener("manifest:track", function (e) {
    var d = e.detail || {};
    if (typeof d.name === "string" && /^[a-z_]{3,40}$/.test(d.name)) gtag("event", d.name, d.params || {});
  });
})();
