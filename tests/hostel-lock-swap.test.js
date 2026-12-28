const test = require('node:test'), assert = require('node:assert');
const S = require('../docs/hostel-lock-swap/engine.js');
const run = (...a) => a.reduce(S.reduce, S.create());
const f = k => ({ type: 'fault', k }), t = type => ({ type });
const pin = p => [...p].map(d => ({ type: 'digit', d }));

test('phone key and PIN work while the app is down', () => {
  assert.equal(run(t('phone')).door, 'open');
  assert.equal(run(...pin('2580')).openedBy, 'pin');
});
test('every mix of failures leaves a way in and a way out', () => {
  for (let i = 0; i < 16; i++) {
    let s = S.create();
    ['app', 'phone', 'lock', 'floor'].forEach((k, b) => { s.faults[k] = !!(i >> b & 1); });
    for (const x of [s, { ...s, homeOld: true }, { ...s, floorOld: true }]) {
      const w = S.ways(x);
      assert.ok(w.inside && (w.master || w.oldKey));
    }
    s = ['ask', 'sign', 'master'].map(t).reduce(S.reduce, s);
    assert.equal(s.door, 'open');
  }
});
test('dead electronics stop phone and PIN together', () => {
  const w = S.ways(run(f('lock')));
  assert.deepEqual([w.phone, w.pin, w.master], [false, false, true]);
});
test('master key needs a request and two signatures first', () => {
  assert.equal(run(t('master')).door, 'shut');
  assert.equal(run(t('ask'), t('master')).door, 'shut');
  const s = run(t('ask'), t('sign'), t('master'));
  assert.equal(s.masterUses, 1); assert.ok(s.minute <= 10); assert.match(s.log[0].by, /Thomas, Iqbal/);
});
test('five wrong PINs pause the keypad but not the phone key', () => {
  const s = run(...pin('1111'.repeat(5)));
  assert.equal(S.ways(s).pin, false); assert.equal(S.ways(s).phone, true);
});
test('one dead lock can pass the gate, a dead floor cannot', () => {
  assert.equal(S.gate(run(f('lock'))).canGo, true);
  assert.equal(S.gate(run(f('floor'))).canGo, false);
  assert.equal(run(f('floor'), { type: 'stage', i: 3 }, { type: 'gate', v: 'go' }).gate, null);
});
test('door counts add up at each stage', () => {
  const at = i => run({ type: 'stage', i });
  assert.equal(S.count(at(0), 'old'), 200);
  assert.equal(S.count(at(2), 'new'), 50);
  assert.equal(S.count(at(4), 'new'), 189);
  assert.equal(S.count(at(5), 'new'), 200);
  assert.equal(S.RSVP.here + S.RSVP.keyLeft + S.RSVP.waiting, 200);
  const held = run(f('floor'), t('floorOld'), { type: 'stage', i: 4 });
  assert.equal(S.count(held, 'old'), 200);
});
test('weak PINs are refused', () => {
  for (const p of ['1234', '0000', '4321', '12']) assert.ok(S.badPin(p));
  assert.equal(S.badPin('2580'), '');
});
test('fire count reaches everyone', () => {
  const s = run(t('fire'), { type: 'fireTick', n: 999 }, t('handle'), t('safe'), t('fireCrew'));
  assert.equal(S.outside(s.fire), 270);
});
