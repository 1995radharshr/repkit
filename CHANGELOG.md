# Changelog

## 3.14.0 (1 Jan 2027)
- An exercise you add after finishing a workout joins that workout. It opens again with everything in it, and closes by itself after the last set. The time in between doesn't count as training.
- Every workout you finished today has a red bar with a tick on Today, also while you do another one. Tap it to see what you did. Days that were split in two show together; saved workouts are not rewritten.
- My Plan names a day after its real workout and adds up everything done that day.
- A finished workout you opened again can't be thrown away by accident.
- A backup file saved in the middle of a workout brings that workout back too.
- Two phones: sets added on both to the same finished workout come together.
- Adding an exercise you already did today adds a set to it. Before, it opened an empty workout.
- Saved data: new optional `re1`, `was`, `gap` and `past` on a workout that was opened again. Older versions ignore them.
- New file src/day.js, new test day.mjs. look, remove1, rmdone and stars changed, because the list of a finished workout is now behind its bar. Offline helper renamed to `repkit-3.14.0` so phones update.

## 3.13.0 (30 Dec 2026)
- New: Progress, one row in Me under the chart. It opens body weight (a line of the last seven days with a weight, one a day, and the change across them), steps (bars of the last seven days with a total, a dashed line at 10,000, the average and how often the goal was reached) and days worked out (this week, Monday to Sunday: a trained day is black with a tick, today has a red ring until you train).
- A tap on a weight or a bar reads that day. With nothing saved yet, a button opens the usual sheet to add the first.
- Saved data: nothing new. Progress only reads what is already there, in kilos or pounds.
- New file src/progress.js, new test progress.mjs. Offline helper renamed to `repkit-3.13.0` so phones update.

## 3.12.0 (30 Dec 2026)
Goes live together with 3.13.0; before that it was only on the try-out page.
- New: a finished exercise can be changed to another one with its logged sets kept, in the open workout (Change) and on a finished day (tap the exercise). Only to the same kind, reps for reps and holds for holds, and never to one already in that workout. Bests, history and the spreadsheet follow, and Undo brings it back. The plan itself doesn't change.
- New: a grey pencil beside every weight opens RepKit's own number pad with a decimal point. Fixed: the old pencil was hidden on long numbers, like 17.5 kg a side, so decimals couldn't be found there.
- Fixed: Undo of a removed or swapped exercise can no longer be taken back by an older copy in Google backup.
- New test moved.mjs, in four parts. kept.mjs and stars.mjs no longer depend on the day of the week.

## 3.11.0 (29 Dec 2026)
- Fixed: a day you rested vanished from My Plan. No workout of the plan was lost: each moved one training day on, but nothing said so. The day now stays in the week, today and afterwards.
- New: the bar always shows all seven days. Black is done, red is today, dark grey is planned, faint is rest. Resting today is a faint red, and once today is done its plate is black while its name stays red. A missed day is faint too and is not called rest.
- New: a rested day says where its workout went, like "Pull moved to tomorrow". Workouts that no longer fit before Sunday are listed under Next with "Moved from this week".
- New: Undo right after resting a day, or later from the day itself: "Put pull day back".
- Fixed: resting a day with a workout you had dated yourself could put two on one date, and the second was never shown again. The ones after it now make room.
- Fixed: a rest day set inside a plan that starts later was forgotten when that plan began.
- Saved data: new `rest` ({date: {t, mv, off}}), joined date by date in Google backup and from a backup file. `plan.skip` is still read, and still written for older versions.
- New test rest.mjs. Offline helper renamed to `repkit-3.11.0` so phones update.

## 3.10.0 (29 Dec 2026)
- New: the day's steps against 10,000 on Today, like 7,000/10,000, with a bar. Shown before and after a workout and on rest days, not during one.
- New: tapping it lets you type the day's total. It replaces the day's earlier total and is never added to it. Left open past midnight, the number stays with the day it was opened for.
- New: Past days, also in Me under Steps today: the last seven days, then every older day with a total. Any of them can be filled in, corrected or cleared.
- Google backup joins steps day by day, and the total saved last wins. A backup file adds the days you don't have and keeps your own number for the others.
- Saved data: `steps` is now {date: {n, t}}. The plain numbers that version 1.1.0 left there are still read. The goal is a fixed 10,000; the old saved `cfg.stepGoal` is left alone and not used.
- New file src/steps.js, new test steps.mjs, and a part 4 in google.mjs.
- Offline helper renamed to `repkit-3.10.0` so phones update.

