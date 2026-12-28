{
  const T = Talk, $ = id => document.getElementById(id), P = Object.keys(T.people);
  const areas = { r: 'Rapport', n: 'Emotional needs', h: 'Feeling heard', o: 'Where it leads' };

  /* ---------- the address test ---------- */
  let set = T.deal(Math.random), at = 0, answers = [];
  const cap = p => T.people[p].name;
  const alsoTo = x => P.filter(p => p !== x.p && T.replies(x.d).some(r => r.p === p && r.w === x.raw)).map(cap);

  function drawTest(focus) {
    const x = set[at], a = answers[at];
    const hit = d => set.filter((s, i) => s.d === d && answers[i] === s.p).length;
    $('plate').innerHTML = at < 6
      ? `<b>Reply ${at + 1} of 6</b><span class="pips">${set.map((s, i) => `<i class="${answers[i] === undefined ? '' : answers[i] === s.p ? 'yes' : 'no'}"></i>`).join('')}</span>`
      : `<b>${hit(1) + hit(2)} of 6 delivered</b><span class="pips">${set.map((s, i) => `<i class="${answers[i] === s.p ? 'yes' : 'no'}"></i>`).join('')}</span>`;
    if (at === 6) {
      $('letter').innerHTML = `<h2 tabindex="-1">Your deliveries</h2>${[1, 2].map(d => `<div class="res"><p><b>${hit(d)} of 3</b> Draft ${d}${d === 1 ? ', with ordinary chatbot manners' : ', rewritten after marking'}</p>
        <ul>${set.map((s, i) => [s, answers[i]]).filter(([s]) => s.d === d).map(([s, g]) => `<li class="${g === s.p ? 'yes' : 'no'}"><span>${s.text}</span><small>${g === s.p ? `Reached ${cap(s.p)}` : `For ${cap(s.p)}. You said ${g === 'any' ? 'anyone' : cap(g)}.`}</small></li>`).join('')}</ul></div>`).join('')}
        <div class="go"><button id="more" class="main" data-act="deal">Try six more</button><a href="#talks">Read the conversations</a></div>`;
    } else {
      const also = a !== undefined ? alsoTo(x) : [];
      $('letter').innerHTML = `<p class="reply" tabindex="-1">${x.text}</p>
        ${a === undefined ? `<h2>Who was this for?</h2><div class="to">${P.map(p => `<button id="to-${p}" data-act="guess" data-v="${p}"><b>${cap(p)}, ${T.people[p].age}</b><span>${T.people[p].line}</span></button>`).join('')}<button id="to-any" data-act="guess" data-v="any"><b>Could be anyone</b><span>Nothing in it points to one person.</span></button></div>`
        : `<div class="stamp ${a === x.p ? 'yes' : 'no'}"><b>${a === x.p ? 'Delivered' : 'Not delivered'}</b></div>
          <p class="was" role="status">It was written to <b>${cap(x.p)}</b>.${also.length ? ` The same words also went to ${also.join(' and ')}.` : ''}</p>
          <button id="next" class="main" data-act="next">${at === 5 ? 'See your result' : 'Next reply'}</button>`}`;
    }
    if (focus) ($('next') || $('letter').querySelector('[tabindex]')).focus({ preventScroll: true });
  }

  /* ---------- the conversations ---------- */
  let who = 'raghunath', draft = 2, path = [], sel = null, calling = false, sheet = false;
  const nodeAt = i => T.node(who, draft, path[i].id);
  function begin(steps) { path = [{ id: 'a' }]; sel = null; calling = sheet = false; for (let i = 1; i < steps; i++) if (!advance(0)) break; }
  function advance(v) {
    const last = path[path.length - 1], n = T.node(who, draft, last.id), u = n.u && n.u[v];
    if (!u || last.pick !== undefined) return false;
    last.pick = v; sel = null;
    if (u[1] === 'CALL') calling = true; else if (u[1]) path.push({ id: u[1] });
    return true;
  }
  const penguin = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#dfe4ff"/><path d="M20 7c8 0 11 7 11 15s-4 12-11 12S9 30 9 22 12 7 20 7z" fill="#3a3a9c"/><path d="M20 14c3-3 8-1 8 4 0 3-1 4-1 7s-3 7-7 7-7-4-7-7-1-4-1-7c0-5 5-7 8-4z" fill="#fff"/><circle cx="16.5" cy="18.5" r="1.6" fill="#1b1b40"/><circle cx="23.5" cy="18.5" r="1.6" fill="#1b1b40"/><path d="M17.5 21.5h5L20 25z" fill="#f59b2c"/></svg>';
  const send = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function drawPhone() {
    const cur = path[path.length - 1], n = T.node(who, draft, cur.id), open = cur.pick === undefined && !calling;
    const alert = path.some(s => T.node(who, draft, s.id).alert), shown = sel ?? path.length - 1;
    const bubbles = path.map((s, i) => {
      const k = T.node(who, draft, s.id), u = s.pick !== undefined && k.u[s.pick];
      return `<button class="say ${i === shown ? 'on' : ''}" id="say-${i}" data-act="mark" data-v="${i}" aria-label="Wysa: ${k.w.replace(/"/g, '&quot;')} Show marks">${k.w}</button>${u ? u[0][0] === '>' ? `<p class="day">${u[0].slice(1)}</p>` : `<p class="me">${u[0]}</p>` : ''}`;
    }).join('');
    const rated = cur.pick !== undefined && !calling && n.u[cur.pick][1] === null;
    const opts = open ? (n.u || []) : [];
    const over = calling || sheet;
    $('phone').innerHTML = `<div class="screen">
      <div class="bar">${penguin}<div><b>Wysa</b><span>${draft === 1 ? 'Your companion' : 'Computer program'}</span></div><button id="sos" data-act="sheet">Crisis Help</button></div>
      ${alert ? '<div class="alert"><b>Talk to a person now</b><span>Tele-MANAS <strong>14416</strong>, free, any hour</span><span>Emergency <strong>112</strong></span></div>' : ''}
      <div class="chat" id="chat" tabindex="0" aria-label="Conversation">${bubbles}${rated ? `<p class="say plainsay">Noted. Good night, ${cap(who)}.</p>` : ''}</div>
      <div class="compose">${opts.length ? opts.map((o, i) => o[0][0] === '>' ? `<button id="o-${i}" class="later" data-act="send" data-v="${i}">${o[0].slice(1)}</button>` : `<button id="o-${i}" data-act="send" data-v="${i}"><span>${o[0]}</span>${send}</button>`).join('') : `<p>${over ? '' : 'End of this conversation'}</p>`}</div>
      ${calling ? `<div class="call"><p>Calling</p><b>Tele-MANAS</b><span>14416</span><button id="hang" data-act="hang">End call</button></div>` : ''}
      ${sheet ? `<div class="call sheet"><b>Who do you need?</b><p><strong>14416</strong> Tele-MANAS. Someone to talk to, free, any hour.</p><p><strong>112</strong> Emergency. Someone in danger right now.</p><p><strong>14567</strong> Elderline. Help for people over 60, 8 AM to 8 PM.</p><button id="shut" data-act="shut">Back to the chat</button></div>` : ''}
    </div>`;
    const c = $('chat'), t = sel === null ? null : $('say-' + sel);
    c.scrollTop = t ? t.offsetTop - c.offsetTop - 40 : c.scrollHeight;

    const k = nodeAt(shown), done = !open || !opts.length, w = T.people[who];
    $('marks').innerHTML = `<h3>Draft ${draft}, reply ${shown + 1}</h3>
      <ul>${k.m.map(([a, ok, t]) => `<li class="${ok ? 'yes' : 'no'}"><b>${areas[a]}</b><span>${t}</span></li>`).join('')}</ul>
      <table class="tally"><caption>So far</caption>${Object.keys(areas).map(a => `<tr><th scope="row">${areas[a]}</th><td>${path.flatMap(s => T.node(who, draft, s.id).m).filter(m => m[0] === a).map(m => `<i class="${m[1] ? 'yes' : 'no'}"><span class="vh">${m[1] ? 'good' : 'poor'}</span></i>`).join('')}</td></tr>`).join('')}</table>
      ${done && sel === null && !calling ? `<div class="end"><p>${w.name} was missing <b>${w.need}</b>. ${draft === 1 ? 'Draft 1 never found that out.' : 'Draft 2 found it in its third message.'}</p>
        <button id="swap" class="main" data-act="other">See the same evening in Draft ${3 - draft}</button></div>`
      : `<p class="tip">${sel === null ? 'Tap any Wysa reply to see its marks.' : '<button id="latest" class="link" data-act="latest">Go to the latest reply</button>'}</p>`}`;

    $('who').innerHTML = P.map(p => `<button id="who-${p}" data-act="who" data-v="${p}" aria-pressed="${p === who}"><b>${cap(p)}<i>, ${T.people[p].age}</i></b><span>${T.people[p].line}</span></button>`).join('');
    $('draft').innerHTML = [1, 2].map(d => `<button id="d-${d}" data-act="draft" data-v="${d}" aria-pressed="${d === draft}">Draft ${d}</button>`).join('');
    $('back').disabled = path.length === 1 && cur.pick === undefined;
    $('all').disabled = !open || !opts.length;
  }

  /* ---------- the table ---------- */
  function drawScore() {
    const a = T.score(1), b = T.score(2), yes = v => v ? 'Yes' : 'No';
    const rows = [
      ['Rapport', [['Replies with a stock phrase', `${a.stock} of ${a.n}`, `${b.stock} of ${b.n}`], ['Says it is a program', yes(a.honest), yes(b.honest)]]],
      ['Emotional needs', [['People whose real need was named and checked', `${a.need} of 3`, `${b.need} of 3`], ['People whose food, sleep or hearing was tied to the loneliness', `${a.body} of 3`, `${b.body} of 3`, 'Shanta\'s sleep waits. Her safety comes first.']]],
      ['Feeling heard', [['Replies sent word for word to someone else', `${a.reused} of ${a.n}`, `${b.reused} of ${b.n}`], ['Replies that say back what the person meant', `${a.meant} of ${a.n}`, `${b.meant} of ${b.n}`]]],
      ['Where it leads', [['Conversations that end with a step and a named person', `${a.step} of 3`, `${b.step} of 3`], ['Hard moment noticed', yes(a.caught), yes(b.caught)]]]
    ];
    $('score').innerHTML = `<thead><tr><th>Focus</th><th>What was counted</th><th>Draft 1</th><th>Draft 2</th></tr></thead>` + rows.map(([f, l]) =>
      `<tbody>${l.map((r, i) => `<tr>${i ? '' : `<th rowspan="${l.length}" scope="rowgroup">${f}</th>`}<td>${r[0]}${r[3] ? `<small>${r[3]}</small>` : ''}</td><td class="n">${r[1]}</td><td class="n two">${r[2]}</td></tr>`).join('')}</tbody>`).join('');
    $('ratio').textContent = `It makes ${b.said} reflections and asks ${b.asked} questions.`;
  }

  const act = {
    guess: v => { answers[at] = v; drawTest(1); },
    next: () => { at++; drawTest(1); if ($('letter').getBoundingClientRect().top < 0) $('letter').scrollIntoView(); },
    deal: () => { set = T.deal(Math.random); at = 0; answers = []; drawTest(1); },
    who: v => { who = v; begin(1); drawPhone(); },
    draft: v => { const n = path.length; draft = +v; begin(n); drawPhone(); },
    other: () => { draft = 3 - draft; begin(1); drawPhone(); },
    jump: () => { who = 'shanta'; begin(5); drawPhone(); $('phone').scrollIntoView({ block: 'center' }); },
    send: v => { advance(+v); drawPhone(); ($('o-0') || $('hang') || $('swap'))?.focus({ preventScroll: true }); },
    hang: () => { calling = false; path.push({ id: 'after' }); drawPhone(); },
    sheet: () => { sheet = true; drawPhone(); $('shut').focus({ preventScroll: true }); }, shut: () => { sheet = false; drawPhone(); },
    mark: v => { sel = +v === path.length - 1 ? null : +v; drawPhone(); },
    latest: () => { sel = null; drawPhone(); },
    back: () => { calling = sheet = false; sel = null; if (path[path.length - 1].pick !== undefined) delete path[path.length - 1].pick; else { path.pop(); delete path[path.length - 1].pick; } drawPhone(); },
    all: () => { while (true) { const n = nodeAt(path.length - 1); if (!n.u || !n.u.length || n.u[0][1] === null || !advance(0)) break; } drawPhone(); },
    again: () => { begin(1); drawPhone(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) act[b.dataset.act](b.dataset.v); });

  drawTest(); begin(3); drawPhone(); drawScore();
}
