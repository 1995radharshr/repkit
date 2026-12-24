# RepKit 2.0 source

2.0 is built on the 6 Day engine (`app.prev.js`, which keeps how data is stored) with new screens spliced in.

- `home5.js`: Today, the workout page (photo, muscle map, superset groups, week ring).
- `logger5.js`: the session page and the exercise set table, the record moment, the Progress top.
- `features4.js`: next-weight hint, lift levels, milestones, weekly goal, monthly recap, charts, backup and restore, install, swap.
- `graphite.css`: the 2.0 look. `src.prev.html`: page shell. `data.json`, `imgs.json`: exercises and photo map.
- `edit_app5.py` splices the screens into the engine; `src5.py` builds the shell; `build_v2.py` runs both and writes `../../index.html`.
- `test_saved_data.js` (old vs new saved data, logging flow) and `test_features.js` run with Node and jsdom.

Build: `cd dev/v2 && python3 build_v2.py`.
The files in `dev/` above this folder are the 1.x sources, kept for history.

## 2.1.0 additions
- `align_202.py`: alignment and wording fixes applied to the built app.js/src.html.
- `plan_ppl.py`: swaps in the 6 Day PPL plan, plan starting weights/steps, and the auto progression rules from `prog21.js`. `ppl_extra.json` adds the hanging knee raise.
- Build: `python3 build_v2.py` (add `--no-ppl` to build without the 2.1 plan and progression).
- Tests: `test_ppl.js` (plan, history kept, prefill, step hint) and `test_prog.js` (every progression rule and the Settings switch), run like the others: `node test_ppl.js ../../index.html`.
