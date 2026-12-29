/* Manifest online: a free in-browser manifestation session.
   Everything stays in this browser (localStorage). Nothing is sent anywhere.
   User text is only ever written with textContent / value, never as HTML. */
(function () {
  "use strict";

  var root = document.getElementById("mo-tool");
  if (!root) return;
  root.hidden = false;
  var fallback = document.getElementById("mo-fallback");
  if (fallback) fallback.hidden = true;

  var KEY = "manifest-online-v1";
  var MAX_LEN = 280;
  var SUGGESTIONS = [
    "I am worthy of all the good things coming my way.",
    "Money flows to me easily and often.",
    "Every day I grow closer to my goals.",
    "I attract loving, joyful relationships.",
    "My body is healthy and full of energy.",
    "I believe in myself and my abilities.",
    "Opportunities find me and I am ready for them.",
    "I am grateful for everything I have in my life.",
    "I live my dream life with ease and grace.",
    "I am calm, focused and confident."
  ];

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || "{}");
      return {
        goal: typeof d.goal === "string" ? d.goal.slice(0, MAX_LEN) : "",
        affirmations: Array.isArray(d.affirmations) ? d.affirmations.slice(0, 3).map(function (a) { return String(a).slice(0, MAX_LEN); }) : [],
        sessions: d.sessions && typeof d.sessions === "object" ? d.sessions : {},
        photo: typeof d.photo === "string" && d.photo.indexOf("data:image/jpeg;base64,") === 0 ? d.photo : ""
      };
    } catch (e) {
      return { goal: "", affirmations: [], sessions: {}, photo: "" };
    }
  }
  var state = load();
  var storageOk = true;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { storageOk = false; }
  }

  function dayKey(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function streak() {
    var d = new Date(), n = 0;
    if (!state.sessions[dayKey(d)]) d.setDate(d.getDate() - 1); // streak still alive if yesterday was done
    while (state.sessions[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ---------- Step navigation ---------- */
  var steps = Array.prototype.slice.call(root.querySelectorAll(".mo-step"));
  var dots = Array.prototype.slice.call(root.querySelectorAll(".mo-progress li"));
  var current = 0;
  function show(i, quiet) {
    current = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function (s, k) { s.hidden = k !== current; });
    dots.forEach(function (d, k) {
      d.classList.toggle("is-done", k < current);
      d.classList.toggle("is-current", k === current);
      if (k === current) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
    var h = steps[current].querySelector("h3");
    if (h && !quiet) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    if (current === 2) renderVisualize();
    if (current === 3) { renderStreak(); renderCard(); }
    if (current !== 2) stopMusic();
  }
  root.addEventListener("click", function (e) {
    var next = e.target.closest("[data-next]");
    var back = e.target.closest("[data-back]");
    if (next) { if (validate(current)) show(current + 1); }
    else if (back) show(current - 1);
  });

  /* ---------- Step 1: goal ---------- */
  var goal = document.getElementById("mo-goal");
  var goalErr = document.getElementById("mo-goal-error");
  try {
    var qGoal = new URLSearchParams(window.location.search).get("goal");
    if (qGoal && qGoal.trim()) {
      state.goal = qGoal.trim().slice(0, MAX_LEN);
      save();
      window.history.replaceState(null, "", window.location.pathname);
    }
  } catch (e) { /* ignore */ }
  goal.value = state.goal;
  goal.addEventListener("input", function () {
    state.goal = goal.value.slice(0, MAX_LEN);
    goalErr.hidden = true;
    goal.removeAttribute("aria-invalid");
    save();
  });
  function validate(i) {
    if (i === 0 && !goal.value.trim()) {
      goalErr.hidden = false;
      goal.setAttribute("aria-invalid", "true");
      goal.focus();
      return false;
    }
    return true;
  }

  /* ---------- Step 2: affirmations ---------- */
  var affInputs = Array.prototype.slice.call(root.querySelectorAll(".mo-aff"));
  affInputs.forEach(function (inp, i) {
    inp.value = state.affirmations[i] || "";
    inp.addEventListener("input", function () {
      state.affirmations[i] = inp.value.slice(0, MAX_LEN);
      save();
    });
  });
  var sugIndex = 0;
  document.getElementById("mo-suggest").addEventListener("click", function () {
    var target = affInputs.filter(function (i) { return !i.value.trim(); })[0] || affInputs[affInputs.length - 1];
    var used = affInputs.map(function (i) { return i.value; });
    var tries = 0;
    while (used.indexOf(SUGGESTIONS[sugIndex % SUGGESTIONS.length]) !== -1 && tries < SUGGESTIONS.length) { sugIndex++; tries++; }
    target.value = SUGGESTIONS[sugIndex % SUGGESTIONS.length];
    sugIndex++;
    target.dispatchEvent(new Event("input"));
  });

  /* ---------- Step 3: visualize ---------- */
  var visGoal = document.getElementById("mo-vis-goal");
  var visAffs = document.getElementById("mo-vis-affs");
  var timerBtn = document.getElementById("mo-timer-start");
  var timerText = document.getElementById("mo-timer-text");
  var timerLive = document.getElementById("mo-timer-live");
  var ring = document.getElementById("mo-ring");
  var prompt = document.getElementById("mo-prompt");
  var PROMPTS = [
    "Close your eyes and breathe slowly.",
    "Picture your goal as already yours. Where are you?",
    "Who is with you? What do you see and hear?",
    "Notice how it feels. Let the feeling grow.",
    "What is most likely to get in your way?",
    "Decide on one small step you will take today."
  ];
  var timer = null, left = 60;

  function renderVisualize() {
    visPhotoWrap.hidden = !state.photo;
    if (state.photo) visImg.src = state.photo;
    visGoal.textContent = state.goal || "Your goal";
    while (visAffs.firstChild) visAffs.removeChild(visAffs.firstChild);
    state.affirmations.filter(function (a) { return a && a.trim(); }).forEach(function (a) {
      var li = document.createElement("li");
      li.textContent = a;
      visAffs.appendChild(li);
    });
  }
  function tick() {
    left--;
    timerText.textContent = left + "s";
    ring.style.setProperty("--p", String((60 - left) / 60));
    prompt.textContent = PROMPTS[Math.min(PROMPTS.length - 1, Math.floor((60 - left) / 10))];
    if (left % 10 === 0 && left > 0) timerLive.textContent = left + " seconds left. " + prompt.textContent;
    if (left <= 0) {
      clearInterval(timer); timer = null;
      timerText.textContent = "Done";
      timerLive.textContent = "Visualization complete.";
      timerBtn.textContent = "Start again";
      root.querySelector(".mo-step[data-step='3'] [data-next]").focus();
    }
  }
  timerBtn.addEventListener("click", function () {
    if (timer) { clearInterval(timer); timer = null; timerBtn.textContent = "Resume"; return; }
    if (left <= 0) left = 60;
    timerBtn.textContent = "Pause";
    prompt.textContent = PROMPTS[Math.min(PROMPTS.length - 1, Math.floor((60 - left) / 10))];
    timerLive.textContent = "Visualization started. " + prompt.textContent;
    timer = setInterval(tick, 1000);
  });

  /* ---------- Step 4: log + streak ---------- */
  var moods = Array.prototype.slice.call(root.querySelectorAll(".mo-mood"));
  var chosenMood = "";
  moods.forEach(function (b) {
    b.addEventListener("click", function () {
      chosenMood = b.getAttribute("data-mood");
      moods.forEach(function (m) { m.setAttribute("aria-pressed", String(m === b)); });
    });
  });
  var streakNum = document.getElementById("mo-streak");
  var streakNote = document.getElementById("mo-streak-note");
  var week = document.getElementById("mo-week");
  var doneMsg = document.getElementById("mo-done");
  function renderStreak() {
    var n = streak();
    streakNum.textContent = String(n);
    streakNote.textContent = n === 1 ? "day in a row" : "days in a row";
    while (week.firstChild) week.removeChild(week.firstChild);
    var d = new Date(); d.setDate(d.getDate() - 6);
    for (var i = 0; i < 7; i++) {
      var li = document.createElement("li");
      var k = dayKey(d);
      li.textContent = d.toLocaleDateString(undefined, { weekday: "narrow" });
      if (state.sessions[k]) li.className = "is-done";
      li.setAttribute("aria-label", d.toLocaleDateString(undefined, { weekday: "long" }) + (state.sessions[k] ? ": practised" : ": not practised"));
      week.appendChild(li);
      d.setDate(d.getDate() + 1);
    }
  }
  document.getElementById("mo-complete").addEventListener("click", function () {
    state.sessions[dayKey(new Date())] = { mood: chosenMood || "" };
    // keep the last 400 days only
    var keys = Object.keys(state.sessions).sort();
    while (keys.length > 400) delete state.sessions[keys.shift()];
    save();
    renderStreak();
    document.dispatchEvent(new CustomEvent("manifest:track", { detail: { name: "online_session_complete", params: { mood: chosenMood || "none" } } }));
    doneMsg.hidden = false;
    doneMsg.textContent = storageOk
      ? "Session saved. Come back tomorrow to keep your streak going."
      : "Session complete. Your browser blocked saving, so the streak won't be kept.";
    doneMsg.focus();
  });

  document.getElementById("mo-clear").addEventListener("click", function () {
    if (!window.confirm("Delete your goal, affirmations and streak from this browser?")) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    state = { goal: "", affirmations: [], sessions: {}, photo: "" };
    goal.value = "";
    affInputs.forEach(function (i) { i.value = ""; });
    doneMsg.hidden = true;
    renderPhoto();
    show(0);
  });


  /* ---------- Picture of the goal (stays in this browser) ---------- */
  var photoInput = document.getElementById("mo-photo-input");
  var photoThumb = document.getElementById("mo-photo-thumb");
  var photoLabel = document.getElementById("mo-photo-label");
  var photoRemove = document.getElementById("mo-photo-remove");
  var photoErr = document.getElementById("mo-photo-error");
  var visPhotoWrap = document.getElementById("mo-vis-photo");
  var visImg = document.getElementById("mo-vis-img");
  var PHOTO_MAX = 1280;

  function renderPhoto() {
    var has = !!state.photo;
    photoThumb.hidden = !has;
    if (has) photoThumb.src = state.photo; else photoThumb.removeAttribute("src");
    photoRemove.hidden = !has;
    photoLabel.textContent = has ? "Change picture" : "Choose a picture";
  }
  function showPhotoError(msg) { photoErr.textContent = msg; photoErr.hidden = !msg; }
  photoInput.addEventListener("change", function () {
    var file = photoInput.files && photoInput.files[0];
    if (!file) return;
    showPhotoError("");
    if (file.type.indexOf("image/") !== 0) { showPhotoError("Please choose an image file (JPG, PNG, HEIC or WebP)."); return; }
    if (file.size > 25 * 1024 * 1024) { showPhotoError("That picture is over 25 MB. Please choose a smaller one."); return; }
    var reader = new FileReader();
    var img = new Image();
    reader.onerror = function () { showPhotoError("That file could not be read. Try a JPG or PNG."); };
    reader.onload = function () { img.src = String(reader.result); };
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight;
      var s = Math.min(1, PHOTO_MAX / Math.max(w, h));
      var cv = document.createElement("canvas");
      cv.width = Math.round(w * s); cv.height = Math.round(h * s);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      state.photo = cv.toDataURL("image/jpeg", 0.82);
      save();
      renderPhoto();
      photoInput.value = "";
      if (!storageOk) showPhotoError("The picture works for this session, but your browser could not store it for next time.");
    };
    img.onerror = function () { showPhotoError("That file could not be read as a picture. Try a JPG or PNG."); };
    reader.readAsDataURL(file);
  });
  photoRemove.addEventListener("click", function () {
    state.photo = ""; save(); renderPhoto(); showPhotoError(""); photoInput.focus();
  });
  renderPhoto();

  /* ---------- Background music ---------- */
  var musicBtn = document.getElementById("mo-music-toggle");
  var musicLabel = document.getElementById("mo-music-label");
  var musicPick = document.getElementById("mo-music-track");
  var TRACKS = { calm: "/assets/audio/calm.mp3", deep: "/assets/audio/deep.mp3", uplift: "/assets/audio/uplift.mp3" };
  var audio = null, musicOn = false, fadeTimer = null;
  function trackKey() { return TRACKS[musicPick.value] ? musicPick.value : "calm"; }
  function fadeTo(target, done) {
    if (!audio) return;
    clearInterval(fadeTimer);
    fadeTimer = setInterval(function () {
      var v = audio.volume + (target > audio.volume ? 0.05 : -0.05);
      if ((target > audio.volume && v >= target) || (target < audio.volume && v <= target)) {
        audio.volume = target; clearInterval(fadeTimer); if (done) done();
      } else { audio.volume = Math.max(0, Math.min(1, v)); }
    }, 60);
  }
  function startMusic() {
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.preload = "auto";
    }
    var src = TRACKS[trackKey()];
    if (audio.getAttribute("src") !== src) { audio.setAttribute("src", src); audio.load(); }
    audio.volume = 0;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { musicOn = false; setMusicUi(); musicLabel.textContent = "Tap to play music"; });
    fadeTo(0.55);
    musicOn = true;
    setMusicUi();
    document.dispatchEvent(new CustomEvent("manifest:track", { detail: { name: "online_music_play", params: { track: trackKey() } } }));
  }
  function stopMusic() {
    if (!audio || !musicOn) return;
    musicOn = false;
    setMusicUi();
    fadeTo(0, function () { audio.pause(); });
  }
  function setMusicUi() {
    musicBtn.setAttribute("aria-pressed", String(musicOn));
    musicLabel.textContent = musicOn ? "Music on" : "Play music";
  }
  musicBtn.addEventListener("click", function () { if (musicOn) stopMusic(); else startMusic(); });
  musicPick.addEventListener("change", function () { if (musicOn) { musicOn = false; startMusic(); } });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopMusic(); });

  /* ---------- Vision card: image and video, drawn on this device ---------- */
  var canvas = document.getElementById("mo-canvas");
  var ctx = canvas.getContext("2d");
  var CW = canvas.width, CH = canvas.height;
  var dlImage = document.getElementById("mo-dl-image");
  var dlVideo = document.getElementById("mo-dl-video");
  var exportNote = document.getElementById("mo-export-note");
  var appCard = document.getElementById("mo-app");
  var cardPhoto = null, cardPhotoSrc = "", iconImg = null, fontsReady = false;

  function loadIcon() {
    if (iconImg) return;
    iconImg = new Image();
    iconImg.src = "/assets/img/app-icon-112.webp";
    iconImg.onload = function () { renderCard(); };
  }
  function ensureFonts() {
    if (fontsReady || !document.fonts || !document.fonts.load) { fontsReady = true; return; }
    Promise.all([document.fonts.load("600 64px Fraunces"), document.fonts.load("500 30px 'Plus Jakarta Sans'"), document.fonts.load("700 24px 'Plus Jakarta Sans'")])
      .then(function () { fontsReady = true; renderCard(); }, function () { fontsReady = true; });
  }
  function ensureCardPhoto() {
    if (!state.photo) { cardPhoto = null; cardPhotoSrc = ""; return; }
    if (cardPhotoSrc === state.photo && cardPhoto) return;
    cardPhotoSrc = state.photo;
    var im = new Image();
    im.onload = function () { cardPhoto = im; renderCard(); };
    im.src = state.photo;
  }
  function wrap(text, font, maxW) {
    ctx.font = font;
    var words = String(text).split(/\s+/), lines = [], line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else { line = t; }
    });
    if (line) lines.push(line);
    return lines;
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* t: 0..1 progress of the animation, or null for the finished still card */
  function drawCard(t) {
    var still = t === null;
    var zoom = still ? 1.04 : 1 + 0.08 * t;
    var affs = state.affirmations.filter(function (a) { return a && a.trim(); }).slice(0, 3);
    var pad = 72, maxW = CW - pad * 2;

    // Background
    ctx.clearRect(0, 0, CW, CH);
    ctx.fillStyle = "#1b1140"; ctx.fillRect(0, 0, CW, CH);
    if (cardPhoto) {
      var pw = cardPhoto.naturalWidth, ph = cardPhoto.naturalHeight;
      var s = Math.max(CW / pw, CH / ph) * zoom;
      var dw = pw * s, dh = ph * s;
      ctx.drawImage(cardPhoto, (CW - dw) / 2, (CH - dh) / 2, dw, dh);
      var g = ctx.createLinearGradient(0, 0, 0, CH);
      g.addColorStop(0, "rgba(27,17,64,0.35)"); g.addColorStop(0.45, "rgba(27,17,64,0.35)"); g.addColorStop(1, "rgba(27,17,64,0.94)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    } else {
      var drift = still ? 0 : Math.sin(t * Math.PI) * 60;
      var r1 = ctx.createRadialGradient(CW * 0.8 + drift, CH * 0.15, 0, CW * 0.8 + drift, CH * 0.15, CW * 0.8);
      r1.addColorStop(0, "rgba(139,92,246,0.55)"); r1.addColorStop(1, "rgba(139,92,246,0)");
      ctx.fillStyle = r1; ctx.fillRect(0, 0, CW, CH);
      var r2 = ctx.createRadialGradient(CW * 0.1, CH * 0.9 - drift, 0, CW * 0.1, CH * 0.9 - drift, CW * 0.7);
      r2.addColorStop(0, "rgba(236,72,153,0.35)"); r2.addColorStop(1, "rgba(236,72,153,0)");
      ctx.fillStyle = r2; ctx.fillRect(0, 0, CW, CH);
    }

    // Brand
    if (iconImg && iconImg.complete && iconImg.naturalWidth) {
      ctx.save(); roundRect(pad, pad, 64, 64, 16); ctx.clip(); ctx.drawImage(iconImg, pad, pad, 64, 64); ctx.restore();
    }
    ctx.fillStyle = "#fff"; ctx.font = "600 42px Fraunces, Georgia, serif"; ctx.textBaseline = "middle";
    ctx.fillText("Manifest", pad + 82, pad + 32);
    ctx.textBaseline = "alphabetic";

    // Footer
    var footA = still ? 1 : ease((t - 0.86) / 0.1);
    ctx.globalAlpha = 0.72 * footA;
    ctx.fillStyle = "#fff"; ctx.font = "500 28px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("themanifestapp.com  ·  free manifestation app", pad, CH - 64);
    ctx.globalAlpha = 1;

    // Affirmation pills, stacked up from the footer
    var affFont = "500 31px 'Plus Jakarta Sans', Arial, sans-serif", lh = 42, pillPad = 22, gap = 16;
    var blocks = affs.map(function (a) { var ls = wrap(a, affFont, maxW - 64); return { lines: ls, h: ls.length * lh + pillPad * 2 }; });
    var y = CH - 140;
    for (var i = blocks.length - 1; i >= 0; i--) {
      var b = blocks[i];
      var a = still ? 1 : ease((t - (0.3 + i * 0.17)) / 0.08);
      var top = y - b.h + (1 - a) * 24;
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(255,255,255,0.13)"; roundRect(pad, top, maxW, b.h, 22); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = affFont;
      b.lines.forEach(function (ln, k) { ctx.fillText(ln, pad + 32, top + pillPad + lh * (k + 1) - 11); });
      ctx.globalAlpha = 1;
      y = top - gap;
    }

    // Goal, above the pills; shrink until it fits
    var goalText = state.goal || "Your goal, written as if it is already true.";
    var size = 66, lines, goalLh;
    var room = y - 40 - (pad + 110);
    do {
      lines = wrap(goalText, "600 " + size + "px Fraunces, Georgia, serif", maxW);
      goalLh = Math.round(size * 1.14);
      if (lines.length * goalLh + 50 <= room || size <= 30) break;
      size -= 4;
    } while (true);
    var gA = still ? 1 : ease((t - 0.05) / 0.1);
    ctx.globalAlpha = gA;
    var gy = y - 36 - lines.length * goalLh + (1 - gA) * 20;
    ctx.fillStyle = "#f7a8dc"; ctx.font = "700 22px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.save(); ctx.letterSpacing = "4px"; ctx.fillText("MY GOAL", pad, gy - 6); ctx.restore();
    ctx.fillStyle = "#fff"; ctx.font = "600 " + size + "px Fraunces, Georgia, serif";
    lines.forEach(function (ln, k) { ctx.fillText(ln, pad, gy + goalLh * (k + 1) - size * 0.18); });
    ctx.globalAlpha = 1;
  }
  function renderCard() {
    loadIcon(); ensureFonts(); ensureCardPhoto();
    if (!recording) drawCard(null);
  }

  function download(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  function afterDownload(kind) {
    document.dispatchEvent(new CustomEvent("manifest:track", { detail: { name: "vision_card_download", params: { type: kind, has_photo: state.photo ? "yes" : "no" } } }));
    exportNote.textContent = kind === "image" ? "Image saved. Set it as your lock screen so you see it every day." : "Video saved. Post it to your story, or keep it for yourself.";
    appCard.classList.add("is-highlight");
    appCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    setTimeout(function () { appCard.classList.remove("is-highlight"); }, 2600);
  }

  dlImage.addEventListener("click", function () {
    if (recording) return;
    drawCard(null);
    canvas.toBlob(function (blob) {
      if (!blob) { exportNote.textContent = "Your browser could not create the image."; return; }
      download(blob, "manifest-vision-card.png");
      afterDownload("image");
    }, "image/png");
  });

  var recording = false;
  var VIDEO_SECONDS = 15;
  function pickMime() {
    if (!window.MediaRecorder) return "";
    // Real MP4 (H.264) first, then WebM; a generic "video/mp4" last because Chrome fills it with VP9, which phones cannot play.
    var list = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
    for (var i = 0; i < list.length; i++) if (MediaRecorder.isTypeSupported(list[i])) return list[i];
    return "";
  }
  dlVideo.addEventListener("click", function () {
    if (recording) return;
    var mime = pickMime();
    if (!mime || !canvas.captureStream) { exportNote.textContent = "Video needs a newer browser. Download the image instead, or use the Manifest app."; return; }
    recording = true;
    dlVideo.disabled = true; dlImage.disabled = true;
    var stream = canvas.captureStream(30);
    var actx = null, musicEl = null, gain = null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        actx = new AC();
        musicEl = new Audio(TRACKS[trackKey()]);
        musicEl.loop = true;
        var src = actx.createMediaElementSource(musicEl);
        gain = actx.createGain(); gain.gain.value = 0.7;
        var dest = actx.createMediaStreamDestination();
        src.connect(gain); gain.connect(dest);
        dest.stream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
      }
    } catch (e) { actx = null; musicEl = null; }
    var rec;
    try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000 }); }
    catch (e) { recording = false; dlVideo.disabled = false; dlImage.disabled = false; exportNote.textContent = "Video recording is not available in this browser. Download the image instead."; return; }
    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      stream.getTracks().forEach(function (tr) { tr.stop(); });
      if (musicEl) { musicEl.pause(); }
      if (actx) { actx.close(); }
      recording = false;
      dlVideo.disabled = false; dlImage.disabled = false;
      dlVideo.textContent = "Download video";
      drawCard(null);
      var blob = new Blob(chunks, { type: mime.split(";")[0] });
      download(blob, mime.indexOf("mp4") !== -1 ? "manifest-vision.mp4" : "manifest-vision.webm");
      afterDownload("video");
    };
    exportNote.textContent = "Recording your 15-second video. Keep this tab open.";
    if (musicEl) { var pp = musicEl.play(); if (pp && pp.catch) pp.catch(function () {}); }
    rec.start(250);
    var t0 = performance.now();
    function frame(now) {
      var t = (now - t0) / (VIDEO_SECONDS * 1000);
      if (gain && t > 0.87) gain.gain.value = Math.max(0, 0.7 * (1 - (t - 0.87) / 0.13));
      drawCard(Math.min(1, t));
      dlVideo.textContent = "Recording " + Math.max(0, Math.ceil(VIDEO_SECONDS - t * VIDEO_SECONDS)) + "s";
      if (t < 1) requestAnimationFrame(frame); else rec.stop();
    }
    requestAnimationFrame(frame);
  });
  canvas.addEventListener("click", function () { renderCard(); });

  show(0, true);
})();
