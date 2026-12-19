(() => {
  const STORAGE_KEY = "focus-tracker-v1";

  const els = {
    todayLabel: document.getElementById("todayLabel"),
    newDayBtn: document.getElementById("newDayBtn"),
    minimumDayBtn: document.getElementById("minimumDayBtn"),
    checklist: document.getElementById("checklist"),
    nextTask: document.getElementById("nextTask"),
    notes: document.getElementById("notes"),
    streakValue: document.getElementById("streakValue"),
    weekDsaValue: document.getElementById("weekDsaValue"),
    weekAppsValue: document.getElementById("weekAppsValue"),
    todayValue: document.getElementById("todayValue"),
    appsMinus: document.getElementById("appsMinus"),
    appsPlus: document.getElementById("appsPlus"),
    appsCount: document.getElementById("appsCount"),
    resetWeekBtn: document.getElementById("resetWeekBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    saveStatus: document.getElementById("saveStatus"),
    exportBtn: document.getElementById("exportBtn"),
    importInput: document.getElementById("importInput"),
    historyRange: document.getElementById("historyRange"),
    historyBody: document.getElementById("historyBody"),
    habitSummary: document.getElementById("habitSummary"),
  };

  function todayKey() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDate(key) {
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function shortDate(key) {
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", weekday: "short" });
  }

  function weekId(dateKey) {
    // ISO week id like 2026-W51
    const [y, m, d] = dateKey.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
    return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  function defaultState() {
    const tk = todayKey();
    return {
      version: 1,
      days: {},
      weeks: {},
      nextTask: "",
      notes: "",
      lastOpenDate: tk,
    };
  }

  function normalizeDay(day) {
    const base = { coding: false, dsa: false, language: false, gym: false, job: false };
    if (!day || typeof day !== "object") return base;
    for (const k of Object.keys(base)) base[k] = !!day[k];
    return base;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const state = { ...defaultState(), ...parsed };
      state.days = state.days && typeof state.days === "object" ? state.days : {};
      state.weeks = state.weeks && typeof state.weeks === "object" ? state.weeks : {};
      return state;
    } catch {
      return defaultState();
    }
  }

  let state = load();

  function save(msg = "Saved locally.") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    els.saveStatus.textContent = msg;
  }

  function ensureDay(key) {
    if (!state.days[key]) {
      state.days[key] = { coding: false, dsa: false, language: false, gym: false, job: false };
    } else {
      state.days[key] = normalizeDay(state.days[key]);
    }
    return state.days[key];
  }

  function ensureWeek(id) {
    if (!state.weeks[id] || typeof state.weeks[id] !== "object") {
      state.weeks[id] = { jobActions: 0 };
    }
    if (typeof state.weeks[id].jobActions !== "number" || Number.isNaN(state.weeks[id].jobActions)) {
      state.weeks[id].jobActions = 0;
    }
    return state.weeks[id];
  }

  function currentDay() { return ensureDay(todayKey()); }
  function currentWeek() { return ensureWeek(weekId(todayKey())); }

  function isShowUpDay(day) {
    // A "show up" day: did any meaningful action.
    return !!(day.coding || day.dsa || day.language || day.job || day.gym);
  }

  function calcStreak() {
    // Count consecutive days ending today where user showed up.
    // If today not done yet, count streak ending yesterday.
    let cursor = new Date();
    const tk = todayKey();
    const todayDone = isShowUpDay(ensureDay(tk));
    if (!todayDone) cursor.setDate(cursor.getDate() - 1);

    let streak = 0;
    while (true) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      const key = `${y}-${m}-${d}`;
      const day = state.days[key];
      if (day && isShowUpDay(day)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function calcWeekDsa() {
    const id = weekId(todayKey());
    let count = 0;
    for (const [key, day] of Object.entries(state.days)) {
      if (weekId(key) === id && day && day.dsa) count += 1;
    }
    return count;
  }

  function calcTodayPercent() {
    const day = currentDay();
    const keys = ["coding", "dsa", "language", "gym", "job"];
    const done = keys.filter((k) => day[k]).length;
    return Math.round((done / keys.length) * 100);
  }

  function getLastNDays(n) {
    const keys = [];
    const cursor = new Date();
    for (let i = 0; i < n; i++) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      keys.push(`${y}-${m}-${d}`);
      cursor.setDate(cursor.getDate() - 1);
    }
    return keys;
  }

  function renderHistory() {
    const range = Number(els.historyRange.value || 30);
    const keys = getLastNDays(range);
    const tk = todayKey();

    let coding = 0, dsa = 0, language = 0, gym = 0, job = 0, showed = 0;
    els.historyBody.innerHTML = "";

    for (const key of keys) {
      const day = normalizeDay(state.days[key]);
      const score = ["coding", "dsa", "language", "gym", "job"].filter((k) => day[k]).length;
      if (day.coding) coding++;
      if (day.dsa) dsa++;
      if (day.language) language++;
      if (day.gym) gym++;
      if (day.job) job++;
      if (isShowUpDay(day)) showed++;

      const tr = document.createElement("tr");
      const dateCell = key === tk
        ? `<td>${shortDate(key)} <span class="pill pill-today">today</span></td>`
        : `<td>${shortDate(key)}</td>`;
      tr.innerHTML = `
        ${dateCell}
        <td>${pill(day.coding)}</td>
        <td>${pill(day.dsa)}</td>
        <td>${pill(day.language)}</td>
        <td>${pill(day.gym)}</td>
        <td>${pill(day.job)}</td>
        <td>${score}/5</td>
      `;
      els.historyBody.appendChild(tr);
    }

    els.habitSummary.innerHTML = `
      <span class="summary-chip"><strong>${showed}</strong> / ${range} days showed up</span>
      <span class="summary-chip"><strong>${coding}</strong> coding days</span>
      <span class="summary-chip"><strong>${dsa}</strong> DSA days</span>
      <span class="summary-chip"><strong>${language}</strong> language days</span>
      <span class="summary-chip"><strong>${gym}</strong> gym days</span>
      <span class="summary-chip"><strong>${job}</strong> job-action days</span>
    `;
  }

  function pill(value) {
    return value ? '<span class="pill pill-yes">Yes</span>' : '<span class="pill pill-no">-</span>';
  }

  function render() {
    const tk = todayKey();
    els.todayLabel.textContent = formatDate(tk);

    const day = currentDay();
    els.checklist.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      const key = cb.dataset.key;
      cb.checked = !!day[key];
    });

    els.nextTask.value = state.nextTask || "";
    els.notes.value = state.notes || "";

    const streak = calcStreak();
    const weekDsa = calcWeekDsa();
    const week = currentWeek();
    const todayPct = calcTodayPercent();

    els.streakValue.textContent = String(streak);
    els.weekDsaValue.textContent = `${weekDsa}/3`;
    els.weekAppsValue.textContent = String(week.jobActions || 0);
    els.appsCount.textContent = String(week.jobActions || 0);
    els.todayValue.textContent = `${todayPct}%`;

    renderHistory();
  }

  function download(filename, text) {
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportData() {
    const payload = {
      app: "focus-tracker",
      exportedAt: new Date().toISOString(),
      data: state,
    };
    download(`focus-tracker-${todayKey()}.json`, JSON.stringify(payload, null, 2));
    save("Exported data file.");
  }

  function mergeImported(imported) {
    const incoming = imported && imported.data && typeof imported.data === "object" ? imported.data : imported;
    if (!incoming || typeof incoming !== "object") throw new Error("Invalid file");

    // Merge imported data into current state (keeps local days not present in file).
    const next = load();
    const incomingDays = incoming.days && typeof incoming.days === "object" ? incoming.days : {};
    for (const [key, value] of Object.entries(incomingDays)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
      next.days[key] = normalizeDay(value);
    }
    const incomingWeeks = incoming.weeks && typeof incoming.weeks === "object" ? incoming.weeks : {};
    for (const [key, value] of Object.entries(incomingWeeks)) {
      if (typeof key !== "string") continue;
      const jobActions = value && typeof value.jobActions === "number" ? value.jobActions : 0;
      next.weeks[key] = { jobActions: Math.max(0, jobActions) };
    }
    if (typeof incoming.nextTask === "string") next.nextTask = incoming.nextTask;
    if (typeof incoming.notes === "string") next.notes = incoming.notes;
    next.lastOpenDate = todayKey();
    return next;
  }

  async function importData(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    state = mergeImported(parsed);
    ensureDay(todayKey());
    ensureWeek(weekId(todayKey()));
    save("Imported data successfully.");
    render();
  }

  function bind() {
    els.checklist.addEventListener("change", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.type !== "checkbox") return;
      const key = target.dataset.key;
      if (!key) return;
      const day = currentDay();
      day[key] = target.checked;
      save("Saved.");
      render();
    });

    els.nextTask.addEventListener("input", () => {
      state.nextTask = els.nextTask.value;
      save("Saved.");
    });

    els.notes.addEventListener("input", () => {
      state.notes = els.notes.value;
      save("Saved.");
    });

    els.minimumDayBtn.addEventListener("click", () => {
      const day = currentDay();
      // Minimum day: one coding task + language. Keeps momentum.
      day.coding = true;
      day.language = true;
      save("Minimum day saved. Showing up counts.");
      render();
    });

    els.newDayBtn.addEventListener("click", () => {
      const tk = todayKey();
      state.days[tk] = { coding: false, dsa: false, language: false, gym: false, job: false };
      save("Today's checklist reset.");
      render();
    });

    els.appsPlus.addEventListener("click", () => {
      const week = currentWeek();
      week.jobActions = (week.jobActions || 0) + 1;
      save("Saved.");
      render();
    });

    els.appsMinus.addEventListener("click", () => {
      const week = currentWeek();
      week.jobActions = Math.max(0, (week.jobActions || 0) - 1);
      save("Saved.");
      render();
    });

    els.resetWeekBtn.addEventListener("click", () => {
      const id = weekId(todayKey());
      state.weeks[id] = { jobActions: 0 };
      save("Weekly job counter reset.");
      render();
    });

    els.clearAllBtn.addEventListener("click", () => {
      const ok = confirm("Clear all tracker data saved in this browser?");
      if (!ok) return;
      state = defaultState();
      save("All data cleared.");
      render();
    });

    els.exportBtn.addEventListener("click", exportData);

    els.importInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        await importData(file);
      } catch (err) {
        console.error(err);
        els.saveStatus.textContent = "Import failed. Please select a valid tracker JSON file.";
      } finally {
        e.target.value = "";
      }
    });

    els.historyRange.addEventListener("change", renderHistory);
  }

  // Ensure today's objects exist
  currentDay();
  currentWeek();
  render();
  bind();
})();