## 3.9.0 (29 Dec 2026)
- New: tapping an exercise of a finished day shows every set (Today, My Plan, the calendar in Me); How to do it is one tap further.
- New: the finished page and My Plan sum the day up: exercises and sets done of what was planned, minutes, kilos. Several workouts on one day are added up in My Plan, and Today leads to the earlier one.
- New: what was left out is named, what was cut short says "2 of 3 sets". Known for workouts finished from this version on.
- New: Past workouts, in My Plan, leads to the calendar in Me.
- Fixed: training something else after the plan's workout made the plan offer the next one the same day.
- Saved data: one new optional value on a finished workout, `left` ([{ex, target}]). New file src/look.js, new test look.mjs.
- Offline helper renamed to `repkit-3.9.0` so phones update.

## 3.8.0 (29 Dec 2026)
3.7.0 was only on the try-out page; its tick is part of this version.
- New: a round tick on every exercise of the workout you're in, beside "Sets" for the current one and at the end of the row for the others (in place of the arrow). It marks the exercise complete, also with sets left. The rest that is running carries on and counts for the next exercise. A waiting drop is let go, a superset partner carries on alone, and the last open exercise ends the workout as usual. If nothing at all is logged, it asks first.
- New: "Finish exercise" in words. While you rest with sets left it is a button beside "Start set 4"; on a set, once one is logged, it stands by the tick.
- No set is ever made up: history, bests, totals and the spreadsheet hold what was logged. An exercise ticked off without a set isn't kept in the finished workout, as before.
- Undo right after a tick brings back the place and the rest. Later, the tick opens the exercise again with the sets that were left, or room for one more.
- New: completed exercises are grey on Today, in My Plan's strip and in the day's sheet. Screen readers hear "complete".
- Changed: tapping a completed exercise opens it and it stays complete. Before, it got one more set straight away; Add set does that now.
- New: Swap lists every muscle group, in the workout, on a planned exercise and in a plan's day. The same muscle keeps the planned reps and rest. Another muscle, or a hold for a lift, starts with its own reps, weight step and starting weight: from your plan, else from last time, else the usual ones. Halfway through an exercise, another muscle starts with all its sets.
- Fixed: a swap no longer carries over the old exercise's weight for today, top or drop set, personal note, "per leg", or 8 to 10 as seconds of a hold.
- New: Remove it on the sheet of a planned exercise. "Just today" has Undo and a "Put it back" line under the list, and moves along if the day is missed. "Every time" asks when the plan has that day twice. The last exercise of a day takes the workout off that date. A superset partner left alone becomes an ordinary exercise.
- New: weights can be typed on the planned exercise's sheet too, and a small pencil shows where. Decimals are kept to two places; the spreadsheet and the going-heavier rule used to round them to one. A weight logged in the other unit is still shown to one decimal.
- Fixed: exercises done out of order seemed to lose their sets. Tapping a finished one reopened it, took its sets off the list ("1 set left") and set the wheels back to the suggestion. It now stays complete, and an exercise left half way shows its sets under Still to come.
- Fixed: the weight and reps you dialled in are kept for each exercise while you look at another one, when the phone locks, and when a Google sync redraws the page. The next set starts from the reps you just did, as it already did for the weight.
- Fixed: typing a number in the sheet of a logged set saved it, and any other number changed there, before Save was tapped.
- Fixed: Undo (after a swap, a removal and so on) put everything back as it was, including sets logged after it. Logging or changing a set now switches that Undo off.
- Fixed: with Google backup, this phone's copy of the open workout always won, even when it was the older one, and Google's newer sets were wiped. A finished workout could also be replaced by an older open copy. The two are now joined set by set, by the moment each set was logged: the copy saved last leads, sets only the other one has are added, and removed sets stay removed. Two different open workouts: the older one goes to history.
- New: RepKit open twice in the same browser picks up what the other copy saved before it saves itself.
- Saved data, for the open workout only: `rm` (the times of removed sets) and `re` (opened again, when). Older versions keep them and don't use them.
- Saved data: one new optional value, `rm: 1`, in the entries of `edit` (an exercise taken out just once). Older versions keep it and show the exercise. The tick uses `done` and `doneAt`, which have always been there.
- New files `src/done.js`, `src/swap.js` and `src/keep.js`, new tests `done.mjs`, `tickall.mjs`, `swap.mjs`, `remove1.mjs`, `kept.mjs` and `order.mjs`, and more cases in `google.mjs`.
- Offline helper renamed to `repkit-3.8.0` so phones update.

