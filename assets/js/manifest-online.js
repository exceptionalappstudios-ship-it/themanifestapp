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
        sessions: d.sessions && typeof d.sessions === "object" ? d.sessions : {}
      };
    } catch (e) {
      return { goal: "", affirmations: [], sessions: {} };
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
    if (current === 3) renderStreak();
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
    state = { goal: "", affirmations: [], sessions: {} };
    goal.value = "";
    affInputs.forEach(function (i) { i.value = ""; });
    doneMsg.hidden = true;
    show(0);
  });

  show(0, true);
})();
