{
  const S = Swap, $ = id => document.getElementById(id);
  let s = S.create(), who = 'student', view = 'student', confirming = null, pinDraft = '', pinErr = '', timer = null;

  const btn = (act, text, o = {}) =>
    `<button id="${o.id || 'b-' + act + (o.v ?? '')}" data-act="${act}"${o.v !== undefined ? ` data-v="${o.v}"` : ''} class="${o.c || 'main'}"${o.off ? ' disabled' : ''}>${text}</button>`;
  const rows = a => `<dl class="rows">${a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

  /* ---------- the door ---------- */
  const doorArt = inside => `
  <svg viewBox="0 0 300 400" class="art ${s.door === 'open' ? 'is-open' : ''}" role="img" aria-label="${inside ? 'Room 112 from inside' : 'Room 112 from the corridor'}, door ${s.door === 'open' ? 'open' : 'shut'}">
    <rect x="-500" y="-400" width="1300" height="800" fill="var(--wall)"/>
    <rect x="-500" y="235" width="1300" height="140" fill="var(--dado)"/><rect x="-500" y="231" width="1300" height="5" fill="var(--dado-edge)"/>
    <rect x="-500" y="372" width="1300" height="500" fill="var(--floor)"/><rect x="-500" y="372" width="1300" height="4" fill="#0003"/>
    <g class="tube"><rect x="66" y="20" width="168" height="9" rx="4.5" fill="var(--tube)"/><rect x="58" y="16" width="10" height="17" rx="2" fill="#8d9a96"/><rect x="232" y="16" width="10" height="17" rx="2" fill="#8d9a96"/></g>
    <rect x="62" y="58" width="176" height="316" fill="var(--frame)"/>
    <rect x="74" y="70" width="152" height="304" fill="${inside ? 'var(--wall)' : '#f3c76a'}"/>
    ${inside ? '<rect x="74" y="235" width="152" height="139" fill="var(--dado)"/>' : `
    <rect x="74" y="300" width="152" height="74" fill="#c98f3e"/>
    <rect x="96" y="104" width="62" height="74" fill="#24485c"/><path d="M127 104v74M96 141h62" stroke="#f7e3b0" stroke-width="4"/>
    <path d="M150 300h76v-34h-76z" fill="#f7f3e6"/><path d="M150 282h76v-16h-50q-26 0-26 16z" fill="#c2473d"/><path d="M150 300v26M222 300v26" stroke="#5d3a1c" stroke-width="5"/>`}
    <g class="leaf">
      <rect x="74" y="70" width="152" height="304" fill="var(--door)"/>
      <path d="M74 70h152v304h-10V80H74z" fill="#fff" opacity=".1"/>
      <path d="M92 92h116v104H92zM92 222h116v128H92z" fill="#0002"/><path d="M92 196h116v-104M92 350h116V222" fill="none" stroke="#fff3" stroke-width="2"/>
      ${inside ? `<text x="150" y="150" class="num small">112</text>
        <rect x="190" y="205" width="26" height="54" rx="5" fill="#d6dbd8"/><g class="lever"><rect x="160" y="222" width="46" height="12" rx="6" fill="#8f9a97"/><rect x="160" y="222" width="46" height="5" rx="2.5" fill="#fff8"/></g>`
      : `<text x="150" y="162" class="num">112</text>
        ${S.at(s) === 'before' || S.at(s) === 'later' && S.held(s) && s.floorOld ? '' : `<rect x="187" y="196" width="32" height="84" rx="8" fill="#101a1b"/><path d="M187 204a8 8 0 0 1 8-8h3v84h-3a8 8 0 0 1-8-8z" fill="#fff2"/>
        <circle cx="203" cy="210" r="5" fill="${led()}"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<circle cx="${196 + c * 7}" cy="${223 + r * 7}" r="1.8" fill="#9fb3b1"/>`).join('')).join('')}
        <rect x="170" y="258" width="38" height="9" rx="4.5" fill="#b9c2bf"/>`}
        ${S.at(s) === 'later' && !S.held(s) ? '' : `<path d="M214 298h24v12h-24z" fill="#a7afac"/>
        ${oldInUse() ? '<path d="M220 300v-9a7 7 0 0 1 14 0v9" transform="translate(0 14)" fill="none" stroke="#c9d1ce" stroke-width="4"/><rect x="214" y="312" width="26" height="24" rx="4" fill="#d99a26"/><circle cx="227" cy="323" r="3" fill="#6b4a0e"/>'
          : '<path d="M220 312v-8a7 7 0 0 1 14 0v4" fill="none" stroke="#c9d1ce" stroke-width="4"/><rect x="211" y="313" width="26" height="24" rx="4" transform="rotate(-14 224 325)" fill="#d99a26"/>'}`}`}
    </g>
  </svg>`;
  const oldInUse = () => S.at(s) === 'before' || S.onOldLock(s) || s.testFailed;
  const led = () => S.lockDead(s) || S.onOldLock(s) ? '#3b4646' : s.door === 'open' ? '#37d38a' : s.pinError ? '#ff6a55' : '#f4b740';

  function lockPanel() {
    const w = S.ways(s), dead = S.lockDead(s) || S.onOldLock(s), stop = s.tries >= S.MAX_TRIES;
    const line = S.onOldLock(s) ? 'Off' : dead ? '&nbsp;' : s.door === 'open' ? 'Open' : stop ? 'Wait 5 min' : s.pinError ? `Wrong PIN. ${S.MAX_TRIES - s.tries} left` : s.entry ? '•'.repeat(s.entry.length) : 'Enter PIN';
    return `<div class="lock ${dead ? 'dead' : ''}">
      <p class="lcd" role="status">${line}</p>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => btn('digit', d, { v: d, c: 'key', off: !w.pin })).join('')}
      <span></span>${btn('digit', 0, { v: 0, c: 'key', off: !w.pin })}${btn('clear', 'Clear', { c: 'key txt', off: !w.pin })}</div>
      <p class="slotk"><i></i>Warden's key</p></div>`;
  }

  function scene() {
    const st = S.at(s), night = st === 'night';
    let side = '';
    if (s.fire) side = `<div class="act"><h3>Meera is inside</h3>${s.door === 'open' ? '<p>The door is open.</p>' : btn('handle', 'Push the handle')}</div>`;
    else if (night) side = lockPanel() + `<div class="act">${s.door === 'open' ? btn('shut', 'Close the door', { c: 'quiet' })
      : S.onOldLock(s) ? btn('oldKey', 'Use old key') : s.help ? '' : btn('ask', 'Go to the night desk', { c: 'quiet', id: 'b-walk' })}
      ${S.onOldLock(s) || s.door === 'open' ? '' : `<p>Meera's PIN is ${s.pin}</p>`}</div>`;
    return `<div class="scene t-${st}${s.fire ? ' fire' : ''}">${doorArt(!!s.fire || (st === 'swap' && s.openedBy === 'inside'))}${side ? `<div class="side">${side}</div>` : ''}</div>`;
  }

  /* ---------- phones ---------- */
  const TESTS = [['Phone, with internet off', 'Hold phone to lock'], ['PIN, with your phone away', 'Type PIN'], ["Warden's key", 'Turn the key'], ['From inside, by hand', 'Push the handle'], ['Your old lock and key', 'Try old key']];

  function student() {
    const st = S.at(s), w = S.ways(s);
    if (st === 'night' && s.fire) return s.fire.me
      ? `<div class="big ok"><h3>You're counted</h3><p>Stay at the volleyball court until the warden says it's safe to go in.</p></div>`
      : `<div class="big bad"><h3>Fire alarm. Leave now.</h3><p>Push the handle. Take Stairs B to the volleyball court. Leave your things.</p>${btn('safe', "I'm at the court", { off: s.door !== 'open' })}</div>`;
    if (st === 'night' && s.faults.phone) return `<div class="off"><svg viewBox="0 0 80 40" width="80" aria-hidden="true"><rect x="2" y="2" width="68" height="36" rx="7" fill="none" stroke="#6c7877" stroke-width="3"/><rect x="73" y="13" width="5" height="14" rx="2" fill="#6c7877"/><rect x="8" y="8" width="7" height="24" rx="2" fill="#ff6a55"/></svg><p>Phone is dead</p></div>`;
    if (st === 'before') return `
      <h3>Your lock changes tomorrow</h3><p>It takes about 40 minutes. Nobody goes into your room without you.</p>
      <fieldset><legend>Be at your door at</legend><div class="pick">${['4:40 PM', '6:00 PM', '8:00 PM'].map(t => btn('slot', t, { v: t, c: s.slot === t ? 'chip on' : 'chip', id: 'slot' + t[0] })).join('')}</div></fieldset>
      ${s.pinSaved ? `<p class="yes">PIN saved. You'll test it at your door.</p>${btn('editPin', 'Change PIN', { c: 'quiet' })}`
        : `<label for="pin">Choose a PIN for the keypad</label><div class="inl"><input id="pin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4 digits" value="${pinDraft}" aria-describedby="pinerr">${btn('savePin', 'Save')}</div><p id="pinerr" class="err" role="alert">${pinErr}</p>`}
      <p class="fine">Keep your old lock and key. They stay in use for 14 more days if anything goes wrong.</p>`;
    if (st === 'swap') {
      if (s.testFailed) return `<div class="big"><h3>Stay on your old lock</h3><p>The new lock is switched off. A fitter will come back before 9 PM.</p>${btn('retest', 'Test again')}</div>`;
      if (s.signed) return `<div class="big ok"><h3>Room 112 is ready</h3><p>Your phone and PIN work from now. Hang on to your old key.</p></div>`;
      return `<h3>Try your door 5 ways</h3><ol class="tests">${TESTS.map((t, i) => `<li class="${i < s.tests ? 'done' : i === s.tests ? 'now' : ''}"><span>${t[0]}</span>${i < s.tests ? '<b>Opened</b>' : i === s.tests ? btn('test', t[1], { c: 'main sm' }) : ''}</li>`).join('')}</ol>
        ${s.tests === S.TESTS ? btn('signOff', 'My door works') : ''}${btn('testFail', "Something didn't work", { c: 'quiet' })}`;
    }
    if (st === 'gate' || st === 'done' || st === 'later') {
      const old = S.onOldLock(s), h = S.held(s);
      if (old && (st !== 'later' || s.floorOld)) return `<div class="big"><h3>Use your old key</h3><p>${s.floorOld ? 'Floor 1 is back on its old locks while the new ones are fixed.' : 'Your new lock is being replaced. We will message you to test it.'}</p></div>`;
      if (st === 'later') return h ? `<div class="big ok"><h3>Your key is on this phone</h3><p>The other floors are still waiting, so your old lock stays on for now.</p></div>` : `<div class="big ok"><h3>Your old lock is off</h3><p>Collect it from the desk if you want it back.</p></div>${record()}`;
      return `<div class="big ok"><h3>Room 112</h3><p>Your phone key and PIN are working.</p></div>${record()}`;
    }
    // Saturday, 2 AM
    const band = s.faults.app ? '<p class="note">No connection. Your key still works.</p>' : '';
    if (S.onOldLock(s)) return `${band}<div class="big"><h3>${s.door === 'open' ? "You're in" : 'Use your old key'}</h3><p>${s.floorOld ? 'Floor 1 is back on its old locks tonight.' : 'Your new lock is switched off until it is replaced.'}</p></div>`;
    if (s.door === 'open') return `${band}<div class="big ok"><h3>You're in</h3><p>${s.openedBy === 'master' ? `Opened with the warden's key at ${S.clock(s)}.` : 'Good night, Meera.'}</p></div>${record()}`;
    if (s.help) return `<div class="big"><h3>${s.help === 'asked' ? 'The night desk knows' : 'Help is on the way'}</h3><p>${s.help === 'asked' ? 'Someone is always there. Stay by your door.' : 'Thomas has the floor 1 key. About 3 minutes.'}</p>${s.help === 'asked' ? btn('cancelAsk', 'Cancel', { c: 'quiet' }) : ''}</div>`;
    if (S.lockDead(s)) return `<div class="big bad"><h3>Your lock isn't answering</h3><p>It isn't your phone, and the PIN won't work either. The warden can open it with a key.</p>${btn('ask', 'Call the night desk')}</div>`;
    return `${band}<div class="keycard"><p>Room</p><strong>112</strong>${btn('phone', 'Open door')}</div>${btn('ask', 'Call the night desk', { c: 'quiet' })}${record()}`;
  }
  const record = () => `<section class="rec"><h4>Your door</h4><ul>${[...s.log.slice(0, 2), { t: 'Fri 9:40 PM', by: 'Phone key' }].map(l => `<li><span>${l.by}</span><time>${l.t}</time></li>`).join('')}</ul><p class="fine">Kept for 30 days. Only you can see this.</p></section>`;

  function parent() {
    const i = s.stage, h = S.held(s), m = [['Thu 8 PM', "Room locks change this weekend. Meera will open her room with her phone or a PIN, and the warden can open it with a key at any hour. Room door times are private to students. Questions: 080 5550 0142"]];
    if (S.at(s) === 'night' && s.fire) {
      m.push(['Sat 2:00 AM', 'Fire alarm at Nilgiri Hostel. Students are being counted at the volleyball court. We will message you again shortly.']);
      if (s.fire.me) m.push(['Sat 2:04 AM', 'Meera is outside and has been counted.']);
    }
    if (i >= 3 && s.floorOld) m.push(['Sat 8 AM', 'The new locks on floor 1 had a fault last night. Floor 1 is back on its old locks and the other floors are on hold.']);
    if (i >= 4) m.push(['Sun 6 PM', h ? 'The lock swap is on hold. Floors 2 to 4 still have their old locks. We will send a new date.' : 'New locks are on 189 of 200 rooms. The other 11 are waiting for students who are away. The fire drill was held at 5 PM.']);
    if (i >= 5 && !h) m.push(['Day 14', 'All 200 rooms are on new locks. The night desk stays open every night.']);
    return `<div class="sms"><h3>Nilgiri Hostel</h3>${m.map(([t, x]) => `<div><time>${t}</time><p>${x}</p></div>`).join('')}</div>`;
  }

  /* ---------- the warden ---------- */
  function building() {
    const r = S.rooms(s), name = { old: 'old lock', new: 'new lock', busy: 'being fitted', trouble: 'not answering' };
    const n = k => r.filter(x => x.v === k).length;
    return `<div class="bld" role="img" aria-label="${Object.keys(name).filter(n).map(k => `${n(k)} rooms: ${name[k]}`).join(', ')}">
      ${[4, 3, 2, 1].map(f => `<div class="fl"><b>${f}</b><div>${r.filter(x => x.floor === f).map(x => `<i class="${x.v}${x.id === S.HOME ? ' home' : ''}"></i>`).join('')}</div></div>`).join('')}</div>
      <p class="key">${['new', 'busy', 'old', 'trouble'].filter(n).map(k => `<span><i class="${k}"></i>${n(k)} ${name[k]}</span>`).join('')}</p>`;
  }

  function warden() {
    const st = S.at(s), g = S.gate(s);
    if (st === 'before') return `<h3>Ready for Friday</h3>${rows([['In their rooms', S.RSVP.here], ['Away, left a key', S.RSVP.keyLeft], ['Away, wait for them', S.RSVP.waiting]])}
      <ul class="ticks"><li>Fire officer signed off the lock</li><li>Corridor cameras on, all 4 floors</li><li>Floor keys sealed: one set here, one with the chief warden</li><li>Automatic lock updates switched off</li></ul>`;
    if (st === 'swap') return `<h3>Floor 1 finishes by 9 PM</h3>${s.testFailed ? '<p class="alert">112 failed its test. It is back on the old lock.</p>' : s.signed ? '<p class="yes">112 passed all 5 checks.</p>' : '<p>8 crews on the floor. A room counts only when the student says it works.</p>'}
      ${rows([['Passed all 5 checks', S.count(s, 'new')], ['Away rooms on this floor', '12, opened with Iqbal and a student rep']])}`;
    if (st === 'night') {
      if (s.fire) {
        const out = S.outside(s.fire), left = S.IN_BUILDING - out, waitMe = !s.fire.me;
        return `<h3>${left ? 'Fire alarm' : 'Everyone is out'}</h3><p class="count"><strong>${out}</strong> of ${S.IN_BUILDING} counted at the court</p>
        <div class="bar"><i style="width:${out / S.IN_BUILDING * 100}%"></i></div>
        ${s.fire.others > 260 && left ? `<ul class="who">${waitMe ? '<li><b>Room 112</b> 1 person not counted</li>' : ''}${s.fire.late === 'in' ? `<li><b>Room ${S.LATE_ROOM}</b> 2 people not counted ${btn('fireCrew', 'Send fire crew with key', { c: 'main sm' })}</li>` : ''}</ul>` : ''}
        ${s.fire.late === 'out' ? '<p class="yes">Fire crew opened 131. Both students are out.</p>' : ''}`;
      }
      if (s.faults.floor && !s.floorOld && !s.help) return `<h3 class="red">Floor 1 locks have stopped</h3><p>50 locks went silent within 10 minutes. Students inside can still walk out.</p>
        ${confirming === 'floorOld' ? `<p><b>Put all 50 rooms back on old locks?</b> Floors 2 to 4 will be put on hold.</p><div class="two">${btn('floorOld', 'Yes, go back')}${btn('no', 'Not yet', { c: 'quiet' })}</div>` : btn('askFloor', 'Return floor 1 to old locks')}`;
      if (s.help === 'asked') return `<h3>Meera Nair is locked out</h3><div class="id"><svg viewBox="0 0 60 60" width="60" aria-hidden="true"><rect width="60" height="60" rx="8" fill="#f4b740"/><circle cx="30" cy="25" r="11" fill="#8a5636"/><path d="M17 30c-2-20 28-20 26 0 0 6 2 10 2 14H36V24c-6 0-10-2-12-4-1 4-1 8 0 24h-9c0-4 2-8 2-14z" fill="#1b1512"/><path d="M12 60c0-14 8-18 18-18s18 4 18 18z" fill="#0f6b63"/></svg><p>Room 112, floor 1<br>Check the face before you open.</p></div>
        <p>Two people sign for the key.</p>${btn('sign', 'Thomas and Iqbal: sign out floor 1 key')}`;
      if (s.help === 'signed') return `<h3>At room 112</h3><p>Floor 1 key signed out at ${S.clock(s)}.</p>${btn('master', 'Open 112 with the key')}`;
      if (s.help === 'opened') return `<h3>Meera is in</h3><p>${s.minute} minutes from start to finish. She can see that the key was used.</p>${S.lockDead(s) && !s.faults.floor ? btn('homeOld', 'Put 112 on its old lock') : s.faults.floor ? btn('floorOld', 'Return floor 1 to old locks', { id: 'b-f2' }) : ''}`;
      if (s.floorOld) return `<h3>Floor 1 is on old locks</h3><p>All 50 rooms have been told. Floors 2 to 4 are on hold until morning.</p>`;
      if (s.homeOld) return `<h3>112 is on its old lock</h3><p>A new unit is set aside for the morning.</p>`;
      if (s.faults.lock) return `<h3 class="red">112 isn't answering</h3><p>Nobody has asked for help yet. The floor 1 key is in the sealed box.</p>`;
      return `<h3>${s.faults.app ? 'App is offline' : 'All quiet'}</h3><p>${s.faults.app ? 'Doors still open by phone and PIN. Nothing to do.' : 'Floor 1 is spending its first night on new locks.'}</p>${rows([['On duty', 'Thomas, Iqbal'], ['Floor keys', 'Sealed']])}`;
    }
    if (st === 'gate') {
      const line = (ok, a, b) => `<li class="${ok ? 'pass' : 'fail'}"><span>${a}</span><b>${b}</b></li>`;
      return `<h3>Start floors 2 and 3?</h3><ul class="gate">${line(g.passed >= 48, 'Rooms that passed 5 checks', `${g.passed} of 50`)}${line(true, 'Doors stuck from inside', g.stuckInside)}${line(g.died <= S.MAX_DEAD, `Locks that died (limit ${S.MAX_DEAD})`, g.died)}</ul>
      ${s.gate ? `<p class="yes">${s.gate === 'go' ? 'Crews start on floors 2 and 3 at 9 AM.' : 'On hold. Floors 2 to 4 keep their old locks.'}</p>${btn('gate', 'Undo', { v: '', c: 'quiet' })}`
        : `${g.canGo ? '' : "<p class=\"alert\">Too many locks failed on floor 1. The other floors can't start.</p>"}<div class="two">${btn('gate', 'Start', { v: 'go', off: !g.canGo })}${btn('gate', 'Hold', { v: 'hold', c: g.canGo ? 'quiet' : 'main' })}</div>`}`;
    }
    if (st === 'done') return S.held(s) ? `<h3>The swap is on hold</h3><p>Floors 2 to 4 never lost their old locks.</p>${rows([['Fitters', 'Back when floor 1 passes'], ['Night desk', 'Open every night']])}`
      : `<h3>${S.count(s, 'new')} of 200 rooms done</h3><p>11 rooms are waiting for students who are away. Each one is fitted the day its student returns.</p>${rows([['Fire drill, 5 PM', 'Everyone out in 6 min'], ['Night desk', 'Open every night']])}`;
    return S.held(s) ? `<h3>Old locks stay on</h3><p>They come off 14 days after the last floor passes.</p>`
      : `<h3>All 200 rooms are done</h3><p>The old latches come off the doors today.</p>${rows([['Old locks returned', '200'], ['Floor keys', 'Sealed'], ['Locks broken since the swap', '0']])}`;
  }

  /* ---------- page ---------- */
  function render() {
    const f = document.activeElement && document.activeElement.id, st = S.at(s);
    document.body.dataset.t = st;
    $('stages').innerHTML = S.STAGES.map((x, i) => `<button id="st${i}" data-act="stage" data-v="${i}" aria-pressed="${i === s.stage}"><b>${x.label}</b><span>${x.name}</span></button>`).join('');
    $('faults').hidden = st !== 'night';
    $('faults').innerHTML = '<p>Break something</p>' + [['app', 'App is down'], ['phone', 'Phone is dead'], ['lock', 'Lock is dead'], ['floor', 'Whole floor is dead']].map(([k, t]) => `<button id="f-${k}" data-act="fault" data-v="${k}" aria-pressed="${s.faults[k]}"${s.fire ? ' disabled' : ''}>${t}</button>`).join('') + `<button id="f-fire" data-act="fire" class="fireb" aria-pressed="${!!s.fire}">Fire alarm</button>`;
    const nav = $('stages'), cur = $('st' + s.stage);
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - 16;
    const alert = (s.help && s.help !== 'opened') || s.fire || (s.faults.floor && !s.floorOld && st === 'night');
    $('views').innerHTML = `<button id="v-s" data-act="view" data-v="student" aria-pressed="${view === 'student'}">At the door</button><button id="v-w" data-act="view" data-v="warden" aria-pressed="${view === 'warden'}">Warden's desk${alert ? '<em>!</em>' : ''}</button>`;
    $('stage').dataset.view = view;
    $('scene').innerHTML = scene();
    $('whose').innerHTML = `<button id="w-s" data-act="who" data-v="student" aria-pressed="${who === 'student'}">Meera's phone</button><button id="w-p" data-act="who" data-v="parent" aria-pressed="${who === 'parent'}">Parent's phone</button>`;
    $('phone').innerHTML = who === 'student' ? student() : parent();
    $('phone').classList.toggle('dark', who === 'student' && st === 'night' && s.faults.phone && !s.fire);
    $('desk').innerHTML = `<header><b>Nilgiri Hostel</b><span>${st === 'night' ? 'Sat ' + S.clock(s) : S.STAGES[s.stage].label}</span></header>${building()}<div class="job" aria-live="polite">${warden()}</div>`;
    if (f && $(f)) $(f).focus({ preventScroll: true });
  }
  const go = a => { s = S.reduce(s, a); render(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const t = b.dataset.act, v = b.dataset.v;
    if (t !== 'askFloor') confirming = null;
    if (t === 'view') { view = v; return render(); }
    if (t === 'who') { who = v; return render(); }
    if (t === 'askFloor') { confirming = 'floorOld'; return render(); }
    if (t === 'no') return render();
    if (t === 'savePin') { pinDraft = $('pin').value.replace(/\D/g, ''); pinErr = S.badPin(pinDraft); if (!pinErr) go({ type: t, v: pinDraft }); else { render(); $('pin').focus(); } return; }
    if (t === 'fire') { go({ type: t }); clearInterval(timer); if (s.fire) timer = setInterval(() => { if (!s.fire || s.fire.others >= 267) return clearInterval(timer); go({ type: 'fireTick', n: 19 }); }, 220); return; }
    if (t === 'stage' || t === 'reset') { clearInterval(timer); pinDraft = pinErr = ''; if (t === 'reset') { who = view = 'student'; } }
    go({ type: t, v: t === 'gate' && !v ? null : v, i: +v, k: v, d: v });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pin') $('b-savePin').click(); });
  render();
}
