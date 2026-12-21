// Run with: node --test tests/
const test = require("node:test");
const assert = require("node:assert");
const E = require("../docs/engine.js");
const D = require("../docs/data.js");

const weeks = E.listWeeks(D).map((w) => E.weeklyReport(D, w));
const months = E.listMonths(D).map((m) => E.monthlyReport(D, m));
const allCopy = (r) => Object.values(r.slots).filter(Boolean).join(" ").toLowerCase();

test("any risk flag means crisis wording, no exceptions", () => {
  const crisis = weeks.find((r) => r.start === "2026-11-23");
  assert.equal(crisis.tone, "crisis");
});

test("tone never changes which cards a week gets", () => {
  const shape = (r) => Object.keys(r.facts).sort().join();
  const shapes = new Set(weeks.map(shape));
  assert.equal(shapes.size, 1);
});

test("crisis words are never shown back", () => {
  for (const r of [...weeks, ...months]) {
    const shown = JSON.stringify(r.facts).toLowerCase() + allCopy(r);
    for (const w of E.CRISIS_WORDS) assert.ok(!shown.includes(`"${w}"`) && !allCopy(r).includes(w), `${r.label} shows "${w}"`);
  }
});

test("feelings from a risk-flagged check-in are left out", () => {
  const crisis = weeks.find((r) => r.start === "2026-11-23");
  assert.ok(!crisis.facts.feelings.includes("alone"));
});

test("copy makes no causal claims and uses no clinical labels", () => {
  for (const r of [...weeks, ...months]) assert.deepEqual(E.checkCopy(r.slots), []);
});

test("the next step only points to a tool the user has already opened", () => {
  for (const r of weeks) {
    if (!r.step.tool || r.step.tool === "Grounding") continue;
    const opened = D.sessions.filter((s) => s.date <= r.end).some((s) => s.tools.includes(r.step.tool));
    assert.ok(opened, `${r.label} suggests ${r.step.tool}`);
  }
});

test("an insight needs at least 3 check-ins", () => {
  for (const r of weeks) if (r.facts.checkins < 3) assert.equal(r.slots.insight, null);
});

test("lifetime total only goes up", () => {
  const totals = weeks.map((r) => r.facts.lifetime);
  totals.forEach((t, i) => i && assert.ok(t >= totals[i - 1]));
});

test("a topic only fades if it came with lower moods", () => {
  const nov = months.find((m) => m.key === "2026-11");
  assert.equal(nov.facts.faded.topic, "sleep");
});

test("last month's note comes back with what happened", () => {
  const nov = months.find((m) => m.key === "2026-11");
  assert.match(nov.facts.loop.evidence, /Plan Your Day on 5 Mondays/);
});

test("a month's report only exists once the month is over", () => {
  assert.deepEqual(E.listMonths(D), ["2026-10", "2026-11"]);
});
