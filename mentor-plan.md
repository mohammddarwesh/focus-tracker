# Mentor Plan (Anti-Overload)

> Dark-mode friendly diagrams (GitHub Mermaid).

## The loop you are stuck in

```mermaid
flowchart LR
    A[Excited] --> B[Big plan]
    B --> C[Do too many things]
    C --> D[Overload]
    D --> E[Disappointed]
    E --> F[Stop]
    F --> A

    style A fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style B fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style C fill:#9e6a03,stroke:#d29922,color:#ffffff
    style D fill:#b62324,stroke:#f85149,color:#ffffff
    style E fill:#b62324,stroke:#f85149,color:#ffffff
    style F fill:#b62324,stroke:#f85149,color:#ffffff
```

**This is not a motivation problem.** It is a planning/load problem. The fix is smaller commitments, clear priorities, and a "minimum day" so you never fall to zero.

---

## The fix: 1 Main + 2 Small + Parking Lot

```mermaid
flowchart TB
    subgraph NOW["NOW (active)"]
        M["MAIN QUEST<br/>Get hired as Junior Frontend/React Dev<br/>(React + TypeScript + your projects)"]
        S1["SMALL HABIT 1<br/>Language: Turkish OR German<br/>10 min/day"]
        S2["SMALL HABIT 2<br/>Gym<br/>3 days/week"]
    end

    subgraph LATER["PARKING LOT (not now)"]
        P1[Travel abroad]
        P2[Second language]
        P3[Deep full-stack/DevOps]
        P4[More courses]
    end

    M --- S1
    M --- S2

    style M fill:#196c2e,stroke:#3fb950,color:#ffffff
    style S1 fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style S2 fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style P1 fill:#6e7681,stroke:#8b949e,color:#ffffff
    style P2 fill:#6e7681,stroke:#8b949e,color:#ffffff
    style P3 fill:#6e7681,stroke:#8b949e,color:#ffffff
    style P4 fill:#6e7681,stroke:#8b949e,color:#ffffff
```

**Rule:** You are not dropping your dreams. You are sequencing them.

---

## Your real situation (specific)

Based on your CV/files, you are **not a beginner**:
- Contract: Frontend Developer at Kits Technology (Get2Cars) — Sep 2024 to Feb 2025
- Internship: Storky — Feb 2024 to May 2024
- Deployed projects: StoreHub, Taskly, RestIQ
- Stack: React, TypeScript, Next.js, TanStack Query/Table, React Hook Form, Zod, REST APIs, auth, Stripe

**The real gaps:**
- You feel rusty / forgot some frontend details
- DSA is almost zero (only basic Big O)
- Backend confidence is weak (FSO Part 3 is the right place to train it)
- Too many goals at once

**Fastest hiring path:** target **Junior Frontend / React Developer** roles now. Do not wait to become "full-stack".

---

## 8-Week Plan

```mermaid
gantt
    title 8-Week Focus Plan
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d

    section Main Quest
    CV + project review + interview stories    :a1, 2026-04-10, 7d
    Frontend refresh by building/fixing        :a2, 2026-04-10, 28d
    FSO Part 3-4 (backend gaps)                :a3, 2026-04-10, 21d
    Apply to jobs (3-5/day)                    :a4, 2026-04-17, 49d

    section Small Habits
    DSA basics (3 days/week, 20 min)           :b1, 2026-04-10, 56d
    Language 10 min/day (ONE language)         :b2, 2026-04-10, 56d
    Gym 3 days/week                            :b3, 2026-04-10, 56d
```

### Week 1-2: Reset + interview readiness
- [ ] Pick one master CV: `resume-react-jd-optimized.tex`
- [ ] Read your own project code (Get2Cars + StoreHub) and make a 1-page cheat sheet
- [ ] Prepare 3 project stories: *What it is / my role / hard problem / how I solved it*
- [ ] FSO Part 3: finish/deploy
- [ ] DSA: 3 sessions/week (20 min)
- [ ] Apply to 10 frontend jobs in Week 2

### Week 3-4: Build confidence + apply
- [ ] FSO Part 4 (testing/auth) or strengthen backend basics
- [ ] Fix one small feature/bug in an old project (frontend refresh by doing)
- [ ] DSA: arrays, strings, hash maps
- [ ] Apply 5 targeted jobs/day on weekdays

