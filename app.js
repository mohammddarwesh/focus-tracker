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

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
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
      state.days[key] = {
        coding: false,
        dsa: false,
        language: false,
        gym: false,
        job: false,
      };
    }
    return state.days[key];
  }

  function ensureWeek(id) {
    if (!state.weeks[id]) {
      state.weeks[id] = { jobActions: 0 };
    }
    return state.weeks[id];
  }

  function currentDay() {
    return ensureDay(todayKey());
  }

  function currentWeek() {
    return ensureWeek(weekId(todayKey()));
  }

  function isShowUpDay(day) {
    // A "show up" day: did the main thing or a minimum meaningful action.
    return !!(day.coding || day.dsa || day.language || day.job);
  }

  function calcStreak() {
    // Count consecutive days ending today where user showed up.
    // If today not done yet, count streak ending yesterday.
    let cursor = new Date();
    const tk = todayKey();
    const todayDone = isShowUpDay(ensureDay(tk));
    if (!todayDone) {
      cursor.setDate(cursor.getDate() - 1);
    }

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
      state.days[tk] = {
        coding: false,
        dsa: false,
        language: false,
        gym: false,
        job: false,
      };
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
  }

  // Ensure today's objects exist
  currentDay();
  currentWeek();
  render();
  bind();
})();
