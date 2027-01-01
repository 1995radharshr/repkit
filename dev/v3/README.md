# RepKit 3 source

3.0 keeps the working app's logic (saving, records, next targets, Google sign-in) line for line from 2.1.0 and puts new pages on top of it.

## Folders
- `app3/build.py`: builds the site into `app3/web/`. It joins the parts below into one `index.html` and writes `sw.js`, the films, figures and icons.
- `app3/engine.py`: lifts the logic out of `app3/from-2.1.0/app.js` into `src/engine.js` and `src/cloud.js`. Don't edit those two by hand.
- `app3/src/`: `lean.js` (the two lean build plans, yoga day, walk and lighter first weeks), `gear.js` (equipment pictures and number wheels), `sets.js` (top sets, drop sets and the Change sheet), `done.js` (the tick that marks an exercise complete), `keep.js` (logged sets and dialled-in numbers stay put, and how two copies of an open workout are joined), `look.js` (looking back: every set of a finished exercise, and the day summed up), `day.js` (one day, all of it: an added exercise joins the finished workout, the red bars on Today, and how two copies of a finished workout are joined), `steps.js` (the day's steps on Today and the list of past days, and how two copies are joined), `swap.js` (Swap, and what the new exercise starts with), `edit.js` (changing or removing a planned exercise before you do it), `progress.js` (the three charts behind Me, Progress; it only reads), `today.js`, `count.js` (voice counting), `plan.js`, `me.js`, `sheet.js` (sheets and the exercise library), `onboard.js` (first-run questions), `main.js` (taps and start), `app.css`, `shell.html` (page skeleton), `sw.js` (offline helper).
- `three-pages/style.css`, `onboarding/onboarding.css`: colours, type and layout. `three-pages/index.src.html` is where the tab bar and the sheet come from.
- `explainer-film/web/film.js`: the player for the 3D films. `explainer-film/films/<exercise>/film.json`: each film's words and views. `low.json`: mistakes that happen at the start of the pull.
- `app3/pictures.py`, `app3/icons.py`: made the equipment pictures and icons from Blender renders. The renders themselves aren't kept here; the finished pictures are in `gear/` and `icons/` at the top of the repository.

## Build
Needs Python 3 with Pillow and numpy.

    mkdir -p dev/v3/app3/web && cp -r gear voice dev/v3/app3/web/
    cd dev/v3/app3 && python3 build.py 3.14.0

The film pictures come out of `film/<exercise>/pack.bin` at the top of the repository (one line that says where each picture starts, then the pictures one after another). Library figures are cut from the films again.
Then copy what is in `web/` to the top of the repository. Raise the version number for every release: `sw.js` names its copy after it, and that is how phones get the update.

## Rules
- Never change how saved data looks without a test that opens old data. `tests/data.mjs` compares 2.1.0 and the new build on the same saved workouts, both ways.
- Red means "you are here", the star of a set taken to failure, and the bar with a tick of a workout finished today (both asked for by the owner). Nothing else. Orange belongs to the working muscle in the films.

## Tests
They run with Node, `puppeteer-core` and a headless Chromium (paths at the top of `tests/lib.mjs`).
- `data.mjs`: old and new app read and write the same saved data. `update.mjs`: a phone going from an older version to the new one, offline included.
- `done.mjs`: marking exercises complete, undoing it, and the grey. `tickall.mjs`: hundreds of random ticks; no set may be added or lost. `swap.mjs`: Swap across muscles, in all three places. `remove1.mjs`: removing one planned exercise, and weights with decimals. `done.mjs`, `swap.mjs` and `remove1.mjs` can run in parts side by side: `PART=1`, `2` or `3`.
- `look.mjs`: looking back at a finished day, the summary on Today and My Plan, two workouts in a day, older days. Width, height and the folder of an older version.
- `day.mjs`: adding to a finished day, the red bars, split days, two phones, and 260 random steps (`SEED=n`) that may not lose a set. Width, height and the folder of an older version. Runs in parts: `PART=1` to `4`.
- `steps.mjs`: the day's steps: typing, past days, midnight in another time zone, backup files, numbers from 1.1.0. Width and height.
- `progress.mjs`: Progress in Me: the latest seven, this week, few or no numbers, pounds, New Year. Width and height.
- `moved.mjs`: swapping a finished exercise with its sets kept, and decimals. Width, height and the folder of an older version. Runs in parts: `PART=1` to `4`.
- `kept.mjs`: logged sets and dialled-in numbers stay put. `order.mjs`: random taps in any order with Google backup on, slow or no signal and the app closed at any moment; no logged set may change. Seed and number of taps.
- `edit.mjs`: changing a planned exercise, once or every time. Width, height and the folder of an older version.
- `ways.mjs`: top sets, drop sets, the going-heavier rule with both, and Change. Width, height and the folder of an older version.
- `stars.mjs`: the black and red stars, and marking a set as taken to failure. Give it width, height and the folder of an older version.
- `stuck.mjs`: a workout left open on an earlier day is filed under its own day and never takes over Today. Run it with `TZ=Asia/Kolkata`.
- `google.mjs`: Google backup from start to finish with a stand-in for Google's servers: two phones, no signal, plan edits and deletes, older versions. Give it the folders of older versions to compare. Runs in parts: `PART=1` to `4`; 4 is the steps.
- `remove.mjs`: removing planned workouts (today, coming days, several, your own dated ones), putting them back, start dates and chosen days for plans, days tapped out in 3.1. `oldnew.mjs`: older versions opening what this one saves.
- `flows.mjs`: supersets, holds, plan changes, first-run questions. `tapall.mjs`: random taps. `offline.mjs`, `films-kept.mjs`: no signal.
- `batch.mjs`: every page of a list of films at a phone size. `library.mjs`, `shots.mjs`: the library and pictures of every page.
