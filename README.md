# CDMP practice exams

Independent preparation for the CDMP Data Management Fundamentals exam.

**Live app:** https://viriolo.github.io/cdmp-practice-exams/

## Exam simulation

- 530 questions, including 200 newly authored questions in two non-overlapping 100-question mock papers (A and B).
- The five full fixed papers use the 14 published topic weights. Fresh mixed mock selects from the 200 new items; Mixed paper selects from the entire bank. Both favour less-seen items.
- Standard (90 minutes), ESL (110 minutes), and untimed study. The independent 40-question mini mock uses approximate topic proportions and proportional timing (36/44 minutes).
- Timed attempts use a persistent deadline. Leaving, refreshing or closing the page cannot pause it. An expired attempt is scored automatically when the app is active or next opened. No answer explanations are displayed during the timed sitting.
- Change or clear answers; skip and flag questions; review all, unanswered or flagged questions before submission.
- After submission see correct, incorrect and unanswered counts; explanations; DMBOK2 study references; topic scores; and full timed practice benchmarks (60/70/80%). Practitioner and Master certification additionally require specialist exams, and Master requires experience.
- Original study drills, missed/saved/unseen questions, browser-local progress, backup, and offline support remain available.

## Sources and limitations

The public [CDMP exam blueprint](https://cdmp.info/about/) specifies 100 multiple-choice questions and the topic weights. The [official FAQ](https://cdmp.info/faqs/) and [exam conditions](https://cdmp.info/academic-integrity-policy/exam-conditions/) describe timing, ESL and open-book conditions. Use the permitted reference and no AI or internet searches during the actual examination.

The original practice items are **not actual exam questions**, are not affiliated with DAMA International, and have not been psychometrically calibrated or independently certified. The new items include conceptual, scenario, application and best-answer questions. Chapter-level pointers refer to the relevant DMBOK2 knowledge area; older items retain their pre-existing page references (edition dependent and not reverified). Five options and immediate post-submission review are practice design decisions, not claims about the unpublished exam interface or grading process.

## Files

No build step is required; GitHub Pages serves these files directly.

| File | Purpose |
| --- | --- |
| index.html / style.css | Accessible interface |
| questions.js | Original legacy question bank and topic blueprint |
| mock-questions.js | 200 new original mock items |
| app.js | Exam and study modes, scoring, history |
| sw.js | Versioned offline app shell |
| check.js | Question structure and blueprint validations |

Run `node check.js` and `node app-check.js` after changes. The latter runs state and scoring regression tests in a minimal DOM harness. Each item has a unique ID, topic, prompt, 5 options, zero-indexed correct answer (`a`) and rationale (`why`). Preserve IDs for progress compatibility; assign new IDs to new questions.

CDMP and DMBOK are DAMA's marks. This project is not endorsed by or affiliated with DAMA. No actual examination materials or textbook extracts have been reproduced in the newly added questions.
