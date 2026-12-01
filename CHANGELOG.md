# Changelog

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
