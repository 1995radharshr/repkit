# RepKit

Voice-guided workout tracker that runs in any browser, on phone or desktop.

**Version 1.4.0** (9 Dec 2026)

## Features
- **Library**: 274 exercises across 11 muscle groups, including 46 machine, 67 cable and 14 Smith machine exercises, with moving start-to-finish photos, form steps, rep timing and rest guidance. Browse by muscle or by split (Push, Pull, Legs, Upper, Lower, Arms, Core, Full body). Select several at once and add them to today or schedule them. Scheduled workouts can be saved as plans.
- **Plans**: 6 ready-made plans (Full body starter, Push Pull Legs, Upper/Lower, Body-part split, Home bodyweight, Isometric strength) plus your own plans.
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
