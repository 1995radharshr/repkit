# Changelog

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
