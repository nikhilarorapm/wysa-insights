/*
 * Report engine: de-identified check-ins in, weekly and monthly reports out.
 *
 * Pipeline (same shape as production would use):
 *   1. inputs   - session-start mood, topic + feeling keywords, tools used, risk flag
 *   2. tone     - risk flag is the floor (any flag = crisis wording); on top, a
 *                 severity read of mood + keywords. In production that read is an
 *                 LLM call on de-identified keywords; here it is a scored stand-in.
 *   3. facts    - counts, topics, words, tool groups, one pattern. Code, not LLM.
 *   4. words    - short copy slots filled from facts + tone. In production an LLM
 *                 writes these slots; here templates do, which is also the fallback.
 *   5. checks   - no crisis words echoed, no causal claims, length limits.
 *
 * The tone only changes the words. Every week gets the same cards.
 */
(function (root) {
  const DAY = 86400000;
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DOW_LONG = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MON_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Feeling words that are never shown back to the user.
  const CRISIS_WORDS = ["hopeless", "worthless", "trapped", "suicidal", "burden", "empty", "numb", "unsafe"];
  // Words the copy must never use: causal claims and clinical labels.
  const BANNED_IN_COPY = ["because", "helped", "fixed", "caused", "cured", "symptom", "disorder", "depression", "diagnos", "trigger"];

  // Tools as named in Wysa's Self-care Library (Grounding lives in Crisis Help).
  const TOOL_GROUP = {
    "Plan Your Day": "focus",
    "Getting Going": "focus", // shown truncated in the app ("Getting Going With...")
    "Problem Solving": "focus",
    "Tackling Procrastination": "focus",
    "Learning to say 'NO'": "thoughts",
    "Reframing Thoughts": "thoughts",
    "The CBT Cycle": "thoughts",
      "Grounding": "body",
  };
  const GROUP_LABEL = { body: "Body", thoughts: "Thoughts", focus: "Focus" };

  // Severity weights standing in for the LLM's read of context.
  const TOPIC_WEIGHT = { "family conflict": 2, family: 1, loss: 2, breakup: 1.5, health: 1 };
  const FEELING_WEIGHT = { hopeless: 3, alone: 1.5, drained: 1, low: 1, guilty: 0.5, numb: 2 };
  const HEAVY_THRESHOLD = 1.5;

  // ---------- dates ----------
  const parse = (s) => new Date(s + "T00:00:00Z");
  const fmt = (d) => d.toISOString().slice(0, 10);
  const addDays = (s, n) => fmt(new Date(parse(s).getTime() + n * DAY));
  const dow = (s) => parse(s).getUTCDay();
  const weekStart = (s) => addDays(s, -((dow(s) + 6) % 7)); // Monday
  const monthKey = (s) => s.slice(0, 7);
  const monthName = (ym) => MONTHS[Number(ym.slice(5, 7)) - 1];
  const nextMonthKey = (ym) => {
    const [y, m] = ym.split("-").map(Number);
    return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  };
  const prevMonthKey = (ym) => {
    const [y, m] = ym.split("-").map(Number);
    return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  };
  const dayLabel = (s) => `${Number(s.slice(8))} ${MON_SHORT[Number(s.slice(5, 7)) - 1]}`;
  const rangeLabel = (a, b) =>
    a.slice(5, 7) === b.slice(5, 7) ? `${Number(a.slice(8))} – ${dayLabel(b)}` : `${dayLabel(a)} – ${dayLabel(b)}`;

  // ---------- small helpers ----------
  const countBy = (arr) => arr.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const sortedCounts = (map) => [...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const times = (k) => (k === 1 ? "once" : k === 2 ? "twice" : `${k} times`);
  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const isCrisisWord = (w) => CRISIS_WORDS.includes(w.toLowerCase());

  function mostlyOn(dates) {
    if (dates.length < 3) return null;
    const [[d, k]] = sortedCounts(countBy(dates.map(dow)));
    return k / dates.length > 0.5 ? DOW_LONG[d] : null;
  }

  // ---------- step 2: tone ----------
  function readTone(sessions) {
    if (!sessions.length) return { tone: "okay", reason: "no check-ins", score: 0 };
    if (sessions.some((s) => s.risk)) return { tone: "crisis", reason: "risk flag (floor rule)", score: null };
    const n = sessions.length;
    const lowShare = sessions.filter((s) => s.mood <= 2).length / n;
    const avg = sessions.reduce((a, s) => a + s.mood, 0) / n;
    let kw = 0;
    sessions.forEach((s) => {
      s.topics.forEach((t) => (kw += TOPIC_WEIGHT[t] || 0));
      s.feelings.forEach((f) => (kw += FEELING_WEIGHT[f] || 0));
    });
    const score = +(lowShare * 2 + (3 - avg) + kw / n).toFixed(2);
    return {
      tone: score >= HEAVY_THRESHOLD ? "heavy" : "okay",
      reason: `severity ${score} vs threshold ${HEAVY_THRESHOLD} (stand-in for LLM read)`,
      score,
    };
  }

  // ---------- step 3: facts ----------
  function feelingsOf(sessions) {
    // Never echo crisis words, and leave out every feeling from a risk-flagged session.
    const words = sessions.filter((s) => !s.risk).flatMap((s) => s.feelings).filter((w) => !isCrisisWord(w));
    return sortedCounts(countBy(words)).map(([w]) => w);
  }

  function toolGroups(sessions) {
    const counts = sortedCounts(countBy(sessions.flatMap((s) => s.tools)));
    const groups = { body: [], thoughts: [], focus: [] };
    counts.forEach(([tool, k]) => groups[TOOL_GROUP[tool] || "focus"].push({ tool, count: k }));
    return groups;
  }

  function findPattern(sessions, tone) {
    if (sessions.length < 3) return null;
    const toolsIn = (ss) => sortedCounts(countBy(ss.flatMap((s) => s.tools)));

    if (tone !== "okay") {
      // Agency on a hard week: which tool they reached for on low days.
      const low = sessions.filter((s) => s.mood <= 2);
      const [top] = toolsIn(low);
      if (top && top[1] >= 2) return { kind: "tool-on-low-days", text: `When it got heavy, you reached for ${top[0]} ${times(top[1])}.` };
    } else {
      // A tool that keeps showing up on good days.
      const best = Math.max(...sessions.map((s) => s.mood));
      for (const [tool, k] of toolsIn(sessions)) {
        const withTool = sessions.filter((s) => s.tools.includes(tool));
        if (k >= 2 && best >= 4 && withTool.every((s) => s.mood === best)) {
          return { kind: "tool-on-good-days", text: `${k === 2 ? "Both" : `All ${k}`} days you opened ${tool} were good days.` };
        }
      }
    }
    // A topic present in every low check-in (never a topic from a risk-flagged session).
    const low = sessions.filter((s) => s.mood <= 2 && !s.risk);
    if (low.length >= 2) {
      const shared = low[0].topics.filter((t) => low.every((s) => s.topics.includes(t)));
      if (shared.length) {
        const where = low.length === sessions.length ? "in every check-in this week" : `in all ${low.length} of your lowest check-ins`;
        return { kind: "topic-on-low-days", text: `${cap(shared[0])} came up ${where}.` };
      }
    }
    return null;
  }

  function nextStep(tone, weekSessions, history) {
    if (tone === "crisis") return { text: "Go easy on yourself this week. Wysa's here whenever you want to talk.", action: "Talk to Wysa", tool: null };
    if (tone === "heavy") return { text: "Rest counts this week. If it gets heavy, grounding is one tap away.", action: "Try grounding", tool: "Grounding" };
    // Only ever suggest a tool the user has already opened, so it never lands on a Premium lock.
    const opened = new Set(history.flatMap((s) => s.tools));
    const ranked = sortedCounts(countBy(weekSessions.flatMap((s) => s.tools))).map(([t]) => t);
    const pick = ranked.find((t) => TOOL_GROUP[t] !== "body" && opened.has(t)) || ranked[0];
    if (!pick) return { text: "A two-minute check-in on Monday, before the week gets going.", action: "Remind me Monday, 8 AM", tool: null };
    return { text: `${pick}, first thing Monday.`, action: "Remind me Monday, 8 AM", tool: pick };
  }

  // ---------- step 4: words ----------
  function opening(tone, n, name) {
    if (n === 0) return `No check-ins this week, ${name}. Whenever you're ready, Wysa's here.`;
    if (tone === "crisis") return `That was a hard week, ${name}. You kept coming back, and that matters.`;
    if (tone === "heavy") return `Rough week, ${name}. You still showed up ${times(n)}.`;
    if (n <= 2) return `${n === 1 ? "One check-in" : "Two check-ins"} this week, ${name}. That counts.`;
    return `${n} check-ins this week, ${name}. That's you showing up for you.`;
  }

  function question(tone) {
    return tone === "okay"
      ? "What would next-Sunday you thank you for doing this week?"
      : "If a friend had the week you just had, what would you tell them?";
  }

  // ---------- step 5: checks ----------
  function checkCopy(slots) {
    const problems = [];
    Object.entries(slots).forEach(([k, v]) => {
      if (!v) return;
      const text = String(v).toLowerCase();
      CRISIS_WORDS.forEach((w) => text.includes(w) && problems.push(`${k}: echoes crisis word "${w}"`));
      BANNED_IN_COPY.forEach((w) => text.includes(w) && problems.push(`${k}: banned word "${w}"`));
      if (text.length > 120) problems.push(`${k}: longer than 120 characters`);
    });
    return problems;
  }

  // ---------- weekly ----------
  function weeklyReport(data, start) {
    const end = addDays(start, 6);
    const all = data.sessions;
    const week = all.filter((s) => s.date >= start && s.date <= end);
    const history = all.filter((s) => s.date <= end);
    const inProgress = data.today <= end;

    const t = readTone(week);
    const days = [...Array(7)].map((_, i) => {
      const d = addDays(start, i);
      const first = week.find((s) => s.date === d);
      return { date: d, label: DOW[dow(d)], mood: first ? first.mood : null, future: d > data.today };
    });
    const topics = sortedCounts(countBy(week.flatMap((s) => s.topics))).slice(0, 2).map(([x]) => x);
    const facts = {
      checkins: week.length,
      toolUses: week.reduce((a, s) => a + s.tools.length, 0),
      lifetime: history.length,
      days,
      topics,
      feelings: feelingsOf(week).slice(0, 4),
      groups: toolGroups(week),
      pattern: findPattern(week, t.tone),
    };
    const step = nextStep(t.tone, week, history);
    const slots = {
      opening: opening(t.tone, week.length, data.nickname),
      insight: facts.pattern && facts.pattern.text,
      step: step.text,
      question: question(t.tone),
      footer: t.tone === "crisis" ? "Need someone now? Crisis Help is always one tap away." : null,
    };
    const problems = checkCopy(slots);
    if (problems.length) throw new Error("Copy checks failed: " + problems.join("; "));

    return {
      type: "week",
      start,
      end,
      label: rangeLabel(start, end),
      inProgress,
      tone: t.tone,
      facts,
      step,
      slots,
      trace: {
        inputs: week.map(({ date, mood, topics, feelings, tools, risk }) => ({ date, mood, topics, feelings, tools, ...(risk ? { risk } : {}) })),
        tone: t,
        facts: { ...facts, days: undefined },
        slots,
        checks: "passed",
      },
    };
  }

  function listWeeks(data) {
    const first = weekStart(data.sessions[0].date);
    const last = weekStart(data.today);
    const out = [];
    for (let w = first; w <= last; w = addDays(w, 7)) out.push(w);
    return out;
  }

  // ---------- monthly ----------
  function monthlyReport(data, ym) {
    const all = data.sessions;
    const month = all.filter((s) => monthKey(s.date) === ym);
    const prev = all.filter((s) => monthKey(s.date) === prevMonthKey(ym));
    const monthEnd = addDays(nextMonthKey(ym) + "-01", -1);
    const name = monthName(ym);
    const nextName = monthName(nextMonthKey(ym));

    // Group the month's check-ins by week.
    const byWeek = new Map();
    month.forEach((s) => {
      const w = weekStart(s.date);
      byWeek.set(w, [...(byWeek.get(w) || []), s]);
    });
    const weeks = [...byWeek.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, ss]) => ss);

    // Calendar
    const daysInMonth = Number(monthEnd.slice(8));
    const firstDow = (dow(ym + "-01") + 6) % 7; // Monday-first grid offset
    const calendar = [...Array(daysInMonth)].map((_, i) => {
      const d = `${ym}-${String(i + 1).padStart(2, "0")}`;
      const s = month.find((x) => x.date === d);
      return { date: d, day: i + 1, mood: s ? s.mood : null };
    });

    // Words, then and now
    const weekWords = weeks.map(feelingsOf).filter((w) => w.length);
    const words = weekWords.length >= 2 ? { first: weekWords[0].slice(0, 3), last: weekWords[weekWords.length - 1].slice(0, 3) } : null;
    const distinct = new Set(feelingsOf(month)).size;
    const distinctPrev = new Set(feelingsOf(prev)).size;
    const vocabulary = prev.length && distinct > distinctPrev ? { now: distinct, before: distinctPrev, prevName: monthName(prevMonthKey(ym)) } : null;

    // What keeps coming back, what faded (topics from risk-flagged sessions left out)
    const safe = (ss) => ss.filter((s) => !s.risk);
    const weekTopics = weeks.map((ss) => new Set(safe(ss).flatMap((s) => s.topics)));
    const topicCounts = sortedCounts(countBy(weekTopics.flatMap((set) => [...set])));
    const recurring = weeks.length >= 3
      ? topicCounts
          .filter(([, k]) => k >= 3)
          .slice(0, 1)
          .map(([topic, k]) => ({ topic, weeks: k, of: weeks.length, mostly: mostlyOn(safe(month).filter((s) => s.topics.includes(topic)).map((s) => s.date)) }))[0] || null
      : null;
    let faded = null;
    if (weeks.length >= 4) {
      const lastTwo = weekTopics.slice(-2);
      const lastSeenWeek = (t) => weekTopics.reduce((acc, set, i) => (set.has(t) ? i : acc), -1);
      // Only topics that came with lower moods than usual can "fade"; a happy topic disappearing is not progress.
      const avgMood = (ss) => ss.reduce((a, s) => a + s.mood, 0) / ss.length;
      const monthAvg = avgMood(month);
      const cand = topicCounts.find(
        ([t, k]) => k >= 2 && !lastTwo.some((set) => set.has(t)) && avgMood(safe(month).filter((s) => s.topics.includes(t))) < monthAvg
      );
      if (cand) faded = { topic: cand[0], lastWeek: lastSeenWeek(cand[0]) + 1 };
    }

    // Playbook: what they go back to (repeat use, not "what helped")
    const toolDates = new Map();
    month.forEach((s) => s.tools.forEach((t) => toolDates.set(t, [...(toolDates.get(t) || []), s.date])));
    const playbook = [...toolDates.entries()]
      .sort((a, b) => b[1].length - a[1].length || String(a[0]).localeCompare(String(b[0])))
      .slice(0, 3)
      .map(([tool, dates]) => ({ tool, count: dates.length, group: TOOL_GROUP[tool] || "focus", mostly: mostlyOn(dates) }));

    // The note from last month comes back
    const note = data.notes[prevMonthKey(ym)];
    let loop = null;
    if (note) {
      const text = typeof note === "string" ? note : note.text;
      loop = { text, prevName: monthName(prevMonthKey(ym)) };
      if (note.tool) {
        const k = month.filter((s) => s.tools.includes(note.tool) && (note.weekday == null || dow(s.date) === note.weekday)).length;
        if (k) loop.evidence = `You opened ${note.tool} on ${plural(k, note.weekday != null ? DOW_LONG[note.weekday].slice(0, -1) : "day", note.weekday != null ? DOW_LONG[note.weekday] : "days")} in ${name}.`;
      }
    }

    // Tone for the month's words: the last two weeks decide.
    const recent = month.filter((s) => s.date > addDays(monthEnd, -14));
    const t = readTone(recent);
    const activeDays = new Set(month.map((s) => s.date)).size;
    const slots = {
      opening:
        month.length === 0
          ? `No check-ins in ${name}. Whenever you're ready, Wysa's here.`
          : t.tone === "okay"
          ? `Your ${name}, ${data.nickname}: ${month.length} check-ins over ${activeDays} days. That's a month of showing up.`
          : `${name} had some hard days, ${data.nickname}. You still showed up ${plural(month.length, "time", "times")}.`,
      question: `What do you want ${nextName}-you to keep doing?`,
    };
    const problems = checkCopy(slots);
    if (problems.length) throw new Error("Copy checks failed: " + problems.join("; "));

    return {
      type: "month",
      key: ym,
      label: name,
      nextName,
      tone: t.tone,
      facts: {
        checkins: month.length,
        activeDays,
        toolsTried: toolDates.size,
        lifetime: all.filter((s) => s.date <= monthEnd).length,
        calendar,
        firstDow,
        words,
        vocabulary,
        recurring,
        faded,
        playbook,
        loop,
      },
      slots,
      groupLabel: GROUP_LABEL,
    };
  }

  function listMonths(data) {
    const months = [...new Set(data.sessions.map((s) => monthKey(s.date)))];
    // A month's report exists once the month is over.
    return months.filter((ym) => addDays(nextMonthKey(ym) + "-01", -1) < data.today);
  }

  const api = { weeklyReport, monthlyReport, listWeeks, listMonths, readTone, checkCopy, weekStart, TOOL_GROUP, GROUP_LABEL, CRISIS_WORDS };
  root.WysaEngine = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