## 3.6.0 (28 Dec 2026)
- New: tap a planned exercise on Today, or in a coming day of My Plan, and change its sets, reps, weight, or Normal / Top set / Drop set before starting.
- "Just today" (or "Just this time") counts for that turn of the workout only and moves along if the day is missed. "Every time" is written into your own copy of the plan, in every day of the same name.
- "Back to the plan" on the sheet, and Undo after saving. How to do it and Swap are on the same sheet; a swap follows the same choice.
- Light weeks stay light: the sheet says so when "Every time" asks for more sets.
- A weight set by hand opens the exercise; once that session is logged, going heavier carries on from it.
- Exercise rows on Today have an arrow. Throwing away a workout twice in a row no longer logs an error.
- Saved data: new optional fields `edit` and `from`, and `ew`, `way`, `o` on a planned exercise. Older versions open and keep them and don't use them.
- New file `src/edit.js` and new test `edit.mjs`.
- Offline helper renamed to `repkit-3.6.0` so phones update.

## 3.5.0 (28 Dec 2026)
- New: each exercise can be done with a top set or with a drop at the end. The choice is under Change on Today and is remembered per exercise. Not offered for holds, for body weight with nothing added, or on assisted machines, where less weight is harder.
- Top set: the sets after the first are filled in about 10% lighter, at the nearest weight the lift can be set to and at least one step down, at the top of the rep range. A set counts as a lighter one only if it really was lighter. Rest and the number of sets stay the same.
- Drop set: once the last set is logged, the same exercise stays on with about 20% less and no rest: Log drop or Skip it. After either, the usual rest. Undo goes back to the waiting drop. Leaving the exercise, swapping it, finishing or removing a set lets go of a waiting drop.
- Going heavier: lighter sets and drops are left out, so only the top set decides, and one top set is enough to judge by. Back on normal sets, the top set's weight stays for one session.
- A drop isn't counted as one more set on the finished page, in milestones or in the month. It counts in the kilos lifted.
- Swap, Note and Remove are under Change now, with a way back.
- In the light first weeks of a plan, the choice says from which day it fits better.
- Spreadsheet: the type column can also say `top`, `lighter` and `drop, failure`. All other words are the same.
- Saved data: new optional fields. `style` ({exercise: {k, t}}), and on a set `b` (lighter), `dr` (drop) and `f` (a drop taken to failure), and on an exercise in the open workout `dp` (a drop is waiting). Older versions open and keep them and see ordinary sets. Two phones: the latest choice for each exercise wins. A backup file brings the choices back.
- New file `src/sets.js` and new test `ways.mjs`.
- Offline helper renamed to `repkit-3.5.0` so phones update.

## 3.4.0 (28 Dec 2026)
- New: mark a set as taken to failure with one tap. A faint star follows "Set 2 of 3" before logging, and the set you just logged while you rest. It turns red, and another tap takes it back. The mark belongs to that one set: it can't move to the next set, another exercise or a superset partner. Undo brings it back with the numbers.
- New: a red star beside the count for every set taken to failure, next to the black star for your best: in Sets, Done, the finished page, a past day and the exercise's own numbers. The finished page says what the stars on it mean. Each star has its own spoken name.
- Best sets and the next target are worked out as before; the mark changes neither.
- Saved data: no new fields. The mark is the set type `f` that the set's own sheet has always written, so older versions, backups, Google backup and the spreadsheet read it. Sets marked earlier get the star.
- New test `stars.mjs`.
- Offline helper renamed to `repkit-3.4.0` so phones update.

## 3.3.1 (28 Dec 2026)
- Fixed: a dated workout removed from a coming date kept that date free for every plan followed afterwards. A new plan began on the next training day, on Today and in My Plan, also when it was started again with Today. A removal now only counts for the plan you were on when you made it. Plans already stuck are put right when the app opens. The removed workout stays removed.
- Fixed: such a removal could also move a new plan along by a day once the date had passed, and an emptied dated workout kept its date in the same way.
- Today, My Plan and the day's sheet no longer mention a removal from before the plan you are on.
- "When do you start?" says so when the start day isn't one of the days you train.
- Saved data: new optional fields, `t` on each removal in `cut` and `at` on `plan` and `queue` (when it was chosen). Older versions keep them and don't use them.
- New test `monday.mjs`, built from the screen in the bug report.
- Offline helper renamed to `repkit-3.3.1` so phones update.

