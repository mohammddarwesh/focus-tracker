(() => {
  const STORAGE_KEY = "focus-tracker-v1";

  const PLAN = [
    {
      id: "week1",
      title: "Week 1-2: Reset + interview readiness",
      meta: "Goal: consistency + make your CV/projects ready",
      goal: "Finish FSO Part 3 basics, pick one master CV, and prepare to explain your projects.",
      tasks: [
        { id: "w1-cv", text: "Pick master CV: resume-react-jd-optimized.tex" },
        { id: "w1-fso", text: "Finish/deploy FSO Part 3 (one small step at a time)" },
        { id: "w1-cheatsheet", text: "Make 1-page cheat sheet for Get2Cars + StoreHub (auth, API, state, one bug)" },
        { id: "w1-stories", text: "Prepare 3 project stories: what / my role / hard problem / solution" },
        { id: "w1-apply", text: "Apply to 10 frontend React jobs (start in week 2)" },
      ],
    },
    {
      id: "week2",
      title: "Week 3-4: Build confidence + apply",
      meta: "Goal: close gaps by building, not watching",
      goal: "Strengthen backend basics and refresh frontend by fixing/building small features.",
      tasks: [
        { id: "w2-fso", text: "Do FSO Part 4 / auth-testing basics (only what helps confidence)" },
        { id: "w2-fix", text: "Fix 1 small bug or add 1 small feature in an old project" },
        { id: "w2-dsa", text: "DSA: arrays/strings/hash maps (3 sessions/week, easy only)" },
        { id: "w2-apply", text: "Apply to 3-5 targeted jobs per weekday" },
      ],
    },
    {
      id: "week3",
      title: "Week 5-8: Consistency + interviews",
      meta: "Goal: steady applications and interview confidence",
      goal: "Keep showing up, polish proof, and practice explaining your code clearly.",
      tasks: [
        { id: "w3-readme", text: "Polish 1 project README/demo (clear setup + features)" },
        { id: "w3-mock", text: "Mock interview: explain one project out loud (15 min)" },
        { id: "w3-dsa", text: "DSA: stack/two pointers (easy only, keep 20 min limit)" },
        { id: "w3-apply", text: "Continue consistent applications + light outreach" },
      ],
    },
  ];

  const DEFAULT_HABITS = [
    { key: "coding", label: "Main Quest: Coding (45-60 min)", short: "Coding", desc: "FSO / project / frontend review. One small task." },
    { key: "dsa", label: "DSA (20 min, 3x/week)", short: "DSA", desc: "One easy problem. If stuck 10 min, read solution and retype." },
    { key: "language", label: "Language (10 min)", short: "Language", desc: "Turkish OR German. Vitamin, not main meal." },
    { key: "gym", label: "Gym / movement", short: "Gym", desc: "3 days/week. Showing up counts." },
    { key: "job", label: "Job action", short: "Job", desc: "Apply, improve CV, LinkedIn, or outreach." },
  ];

  const MOTIVATIONS = [
    "Small progress is still progress. Do the next tiny task.",
    "You don't need a perfect day. You need a day you showed up.",
    "If you feel lost: pick one 25-minute task and stop planning.",
    "You already have real projects. Your job now is consistency, not starting over.",
    "Minimum day beats zero day. Keep the chain alive.",
    "Don't learn everything. Learn what helps you get hired this week.",
  ];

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
    historyHead: document.getElementById("historyHead"),
    historyBody: document.getElementById("historyBody"),
    newHabitInput: document.getElementById("newHabitInput"),
    addHabitBtn: document.getElementById("addHabitBtn"),
    habitSummary: document.getElementById("habitSummary"),
    currentGoalText: document.getElementById("currentGoalText"),
    motivationText: document.getElementById("motivationText"),
    weekFilter: document.getElementById("weekFilter"),
    currentWeekSelect: document.getElementById("currentWeekSelect"),
    weeksContainer: document.getElementById("weeksContainer"),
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
    return date.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "short", day: "numeric" });
  }

  function shortDate(key) {
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", weekday: "short" });
  }

  function weekId(dateKey) {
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
      version: 2,
      days: {},
      weeks: {},
      nextTask: "",
      notes: "",
      lastOpenDate: tk,
      currentWeekId: "week1",
      weekTasks: {},
      weekDone: {},
      weekFilter: "current",
      historyRange: 30,
      customHabits: [],
    };
  }

  function sanitizeHabit(h) {
    if (!h || typeof h !== "object") return null;
    const key = String(h.key || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 24);
    const label = String(h.label || h.short || "").trim().slice(0, 40);
    if (!key || !label) return null;
    if (DEFAULT_HABITS.some((d) => d.key === key)) return null; // can't shadow defaults
    return { key, label, short: label, desc: "Custom habit" };
  }

  function habitList() {
    const custom = Array.isArray(state.customHabits) ? state.customHabits : [];
    return DEFAULT_HABITS.concat(custom);
  }

  function habitKeys() {
    return habitList().map((h) => h.key);
  }

  function normalizeDay(day, keys) {
    const base = {};
    const list = keys || habitKeys();
    for (const k of list) base[k] = false;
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
      state.weekTasks = state.weekTasks && typeof state.weekTasks === "object" ? state.weekTasks : {};
      state.weekDone = state.weekDone && typeof state.weekDone === "object" ? state.weekDone : {};
      state.customHabits = Array.isArray(state.customHabits) ? state.customHabits.map(sanitizeHabit).filter(Boolean) : [];
      if (!PLAN.find((w) => w.id === state.currentWeekId)) state.currentWeekId = "week1";
      if (!["current", "all", "completed", "upcoming"].includes(state.weekFilter)) state.weekFilter = "current";
      if (![7, 14, 30].includes(Number(state.historyRange))) state.historyRange = 30;
      state.historyRange = Number(state.historyRange);
      return state;
    } catch {
      return defaultState();
    }
  }

  let state = load();
  let editKey = null; // history row currently being edited (not persisted)

  function save(msg = "Saved locally.") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    els.saveStatus.textContent = msg;
  }

  function ensureDay(key) {
    if (!state.days[key]) state.days[key] = normalizeDay(null);
    else state.days[key] = normalizeDay(state.days[key]);
    return state.days[key];
  }

  function ensureWeek(id) {
    if (!state.weeks[id] || typeof state.weeks[id] !== "object") state.weeks[id] = { jobActions: 0 };
    if (typeof state.weeks[id].jobActions !== "number" || Number.isNaN(state.weeks[id].jobActions)) state.weeks[id].jobActions = 0;
    return state.weeks[id];
  }

  function currentDay() { return ensureDay(todayKey()); }
  function currentWeek() { return ensureWeek(weekId(todayKey())); }

  function isShowUpDay(day) {
    if (!day) return false;
    return habitKeys().some((k) => !!day[k]);
  }

  function calcStreak() {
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
      } else break;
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
    const keys = habitKeys();
    if (keys.length === 0) return 0;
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

  function pill(value) {
    return value ? '<span class="pill pill-yes">Yes</span>' : '<span class="pill pill-no">-</span>';
  }

  function getMotivation() {
    const day = currentDay();
    const streak = calcStreak();
    const dsa = calcWeekDsa();
    if (!isShowUpDay(day)) return "Start small today: do 15-20 minutes of coding, then 10 minutes of language. That's enough to win the day.";
    if (day.coding && day.language && !day.dsa) return "Good. If you have energy, do one easy DSA problem (20 min max). If not, you already showed up.";
    if (streak >= 3) return `Nice — ${streak} days showing up. Protect the streak with minimum days, not perfect days.`;
    if (dsa >= 3) return "DSA target hit for this week. Keep it light and focus on projects/applications.";
    const idx = new Date().getDate() % MOTIVATIONS.length;
    return MOTIVATIONS[idx];
  }

  function renderPlan() {
    const filter = state.weekFilter || "current";
    // Sync dropdowns from state (safe even if renderPlan runs multiple times)
    if (els.weekFilter && els.weekFilter.value !== filter) els.weekFilter.value = filter;
    if (els.currentWeekSelect) {
      const needsOptions = els.currentWeekSelect.options.length !== PLAN.length;
      if (needsOptions) {
        els.currentWeekSelect.innerHTML = PLAN.map((w) => `<option value="${w.id}">${w.title}</option>`).join("");
      }
      els.currentWeekSelect.value = state.currentWeekId;
    }

    const current = PLAN.find((w) => w.id === state.currentWeekId) || PLAN[0];
    els.currentGoalText.textContent = `${current.title} — ${current.goal}`;

    const visible = PLAN.filter((w) => {
      const done = !!state.weekDone[w.id];
      const isCurrent = w.id === state.currentWeekId;
      if (filter === "all") return true;
      if (filter === "completed") return done;
      if (filter === "upcoming") return !done && !isCurrent;
      return isCurrent; // current
    });

    els.weeksContainer.innerHTML = "";
    for (const w of visible) {
      const done = !!state.weekDone[w.id];
      const isCurrent = w.id === state.currentWeekId;
      const block = document.createElement("div");
      block.className = `week-block ${isCurrent ? "current" : ""} ${done ? "completed" : ""}`;

      const tasksHtml = w.tasks.map((t) => {
        const checked = !!state.weekTasks[t.id];
        return `
          <li class="week-task ${checked ? "done" : ""}">
            <input type="checkbox" data-week-task="${t.id}" ${checked ? "checked" : ""} />
            <span>${t.text}</span>
          </li>`;
      }).join("");

      const statusBadge = done
        ? '<span class="badge badge-done">Completed</span>'
        : isCurrent
          ? '<span class="badge badge-current">Current</span>'
          : '<span class="badge badge-upcoming">Upcoming</span>';

      block.innerHTML = `
        <div class="week-top">
          <div>
            <h3 class="week-title">${w.title}</h3>
            <div class="week-meta">${w.meta}</div>
          </div>
          <div class="week-badges">${statusBadge}</div>
        </div>
        <p class="week-goal">${w.goal}</p>
        <ul class="week-tasks">${tasksHtml}</ul>
        <div class="week-actions">
          <button class="btn btn-small btn-secondary" data-set-current="${w.id}">${isCurrent ? "Current focus" : "Set as current"}</button>
          <button class="btn btn-small ${done ? "btn-secondary" : "btn-primary"}" data-toggle-done="${w.id}">${done ? "Mark as not done" : "Mark week done"}</button>
        </div>
      `;
      els.weeksContainer.appendChild(block);
    }

    if (visible.length === 0) {
      els.weeksContainer.innerHTML = `<p class="hint" style="margin:0;">No weeks in this view. Switch filter to see your plan.</p>`;
    }
  }

  function renderChecklist(day) {
    const habits = habitList();
    els.checklist.innerHTML = habits.map((h) => {
      const isCustom = !DEFAULT_HABITS.some((d) => d.key === h.key);
      return `
        <div class="check-row">
          <label class="check-item">
            <input type="checkbox" data-key="${h.key}" ${day[h.key] ? "checked" : ""} />
            <div>
              <span class="check-title">${h.label}</span>
              <span class="check-desc">${h.desc || ""}</span>
            </div>
          </label>
          ${isCustom ? `<button type="button" class="habit-remove" data-remove-habit="${h.key}" title="Remove habit">×</button>` : ""}
        </div>`;
    }).join("");
  }

  function renderHistory() {
    const range = Number(state.historyRange || 30);
    if (els.historyRange && Number(els.historyRange.value) !== range) els.historyRange.value = String(range);
    const keys = getLastNDays(range);
    const tk = todayKey();
    const habits = habitList();
    const habitCount = habits.length;

    els.historyHead.innerHTML = `<th>Date</th>${habits.map((h) => `<th>${h.short || h.label}</th>`).join("")}<th>Score</th><th>Edit</th>`;

    const counts = {};
    for (const h of habits) counts[h.key] = 0;
    let showed = 0;
    els.historyBody.innerHTML = "";

    for (const key of keys) {
      const day = normalizeDay(state.days[key]);
      const score = habits.filter((h) => day[h.key]).length;
      for (const h of habits) if (day[h.key]) counts[h.key]++;
      if (isShowUpDay(day)) showed++;

      const tr = document.createElement("tr");
      const editing = editKey === key;
      const dateCell = key === tk
        ? `<td>${shortDate(key)} <span class="pill pill-today">today</span></td>`
        : `<td>${shortDate(key)}</td>`;
      tr.innerHTML = `
        ${dateCell}
        ${habits.map((h) => `<td>${pill(day[h.key])}</td>`).join("")}
        <td>${score}/${habitCount}</td>
        <td><button class="btn btn-small btn-secondary" data-edit-day="${key}">${editing ? "Close" : "Edit"}</button></td>
      `;
      els.historyBody.appendChild(tr);

      if (editing) {
        const editRow = document.createElement("tr");
        editRow.className = "edit-row";
        editRow.innerHTML = `
          <td colspan="${habitCount + 3}">
            <div class="edit-panel">
              <span class="edit-title">Editing ${shortDate(key)}</span>
              ${habits.map((h) => `
                <label class="edit-check">
                  <input type="checkbox" data-edit-day="${key}" data-edit-habit="${h.key}" ${day[h.key] ? "checked" : ""} />
                  ${h.short || h.label}
                </label>`).join("")}
            </div>
          </td>
        `;
        els.historyBody.appendChild(editRow);
      }
    }

    els.habitSummary.innerHTML = `
      <span class="summary-chip"><strong>${showed}</strong> / ${range} days showed up</span>
      ${habits.map((h) => `<span class="summary-chip"><strong>${counts[h.key]}</strong> ${h.short || h.label} days</span>`).join("")}
    `;
  }

  function render() {
    const tk = todayKey();
    els.todayLabel.textContent = formatDate(tk);

    const day = currentDay();
    renderChecklist(day);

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

    els.motivationText.textContent = getMotivation();
    renderPlan();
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
    const payload = { app: "focus-tracker", exportedAt: new Date().toISOString(), data: state };
    download(`focus-tracker-${todayKey()}.json`, JSON.stringify(payload, null, 2));
    save("Exported data file.");
  }

  function mergeImported(imported) {
    const incoming = imported && imported.data && typeof imported.data === "object" ? imported.data : imported;
    if (!incoming || typeof incoming !== "object") throw new Error("Invalid file");

    const next = load(); // merge into existing local data
    // merge custom habits (union)
    const incomingHabits = Array.isArray(incoming.customHabits) ? incoming.customHabits.map(sanitizeHabit).filter(Boolean) : [];
    const merged = next.customHabits.slice();
    for (const h of incomingHabits) {
      if (!merged.some((m) => m.key === h.key)) merged.push(h);
    }
    next.customHabits = merged;
    const allKeys = DEFAULT_HABITS.concat(next.customHabits).map((h) => h.key);

    const incomingDays = incoming.days && typeof incoming.days === "object" ? incoming.days : {};
    for (const [key, value] of Object.entries(incomingDays)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
      next.days[key] = normalizeDay(value, allKeys);
    }
    const incomingWeeks = incoming.weeks && typeof incoming.weeks === "object" ? incoming.weeks : {};
    for (const [key, value] of Object.entries(incomingWeeks)) {
      if (typeof key !== "string") continue;
      const jobActions = value && typeof value.jobActions === "number" ? value.jobActions : 0;
      next.weeks[key] = { jobActions: Math.max(0, jobActions) };
    }
    const incomingWeekTasks = incoming.weekTasks && typeof incoming.weekTasks === "object" ? incoming.weekTasks : {};
    for (const [k, v] of Object.entries(incomingWeekTasks)) next.weekTasks[k] = !!v;
    const incomingWeekDone = incoming.weekDone && typeof incoming.weekDone === "object" ? incoming.weekDone : {};
    for (const [k, v] of Object.entries(incomingWeekDone)) next.weekDone[k] = !!v;

    if (typeof incoming.nextTask === "string") next.nextTask = incoming.nextTask;
    if (typeof incoming.notes === "string") next.notes = incoming.notes;
    if (typeof incoming.currentWeekId === "string" && PLAN.find((w) => w.id === incoming.currentWeekId)) next.currentWeekId = incoming.currentWeekId;
    if (["current", "all", "completed", "upcoming"].includes(incoming.weekFilter)) next.weekFilter = incoming.weekFilter;
    if ([7, 14, 30].includes(Number(incoming.historyRange))) next.historyRange = Number(incoming.historyRange);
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

    els.checklist.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-remove-habit]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const key = btn.getAttribute("data-remove-habit");
      const label = (state.customHabits.find((h) => h.key === key) || {}).label || key;
      if (!confirm(`Remove "${label}" habit? (past entries stay in your data)`)) return;
      state.customHabits = state.customHabits.filter((h) => h.key !== key);
      save("Habit removed.");
      render();
    });

    function addHabit() {
      const input = els.newHabitInput;
      const label = (input.value || "").trim();
      if (!label) return;
      const habit = sanitizeHabit({ key: label, label });
      if (!habit) {
        input.value = "";
        els.saveStatus.textContent = "Couldn't add that habit (name too short or already exists).";
        return;
      }
      if (habitList().some((h) => h.key === habit.key)) {
        els.saveStatus.textContent = "That habit already exists.";
        input.value = "";
        return;
      }
      state.customHabits.push(habit);
      input.value = "";
      ensureDay(todayKey());
      save(`Habit "${habit.label}" added.`);
      render();
    }

    els.addHabitBtn.addEventListener("click", addHabit);
    els.newHabitInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addHabit();
      }
    });

    els.nextTask.addEventListener("input", () => { state.nextTask = els.nextTask.value; save("Saved."); });
    els.notes.addEventListener("input", () => { state.notes = els.notes.value; save("Saved."); });

    els.minimumDayBtn.addEventListener("click", () => {
      const day = currentDay();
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

    els.historyRange.addEventListener("change", (e) => {
      const val = Number(e.target.value);
      if ([7, 14, 30].includes(val)) {
        state.historyRange = val;
        save("Saved.");
        renderHistory();
      }
    });

    els.historyBody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-edit-day]");
      if (!btn) return;
      const key = btn.getAttribute("data-edit-day");
      editKey = editKey === key ? null : key;
      renderHistory();
    });

    els.historyBody.addEventListener("change", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      const key = target.getAttribute("data-edit-day");
      const habit = target.getAttribute("data-edit-habit");
      if (!key || !habit) return;
      ensureDay(key)[habit] = target.checked;
      save("Saved.");
      render();
    });

    els.weekFilter.addEventListener("change", (e) => {
      const val = e.target.value;
      if (["current", "all", "completed", "upcoming"].includes(val)) {
        state.weekFilter = val;
        save("Saved.");
        renderPlan();
      }
    });

    els.currentWeekSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      if (PLAN.find((w) => w.id === val)) {
        state.currentWeekId = val;
        save("Current week updated.");
        render();
      }
    });

    els.weeksContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const setCurrent = btn.getAttribute("data-set-current");
      const toggleDone = btn.getAttribute("data-toggle-done");
      if (setCurrent) {
        state.currentWeekId = setCurrent;
        save("Current week updated.");
        render();
        return;
      }
      if (toggleDone) {
        state.weekDone[toggleDone] = !state.weekDone[toggleDone];
        // If current week marked done, auto-move to next incomplete week
        if (state.weekDone[toggleDone] && state.currentWeekId === toggleDone) {
          const next = PLAN.find((w) => !state.weekDone[w.id]);
          if (next) state.currentWeekId = next.id;
        }
        save("Week status updated.");
        render();
      }
    });

    els.weeksContainer.addEventListener("change", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      const taskId = target.getAttribute("data-week-task");
      if (!taskId) return;
      state.weekTasks[taskId] = target.checked;
      save("Saved.");
      // lightweight update for visual state
      const item = target.closest(".week-task");
      if (item) item.classList.toggle("done", target.checked);
    });
  }

  currentDay();
  currentWeek();
  render();
  bind();
})();
