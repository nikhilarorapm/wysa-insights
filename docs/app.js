/* Prototype UI. All report content comes from WysaEngine run on WysaData. */
(function () {
  const E = window.WysaEngine;
  const D = window.WysaData;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const weeks = E.listWeeks(D);
  const months = E.listMonths(D);
  const store = {
    get hidden() { try { return JSON.parse(localStorage.getItem("wi.hidden") || "[]"); } catch { return this._mem || []; } },
    set hidden(v) { try { localStorage.setItem("wi.hidden", JSON.stringify(v)); } catch { this._mem = v; } },
  };

  const state = {
    tab: "lock",
    mode: "week",
    weekIdx: weeks.indexOf("2026-12-14"),
    monthIdx: months.length - 1,
    notes: false,
    seenReport: false,
    journal: [{ date: "31 Oct", q: "What do you want November-you to keep doing?", a: "Keep planning Mondays." }],
    reminder: false,
  };

  // ---------- art ----------
  function penguin(pose = "wave", size = 64) {
    const scarf = pose === "cosy"
      ? `<path d="M19 40c6 4 20 4 26 0v6c-6 4-20 4-26 0z" fill="#E7894B"/><path d="M40 44l5 12-6 1-3-11z" fill="#D9773A"/>`
      : "";
    const arm = pose === "wave"
      ? `<path d="M48 40c6-6 9-12 9-17 0-2-2-3-3-1-2 5-6 10-10 13z" fill="#1F2557"/>`
      : `<path d="M47 44c3 3 4 8 3 12l-5-2z" fill="#1F2557"/>`;
    const eyes = pose === "cosy"
      ? `<path d="M25 27q3 2 6 0M36 27q3 2 6 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`
      : `<circle cx="28" cy="27" r="2.6" fill="#fff"/><circle cx="39" cy="27" r="2.6" fill="#fff"/><circle cx="28.6" cy="27.4" r="1.2" fill="#14142B"/><circle cx="39.6" cy="27.4" r="1.2" fill="#14142B"/>`;
    return `<svg class="penguin" width="${size}" height="${size}" viewBox="0 0 66 66" aria-hidden="true">
      <ellipse cx="33" cy="62" rx="16" ry="3" fill="#000" opacity=".08"/>
      <path d="M33 6c-13 0-19 11-19 26 0 16 6 27 19 27s19-11 19-27C52 17 46 6 33 6z" fill="#1F2557"/>
      <path d="M33 22c-8 0-12 8-12 17 0 10 5 16 12 16s12-6 12-16c0-9-4-17-12-17z" fill="#F4F3FF"/>
      ${eyes}
      <path d="M30 32l3 3 3-3z" fill="#F29A4A"/>
      ${arm}
      <path d="M19 44c-3 3-4 8-3 12l5-2z" fill="#1F2557"/>
      ${scarf}
      <path d="M25 58l-4 3h8zM41 58l4 3h-8z" fill="#F29A4A"/>
    </svg>`;
  }

  function face(mood, size = 30) {
    if (mood == null) return `<span class="face empty" style="width:${size}px;height:${size}px"></span>`;
    const mouths = { 1: "M11 22q5-5 10 0", 2: "M11 21q5-2.5 10 0", 3: "M11 20h10", 4: "M11 19q5 3.5 10 0", 5: "M10 18q6 6 12 0" };
    const fills = { 1: "#DAD7F5", 2: "#E3E1FA", 3: "#ECEBFD", 4: "#E6E2FF", 5: "#DCD5FF" };
    return `<svg class="face" width="${size}" height="${size}" viewBox="0 0 32 32" aria-label="mood ${mood} of 5">
      <circle cx="16" cy="16" r="15" fill="${fills[mood]}" stroke="#4B3FD1" stroke-width="1.4"/>
      <circle cx="11.5" cy="13" r="1.6" fill="#2A2470"/><circle cx="20.5" cy="13" r="1.6" fill="#2A2470"/>
      <path d="${mouths[mood]}" stroke="#2A2470" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
  }

  const icons = {
    home: `<svg viewBox="0 0 24 24"><path d="M4 20v-8.5C4 7 7.6 4 12 4s8 3 8 7.5V20h-5v-5a3 3 0 0 0-6 0v5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    therapist: `<svg viewBox="0 0 24 24"><path d="M3 5h11v8H7l-4 3zM10 13v3h7l4 3V8h-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    selfcare: `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/></svg>`,
    journal: `<svg viewBox="0 0 24 24"><path d="M6 3h12v18H6zM10 3v6l2-1.5L14 9V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    insights: `<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor"/></svg>`,
    left: `<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    right: `<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    lock: `<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
    search: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  };

  // ---------- design notes (shown beside the phone, never inside the product) ----------
  const NOTES = {
    opening: ["Opening line", "Counts effort, not mood. The words follow the week: lighter on an okay week, plain on a rough one. Same card every week."],
    showed: ["You showed up", "Only days with a check-in are drawn; empty days are blank, never a zero. The lifetime total only goes up. Faces are the smiley the user picked at the start of each chat. No red, no averages."],
    mind: ["On your mind", "Topic and feeling keywords, mirrored back. Tap a topic to see the check-ins it came from, so nothing is magic. Crisis words are never echoed."],
    notice: ["Worth noticing", "One pattern, found by code, shown only if it holds on 2+ check-ins. Worded as an observation, never a cause. This is the one thing the user couldn't have pieced together alone."],
    reached: ["What you reached for", "Tools grouped as body, thoughts and focus. Not 'what helped': Wysa only reads mood at the start of a chat, so we can't claim it."],
    step: ["One small step", "Built only from a tool the user has already opened, so it never lands on a Premium lock. On a rough week it shrinks to rest or grounding."],
    question: ["For future you", "Every report ends on a question, not homework. On hard weeks it turns to self-distance: people reason more kindly about a friend's problem than their own."],
    footer: ["Footer", "One honest line on privacy, Crisis Help in the same place every week, and Customize. Long-press any line for a hidden 'Not quite me'."],
    progress: ["Week in progress", "No half-built insights mid-week. The report lands Sunday evening, a fresh-start moment."],
    cover: ["Monthly cover", "Swipeable full-screen cards, one idea each. The monthly only shows what a single week can't."],
    words: ["Your words, then and now", "The standout. How the user's own feeling words shifted across the month, as a mirror. The count shows only when it rose: naming feelings precisely is linked to handling them better."],
    back: ["Comes back / faded", "Cross-week memory a person forgets. A topic can only 'fade' if it came with lower moods, so a friend disappearing never reads as progress."],
    playbook: ["Your playbook", "What you go back to, ranked by repeat use. Pin the top one to Home."],
    loop: ["The note comes back", "Last month's note to self returns with what actually happened. Proof from your past self, not from the app."],
    note: ["A note to next-month you", "One reflective question to write down or talk through. It's stored on the phone and never sent to the AI."],
    push: ["The push", "Sunday 7 PM: a new week is a fresh-start moment. The teaser creates curiosity without saying anything personal on a lock screen. On hard weeks it drops the teaser."],
    home: ["Home doorway", "The tab badge and a 'For your day' card point into Insights; the report itself lives in the tab."],
  };

  // ---------- render helpers ----------
  const tagNote = (id) => `data-note="${id}"`;
  const lp = `data-lp`;

  function weekCard(r) {
    const f = r.facts;
    const hidden = store.hidden;
    const pose = r.tone === "okay" ? "wave" : "cosy";

    if (r.inProgress) {
      return `
      <div class="card soft" ${tagNote("progress")}>
        <div class="eyebrow">This week so far</div>
        <div class="big">${f.checkins} <span>check-in${f.checkins === 1 ? "" : "s"}</span></div>
        <div class="days">${f.days.map((d) => `<div class="day ${d.future ? "future" : ""}">${face(d.mood, 30)}<span>${d.label[0]}</span></div>`).join("")}</div>
        <p class="muted">Your week lands Sunday evening.</p>
      </div>`;
    }

    const groups = Object.entries(f.groups).filter(([, list]) => list.length);
    return `
      <div class="hello" ${tagNote("opening")}>
        ${penguin(pose, 58)}
        <p ${lp}>${esc(r.slots.opening)}</p>
      </div>

      <div class="card hero" ${tagNote("showed")}>
        <div class="eyebrow light">You showed up</div>
        <div class="days">${f.days.map((d) => `<button class="day" data-day="${d.date}">${face(d.mood, 32)}<span>${d.label[0]}</span></button>`).join("")}</div>
        <div class="stats">
          <div><b>${f.checkins}</b><span>check-ins</span></div>
          <div><b>${f.toolUses}</b><span>tools</span></div>
          <div><b>${f.lifetime}</b><span>since you started</span></div>
        </div>
      </div>

      ${f.checkins && !hidden.includes("mind") ? `
      <div class="card" ${tagNote("mind")}>
        <div class="eyebrow">On your mind</div>
        <div class="topics">${f.topics.map((t) => `<button class="topic" data-topic="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        ${f.feelings.length ? `<p class="feel" ${lp}>You said you felt <em>${f.feelings.map(esc).join(", ")}</em></p>` : ""}
      </div>` : ""}

      ${r.slots.insight && !hidden.includes("notice") ? `
      <div class="card insight" ${tagNote("notice")}>
        <div class="eyebrow">Worth noticing</div>
        <p ${lp}>${esc(r.slots.insight)}</p>
      </div>` : ""}

      ${groups.length && !hidden.includes("reached") ? `
      <div class="card" ${tagNote("reached")}>
        <div class="eyebrow">What you reached for</div>
        <div class="groups">${groups.map(([g, list]) => `
          <div class="group"><span class="glabel">${E.GROUP_LABEL[g]}</span>
          <div class="chipset">${list.map((x) => `<span class="tool" ${lp}>${esc(x.tool)}<i>×${x.count}</i></span>`).join("")}</div></div>`).join("")}
        </div>
      </div>` : ""}

      <div class="card" ${tagNote("step")}>
        <div class="eyebrow">One small step</div>
        <p ${lp}>${esc(r.slots.step)}</p>
        <button class="cta ${state.reminder && r.step.action.startsWith("Remind") ? "done" : ""}" data-action="${esc(r.step.action)}">${state.reminder && r.step.action.startsWith("Remind") ? "Reminder set" : esc(r.step.action)}</button>
      </div>

      <div class="card question" ${tagNote("question")}>
        <div class="eyebrow light">For future you</div>
        <p class="q">${esc(r.slots.question)}</p>
        <div class="row">
          <button class="pill white" data-write="${esc(r.slots.question)}">Write it in Journal</button>
          <button class="pill ghost" data-talk="${esc(r.slots.question)}">Talk it through</button>
        </div>
      </div>

      <div class="foot" ${tagNote("footer")}>
        ${r.slots.footer ? `<p class="sos-line">${esc(r.slots.footer)}</p>` : ""}
        <p>Made from your check-ins, topics and tools. Never your exact words.</p>
        <div class="row center"><button class="link" data-sos>Crisis Help</button><span>·</span><button class="link" data-customize>Customize</button></div>
      </div>`;
  }

  function monthCover(m) {
    if (!m) {
      return `<div class="card soft center-text" ${tagNote("cover")}>
        <div class="eyebrow">December</div><p class="muted">Your December lands on 1 Jan.</p></div>`;
    }
    const f = m.facts;
    return `
      <button class="cover" data-story ${tagNote("cover")}>
        <div class="eyebrow light">Your month</div>
        <h3>${esc(m.label)}</h3>
        <p>${esc(m.slots.opening)}</p>
        <div class="cal mini">${calendar(f, 14)}</div>
        <span class="play">Open ${esc(m.label)} <b>→</b></span>
      </button>
      <p class="muted small center-text">${f.checkins} check-ins · ${f.activeDays} days · ${f.toolsTried} tools tried</p>`;
  }

  function calendar(f, size = 22) {
    const blanks = Array(f.firstDow).fill(`<span class="cell"></span>`).join("");
    return `<div class="dow">${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<span>${d}</span>`).join("")}</div>
      <div class="grid">${blanks}${f.calendar.map((c) => `<span class="cell">${c.mood ? face(c.mood, size) : `<i>${c.day}</i>`}</span>`).join("")}</div>`;
  }

  function storySlides(m) {
    const f = m.facts;
    const s = [];
    s.push({ note: "cover", bg: "g1", html: `
      <div class="eyebrow light">Your month</div>
      <h2>${esc(m.slots.opening)}</h2>
      <div class="cal">${calendar(f, 26)}</div>
      <div class="stats light"><div><b>${f.activeDays}</b><span>days</span></div><div><b>${f.checkins}</b><span>check-ins</span></div><div><b>${f.lifetime}</b><span>since you started</span></div></div>` });
    if (f.words) s.push({ note: "words", bg: "g2", html: `
      <div class="eyebrow light">Your words, then and now</div>
      <div class="then"><span>First week</span>${f.words.first.map((w) => `<b ${lp}>${esc(w)}</b>`).join("")}</div>
      <div class="arrow">↓</div>
      <div class="now"><span>Last week</span>${f.words.last.map((w) => `<b ${lp}>${esc(w)}</b>`).join("")}</div>
      ${f.vocabulary ? `<p class="sub" ${lp}>You named ${f.vocabulary.now} different feelings this month, up from ${f.vocabulary.before} in ${esc(f.vocabulary.prevName)}.</p>` : ""}` });
    if (f.recurring || f.faded) s.push({ note: "back", bg: "g3", html: `
      ${f.recurring ? `<div class="eyebrow light">What keeps coming back</div>
      <h2 ${lp}>${esc(cap(f.recurring.topic))}</h2>
      <p class="sub" ${lp}>In ${f.recurring.weeks === f.recurring.of ? "every week" : `${f.recurring.weeks} of ${f.recurring.of} weeks`}${f.recurring.mostly ? `, mostly on ${f.recurring.mostly}` : ""}.</p>` : ""}
      ${f.faded ? `<div class="faded"><div class="eyebrow light">What faded</div><p ${lp}><b>${esc(cap(f.faded.topic))}</b> came up in your first ${f.faded.lastWeek === 1 ? "week" : `${f.faded.lastWeek} weeks`}. Not since.</p></div>` : ""}` });
    if (f.playbook.length) s.push({ note: "playbook", bg: "g4", html: `
      <div class="eyebrow light">Your playbook</div>
      <h2>What you go back to</h2>
      <ol class="play-list">${f.playbook.map((p) => `<li ${lp}><b>${esc(p.tool)}</b><span>${p.count} times${p.mostly ? `, mostly on ${p.mostly}` : ""} · ${m.groupLabel[p.group].toLowerCase()}</span></li>`).join("")}</ol>
      <button class="pill white" data-pin="${esc(f.playbook[0].tool)}">Pin ${esc(f.playbook[0].tool)} to Home</button>` });
    if (f.loop) s.push({ note: "loop", bg: "g5", html: `
      <div class="eyebrow light">In ${esc(f.loop.prevName)} you told yourself</div>
      <h2 class="quote">“${esc(f.loop.text)}”</h2>
      ${f.loop.evidence ? `<p class="sub">${esc(f.loop.evidence)}</p>` : ""}` });
    s.push({ note: "note", bg: "g6", html: `
      ${penguin("wave", 64)}
      <div class="eyebrow light">A note to ${esc(m.nextName)}-you</div>
      <h2>${esc(m.slots.question)}</h2>
      <p class="sub">It comes back at the top of your ${esc(m.nextName)} report.</p>
      <div class="row"><button class="pill white" data-write="${esc(m.slots.question)}">Write it</button><button class="pill ghost" data-talk="${esc(m.slots.question)}">Talk it through</button></div>
      <p class="tiny">Made from your check-ins, topics and tools. Never your exact words.</p>` });
    return s;
  }

  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  // ---------- screens ----------
  function statusBar(dark) {
    return `<div class="status ${dark ? "dark" : ""}"><span>7:02</span><span class="sig"><i></i><i></i><i></i><b></b></span></div>`;
  }

  function tabBar() {
    const items = [["home", "Home"], ["therapist", "Therapist"], ["selfcare", "Self-care"], ["journal", "Journal"], ["insights", "Insights"]];
    return `<nav class="tabbar">${items.map(([k, l]) => `
      <button class="${state.tab === k ? "on" : ""}" data-tab="${k}">${icons[k]}<span>${l}</span>${k === "insights" && !state.seenReport ? `<em class="dot"></em>` : ""}</button>`).join("")}</nav>`;
  }

  function lockScreen() {
    return `
      <div class="lock">
        ${statusBar(true)}
        <div class="clock"><span>Sunday 20 December</span><b>19:00</b></div>
        <button class="notif" data-open-push ${tagNote("push")}>
          <div class="appicon">${penguin("wave", 30)}</div>
          <div><div class="nhead"><b>Wysa</b><span>now</span></div>
          <p>Your week with Wysa is ready. One thing stood out.</p></div>
        </button>
        <p class="hint">Tap the notification</p>
      </div>`;
  }

  function homeScreen() {
    return `
      <div class="scroll">
        <div class="home-top">
          <button class="sos" data-sos>Crisis Help</button>
          <h1>Good Evening, ${esc(D.nickname)}</h1>
        </div>
        <button class="talk" data-talk="">
          ${penguin("wave", 54)}
          <div><b>Talk to Wysa</b><span>Pick up where you left off</span></div>
        </button>
        <h4 class="section">For your day</h4>
        <div class="timeline" ${tagNote("home")}>
          ${!state.seenReport ? `<button class="tl new" data-tab="insights"><i></i><div><b>Your week is ready</b><span>14 – 20 Dec · 30 sec</span></div></button>` : ""}
          <button class="tl" data-tab="selfcare"><i></i><div><b>Plan Your Day</b><span>5 min</span></div></button>
          <button class="tl" data-talk=""><i></i><div><b>Evening check-in</b><span>2 min</span></div></button>
        </div>
      </div>`;
  }

  function selfcareScreen() {
    const packs = [["Low Mood", 11, "p1"], ["Worry and Anxiety", 11, "p2"], ["Sleep", 6, "p3"], ["Relationships", 10, "p4"], ["Confidence", 8, "p5"], ["Work Related", null, "p6"]];
    return `<div class="scroll">
      <h2 class="title">Library</h2>
      <div class="searchbar">${icons.search}<span>Search meditations, exercises...</span></div>
      <div class="chips"><span>worries</span><span>stress</span><span>motivation</span></div>
      <div class="packs">${packs.map(([n, k, c]) => `<div class="pack ${c}"><b>${n}</b>${k ? `<span>${k} TOOLS</span>` : ""}</div>`).join("")}</div>
    </div>`;
  }

  function journalScreen() {
    return `<div class="scroll">
      <h2 class="title">Journal</h2>
      <h4 class="section">Notes to future you</h4>
      ${state.journal.map((j) => `<div class="card"><div class="eyebrow">${esc(j.date)}</div><p class="muted small">${esc(j.q)}</p><p>${esc(j.a)}</p></div>`).join("")}
    </div>`;
  }

  function therapistScreen() {
    return `<div class="scroll">
      <h2 class="title">Therapist</h2>
      <div class="card soft"><p>Talk to a human therapist or coach, one session a week.</p><button class="cta">See options</button></div>
    </div>`;
  }

  function insightsScreen() {
    state.seenReport = true;
    const isWeek = state.mode === "week";
    let body, label, canPrev, canNext;
    if (isWeek) {
      const r = E.weeklyReport(D, weeks[state.weekIdx]);
      label = r.inProgress ? "This week" : r.label;
      canPrev = state.weekIdx > 0;
      canNext = state.weekIdx < weeks.length - 1;
      body = weekCard(r);
    } else {
      const ym = months[state.monthIdx];
      const m = ym ? E.monthlyReport(D, ym) : null;
      label = m ? m.label : "December";
      canPrev = state.monthIdx > 0;
      canNext = state.monthIdx < months.length;
      body = monthCover(m);
    }
    return `
      <div class="scroll" id="insights">
        <h2 class="title">Insights</h2>
        <div class="seg"><button class="${isWeek ? "on" : ""}" data-mode="week">Weekly</button><button class="${!isWeek ? "on" : ""}" data-mode="month">Monthly</button></div>
        <div class="period">
          <button data-step="-1" ${canPrev ? "" : "disabled"} aria-label="Previous">${icons.left}</button>
          <span>${esc(label)}</span>
          <button data-step="1" ${canNext ? "" : "disabled"} aria-label="Next">${icons.right}</button>
        </div>
        <div class="report">${body}</div>
      </div>`;
  }

  // ---------- render ----------
  const app = $("#app");
  function render(keepScroll) {
    const prev = $(".scroll", app);
    const y = keepScroll && prev ? prev.scrollTop : 0;
    if (state.tab === "lock") {
      app.innerHTML = lockScreen();
    } else {
      const screen = { home: homeScreen, insights: insightsScreen, selfcare: selfcareScreen, journal: journalScreen, therapist: therapistScreen }[state.tab]();
      app.innerHTML = `${statusBar()}<div class="screen">${screen}</div>${tabBar()}<div id="layer"></div><div id="toast"></div>`;
    }
    const sc = $(".scroll", app);
    if (sc) sc.scrollTop = y;
    applyNotes();
    syncControls();
  }

  // ---------- overlays ----------
  function sheet(html, cls = "") {
    const layer = $("#layer");
    layer.innerHTML = `<div class="backdrop" data-close></div><div class="sheet ${cls}"><div class="grab"></div>${html}</div>`;
    requestAnimationFrame(() => layer.classList.add("open"));
  }
  function closeSheet() {
    const layer = $("#layer");
    if (!layer) return;
    layer.classList.remove("open");
    setTimeout(() => (layer.innerHTML = ""), 220);
  }
  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function openStory() {
    const m = E.monthlyReport(D, months[state.monthIdx]);
    const slides = storySlides(m);
    let i = 0;
    const layer = $("#layer");
    const draw = () => {
      const sl = slides[i];
      layer.innerHTML = `<div class="story ${sl.bg}" ${tagNote(sl.note)}>
        <div class="bars">${slides.map((_, k) => `<i class="${k < i ? "full" : k === i ? "now" : ""}"></i>`).join("")}</div>
        <button class="x" data-close aria-label="Close">${icons.close}</button>
        <div class="slide">${sl.html}</div>
        <button class="tap prev" aria-label="Previous card"></button><button class="tap next" aria-label="Next card"></button>
      </div>`;
      layer.classList.add("open");
      applyNotes();
    };
    layer.onclick = (e) => {
      // Tap the right side for the next card, the left side to go back; real buttons keep their own action.
      if (e.target.closest("button:not(.tap), [data-close]")) return;
      const box = layer.getBoundingClientRect();
      const forward = e.target.closest(".tap.next") || (!e.target.closest(".tap.prev") && e.clientX > box.left + box.width / 2);
      if (forward) { if (i < slides.length - 1) { i++; draw(); } else close(); }
      else if (i > 0) { i--; draw(); }
    };
    let x0 = null;
    layer.ontouchstart = (e) => (x0 = e.touches[0].clientX);
    layer.ontouchend = (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { i = Math.max(0, Math.min(slides.length - 1, i + (dx < 0 ? 1 : -1))); draw(); }
      x0 = null;
    };
    const close = () => { layer.onclick = null; layer.classList.remove("open"); layer.innerHTML = ""; applyNotes(); };
    state.closeStory = close;
    draw();
  }

  function trace(sessionsFilter, title) {
    const list = D.sessions.filter(sessionsFilter);
    sheet(`<h3>${esc(title)}</h3>
      <p class="muted small">From these check-ins:</p>
      ${list.map((s) => `<div class="trace-row">${face(s.mood, 26)}<div><b>${new Date(s.date + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}</b><span>${s.topics.map(esc).join(", ")}${s.tools.length ? ` · ${s.tools.map(esc).join(", ")}` : ""}</span></div></div>`).join("")}
      <button class="cta ghosty" data-close>Done</button>`);
  }

  // ---------- events ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, [data-close]");
    if (!t || !app.contains(t)) return;
    const d = t.dataset;
    if ("close" in d) { if (state.closeStory && $(".story")) state.closeStory(); else closeSheet(); return; }
    if ("openPush" in d) { state.tab = "insights"; state.mode = "week"; state.weekIdx = weeks.indexOf("2026-12-14"); render(); return; }
    if (d.tab) { state.tab = d.tab; render(); return; }
    if (d.mode) { state.mode = d.mode; render(); return; }
    if (d.step) {
      if (state.mode === "week") state.weekIdx = Math.max(0, Math.min(weeks.length - 1, state.weekIdx + Number(d.step)));
      else state.monthIdx = Math.max(0, Math.min(months.length, state.monthIdx + Number(d.step)));
      render(); return;
    }
    if ("story" in d) { openStory(); return; }
    if (d.day) {
      const s = D.sessions.find((x) => x.date === d.day);
      if (s) trace((x) => x.date === d.day, "That day");
      return;
    }
    if (d.topic) {
      const start = weeks[state.weekIdx], end = E.weekStart(start) && new Date(new Date(start + "T00:00:00Z").getTime() + 6 * 864e5).toISOString().slice(0, 10);
      trace((x) => x.date >= start && x.date <= end && x.topics.includes(d.topic), cap(d.topic));
      return;
    }
    if (d.action) {
      if (d.action.startsWith("Remind")) { state.reminder = true; render(true); toast("Reminder set for Monday, 8 AM"); }
      else if (d.action === "Try grounding") sosSheet(true);
      else talk("");
      return;
    }
    if ("write" in d) { write(d.write); return; }
    if ("talk" in d) { talk(d.talk); return; }
    if ("sos" in d) { sosSheet(); return; }
    if ("customize" in d) { customize(); return; }
    if (d.pin) { toast(`${d.pin} pinned to Home`); return; }
    if ("save" in d) {
      const v = $("#note-text").value.trim();
      if (v) state.journal.unshift({ date: "Today", q: d.save, a: v });
      closeSheet(); toast(v ? "Saved to Journal" : "Nothing saved");
      return;
    }
    if (d.toggle) {
      const h = new Set(store.hidden);
      h.has(d.toggle) ? h.delete(d.toggle) : h.add(d.toggle);
      store.hidden = [...h];
      t.classList.toggle("on", !h.has(d.toggle));
      const sc = $(".screen .scroll", app);
      const y = sc ? sc.scrollTop : 0;
      $(".report", app) && ($(".report", app).innerHTML = weekCard(E.weeklyReport(D, weeks[state.weekIdx])));
      if (sc) sc.scrollTop = y;
      applyNotes();
      return;
    }
    if ("notme" in d) {
      const el = lpTarget;
      closeSheet();
      if (el) { el.classList.add("gone"); setTimeout(() => (el.style.display = "none"), 250); }
      toast("Hidden. Thanks, this helps us get it right.");
      return;
    }
  });

  function write(q) {
    sheet(`<h3>Journal</h3><p class="muted">${esc(q)}</p>
      <textarea id="note-text" rows="4" placeholder="Write a line or two..."></textarea>
      <p class="tiny left">Stays on your phone. Never sent to the AI.</p>
      <button class="cta" data-save="${esc(q)}">Save</button>`);
    setTimeout(() => $("#note-text") && $("#note-text").focus(), 250);
  }
  function talk(q) {
    sheet(`<div class="chat">
      <div class="bubble wysa">${q ? `Want to think about this together? <b>${esc(q)}</b>` : `Hey ${esc(D.nickname)}, how are you feeling right now?`}</div>
      <div class="moods">${[1, 2, 3, 4, 5].map((m) => face(m, 34)).join("")}</div>
</div>
      <button class="cta ghosty" data-close>Close</button>`);
  }
  function sosSheet(grounding) {
    sheet(`<h3>Crisis Help</h3>
      <p class="muted">You don't have to handle this alone.</p>
      <div class="sos-list">
        <button class="sos-item ${grounding ? "hl" : ""}"><b>Grounding exercise</b><span>A few minutes to steady yourself</span></button>
        <button class="sos-item"><b>My safety plan</b><span>Your steps and people</span></button>
        <button class="sos-item"><b>Helplines</b><span>Talk to someone now</span></button>
      </div>
      <button class="cta ghosty" data-close>Close</button>`);
  }
  function customize() {
    const h = store.hidden;
    const rows = [["mind", "On your mind"], ["notice", "Worth noticing"], ["reached", "What you reached for"]];
    sheet(`<h3>Customize</h3><p class="muted small">Choose what your weekly report shows.</p>
      ${rows.map(([k, l]) => `<button class="switch ${h.includes(k) ? "" : "on"}" data-toggle="${k}"><span>${l}</span><i></i></button>`).join("")}
      <p class="tiny left">"You showed up" and the closing question always stay.</p>
      <button class="cta ghosty" data-close>Done</button>`);
  }

  // Long-press: hidden "Not quite me"
  let lpTimer = null, lpTarget = null;
  app.addEventListener("pointerdown", (e) => {
    const el = e.target.closest("[data-lp]");
    if (!el) return;
    lpTimer = setTimeout(() => {
      lpTarget = el;
      el.classList.add("pressed");
      sheet(`<p class="muted small">“${esc(el.textContent.trim().slice(0, 80))}”</p>
        <button class="cta" data-notme>Not quite me</button>
        <button class="cta ghosty" data-close>Cancel</button>`, "compact");
      setTimeout(() => el.classList.remove("pressed"), 400);
    }, 550);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => app.addEventListener(ev, () => clearTimeout(lpTimer)));
  app.addEventListener("contextmenu", (e) => e.target.closest("[data-lp]") && e.preventDefault());

  // ---------- outside the phone: demo controls, notes, pipeline ----------
  function applyNotes() {
    const on = state.notes;
    document.body.classList.toggle("notes-on", on);
    $$(".note-dot", app).forEach((n) => n.remove());
    const list = $("#notes-list");
    if (!list) return;
    if (!on) { list.innerHTML = ""; return; }
    const ids = [];
    $$("[data-note]", app).forEach((el) => {
      const id = el.dataset.note;
      if (!NOTES[id] || ids.includes(id) || el.offsetParent === null && !el.closest(".story")) return;
      ids.push(id);
      const dot = document.createElement("span");
      dot.className = "note-dot";
      dot.textContent = ids.length;
      el.style.position = el.style.position || "relative";
      el.appendChild(dot);
    });
    list.innerHTML = ids.length
      ? ids.map((id, k) => `<li><span class="n">${k + 1}</span><div><b>${NOTES[id][0]}</b><p>${NOTES[id][1]}</p></div></li>`).join("")
      : `<li class="empty">Open the Insights tab to see notes.</li>`;
  }

  function syncControls() {
    $$("[data-jump]").forEach((b) => {
      const j = b.dataset.jump;
      const active =
        (j === "push" && state.tab === "lock") ||
        (state.tab === "insights" && state.mode === "week" && weeks[state.weekIdx] === j) ||
        (state.tab === "insights" && state.mode === "month" && j === "month");
      b.classList.toggle("on", active);
    });
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-jump], #notes-toggle, #trace-btn, #trace-link, [data-close-modal]");
    if (!b || app.contains(b)) return;
    if (b.id === "notes-toggle") { state.notes = !state.notes; b.setAttribute("aria-pressed", state.notes); applyNotes(); return; }
    if (b.id === "trace-btn" || b.id === "trace-link") { e.preventDefault(); showTrace(); return; }
    if ("closeModal" in b.dataset) { $("#modal").hidden = true; return; }
    const j = b.dataset.jump;
    if (state.closeStory && $(".story")) state.closeStory();
    if (j === "push") { state.tab = "lock"; state.seenReport = false; }
    else if (j === "month") { state.tab = "insights"; state.mode = "month"; state.monthIdx = months.indexOf("2026-11"); render(); openStory(); return; }
    else { state.tab = "insights"; state.mode = "week"; state.weekIdx = weeks.indexOf(j); }
    render();
  });

  function showTrace() {
    const start = state.mode === "week" ? weeks[state.weekIdx] : "2026-12-14";
    const r = E.weeklyReport(D, start);
    const t = r.trace;
    const pre = (o) => `<pre>${esc(Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n"))}</pre>`;
    const rows = (list) => `<div class="rows">${list.map((s) => `<div class="${s.risk ? "risk" : ""}">${new Date(s.date + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })} · mood ${s.mood} · ${esc(s.topics.join(", "))} · ${esc(s.feelings.join(", "))}${s.tools.length ? ` · ${esc(s.tools.join(", "))}` : ""}${s.risk ? " · risk flag" : ""}</div>`).join("") || "<div>No check-ins</div>"}</div>`;
    $("#modal-body").innerHTML = `
      <h3>How the ${esc(r.label)} report was made</h3>
      <ol class="pipe">
        <li><b>Inputs.</b> What Wysa keeps per check-in: start mood, topic and feeling keywords, tools used, risk flag. No chat text.${rows(t.inputs)}</li>
        <li><b>Tone: ${esc(t.tone.tone)}.</b> ${esc(t.tone.reason)}. Any risk flag means crisis wording, no exceptions. Tone changes words only, never which cards appear.</li>
        <li><b>Facts</b> (code, not AI): counts, topics, feeling words with crisis words removed, tool groups, one pattern.${pre({ topics: t.facts.topics, feelings: t.facts.feelings, pattern: t.facts.pattern, groups: t.facts.groups })}</li>
        <li><b>Words.</b> Short slots filled from facts + tone. In production an LLM writes these from de-identified facts; here templates do, which is also the fallback.${pre(t.slots)}</li>
        <li><b>Checks: ${esc(t.checks)}.</b> No crisis words echoed, no causal claims, no clinical labels, 120-character limit per line.</li>
      </ol>`;
    $("#modal").hidden = false;
  }

  // ---------- phone scaling ----------
  function fit() {
    const frame = $(".phone");
    if (!frame) return;
    const h = window.innerHeight - 40;
    const w = window.innerWidth < 760 ? window.innerWidth - 24 : 9999;
    const s = Math.min(1, h / 880, w / 420);
    document.documentElement.style.setProperty("--s", s.toFixed(3));
  }
  window.addEventListener("resize", fit);
  fit();
  render();
})();