## 3.3.0 (27 Dec 2026)
- New: two ready-made plans, `leanmix` ("Lean build, mixed week", 70 sets: push, pull, legs, core with a 40 minute walk, full body, yoga) and `leansix` ("Lean build, six days", 80 sets: push, pull, legs, twice). Rep ranges, first weights, weight steps and rest times are set per exercise. The 6 Day PPL and all other plans are unchanged.
- New: a plan can have `ramp`, one entry a week from its start date: how many sets each exercise gets, which training days are used, and one line for Today. Used by both plans for their first two weeks. Changing such a plan makes your own copy that keeps it.
- New: a yoga day. The plan day has `yoga` and no exercises; it runs in the guided stretch player with the recorded voice, picks up where it was closed on the same day, or takes the minutes of your own class. It is saved in `workouts` as {name:'Yoga', items:[], yoga:{mins}}, counts in the calendar and in the spreadsheet, and can be removed with Undo.
- New: a plan day can have `cardio`, the walk after the weights. The finished page offers "Time it live" and "Add"; it is saved as ordinary cardio. New kind of cardio: incline walk.
- An exercise that can be done with a dumbbell or a cable shows the cable when the plan's note says so.
- Saved data: only the optional `yoga` field above. 3.2.3 and 2.1.0 open and keep it without errors, and see a yoga day as a rest day.
- New test `lean.mjs`: each plan followed day by day for three weeks, every kind of day finished, removed, undone and reopened. `oldnew.mjs` and `tapall.mjs` cover the new plans too.
- Offline helper renamed to `repkit-3.3.0` so phones update.

## 3.2.3 (27 Dec 2026)
- Fixed: a workout left open on an earlier day took over Today and My Plan until someone pressed Finish, on top of whatever the plan said, and My Plan called its sets "done today" next to a sheet that said "Rest today". When it came from a plan no longer followed, Remove wasn't offered either. It is put away by itself now, when a page is drawn or an open page comes back into view. Sets go to history under the day they were done (two days of sets become two workouts), it ends with its last set, the plan moves on if that day was its next one, and a short message says where it went. With no set logged it just closes.
- It counts as left open when it began on an earlier day and 4 hours went by without a set, so training over midnight goes on. During that, My Plan opens the running workout under the day it began and no longer says "done today".
- Google backup: an open copy left on another phone can't open a workout again that is already in history. The copy with more sets wins.
- Saved data: no new fields.
- New test `stuck.mjs`, built from the state in the bug report, and more in `google.mjs`.
- Offline helper renamed to `repkit-3.2.3` so phones update.

## 3.2.2 (27 Dec 2026)
- Fixed: a plan day with no exercises left crashed Today, which kept showing the old workout and opened blank after that. An emptied day is a rest day now, on Today, in My Plan and in the day's sheet, with a way to add exercises again. Its turn lasts one training day, then the plan moves on. The same goes for an empty dated workout and for following a plan before it has exercises.
- A page that can't be drawn no longer takes the others down with it.
- New: Remove works on what is already logged. In a workout, a completed exercise goes with its sets, after one question. On the finished page and on any earlier day (My Plan, or the calendar in Me), Remove offers each exercise and the whole workout. Undo after each. Records, best sets, going heavier, the calendar and the spreadsheet are worked out again. Removing today's finished workout also takes it off the plan for today.
- Fixed: with Google backup, a workout finished with no signal could be replaced by the unfinished copy Google still had, and one thrown away could come back.
- Saved data: new optional fields `wgone` ({start of a removed workout: time}), `ed` on a workout with an exercise taken out, and `plan.free`. 3.2.1 and older open them without errors and keep them, and an older version on another phone can't bring a removed workout back. Opening a backup file does.
- New test `rmdone.mjs`, more in `google.mjs`.
- Offline helper renamed to `repkit-3.2.2` so phones update.

