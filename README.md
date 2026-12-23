# CDMP practice exams

Timed practice for the CDMP Data Management Fundamentals exam. 330 original questions, each with an explanation and a DMBOK2 Revised page number.

**Live app:** https://viriolo.github.io/cdmp-practice-exams/

- Three full 100-question papers, plus a mixed paper drawn from the whole bank
- 90 minutes, 110 minutes (ESL) or untimed study mode
- Drills by topic, missed, saved or unseen questions
- Scores by topic, history, and a backup file you can move between devices
- Works offline after the first visit, and can be added to a phone's home screen

## How it works

There is nothing to install or build. The browser reads these files directly:

| File | What it does |
| --- | --- |
| `index.html` | The page itself: header, footer and an empty space for the app |
| `style.css` | Colours, spacing and layout |
| `questions.js` | All the questions |
| `app.js` | The logic: timer, scoring, drills and progress |
| `sw.js` | Keeps a copy on the device for offline use |

## Changing a question

1. Open `questions.js` on GitHub and select the pencil icon.
2. Find the question. Each one is a single line.
3. Edit it. `a` is the position of the right answer, counting from 0, so `"a": 2` means the third option.
4. Commit the change. The live app updates in a minute or two.

To check for mistakes first, run `node check.js`.

## Notes

This is an independent study aid. The questions are original, not real exam questions, and it is not affiliated with or endorsed by DAMA International. CDMP and DMBOK are DAMA's marks. No part of the DMBOK is included, so you need your own copy.
