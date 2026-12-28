// The rules of the swap, kept apart from the screens so they can be tested.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Swap = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const STAGES = [
    { id: 'before', label: 'Thu 8 PM', name: 'The night before' },
    { id: 'swap', label: 'Fri 6 PM', name: 'Floor 1 is swapped' },
    { id: 'night', label: 'Sat 2 AM', name: 'The app goes down' },
    { id: 'gate', label: 'Sat 8 AM', name: 'Go or hold' },
    { id: 'done', label: 'Sun 6 PM', name: 'Weekend ends' },
    { id: 'later', label: 'Day 14', name: 'Old locks come off' }
  ];
  const FLOORS = 4, PER_FLOOR = 50, HOME = '112';
  // Rooms whose students are away and asked us to wait. 4 + 3 + 4 = 11.
  const WAITING = ['208', '219', '233', '247', '305', '322', '341', '402', '417', '429', '450'];
  const RSVP = { here: 148, keyLeft: 41, waiting: WAITING.length };
  const TESTS = 5, MAX_TRIES = 5, MAX_DEAD = 2;
  const IN_BUILDING = 270, LATE_ROOM = '131', LATE_PEOPLE = 2;

  const create = () => ({
    stage: 2, pin: '2580', pinSaved: false, slot: '6:00 PM',
    tests: 0, signed: false, testFailed: false,
    faults: { app: true, phone: false, lock: false, floor: false },
    door: 'shut', openedBy: null, entry: '', tries: 0, pinError: false,
    help: null, minute: 0, masterUses: 0, homeOld: false, floorOld: false,
    fire: null, gate: null, log: []
  });

  const at = s => STAGES[s.stage].id;
  const lockDead = s => at(s) === 'night' && (s.faults.lock || s.faults.floor);
  const onOldLock = s => s.homeOld || s.floorOld;

  // Which ways into (and out of) the room work right now.
  function ways(s) {
    const old = onOldLock(s), dead = lockDead(s);
    return {
      phone: !old && !dead && !s.faults.phone,
      pin: !old && !dead && s.tries < MAX_TRIES,
      master: !old,
      oldKey: old,
      inside: true
    };
  }

  function gate(s) {
    const died = s.faults.floor ? PER_FLOOR : s.faults.lock ? 1 : 0;
    const passed = PER_FLOOR - (s.testFailed ? 1 : 0);
    return {
      passed, died, stuckInside: 0, masterUses: s.masterUses,
      canGo: !s.floorOld && died <= MAX_DEAD && passed >= PER_FLOOR - MAX_DEAD
    };
  }
  const held = s => s.gate === 'hold' || !gate(s).canGo;

  // Status of all 200 doors at the current moment: old, new, trouble or busy.
  function rooms(s) {
    const out = [], st = at(s);
    for (let f = 1; f <= FLOORS; f++) for (let n = 1; n <= PER_FLOOR; n++) {
      const id = `${f}${String(n).padStart(2, '0')}`;
      let v = 'old';
      if (st === 'swap' && f === 1) v = n < 12 || (n > 12 && n <= 24) ? 'new' : id === HOME ? (s.signed ? 'new' : 'busy') : n <= 32 ? 'busy' : 'old';
      if (st === 'night' || st === 'gate') v = f === 1 ? 'new' : 'old';
      if (st === 'done' || st === 'later') v = f === 1 ? 'new' : held(s) ? 'old' : st === 'done' && WAITING.includes(id) ? 'old' : 'new';
      if (f === 1 && st !== 'before' && st !== 'swap') {
        if (s.floorOld) v = 'old';
        else if (id === HOME && (s.homeOld || s.testFailed) && st !== 'later') v = 'old';
        else if ((st === 'night' || st === 'gate') && (s.faults.floor || (s.faults.lock && id === HOME))) v = 'trouble';
      }
      if (st === 'swap' && id === HOME && s.testFailed) v = 'old';
      out.push({ id, floor: f, v });
    }
    return out;
  }
  const count = (s, v) => rooms(s).filter(r => r.v === v).length;

  const badPin = p => !/^\d{4}$/.test(p) ? 'Use 4 digits.'
    : /^(\d)\1{3}$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p) ? 'Too easy to guess. Try another.' : '';

  const clock = s => `2:${String(s.minute).padStart(2, '0')} AM`;
  const opened = (s, by, note) => ({ ...s, door: 'open', openedBy: by, entry: '', log: [{ t: clock(s), by: note }, ...s.log] });

  function reduce(s, a) {
    switch (a.type) {
      case 'reset': return create();
      case 'stage': {
        const n = { ...s, stage: a.i, door: 'shut', openedBy: null, entry: '', tries: 0, pinError: false, help: null, fire: null, minute: 0 };
        if (STAGES[a.i].id === 'night') Object.assign(n, { faults: create().faults, homeOld: s.testFailed, floorOld: false, masterUses: 0, gate: null, log: [] });
        if (STAGES[a.i].id === 'swap') Object.assign(n, { tests: 0, signed: false, testFailed: false });
        return n;
      }
      case 'fault': {
        const on = !s.faults[a.k], n = { ...s, faults: { ...s.faults, [a.k]: on }, door: 'shut', openedBy: null, help: null, entry: '', pinError: false };
        if (!on && a.k === 'lock') n.homeOld = false;
        if (!on && a.k === 'floor') n.floorOld = false;
        return n;
      }
      case 'phone': return ways(s).phone ? opened(s, 'phone', 'Phone key') : s;
      case 'digit': {
        if (!ways(s).pin || s.door === 'open') return s;
        const entry = s.entry + a.d;
        if (entry.length < 4) return { ...s, entry, pinError: false };
        if (entry === s.pin) return { ...opened(s, 'pin', 'PIN'), tries: 0, pinError: false };
        return { ...s, entry: '', tries: s.tries + 1, pinError: true };
      }
      case 'clear': return { ...s, entry: '', pinError: false };
      case 'oldKey': return ways(s).oldKey ? { ...s, door: 'open', openedBy: 'old' } : s;
      case 'shut': return { ...s, door: 'shut', openedBy: null, help: s.help === 'opened' ? null : s.help };
      case 'ask': return s.help || s.door === 'open' ? s : { ...s, help: 'asked', minute: s.minute + 1 };
      case 'cancelAsk': return s.help === 'asked' ? { ...s, help: null } : s;
      case 'sign': return s.help === 'asked' ? { ...s, help: 'signed', minute: s.minute + 3 } : s;
      case 'master': {
        if (s.help !== 'signed') return s;
        const n = { ...s, minute: s.minute + 3 };
        return { ...opened(n, 'master', "Warden's key: Thomas, Iqbal"), help: 'opened', masterUses: s.masterUses + 1 };
      }
      case 'homeOld': return { ...s, homeOld: true, help: null };
      case 'floorOld': return { ...s, floorOld: true, help: null, door: 'shut', openedBy: null };
      case 'fire': return s.fire ? { ...s, fire: null, door: 'shut', openedBy: null } : { ...s, fire: { others: 0, me: false, late: 'in' }, door: 'shut', openedBy: null, help: null };
      case 'fireTick': return s.fire ? { ...s, fire: { ...s.fire, others: Math.min(IN_BUILDING - 1 - LATE_PEOPLE, s.fire.others + a.n) } } : s;
      case 'handle': return { ...s, door: 'open', openedBy: 'inside' };
      case 'safe': return s.fire ? { ...s, fire: { ...s.fire, me: true } } : s;
      case 'fireCrew': return s.fire ? { ...s, fire: { ...s.fire, late: 'out' } } : s;
      case 'slot': return { ...s, slot: a.v };
      case 'savePin': return badPin(a.v) ? s : { ...s, pin: a.v, pinSaved: true };
      case 'editPin': return { ...s, pinSaved: false };
      case 'test': return s.tests < TESTS ? { ...s, tests: s.tests + 1, door: 'open', openedBy: ['phone', 'pin', 'master', 'inside', 'old'][s.tests] } : s;
      case 'signOff': return s.tests === TESTS ? { ...s, signed: true, door: 'shut' } : s;
      case 'testFail': return { ...s, testFailed: true, signed: false, door: 'shut' };
      case 'retest': return { ...s, testFailed: false, tests: 0, door: 'shut' };
      case 'gate': return a.v === 'go' && !gate(s).canGo ? s : { ...s, gate: a.v };
      default: return s;
    }
  }
  const outside = f => f.others + (f.me ? 1 : 0) + (f.late === 'out' ? LATE_PEOPLE : 0);

  return { STAGES, WAITING, RSVP, TESTS, MAX_TRIES, MAX_DEAD, HOME, IN_BUILDING, LATE_ROOM, PER_FLOOR, create, reduce, ways, gate, held, rooms, count, badPin, clock, at, lockDead, onOldLock, outside };
});