### Week 5-8: Consistent applications + polish
- [ ] Polish one project README/demo
- [ ] Keep applying consistently
- [ ] Mock interview: explain your code out loud
- [ ] DSA: add stack + two pointers (easy only)

---

## Weekly schedule (realistic)

```mermaid
flowchart TD
    W["Weekday (2.5-3 hours total)"] --> A["60 min<br/>Frontend review/build<br/>use your own projects"]
    W --> B["45 min<br/>FSO Part 3/4<br/>backend gaps"]
    W --> C["20 min<br/>DSA - 3 days/week only"]
    W --> D["10 min<br/>Language - ONE only"]
    W --> E["15 min<br/>Job action<br/>CV/LinkedIn/apply"]

    G["Gym<br/>3 fixed days/week<br/>20-40 min"]

    style W fill:#9e6a03,stroke:#d29922,color:#ffffff
    style A fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style B fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style C fill:#8250df,stroke:#a371f7,color:#ffffff
    style D fill:#8250df,stroke:#a371f7,color:#ffffff
    style E fill:#196c2e,stroke:#3fb950,color:#ffffff
    style G fill:#196c2e,stroke:#3fb950,color:#ffffff
```

## Minimum Day Rule (breaks the loop)

```mermaid
flowchart LR
    A[Bad day / low energy] --> B{Can do minimum?}
    B -->|Yes| C["15-20 min coding<br/>+ 10 min language"]
    C --> D[Mark day as DONE]
    B -->|No, real emergency| E[Rest - no guilt]
    E --> F[Restart next day]
    D --> G[Momentum stays alive]
    F --> G

    style A fill:#9e6a03,stroke:#d29922,color:#ffffff
    style B fill:#6e7681,stroke:#8b949e,color:#ffffff
    style C fill:#196c2e,stroke:#3fb950,color:#ffffff
    style D fill:#196c2e,stroke:#3fb950,color:#ffffff
    style E fill:#6e7681,stroke:#8b949e,color:#ffffff
    style F fill:#1f6feb,stroke:#58a6ff,color:#ffffff
    style G fill:#196c2e,stroke:#3fb950,color:#ffffff
```

**Bad day is allowed. Zero day is what kills momentum.**

---

## DSA beginner plan (you don't need to know basics first)

**Schedule:** 3 days/week, 20-25 minutes. JavaScript.

| Week | Focus | Easy problems/patterns |
|---|---|---|
| 1 | Arrays + loops | Reverse string/array, max in array, running sum |
| 2 | Strings + hash map counting | Valid Anagram, Contains Duplicate |
| 3 | Hash map + two pointers | Two Sum, Valid Palindrome |
| 4 | Stack + review | Valid Parentheses, repeat hardest problem |

**Every session (20 min):**
1. 3 min — read problem, write 1-2 examples
2. 10 min — try
3. 7 min — if stuck, read solution, retype it, understand it
4. 2 min — write one note: "pattern learned"

**Rules:**
- Don't stay stuck more than 10 minutes
- One problem per session
- Repeat old problems (this builds confidence)
- Easy only

---

## Frontend review (without rewatching courses)

Do not rewatch long tutorials. Rebuild from your own projects.

Make a `notes.md` cheat sheet:
- React: state, effect, props, controlled forms
- Data fetching: loading/error/empty states, TanStack Query basics
- Auth: token/session flow, protected routes
- Tables/forms: TanStack Table, React Hook Form + Zod
- Common bugs you faced and fixed

**Method:** pick one feature from your project -> rebuild/explain it -> note what you forgot.

---

## CV action items (specific)

Use `resume-react-jd-optimized.tex` as the master.

- [ ] Keep title/target as **Frontend Developer (React/TypeScript)**
- [ ] Make sure every bullet is defensible in an interview
- [ ] Verify all links (demo, GitHub, portfolio, LinkedIn)
- [ ] Keep "Freelance" honest; don't inflate
- [ ] Add "Full Stack Open (in progress/completed parts)" only when true
- [ ] Prepare to explain: RBAC, TanStack Table, Axios interceptors, Stripe webhook, optimistic update, auth flow

---

## Weekly review (15 min, once per week)

Ask:
1. Did I hit my minimums?
2. What overloaded me?
3. What is the ONE next coding task?
4. What can I remove next week?

**Rules:**
- No new goals for 2 weeks
- No guilt catch-up after missed days
- Track "days I showed up", not hours
- Max 3 active commitments
