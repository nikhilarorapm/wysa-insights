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
