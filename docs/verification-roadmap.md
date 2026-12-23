# Verification roadmap

Execute in dependency order; independent fixes may proceed when blocked. Never mark unexecuted checks passed.

| ID | Verification | Acceptance criteria | Status | Tested revision / evidence | Remaining defects or dependencies |
|---|---|---|---|---|---|
| V01 | Repository health, CI, build and lint | Tests, build and lint pass | Verified at baseline | fa0ba81; Actions 51343534220 passed tests, build, lint | Re-run on latest revision |
| V02 | Formation slot progression and enforcement | Milestones, UI, reducer, saves and battle entry enforce policy | Implemented in state and battle entry; UI pending | fa0ba81 state tests passed; c9c1c22 battle entry pending CI | Visual locks and latest CI |
| V03 | Fresh-account initialization and introductory summoning | Fresh player can summon and deploy F1 | Partial inspection | Not yet verified | Complete applicable earlier gates |
| V04 | Combat engine correctness and determinism | Seeded outcomes and combat rules verified | Pending dedicated verification | Not yet verified | Complete applicable earlier gates |
| V05 | Tutorial accessibility simulation | All introductory heroes, stages 1–5, at most 200 scenarios per batch | Pending | Not yet verified | Complete applicable earlier gates |
| V06 | Tutorial progression, upgrades and rewards | Level after 1-2, equipment after 1-3, manual introduction 1-4 | Pending | Not yet verified | Complete applicable earlier gates |
| V07 | Manual combat and autobattle | Manual and auto share engine | Pending | Not yet verified | Complete applicable earlier gates |
| V08 | Save persistence, compatibility and recovery | Reload, migration and duplicate reward checks | Pending | Not yet verified | Complete applicable earlier gates |
| V09 | Campaign progression and economy simulations | Rebaseline after waves and slot changes | Outdated results | Not yet verified | Prior simulations obsolete |
| V10 | Combat presentation and UI quality | Visual and gameplay checks | Pending | Not yet verified | Complete applicable earlier gates |
| V11 | GitHub Pages deployment compatibility | Subdirectory production smoke test | Partial | Not yet verified | Complete applicable earlier gates |
| V12 | Final regression testing and real-player playtesting | Final CI and independent fresh-account playtests | Pending | Not yet verified | Complete applicable earlier gates |
