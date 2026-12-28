# Wysa Insights

Weekly and monthly reports for Wysa: a concept and working prototype for the Product & Insights Intern take-home (Problem 1).

**Live:** https://nikhilarorapm.github.io/wysa-insights/ (the prototype and the write-up are on one page)

## What's here

```
docs/
  index.html   the page: phone prototype and the write-up
  data.js      made-up check-ins for one persona (mood smiley, topic and feeling keywords, tools, risk flag)
  engine.js    turns check-ins into weekly and monthly reports
  app.js       the phone UI
  styles.css
tests/
  engine.test.js
```

## Real or mocked

| Part | Status |
| --- | --- |
| Reports, the hard-week language, patterns, the playbook, the note that comes back | Real. Computed by `engine.js` from the test data |
| The AI's severity read and wording | Stand-ins. A scoring rule and templates replace the LLM; the templates are also the production fallback |
| Check-in data | Made up. It has the shape Wysa's privacy policy describes, with no chat text |
| Chat, Therapist, Crisis Help, reminders | Mocked screens |

## Run it

Open `docs/index.html` in a browser. No build step and no dependencies.

```
node --test tests/*.test.js
```

The tests check the rules the design depends on: a risk flag always means crisis wording, every week gets the same cards, crisis words are never shown back, no causal claims, and the next step only points to tools the user has already opened.

Not affiliated with Wysa.

---

# The hostel lock swap

A second assignment: moving a 200-room hostel from keys to app locks in one weekend.

**Live:** https://nikhilarorapm.github.io/wysa-insights/hostel-lock-swap/ (prototype and write-up on one page)

Files are in `docs/hostel-lock-swap/`. `engine.js` holds the rules for which key works, rollback, and the go or hold check. `app.js` draws the door, the phones and the warden's desk. Locks, messages, people and numbers are simulated.

`node --test tests/hostel-lock-swap.test.js` checks that every mix of failures leaves a way in and a way out.

---

# The address test

A third assignment: evaluating a chat for lonely adults over 60 on rapport, emotional needs, feeling heard and overall effect.

**Live:** https://nikhilarorapm.github.io/wysa-insights/loneliness-chat/ (prototype and write-up on one page)

Files are in `docs/loneliness-chat/`. `talk.js` holds both drafts of the conversation, the marks on every reply and the counting. `app.js` draws the letterbox, the phone and the results. The people are invented, and replies, calls and messages are simulated.

`node --test tests/loneliness-chat.test.js` checks that every route after a suicidal hint keeps the helpline on screen and ends with a check the next morning, and that the numbers in the write-up match the count.