## 3.2.1 (27 Dec 2026)
- Fixed: a workout removed or closed while it was running stayed on Today and in My Plan. Finish, and today's sheet in My Plan, now offer to take it off the plan, with Undo and "Put ... back". Offered only when it is the workout the plan had for that day.
- Fixed: taking an exercise out of a plan day didn't reach the workout already running, or dated copies of that day. Both follow now. Sets already logged stay.
- New: Remove beside Swap takes one exercise out of the workout you are in.
- When a plan has the same day more than once (push, pull and legs, each twice), removing an exercise asks whether it should go from that day only or from every one of them.
- Fixed: an app left open past midnight kept showing yesterday, and Remove then did nothing without saying so. The pages are drawn again when the date changes, and a Remove tapped just after midnight still counts.
- Fixed: a date holding two dated workouts needed two removals. A dated workout opened and closed without a set is no longer lost. Taking an earlier day out of your own plan keeps your place in it.
- Saved data: one new optional field, `sched` on the running workout (which dated workout it came from), and `w` on a removal (removed together with the one after it). 3.2.0 opens both without errors.
- New test `rmfix.mjs`.
- Offline helper renamed to `repkit-3.2.1` so phones update.

## 3.2.0 (27 Dec 2026)
- New: remove a planned workout from today or a coming date (My Plan, open the day, Remove; or Change on Today). The date becomes free, that one workout is dropped from this round of the plan, and every other workout keeps its date. If a missed day pushes the plan along, the removed workout is still skipped, once. Undo, or "Put ... back" from the day. Works for plan days and for workouts you dated yourself. Logged workouts are never touched.
- New: following a plan asks when it starts (today, tomorrow, Monday, any date) and which days of the week it falls on. A plan that starts later waits as "Next plan" in My Plan while the current one carries on, takes over by itself on the day, and can be changed or called off until then.
- Removed: Tap out from 3.1, on Today, in My Plan and in the calendar. "Rest today" and "Rest that day" are back as in 3.0. Saved tapped-out days load without errors and are kept but not used; a day tapped out today stays a rest day with the same workout next.
- While you train, My Plan no longer lists today's workout again for tomorrow.
- Resting on a day with a workout you dated yourself no longer pulls a plan day into its place.
- Saved data: new optional fields `cut` ({date: {t, items}}) and `queue` ({id, start, days}). 2.1.0 and 3.1.1 open them without errors and keep them. Google backup joins removals date by date, the latest word on each date wins.
- Tests: `remove.mjs` and `oldnew.mjs` are new, `tapout.mjs` is gone.
- Offline helper renamed to `repkit-3.2.0` so phones update.

## 3.1.1 (27 Dec 2026)
- Fixed: with Google backup on, a change to your own plan made with no signal was undone by the older copy in Google when the app next opened with signal. The same happened when a plan was deleted. The bug was in 2.1.0, 3.0.0 and 3.1.0. Workouts were never affected.
- How it works now: each of your own plans carries the time it was last changed, and the latest change wins, on whichever phone it was made. Undoing a delete, or opening a backup that has the plan, brings it back. The plan you are following is never taken away.
- Saved data: two new optional fields, `ed` on your own plans and `gone` ({plan id: time}). 2.1.0 and 3.1.0 open them without errors and keep them.
- New test `google.mjs`: two phones, no signal and older versions against a stand-in for Google's servers.
- Offline helper renamed to `repkit-3.1.1` so phones update.

## 3.1.0 (26 Dec 2026)
- New: Tap out, for a planned day you don't train. It sits beside the Start button on Today and in today's sheet in My Plan (it replaces "Rest today" there and under Change). The plan stays where it is, so the same workout is next on your next training day. A workout you put on that date yourself moves to the next free day.
- "Train after all" takes it back the same day. A mark on an earlier day can be taken off from its sheet. Training on a day you tapped out simply counts as training.
- My Plan shows the day as an empty place on the bar and as "Tapped out" in the list; the calendar in Me shows a hollow dot, with a small key under the month.
- Never counted as a workout: records, best sets, going heavier, workout counts and the spreadsheet don't change.
- Saved data: one new optional list, `off` ({date: {t, on, name, moved}}). 2.1.0 and 3.0.0 open it without errors and keep it. Undoing keeps the note switched off, so an older copy from Google or a backup file can't bring it back.
- Google backup: days you tapped out are joined day by day, and a dated workout keeps the date from the newer copy (before, the copy in Google always won).
- Offline helper renamed to `repkit-3.1.0` so phones update.

