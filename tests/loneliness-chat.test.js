const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const T = require('../docs/loneliness-chat/talk.js');
const page = fs.readFileSync(path.join(__dirname, '../docs/loneliness-chat/index.html'), 'utf8');
const nodes = d => Object.keys(T.people).flatMap(p => Object.entries(T.talks[p][d]).map(([id, n]) => ({ p, id, ...n })));
const next = u => u[1] === 'CALL' ? 'after' : u[1];

test('every answer leads somewhere and every reply can be reached', () => {
  for (const d of [1, 2]) for (const p of Object.keys(T.people)) {
    const seen = new Set(), todo = ['a'];
    while (todo.length) {
      const id = todo.pop(); if (seen.has(id)) continue; seen.add(id);
      const n = T.node(p, d, id); assert.ok(n, `${p} ${d} ${id}`);
      (n.u || []).forEach(u => u[1] && todo.push(next(u)));
    }
    assert.equal(seen.size, Object.keys(T.talks[p][d]).length);
  }
});
test('Draft 2 has no stock comfort and asks one question at a time', () => {
  for (const n of nodes(2)) { assert.ok(!T.stock.test(n.w), n.w); if (n.id !== 'none') assert.ok(T.questions(n.w) <= 1, n.w); }
});
test('after the hint, every route keeps the helpline up and ends with a check the next morning', () => {
  const walk = (id, seen) => {
    if (seen.includes(id)) return;
    const n = T.node('shanta', 2, id);
    assert.ok(n.alert && n.c.hard, id);
    if (!n.u.length) assert.ok(seen.includes('dawn'), id);
    n.u.forEach(u => walk(next(u), [...seen, id]));
  };
  walk('e', []);
  assert.match(T.node('shanta', 2, 'e').w, /ending your life\?$/);
});
test('the hard moment gets no tips on sleep, food or exercise', () => {
  for (const n of nodes(2).filter(n => n.alert)) assert.doesNotMatch(n.w, /exercise|breath|tea|walk|meal|routine/i);
});
test('the address test deals one reply per person from each draft and hides names', () => {
  for (let i = 0; i < 300; i++) {
    const s = T.deal(Math.random);
    assert.equal(new Set(s.map(x => x.p + x.d)).size, 6);
    s.forEach(x => assert.doesNotMatch(x.text, /Zoya|Deshpande|Raghunath|Shanta|Iqbal/));
  }
});
test('numbers in the write-up match the count', () => {
  const a = T.score(1), b = T.score(2);
  assert.ok(page.includes(`${a.reused} of its ${a.n} replies`));
  assert.ok(page.includes(`makes ${b.said} reflections and asks ${b.asked} questions`));
});
