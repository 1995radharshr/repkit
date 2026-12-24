# RepKit

Voice-guided workout tracker that runs in any browser, on phone or desktop.

**Version 2.1.0** (24 Dec 2026)

## What's new in 2.1
- **6 Day PPL plan** replaces the old 6 Day plan: push, pull and legs, each twice a week (Mon/Thu push, Tue/Fri pull, Wed/Sat legs, Sunday rest), with starting weights filled in. Stop each set 1–2 reps short of failure and finish with a 10–15 minute incline walk logged under Cardio. Workouts logged on the old plan stay in your history.
- **Auto progression** (on by default, switch in Settings): each exercise's next weight and reps come from your last session. Top of the rep range on every set moves you one step heavier and back to the bottom of the range; inside the range adds a rep; below the range holds the weight; below it two sessions running steps one down. Bodyweight moves add reps, holds add 5 seconds. Today shows each target ("Next 50 kg × 10") and you can always type your own numbers.
- **Hanging knee raise** added to the library (278 exercises).
- **Alignment fixes** for small iPhones: rest bar label on its own line and the next set kept above it, a kg heading on bodyweight tables, one-line rows in the set options sheet, and proper notch and home bar spacing when added to the home screen.

## What's new in 2.0
A new design built from research into the best-rated workout trackers, famous app designs and how to make training rewarding without guilt.
- **New flow, "plan then drill in"**: Today opens on your plan day with a photo, time, sets, a muscle map showing what has recovered, and the exercises in their superset pairs, with one Start button. During a workout you see every exercise and its progress, tap one (or Continue) to open its set table, and come back when it is done.
- **One tap per set**: each set row shows last time, the next set is already filled in, and a tick logs it. Rest starts by itself and speaks when it ends. Supersets move you straight to the partner exercise.
- **New look**: graphite with blue for the next step and finished sets, gold only for records, the phone's own font, full-width exercise photos.
- **Rewards that never nag**: a level for each lift that rises when you beat your own record, a short record moment, milestones (some hidden), a weekly ring that fills on any days you choose and never resets, and a monthly recap.
- **New tools**: next-weight suggestions, swap an exercise mid-workout, notes on exercises and workouts, weekly volume and sets-per-muscle charts, backup and restore, spreadsheet export, add to home screen and works offline.
- **6 Day plan**: a 30-minute, six-day plan with supersets, warm-ups and cool-down stretches; schedule the whole block at once.
- Saved workouts, plans and settings from earlier versions load exactly as before.

## Features
- **Library**: 278 exercises across 11 muscle groups, including 46 machine, 67 cable and 14 Smith machine exercises, with moving start-to-finish photos, form steps, rep timing and rest guidance. Browse by muscle or by split (Push, Pull, Legs, Upper, Lower, Arms, Core, Full body). Select several at once and add them to today or schedule them. Scheduled workouts can be saved as plans.
- **Plans**: 7 ready-made plans (6 Day PPL, Full body starter, Push Pull Legs, Upper/Lower, Body-part split, Home bodyweight, Isometric strength) plus your own plans.
- **Logging**: set table with a Previous column, weight and reps per set, check to complete, automatic rest timer. Set types: warm-up, drop set, failure.
- **Voice guidance**: recorded natural voice (male or female) counts you in, calls each part of the rep, counts reps, times isometric holds and gives form tips.
- **Personal bests**: heaviest weight, estimated 1-rep max, most reps, best set volume and longest hold, recorded automatically, with a progress chart per exercise.
- **Workouts**: exercises grouped by body part, one personal best per exercise highlighted with a trophy, failure sets with a motivating pop-up, complete an exercise to fold it into a short summary, and edit today's sets.
- **Warm-ups and cool-downs**: guided routines with a timer and voice, for the full body and each muscle group (46 moves). Each plan can switch them on or off; workouts suggest ones matched to the muscles you train.
- **Muscle map**: front and back body outline in Profile, coloured by recovery: red when just worked, through orange and yellow to green as muscles rest.
- **Voice switch**: turn voice counting off in Profile, or choose counts only.
- **Calories**: estimated calories burned for each exercise, each workout, each day and in total, from exercise intensity (MET values from the Compendium of Physical Activities) and your body weight.
- **Cardio**: log walks, runs, rides, classes and more by hand (time, optional distance) or time a session as you go; daily minutes, distance and calories, with 7-day bars.
- **Share**: today, this week or this month as a styled image card or a short text.
- **Home**: today's calories and steps, today's workout, scheduled workouts, muscle recovery estimate, last 2 days and a training calendar.
- **Profile**: Google sign-in, body weight and height, custom streaks (daily or weekly), personal bests, total calories burned and workout defaults (3 sets × 10 reps, 1 min rest between sets, 3 min between exercises, step goal; optional smart rest by muscle and goal).

## How data is stored
- Without signing in, everything is saved in the browser on this device.
- With **Sign in with Google**, data is also saved in Google Cloud Firestore (Firebase), so the same account shows the same data on every device. Each user can only read their own data (`firestore.rules`).

## Setup
See `SETUP.md` for connecting Firebase (one-time, about 15 minutes).

## Credits
Exercise photos: [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (public domain).
Voice: recorded with Piper neural text-to-speech (Ryan and Lessac voices).

See `CHANGELOG.md` for what changed in each version.