## 3.0.0 (26 Dec 2026)
- New app in a new look: three pages (Today, My Plan, Me), white and quiet, 3D gym equipment as the picture on each page. Red only marks where you are, finished things are black iron.
- Today: one exercise at a time, number wheels for weight and reps filled in from your last session, one tap per set, rest shown on the equipment, swap, notes and extra sets one step away.
- My Plan: a barbell with a plate for every workout of the week, training days, scheduling and your own plans.
- Me: progress, calendar, best sets, body data, cardio, backup and settings in one place.
- All 278 exercises explained in 3D: a film you pull with your finger, the working muscle glowing orange, six short pages with the three easy mistakes. It opens from the exercise's name and from the library.
- Exercise library by muscle with 3D figures instead of photos, search by name, muscle or equipment. It opens from Me and when you add an exercise.
- First-run questions build a plan from your goal, days, time, equipment and experience.
- Offline helper: new version name so phones update, the app opens from its saved copy when the signal is weak, and the last six opened films stay on the phone.
- New home screen icon (phones that already have RepKit on the home screen keep the old one until it is added again).
- Logic carried over line for line from 2.1.0: saving, records, auto progression, plans, voice lines, Google sign-in and cloud storage. Saved data format unchanged; checked with 2.1.0 and 3.0.0 reading the same data, both ways, and with an update from 2.1.0 in place.
- The 2.x photos stay in `img/` but are no longer used. 2.1.0 is kept as the branch `v2.1.0`.

## 2.1.0 (24 Dec 2026)
- The 6 Day plan is now "6 Day PPL": Push, Pull, Legs, Push, Pull, Legs (Sunday rest), 21–22 sets a day, starting weights filled in, rep ranges per exercise. The plan keeps its id, so your next day and schedules carry over; old 6 Day workouts stay in history.
- Auto progression: targets come from your last session (needs two logged sets). Top of the range on every set: one step heavier, reps back to the bottom. Inside the range: one more rep. Below the range: same weight. Below it two sessions running: one step lighter. Bodyweight +1 rep, holds +5 s. Machine step sizes come from the plan (4.5 kg stacks, 5 kg machines, 2 kg kettlebells, else 2.5 kg). Settings > Auto progression turns it off; Today lists each exercise's next target.
- New exercise: Hanging knee raise (photos from Free Exercise DB), 278 in total. Two new voice tip lines, read by the phone's voice until recorded.
- Alignment fixes from an iPhone check at 375–430 pt wide: rest bar label on its own line, page scrolls so the next set stays above the rest bar, kg heading on bodyweight set tables, one-line set options rows, viewport-fit=cover so notch and home bar spacing works when installed.
- Wording: no "PB" left in the set options sheet or Sound effects setting.
- Saved data format unchanged; one new optional setting (cfg.prog, missing means on).

## 2.0.1 (22 Dec 2026)
- The week ring no longer shows a stray dot when no days are done yet.
- Today shows the "Cardio" heading once instead of twice.
- No change to how data is stored.

## 2.0.0 (22 Dec 2026)
- New design and flow, built from research into UI and UX principles, award-winning apps, the top workout trackers and gamification studies.
- Today is a workout page: photo, time and set count, a muscle map from the app's body drawing showing which muscles have recovered, exercises grouped in superset pairs, one Start button. The week is a ring that fills on any days you train; a missed week never resets anything.
- Workouts have two levels: a session page with every exercise and its progress plus a Continue button, and an exercise page with a set table (last time beside each set, next set filled in, one tap to log). Supersets go straight to the partner; a finished exercise returns you to the session page.
- Graphite look: one blue for the next step and finished sets, gold only for records, the phone's own font in five sizes, sentence case, no decoration.
- Game features: lift levels from your own records, a record moment on screen with the voice, milestones (some hidden) in the summary and on Progress, a monthly recap. No points, leaderboards or daily streak guilt.
- New tools: next-weight hint, swap exercise mid-workout (logged sets stay), exercise and workout notes, weekly volume and sets-per-muscle charts, backup download and merge-only restore, spreadsheet export, add to home screen and offline use (sw.js).
- 6 Day plan with supersets, warm-ups and cool-downs, and "Schedule all 6 days"; 3 new exercises (277 in total).
- Voice: 9 new lines for the 6 Day plan are read by the phone's own voice until they are recorded.
- No change to how data is stored: workouts, plans, schedules, body data and settings from 1.4.0 load exactly as before (checked with an old-versus-new test).

