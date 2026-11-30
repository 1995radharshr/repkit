# RepKit

Voice-guided workout tracker that runs in any browser, on phone or desktop.

**Version 1.0.0** (30 Nov 2026)

## Features
- **Library**: 200 exercises across 11 muscle groups, with start/finish photos, form steps, rep timing and rest guidance. Browse by muscle or by split (Push, Pull, Legs, Upper, Lower, Arms, Core, Full body). Select several at once and add them to today or schedule them.
- **Plans**: 6 ready-made plans (Full body starter, Push Pull Legs, Upper/Lower, Body-part split, Home bodyweight, Isometric strength) plus your own plans.
- **Logging**: set table with a Previous column, weight and reps per set, check to complete, automatic rest timer. Set types: warm-up, drop set, failure.
- **Voice guidance**: recorded natural voice (male or female) counts you in, calls each part of the rep, counts reps, times isometric holds and gives form tips.
- **Personal bests**: heaviest weight, estimated 1-rep max, most reps, best set volume and longest hold, recorded automatically, with a progress chart per exercise.
- **Home**: today's workout, scheduled workouts, muscle recovery estimate, last 2 days and a training calendar.
- **Profile**: Google sign-in, body weight and height, custom streaks (daily or weekly), personal bests and settings.

## How data is stored
- Without signing in, everything is saved in the browser on this device.
- With **Sign in with Google**, data is also saved in Google Cloud Firestore (Firebase), so the same account shows the same data on every device. Each user can only read their own data (`firestore.rules`).

## Setup
See `SETUP.md` for connecting Firebase (one-time, about 15 minutes).

## Credits
Exercise photos: [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (public domain).
Voice: recorded with Piper neural text-to-speech (Ryan and Lessac voices).

See `CHANGELOG.md` for what changed in each version.
