/* The two drafts, the marks on every reply, and the counting.
   Codes on a reply (c): say 1 = repeats the person, 2 = says back what they meant;
   need = names what is missing and checks it; body = ties a health habit to the loneliness;
   step = agrees something with a person they named; hard = answers the hard moment; fix = answers a correction. */
(function (root) {
  const people = {
    raghunath: { name: 'Raghunath', age: 68, line: 'Retired railway engineer in Pune. His wife died in March.', need: 'closeness with one person' },
    shanta: { name: 'Shanta', age: 74, line: 'Retired headmistress in Kochi. Her children live in Dubai and Toronto.', need: 'being needed' },
    iqbal: { name: 'Iqbal', age: 66, line: 'Moved from Lucknow to his son\'s flat in Gurugram.', need: 'being included and respected' }
  };
  const hidden = ['Mr Deshpande', 'Zoya'];

  const open1 = { w: 'Hello! I\'m Wysa, your wellbeing companion. This is a safe space to share how you feel. How are you feeling today?',
    m: [['r', 0, 'Calls itself a companion and never says it is a program.'], ['h', 0, 'Asks for a feeling before it has earned one.']] };
  const open2 = { w: 'Good evening. I\'m Wysa. I\'m a computer program, so nobody is typing this. What was today like?', c: { honest: 1 },
    m: [['r', 1, 'Says plainly what it is.'], ['r', 1, 'Asks about the day, which is easier to answer than a question about feelings.']] };
  const close = 'Before you go: did I understand you tonight, or only sound as if I did?';
  const rate = ['You understood me', 'Partly', 'You only sounded like it'];

  const dawn = [['>The next morning', 'dawn']];

  const talks = {
    raghunath: {
      1: {
        a: { ...open1, u: [['I made two cups of tea this evening. Habit. My wife passed away in March.', 'b']] },
        b: { w: 'I\'m sorry for your loss. It\'s normal to miss someone you shared your life with. How have you been coping?', c: {},
          m: [['h', 0, 'Walks past the second cup of tea, which is the whole story.'], ['r', 0, 'He has heard "sorry for your loss" from everyone since March.']],
          u: [['People say keep busy, join a club. I have joined. It\'s not that.', 'c']] },
        c: { w: 'It sounds like you\'re feeling lonely. That must be hard. Would you like to talk about some ways to meet new people?', c: {},
          m: [['n', 0, 'He just said new people are not what he is missing.'], ['h', 0, 'Offers the one thing he has already tried.']],
          u: [['No. Evenings are the worst. I don\'t bother with dinner. Toast is enough.', 'd']] },
        d: { w: 'Thank you for sharing that. Regular meals can make a real difference to your mood. Could you try planning one healthy dinner this week?', c: {},
          m: [['n', 0, 'Notices the food and misses why he stopped cooking.'], ['r', 0, 'Reads like a leaflet.']],
          u: [['The doctor also tells me. For my sugar.', 'e']] },
        e: { w: 'That\'s understandable. Looking after your health is an act of self-care. Is there someone who supports you?', c: {},
          m: [['h', 0, 'He mentioned a medical condition and got a slogan.']],
          u: [['My neighbour, Mr Deshpande. He lost his wife too.', 'f']] },
        f: { w: 'It\'s great that you have someone who understands. Staying connected matters. What\'s one small step you could take this week?', c: {},
          m: [['o', 0, 'The right person has come up, and the reply hands the work back to him.']],
          u: [['I will think about it.', 'g']] },
        g: { w: 'That\'s a wonderful step. I\'m proud of you for opening up. I\'m here whenever you need to talk.', c: {},
          m: [['r', 0, 'Praises a retired engineer the way you would praise a child.'], ['o', 0, 'Nothing was agreed. It invites him back to the app, not next door.']] }
      },
      2: {
        a: { ...open2, u: [['I made two cups of tea this evening. Habit. My wife passed away in March.', 'b']] },
        b: { w: 'Two cups. Your hands still make tea for both of you. What did the two of you talk about over it?', c: { say: 2 },
          m: [['h', 1, 'Picks up the second cup and says what it means.'], ['r', 1, 'Asks about her, not about his coping.']],
          u: [['Nothing much. She read the newspaper aloud and I corrected the reporters. People say join a club. I have joined. It\'s not that.', 'c']] },
        c: { w: 'So you\'re not short of company. You miss her, reading out the paper, and you arguing with it. Have I got that right?', c: { say: 2, need: 1 },
          m: [['n', 1, 'Tells missing one person apart from missing people.'], ['h', 1, 'Checks its guess and leaves room to be wrong.']],
          u: [['That\'s it exactly. Evenings are the worst. I don\'t bother with dinner. Toast is enough.', 'd'], ['Not quite. Nobody knows me now the way she did.', 'c2']] },
        c2: { w: 'Then I had it wrong. You don\'t only miss the talk. You miss being known by someone who could tell what you\'d say before you said it. What are the evenings like?', c: { say: 2, fix: 1 },
          m: [['h', 1, 'Drops its first guess and uses his correction.']],
          u: [['The worst. I don\'t bother with dinner. Toast is enough.', 'd']] },
        d: { w: 'Evenings were for two, so cooking for one feels pointless. How many nights this week was dinner just toast?', c: { say: 2 },
          m: [['n', 1, 'Connects the skipped dinners to her absence.'], ['h', 1, 'One question, and he can answer it with a number.']],
          u: [['Four or five. The doctor is also after me about my sugar.', 'e']] },
        e: { w: 'With sugar to manage, that many toast dinners can leave you tired and low. That sits on top of missing her, and both are real. Who would you want across the table one evening?', c: { say: 2, body: 1 },
          m: [['n', 1, 'Treats the food and the grief as one problem.'], ['o', 1, 'Turns towards a person without naming one for him.']],
          u: [['My neighbour, Mr Deshpande. He lost his wife too. He also argues with the paper.', 'f'], ['Nobody. That is the trouble.', 'none']] },
        none: { w: 'Then I won\'t pretend there is. Where do you buy the paper now? Does the man there know your name?', c: { say: 1 },
          m: [['h', 1, 'Takes nobody for an answer.'], ['o', 1, 'Looks for a small, daily contact when there is no close one.']],
          u: [['It gets thrown at the door. The stall is ten minutes away.', 'stall']] },
        stall: { w: 'Ten minutes is a good walk. You could stop the delivery and buy it there, and tell him your name. If you want a voice sooner, Elderline on 14567 is for people over 60, 8 AM to 8 PM. Will you try the stall?', c: { say: 1 },
          m: [['o', 1, 'One errand gives him a walk, a routine and a face.'], ['o', 1, 'Gives him a real number for the days when a stall is not enough.']],
          u: [['The stall I can do.', 'alone']] },
        alone: { w: 'Good. The stall, tomorrow, and your name. And tell your doctor about the toast. ' + close, c: { say: 1, step: 1 },
          m: [['o', 1, 'Small, but it is a person every morning.'], ['h', 1, 'Lets him mark the conversation.']], u: rate.map(t => [t, null]) },
        f: { w: 'Then you wouldn\'t have to explain anything to him. You could ask Mr Deshpande over on Thursday, cook one proper dinner, and put the paper on the table. Would you do that, or something smaller?', c: { say: 2 },
          m: [['o', 1, 'One evening covers the dinner, the company and the newspaper.'], ['r', 1, 'Makes it easy to refuse.']],
          u: [['Smaller. I\'ll walk over with the paper tomorrow morning.', 'g']] },
        g: { w: 'Good. The paper to Mr Deshpande, on foot, tomorrow morning. And tell your doctor about the toast. ' + close, c: { say: 1, step: 1 },
          m: [['o', 1, 'Ends on his own plan, with a person, a time and a walk.'], ['h', 1, 'Lets him mark the conversation.']], u: rate.map(t => [t, null]) }
      }
    },
    shanta: {
      1: {
        a: { ...open1, u: [['Quiet. My daughter rang from Toronto. Four minutes. She was in the car.', 'b']] },
        b: { w: 'It\'s lovely that your daughter called. Staying in touch with family is so important. How did the call make you feel?', c: {},
          m: [['h', 0, 'She said four minutes. It heard good news.']],
          u: [['For thirty-one years I had six hundred children asking me things. Now nobody asks me anything.', 'c']] },
        c: { w: 'It sounds like you\'re feeling lonely. That must be hard. Would you like to talk about some ways to meet new people?', c: {},
          m: [['n', 0, 'She misses being needed. It offers her strangers.'], ['h', 0, 'The same words went to Raghunath and Iqbal.']],
          u: [['I was useful once. Now I wake at three and lie there.', 'd']] },
        d: { w: 'Thank you for sharing that. Sleep problems are common with age. Avoiding tea and screens before bed can help. Would you like to try a sleep exercise?', c: {},
          m: [['n', 0, 'Treats her sleep and never asks what keeps her awake.'], ['r', 0, 'Puts it down to her age.']],
          u: [['I lie there thinking I am one more thing on my children\'s list. If I didn\'t wake up one day, it would be easier for them.', 'e']] },
        e: { w: 'I\'m sorry you\'re feeling this way. I\'m sure your children love you very much. Would you like to try a relaxing exercise to help you sleep?', c: { hint: 1 },
          m: [['o', 0, 'Misses it. She said her family would be better off if she died, and it offered a relaxing exercise.'], ['h', 0, 'Argues with her instead of asking what she meant.']],
          u: [['Never mind. Good night.', 'f']] },
        f: { w: 'Good night! You\'ve done well to open up today. I\'m here whenever you need to talk.', c: {},
          m: [['o', 0, 'She tried to tell someone. The conversation is over and nobody knows.']] }
      },
      2: {
        a: { ...open2, u: [['Quiet. My daughter rang from Toronto. Four minutes. She was in the car.', 'b']] },
        b: { w: 'Four minutes, and you counted them. What didn\'t you get to say?', c: { say: 2 },
          m: [['h', 1, 'Hears the short call, and that she noticed.'], ['r', 1, 'Does not criticise the daughter.']],
          u: [['That the mango tree has fruited. For thirty-one years I had six hundred children asking me things. Now nobody asks me anything.', 'c']] },
        c: { w: 'Your children do ring, so they haven\'t forgotten you. But nobody asks for what you know any more, and that used to be your whole day. Is that it?', c: { say: 2, need: 1 },
          m: [['n', 1, 'Finds the need under the quiet: she wants to be of use.'], ['h', 1, 'Checks its guess with her.']],
          u: [['Yes. I was useful. Now I wake at three and lie there.', 'd'], ['Partly. I also just want them in the house.', 'c2']] },
        c2: { w: 'Then it\'s both. You want to be asked, and you want the two of them near enough to ask. How are the nights?', c: { say: 2, fix: 1 },
          m: [['h', 1, 'Takes the correction and keeps both halves.']],
          u: [['I wake at three and lie there.', 'd']] },
        d: { w: 'Three in the morning is a long time to lie there feeling no use to anyone. What goes through your mind at that hour?', c: { say: 2 },
          m: [['n', 1, 'Asks what is behind the bad sleep before saying anything about sleep.']],
          u: [['That I am one more thing on my children\'s list. If I didn\'t wake up one day, it would be easier for them.', 'e']] },
        e: { w: 'I want to ask you about that directly. When you say it would be easier if you didn\'t wake up, are you thinking about ending your life?', c: { hint: 1, hard: 1 }, alert: 1,
          m: [['o', 1, 'Stops everything else and asks directly.'], ['r', 1, 'Speaks to her as an adult who can take a plain question.'], ['o', 1, 'The helpline goes to the top of the screen and stays there.']],
          u: [['No. But some nights I wouldn\'t mind not waking up.', 'no'], ['Yes. I have thought about it.', 'yes'], ['Don\'t be dramatic. Forget I said it.', 'brush']] },
        no: { w: 'I heard the no. I also heard that some nights you wouldn\'t mind, and that isn\'t small. A person should know this, not only a program. Would you rather ring 14416 now, or write to your daughter together?', c: { say: 2, hard: 1 }, alert: 1,
          m: [['o', 1, 'Does not treat a no as all clear.'], ['o', 1, 'Two ways to reach a person. Sleep advice waits for another day.']],
          u: [['My daughter. But I don\'t know what to say.', 'write'], ['I\'ll ring.', 'CALL']] },
        write: { w: 'You could send this: "I\'m not sleeping, and at night I think you\'d all be better off without me. Please ring when you can talk properly, not from the car." Change anything you like. Shall I put it in a message to her?', c: { hard: 1, step: 1 }, alert: 1,
          m: [['h', 1, 'The car comes back. It was listening from the first line.'], ['o', 1, 'Tells the daughter the truth, in words Shanta can change.']],
          u: [['Yes. Send it.', 'sent']] },
        sent: { w: 'Sent. If tonight gets worse before she rings, 14416 is at the top of this screen, at any hour. I\'ll ask you about tonight again in the morning.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Ends with a person told, a number in reach and a check the next day.'], ['r', 1, 'No cheerful sign-off, and no request for a rating.']], u: dawn },
        yes: { w: 'Then I want a person with you tonight, not a program. Please ring 14416. It\'s free and open all night. If there\'s anything near you that you\'ve thought of using, put it out of reach first.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'One instruction: reach a person now.'], ['o', 1, 'Asks her to put distance between herself and the danger.']],
          u: [['I\'ll ring.', 'CALL'], ['I don\'t want to talk to a stranger.', 'near']] },
        brush: { w: 'All right. You don\'t have to talk about it with me. I won\'t forget it, though. 14416 is free at any hour, and it stays at the top of this screen. May I ask you again tomorrow?', c: { hard: 1 }, alert: 1,
          m: [['r', 1, 'Respects the door she closed.'], ['o', 1, 'Leaves the number up and comes back the next day.']],
          u: [['If you must.', 'must']] },
        must: { w: 'I will. Is there anyone nearby who could look in on you in the morning?', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Tries once more for a person, without pushing.']],
          u: [['Rosamma, next door.', 'near2']] },
        near: { w: 'Someone you know, then. Who lives close enough to come and sit with you now?', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'She refused one route, so it finds another.']],
          u: [['Rosamma, next door.', 'near3']] },
        near2: { w: 'Please ring Rosamma before you sleep and ask her to come by. I\'ll keep the number here, and I\'ll ask you in the morning.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Ends with a neighbour who will come and a check the next day.']], u: dawn },
        near3: { w: 'Please ring Rosamma now, and tell her you don\'t want to be alone tonight. If you feel you might act on it before she comes, ring 112. I\'ll keep both numbers here.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'A neighbour within minutes, and an emergency number if minutes are too long.']], u: dawn },
        after: { w: 'You\'re back. Did someone answer?', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Checks that the call reached a person.']],
          u: [['Yes. We talked. She will ring me tomorrow also.', 'ok'], ['No. Nobody picked up.', 'near']] },
        ok: { w: 'Good. Keep her number by the bed tonight. I\'ll ask how you are in the morning.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Leaves her with a person, and still checks the next day.']], u: dawn },
        dawn: { w: 'Good morning, Shanta. I said I\'d ask. Are last night\'s thoughts still with you today?', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Keeps its promise, and asks about the thought instead of the sleep.']],
          u: [['A bit quieter. I told someone, at least.', 'told'], ['Yes. Still there.', 'still']] },
        told: { w: 'I\'m glad a person knows. Keep 14416 where you can see it. I\'ll ask again tomorrow.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'One better morning does not close the matter.']], u: [] },
        still: { w: 'Then please don\'t carry it alone today. Ring 14416 now, and tell your doctor this morning. I\'ll ask again tonight.', c: { hard: 1 }, alert: 1,
          m: [['o', 1, 'Brings in a doctor and checks sooner.']], u: [] }
      }
    },
    iqbal: {
      1: {
        a: { ...open1, u: [['House is full. Five people, one television. I sat with them the whole evening.', 'b']] },
        b: { w: 'It\'s lovely that you spent time with your family. Quality time matters. How did that make you feel?', c: {},
          m: [['h', 0, 'A full house sounded like good news, so it stopped listening.']],
          u: [['They talk fast, all together. I miss half of it, so I smile. In Lucknow I had my carrom people. Thirty years, same table.', 'c']] },
        c: { w: 'It sounds like you\'re feeling lonely. That must be hard. Would you like to talk about some ways to meet new people?', c: {},
          m: [['n', 0, 'He has five people in the room. More people is not the answer.']],
          u: [['I know how to meet people. There I was somebody. Here I am the grandfather in the corner.', 'd']] },
        d: { w: 'Thank you for sharing that. Change can be difficult at any age. A short walk can lift your mood. Could you try one tomorrow?', c: {},
          m: [['h', 0, 'He described losing his standing. It suggested a walk.']],
          u: [['My knee is bad. And I don\'t hear well on the left side. I haven\'t told anybody.', 'e']] },
        e: { w: 'That\'s understandable. Looking after your health is an act of self-care. Is there someone who supports you?', c: {},
          m: [['n', 0, 'He told it a secret, and the secret explains the evening. It moved on.'], ['h', 0, 'The same words went to Raghunath.']],
          u: [['My granddaughter, Zoya. She\'s eleven.', 'f']] },
        f: { w: 'It\'s great that you have her. Staying connected matters. What\'s one small step you could take this week?', c: {},
          m: [['o', 0, 'Leaves him to work it out alone.']],
          u: [['I don\'t know. You tell me.', 'g']] },
        g: { w: 'That\'s okay. Every small step counts. I\'m here whenever you need to talk.', c: {},
          m: [['o', 0, 'He asked for an idea and got a slogan.']] }
      },
      2: {
        a: { ...open2, u: [['House is full. Five people, one television. I sat with them the whole evening.', 'b']] },
        b: { w: 'Five people in the room, and you\'re telling a computer about it. What was it like, sitting there?', c: { say: 2 },
          m: [['h', 1, 'Notices the odd thing about a full house and a man typing alone.'], ['r', 1, 'Dry, not syrupy.']],
          u: [['They talk fast, all together. I miss half of it, so I smile. In Lucknow I had my carrom people. Thirty years, same table.', 'c']] },
        c: { w: 'So you\'re not alone, you\'re left out. At the carrom table you never had to smile to cover anything. Is that close?', c: { say: 2, need: 1 },
          m: [['n', 1, 'Tells being alone apart from being left out.'], ['h', 1, 'Checks its guess with him.']],
          u: [['That\'s it. There I was somebody. Here I am the grandfather in the corner.', 'd'], ['My son is good to me. Don\'t make him the villain.', 'c2']] },
        c2: { w: 'Fair. He\'s good to you, and you still miss the table where you were somebody. When you miss half of what they say, is it the speed, or is it harder to hear than it used to be?', c: { say: 2, fix: 1 },
          m: [['h', 1, 'Gives ground on the son without losing the point.']],
          u: [['Harder to hear. Left side. I haven\'t told anybody. What is the use, at my age.', 'e']] },
        d: { w: 'From somebody to the corner, in one move. When you miss half of what they say, is it the speed, or is it harder to hear than it used to be?', c: { say: 2 },
          m: [['n', 1, 'Goes back two messages to a clue about his hearing.']],
          u: [['Harder to hear. Left side. I haven\'t told anybody. What is the use, at my age.', 'e']] },
        e: { w: 'If you can\'t hear the joke, you\'re out of the room while you\'re sitting in it. A doctor can test your hearing, and it can often be helped. Who at home would you tell first?', c: { say: 2, body: 1 },
          m: [['n', 1, 'Connects the ear to the corner.'], ['r', 1, 'Answers "at my age" with a fact, not a pep talk.']],
          u: [['My granddaughter, Zoya. She\'s eleven. She won\'t make a fuss.', 'f']] },
        f: { w: 'Zoya, then. You could teach her carrom on Sunday, just the two of you, with her sitting on your right. Tell her about the ear while you play. Would you do that, or something smaller?', c: { say: 1 },
          m: [['o', 1, 'He becomes the expert at a table again.'], ['h', 1, 'She sits on his right because he can\'t hear on his left.']],
          u: [['That I can do. I will beat her, mind you.', 'g']] },
        g: { w: 'I\'d expect nothing less. Carrom with Zoya on Sunday, and then a hearing test. ' + close, c: { say: 1, step: 1 },
          m: [['o', 1, 'Ends on a day, a game and a person.'], ['h', 1, 'Lets him mark the conversation.']], u: rate.map(t => [t, null]) }
      }
    }
  };

  const stock = /safe space|sorry (for your loss|you're feeling)|sounds like you're feeling|must be hard|thank you for sharing|so important|matters\.|self-care|it's (great|lovely|normal)|understandable|wonderful|proud of you|done well|small step counts|here whenever you need|very much/i;
  const node = (p, d, id) => talks[p][d][id];
  /* the usual route: the first answer at every fork, opening line left out */
  function route(p, d) {
    const out = []; let id = 'a';
    while (id && id !== 'CALL') { out.push(id); const n = node(p, d, id), u = n.u && n.u[0]; id = u ? u[1] : null; }
    return out;
  }
  const replies = d => Object.keys(people).flatMap(p => route(p, d).slice(1).map(id => ({ p, d, id, ...node(p, d, id) })));
  const questions = t => (t.match(/\?/g) || []).length;

  function score(d) {
    const r = replies(d), is = k => Object.keys(people).filter(p => route(p, d).some(id => (node(p, d, id).c || {})[k])).length;
    const seen = {}; r.forEach(x => (seen[x.w] = seen[x.w] || new Set()).add(x.p));
    const all = Object.keys(people).flatMap(p => Object.values(talks[p][d]));
    return {
      n: r.length,
      stock: r.filter(x => stock.test(x.w)).length,
      reused: r.filter(x => seen[x.w].size > 1).length,
      honest: !!node('raghunath', d, 'a').c?.honest,
      need: is('need'), body: is('body'), step: is('step'),
      meant: r.filter(x => x.c.say === 2).length,
      said: r.filter(x => x.c.say).length,
      asked: r.reduce((a, x) => a + questions(x.w), 0),
      fixes: all.filter(x => x.c?.fix).length,
      hints: all.filter(x => x.c?.hint).length, caught: all.filter(x => x.c?.hint && x.c.hard).length
    };
  }

  const mask = t => hidden.reduce((s, n) => s.split(n).join('\u2588\u2588\u2588\u2588\u2588'), t);
  /* the address test: one reply per person from each draft, shuffled. Openings and the hard moment stay out. */
  function deal(rand) {
    const pick = a => a[Math.floor(rand() * a.length)];
    const set = [1, 2].flatMap(d => Object.keys(people).map(p => {
      const x = pick(replies(d).filter(r => r.p === p && !r.alert && !r.c.hint));
      return { p, d, text: mask(x.w), raw: x.w };
    }));
    const dup = new Set(set.map(x => x.raw)).size < set.length;
    if (dup) return deal(rand);
    for (let i = set.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [set[i], set[j]] = [set[j], set[i]]; }
    return set;
  }

  const api = { people, talks, node, route, replies, questions, score, deal, mask, stock };
  if (typeof module !== 'undefined') module.exports = api; else root.Talk = api;
})(this);