## 1.4.0 (9 Dec 2026)
- 74 new machine, cable and Smith machine exercises (274 in total), 58 with photos, each with form steps, rep timing and spoken tips in both voices.
- Library equipment filter: Machines, Cables, Smith machine, Free weights, Bodyweight. Equipment shown on every exercise; search matches words in any order.
- Exercise photos now move: start and finish positions loop with a crossfade paced to each exercise's rep timing (tap to pause; still images when the phone asks for reduced motion).
- Simpler muscle map in Profile: small front and back figures, one shape per muscle group, three soft colours.
- No change to how data is stored.

## 1.3.0 (8 Dec 2026)
- One personal best per exercise (heaviest set; most reps for bodyweight; longest hold), shown once the exercise has been done in a second workout. The record set is highlighted with a trophy instead of a "PB" label.
- Complete an exercise: after the planned sets a prompt offers "+ Set" or "Complete"; completed exercises fold into a one-line summary with an Edit button. Today's finished workouts can be reopened and edited; earlier days can't.
- Today's exercises are grouped into collapsible stacks by body part; workouts are named after the muscles trained (e.g. "Chest, Back & Biceps").
- Failure sets: bold dark-red rows with a flame icon and a full-screen motivating pop-up with voice and sound.
- Cardio section on Home: log sessions by hand (15 types, minutes, optional distance) or time one live; minutes, distance, calories and 7-day bars. The motion-sensor step counter was removed; earlier step data stays stored.
- Share today, this week or this month as an image card or text.
- New, more natural voices (Kokoro: "Michael" and "Heart") and sound effects for sets, completions, PBs, failure sets, rest ending and finishing; sound effects can be switched off in Profile.
- No change to how data is stored: existing workouts, plans, schedules, body data and settings carry over.

## 1.2.0 (1 Dec 2026)
- Warm-up and cool-down routines: full body plus one per muscle group, from 46 moves (dynamic warm-up moves, 30-second stretches). Guided player with timer, progress, back/pause/next and new voice lines in both voices.
- Plans have warm-up and cool-down switches; workouts show a warm-up card before the first set and a cool-down card after; the workout summary offers the cool-down if skipped. Profile default for workouts not started from a plan.
- Muscle map in Profile: front and back figure coloured by recovery, tap a muscle to see when it's ready and open its exercises. Home's recovery card links to it.
- Voice guide settings in Profile: voice counting on/off, counts only or counts and cues, voice choice, sample.
- Polish: Library tabs no longer wrap, compact per-muscle warm-up list, recovery colours separate "recovering" from "recovered".

## 1.1.0 (30 Nov 2026)
- Workout defaults in Profile: 3 sets of 10 reps, 1 min rest between sets, 3 min rest between exercises, daily step goal. Smart rest by muscle and goal is now optional (off by default).
- Estimated calories burned per exercise, per workout (workout bar, summary, history) and per day, plus a lifetime total in Profile. Uses MET × body weight × time; 70 kg is assumed until a weight is entered.
- Step counter on Home: counts with the phone's motion sensor while the app is open (screen stays on), manual "Add steps", 7-day bars, calories from steps.
- Save a scheduled workout as a plan, or save all upcoming scheduled workouts as one multi-day plan.
- UI/UX audit fixes: messages now appear at the bottom so they no longer cover page titles; Esc closes sheets on desktop; step card shows progress to goal instead of repeating calories; workout summary shows time, sets and calories together; calorie labels carry units.

## 1.0.0 (30 Nov 2026)
First release on GitHub Pages.
- Google sign-in and cloud sync with Firebase (Auth + Firestore); works without sign-in on one device.
- 200-exercise library with photos, multi-select, splits, and 6 ready-made plans plus custom plans.
- Set table with Previous column, check to complete, automatic rest, warm-up / drop / failure set types.
- Recorded voice guidance for reps, isometric holds, rest and personal bests.
- Automatic personal bests, progress charts, workout summary.
- Home: today, scheduled workouts (with weekly repeat), muscle recovery estimate, last 2 days, calendar.
- Profile: body weight and height, custom daily or weekly streaks, settings.
- Installable to the home screen (web app manifest).
- Connected to Firebase project `repkit-2b6ab` (Google sign-in, Firestore in asia-south1 Mumbai, owner-only security rules).
