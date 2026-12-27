# DUOFIT automated tests

Rest-budget regression checks (v2026-12-19a):

- `node --test tests/rest-budget.test.cjs`: manual/automatic rest agreement, remaining time, 192 partial equal/unequal supersets against a chronological model, orphan pairs, pause/reload, pace adjustment and removed sets. Fictitious data only.
- `node tests/rest-budget.js`: actual rest buttons and labels in guided/list views, FR/EN, light/dark, 320 px, pause/reload/resume and automatic validation. Runs in Chromium and WebKit iPhone 16 Plus in CI.

Browser suites (Playwright, iPhone emulation) simulate iPhone Safari strictly (see `iosinit.js`):
- typing only fires `input` events — `change` never reaches text fields (iOS does not blur a field when a button is tapped);
- native `alert`/`confirm` are blocked and recorded (the app must not use them).

The original session fixtures select fixed exercises for repeatable progression checks. The rotation suites exercise fresh profiles (balanced variety by default) and the maximum and fixed modes. Browser suites use Playwright 1.56.1 and Chromium. The 20-minute tests count ramp-up sets in the budget and exclude them from completed working volume.

Run from the repo root:

```
python3 -m http.server 8766 &              # serve index.html
node tests/full.js                         # whole app: sessions, progression engine, history, progress, tracking, profiles, export/import
node tests/nut2.js                         # profile, nutrition, auto-adjustment, adaptive sessions, measurements
node tests/ios.js                          # iPhone flows: ✓, rest timer, session clock, Terminer, Abandonner, history edit/delete
node tests/all.js                          # every workout, guide/swap everywhere, library filters, planner, theme/language,
                                           # charts, corrupted/old storage, 300-session performance, DST, small/large screens
node tests/v2.js                           # V2: offline, back check-in, warm-up, machine settings, real increments,
                                           # guided mode, machine busy / replace today / time left, next-time targets
node tests/variety.js                      # variety: drawn exercises per slot (safe pools), 4-week main-lift blocks, 🎲 reroll,
                                           # not-in-my-gym exclusions, pins, warm-up checklist, time budget 30-90 min
node tests/priorities.js                   # the 3 priorities end to end (iPhone SE, /Duo-fit/): variety vs equipment/level/exclusions + pinned
                                           # reference lift and last loads; real 20-min cable-only Back & Arms run; timer, pause, replace after a
                                           # logged set, shortening, airplane-mode relaunch, finish offline, abandon, history, pre-update data
node tests/backup.js                       # backup copy: weekly reminder (✕ = hidden 7 days), share sheet with a .json file, cancel,
                                           # download fallback, restore from that file, bad file refused
node tests/erase.js                        # erasing a profile: what goes, type EFFACER, other profile untouched, 7-day undo
node tests/coach.js                        # the requested scenarios: 'Lancer l'exercice' starts the timer, 5:00 target amber after 5:00 / red after
                                           # 5:30, 2 min + 3 min wait + 4 min = 06:00 in summary and History (also offline), next-target advice
                                           # (all sets done, interrupted, load changed) = next pre-fill, add an exercise (equipment, time, today only)
node tests/tanita.js                        # body composition (smart scale): partial + complete readings, measurement conditions kept in the history,
                                           # same-condition comparison, kJ / kg-% typo checks, edit, delete, unfinished form kept across an iOS reload,
                                           # offline relaunch, Him / Her separation, backup restore, old and damaged backups, exercise timers still work
node tests/tanita-calc.js                   # what the app computes from partial body-composition readings: kg ↔ %, weight from a pair (± rounding margin),
                                           # same-day weigh-in, sum of segments, fat-free mass, bone, BMI, FFMI, estimated BMR, left/right gaps,
                                           # live while typing (no redraw), never stored, comparisons, own height per profile
node tests/stabilite.js                     # stability audit: profile switch with another tab / refused saves, two tabs, storage errors, · v2026-12-05b: the two tabs are given up to 3 s to settle (normally < 50 ms), the time is measured and a pair that never settles is reported on its own
                                           # next target after a lightened end of exercise, backup round trip and failed restores,
                                           # body-composition masses heavier than the weight + margins, timers across lock / reload
node tests/fixes.js                         # the 8 corrections after the v2026-11-14n review, one check per case (iPhone SE + 16 Plus): corrected
node tests/session.js                       # v2026-11-16 (asked in the gym): reset one exercise after a confirmation, end-of-rest message (next set / partner / next exercise / cardio / done), supersets chosen in the session, the ⚙️ machine-settings note unchanged, a timer per set for planks and side planks (iPhone SE + 16 Plus) · v2026-12-05b: §5b a timed hold follows its exercise when the workout is reordered ("Machine occupée", superset, "Remplacer", "Il me reste X min", removing an added exercise) or stops if its exercise left; "Valider la série" during a hold ends it; "Remplacer" after sets done gives the new exercise its own range and the sets left, supersets stay whole · §6 a set more than planned: ＋ / − 1 série (guided, plan list, list view), at most 10, logged and marked, the next target judged on the planned sets
node tests/ermite.js                        # v2026-11-25a: 17 back-safe free-weight / machine exercises + barbell, EZ, kettlebell equipment; warm-up adapted to the way to the gym; Mode Ermite (references to win back, targets a notch higher, stripped-down screen kept on) (iPhone SE + 16 Plus) · v2026-12-05a: the Guided / List switch is on the stripped-down screen and works in Mode Ermite (its own remembered choice, the hermit targets and the screen kept on stay; the choice outside Mode Ermite is untouched); the stripped screen keeps "⏭ Machine occupée" (exercise sent to the end) and the list of the workout (tap one to do it now)
node tests/horsappli.js                     # v2026-12-03a: a workout done without the app (date, simple muscle groups, length, note): in the history and the week, never in loads or targets; edit, delete, backups, Lui/Elle, FR/EN (iPhone SE + 16 Plus)
node tests/semaine.js                       # v2026-12-03b: Profile switch A/B/C ↔ Upper/Lower/Upper (H1 · B · H2, + H3), loads kept; sessions per week (Lui): 1 to 4 asked on Sunday or set any day, limited by the days left; 3 = A/B/C, 4 = + D, 2 = two full-body, 1 = one; free days, the suggestion spares yesterday's muscles, the week shows the muscles of each day; behind schedule the week shrinks; Elle untouched (iPhone SE + 16 Plus) · v2026-12-04f: his A/B/C rebalanced for arms (biceps in A and B, triceps in A, B and C) and back (2nd back exercise in B); texts comparing A/B/C with Upper/Lower/Upper checked against the planned sets · v2026-12-04g (Astra): short trunk block at the end of B (2 sets, back-friendly, removed before any other exercise loses a set when time is short: at 45 min the arms keep their sets), biceps and triceps shown apart, a tie says "programme order" · v2026-12-07g: the 1-4 buttons keep their height (the weekly summary's bars once borrowed their class and squashed them to 6 px) · v2026-12-07i: last week's missed workout starts the new week (yesterday's muscles still first, nothing carried after a week off), fixed days offer it in one tap, 3 weeks at 2 of 3 suggest 2 full-body
node tests/parite.js                       # v2026-12-07h: parity Lui / Elle — Elle picks 1 to 4 workouts a week too (her D, X, Y, Z built for glutes, legs and back), her legend and sets per week, yesterday's muscles spared, behind schedule, off-app match, back-sensitive draws, 30–90 min at 3 levels, kept/cleaned on reload, Lui untouched, old data unchanged (iPhone SE + 16 Plus)
node tests/salles.js                       # v2026-12-07i: gyms recognised automatically, phase 1 — "Je suis ici" saves a gym's position on the phone; read once when Today opens (never during a workout, never in the background, never sent): one gym within ~200 m → chosen, two close gyms or a poor signal → asks, unknown place → "Nouvelle salle ?" once per place; refused → switched off; positions checked on load, kept in backups, per profile (simulated location, iPhone SE + 16 Plus) · v2026-12-07k: "Pas de salle ici" keeps the gym chosen (only the place is remembered), the name field sits under its label
node tests/series.js                       # v2026-12-07j (from a real workout): "＋ série" instead of a bare "＋1", added sets in amber with a +, sets taken off as −n; the exercise clock shows the effort and stops during the rest (rest shown apart, total unchanged; pause, early stop, reload); −1 on a planned set with compensation (same muscle first), let go or put back; fewer sets than planned keep the load (iPhone SE + 16 Plus)
node tests/principaux.js                   # v2026-12-07l: Planning → "Mes exercices principaux" (each main movement's exercise picked from the list the programme allows, or the app's draw; refused outside it; equipment rules; weekly mode; not during a workout; Elle) and a month calendar on top of History (letters for workouts in the app, ✓ for workouts without it, today, months, tap → the workout; per profile) (iPhone SE + 16 Plus) · review: choosing (or unchoosing) a main exercise keeps the rest of the session's draw (accessories, warm-up), back to the block's own choice; the calendar month resets on a profile switch
node tests/injection.js                     # v2026-12-03b (Astra): a backup or stored data cannot put HTML/JavaScript in the page (pinned slots, timer keys, slot indexes); the app's own formats still pass
node tests/revue.js                         # v2026-12-03b (Astra): today's rep range drives the target; Ermite within the time budget (preview = workout); mid-week programme change from what was done; back check-in before every workout; no muscle always dropped in short workouts · v2026-12-04g: every planned workout within its time (all programmes, levels, back on/off, hermit on/off, 20–90 min, 4 draws each); his B never keeps the trunk block while biceps or triceps lose a set, and keeps it at 60 min (without hermit references: with them, advanced, it makes room in about 1 draw in 4) · v2026-12-04h: nothing wider than the screen — every tab and every form that opens (long machine/gym names, FR/EN, iPhone SE and 16 Plus); Mode Ermite's "Ajouter une référence" stays inside its card with the longest exercise name chosen (seen on an iPhone 16 Plus) · v2026-12-07i: his C keeps calves from 60 min at every level · v2026-12-07m: cable crunch and decline sit-up in the core list, the 45° back extension with the glute accessories (Fessiers); all out on back-sensitive days; drawn where they belong; their own rep range; ⚠️ dos and one line on what to watch on every exercise that loads the lower back (Today, workout card, ⇄ Changer, main-lift picker, demo, library; the "Ménage le dos" filter hides them)
node tests/machines.js                      # v2026-12-04a: machines and gyms — loads, targets, records and Ermite references per machine, new machine set by feel, curve converted to the usual machine, counterweight machines, old data = "non précisée", stored data checked and escaped (iPhone SE + 16 Plus) · §9 compares the links' gym ids exactly (a random gym id such as g913htyil starts with 'g9': a substring check failed on main once) · v2026-12-07d (review of PR #21): every movement drawing stays in its frame over 101 positions; lip presses up and forward (cp straight ahead); lrr ends forward of the shoulders, crd in a T (top view, chest on the incline bench); the dead hang has straight arms and the feet off the floor · v2026-12-07e: ten more look-alikes told apart — pd closes in front of a backrest and rdf opens to a T behind a chest pad (top view); csr lever hangs from a pivot up front, tbr bar pivots on the floor with plates; ocr free hand stays on the thigh; clr leans away holding the machine; rpd elbow stays fixed (side view); obk top arm crosses over (head-end view); lsw shows front-back then side to side
node tests/migration.js                     # v2026-12-04c (Astra, priority): the data/backups of every earlier version (2026-11-13g → 2026-12-04e, one fixture per format, each written by that version: fixtures/make-old-fixture.js) opened here — kept field by field, copy before update and before import, workout in progress carried on, reopen, export → restore identical, old loads "non précisée", linking old history to a machine (preview, confirmation, undo), invalid files refused without overwriting, 2026-11-25a reads what this one writes (and the announced limit) · v2026-12-04g: + the version on main since PRs #12–#14 (2026-12-04e, what the phone holds today): its data opened here (also as stored on the phone, with its internal mark: copy kept "from 2026-12-04e"), and it reads back what this one writes, his new B included
                                           # history (load, date, deletion) drives the next target; guided "vise 11 reps" saves 11; exact
                                           # 11,25 kg loads and +1 rep when the next step is > 10 %; session time vs measured exercise time,
                                           # warm-up apart; incompatible body values flagged and dependent results suspended, bone margin,
                                           # BMR estimate in the empty field; weekly goal from the planning; backup reminder counts body
                                           # readings; no "NaN min" for old workouts
node tests/singe.js                         # v2026-12-05b: random actions during workouts (fixed seeds; SINGE_SEEDS / SINGE_STEPS to go bigger): after every action the workout stays consistent, nothing shows undefined/NaN, every finished workout logs exactly the validated sets
node tests/contrerevue.js                   # v2026-12-14a: Claude's counter-review of #28–#30 — unnamed history stays the default at a gym; a free workout keeps the day's draw; "changed machine?" needs 20 % and 2 steps; one bad workout = one step off; a back day is not the next base and does not compound; ≥ 4 weeks off = a little lighter; Ermite: Epley ≤ 12 reps, consolidation keeps reps done, "at least" one more rep; a free workout with fewer sets adds no load; her own lower day in Upper/Lower/Upper; one row to choose on Today; an older store round-trips unchanged; v2026-12-14d: a workout in progress when the update arrives keeps its unnamed machine history until it ends (no "Machine 1" splitting it), then the binding applies
node tests/muscles.js                      # v2026-12-15a: muscle map — every exercise mapped (chest split upper/middle/lower), session thumbnails + zoom, map of the workout, last 7 days, recovery, progress; read-only; FR/EN; Elle
node tests/anatomie.js                     # v2026-12-16b: anatomical movement animations — every animation redrawn as a mannequin, same movement and equipment, main muscle in red, right side of the body, window, 320 px, cost per frame
node tests/salles-libre.js                 # v2026-12-21a (asked by Anthony on 21/12): each gym's own equipment (gear, absent exercises, heaviest
                                           # dumbbell / barbell load; without settings = v2026-12-19a, 704 cases; "Pas dans ma salle" to the gym
                                           # chosen; editor FR/EN 320 px; load checks, no migration); running in a free workout (outdoors /
                                           # treadmill, minutes planned and done, km, history, repeat, running only); a free workout's warm-up
                                           # (proposed = 19a, his own, none); v2026-12-19a and the 18r copy keep the new data
node tests/hors-appli-conges.js            # v2026-12-21a (asked by Anthony on 21/12): a workout done without the app can say exercises,
                                           # sets per exercise and reps on average (optional; history; ≈ in the sets per muscle; FR/EN 320 px; load
                                           # checks); holidays (yellow on the calendar, the streak not broken, the calorie advice paused 14 days after;
                                           # load checks); v2026-12-19a and the rollback copy keep these data, then forward again
node --test tests/audit-astra-45.test.cjs  # Astra's counter-audit of 22/12 (B1-B5, C2, C4, as she wrote them) + checks added with
                                           # the fixes: capped mark after history edits and at load, one prescription at the cap, the cap kept for
                                           # the workout in progress, runs before/after the exercises, capped workouts always out of the curve
                                           # Astra's check of 4dd9049 (B3 complément, her test as written): every proposal of the workout keeps its
                                           # cap — 15→30, 30→15, gym deleted, reload, Ermite, both profiles; added exercise takes the new setting
node --test tests/audit-astra-46.test.cjs  # Astra's counter-audit of 22/12 (B6-B8, C1, C3, as she wrote them) + checks added with
                                           # the fixes: 31st holiday period refused, nothing cut; weigh-ins and pause on the same calendar (spring,
                                           # autumn, just before / at / after the bound); holiday dates of a week across both clock changes
node tests/sans-materiel.js                # v2026-12-27a (asked by Anthony on 27/12): "Sans matériel", a quiet full-body workout for any room;
                                           # the programme identical to v2026-12-21a (3 171 cases); 144 workouts built; journey FR/EN, Lui/Elle, 320 px;
                                           # no beep; v2026-12-21a refuses a backup with these exercises and writes nothing; Astra's audit R1-R4;
                                          # her second audit: time never exceeded with whole families excluded, one time for ➕ Ajouter
node tests/chambre-variantes.js            # v2026-12-27b: room workout — what is around (16 combinations), harder/easier version from one workout to
                                           # the next, added to the week unless counted, followed in Progress, back to v2026-12-27a
node --test tests/audit-astra-48.test.cjs  # Astra's audit of PR #48 (B1-B4, C1-C2, as she wrote them; reads v2026-12-27a from git)
node --test tests/audit-astra-47.test.cjs  # Astra's audits of PR #47 (R1-R4, then her two reservations and her 12,288-case search)
node tests/priorite.js                     # v2026-12-18e: "Priorité musculaire" rebuilt after Astra's audit and arbitrations — balanced = v2026-12-18d
                                           # without his base additions (2376 cases); leg curl (A / Haut 2) and machine hip thrust (Bas) only in
                                           # place of 4th main sets or non-arm accessory sets, guard rails kept, exclusions and pins respected;
                                           # 32 640 priority workouts one by one (10 selections × programmes × 30–75 min × goal × level × Ermite ×
                                           # exclusions): chosen groups never below balanced, others never below half nor their guard rail, within
                                           # time; his Haut/Bas/Haut week = Astra's candidate, Ermite on/off, 12 individual draws; ramp-up; card
                                           # (reviews at 4/8 weeks, this week vs balanced, I1, I4); data; back to 16d / 18r and forward; forearms
node tests/ermite-mouvement.js             # v2026-12-18d: an Ermite reference only replaces the same movement (no curl in a triceps slot); every
                                           # reference × every workout; full workouts; otherwise identical to v2026-12-16d
node tests/pages.js                        # as GitHub Pages serves it: /Duo-fit/ sub-path, icons, offline cold start, auto-update keeps the workout
node tests/budget-iphone.js                # 20-minute cable-only plan on iPhone SE, input-only ramp up, offline resume, history and EN
node --test tests/budget.test.cjs          # 324 plan combinations, equipment, exclusions, time allocation, migration and session snapshots
node --test tests/session-history.test.cjs # unit tests (no browser): durations, pause, rest per profile, storage full, stale tabs, validation
```

Engine and phone: browser suites run in Chromium with the iPhone each one names (iPhone SE = narrowest screen) unless told otherwise:

```
BROWSER=webkit DEVICE="iPhone 16 Plus" node tests/tanita.js   # WebKit = Safari's engine, used by every browser on iPhone
```

GitHub Actions (`.github/workflows/tests.yml`) runs every suite on each push to main, claude/** and astra/**: once in Chromium,
and every browser suite again in WebKit on an iPhone 16 Plus.

Two tabs: a write reaches the other open tabs a few milliseconds later — measured on GitHub (diag/webkit-tabs): in WebKit
2–3 % of reads made at once still see the old value; and when two tabs write in the same instant, each from the same data,
the later write dropped the earlier one in every engine (stabilite.js §8 before the fix: 9 weigh-ins lost in 20, Chromium).
These delays are observations, not a bound. Since v2026-12-04c each write carries a mark inside the stored text (what it
started from); a tab that finds a write made from data that missed its own last change merges both. Rules (v2026-12-04d,
stabilite.js §9): lists with a key (workouts by date, weigh-ins and measurements by day, Tanita by id) row by row; lists
without one (the sets of an exercise) position by position while both kept their length; the same value changed in both
tabs, or a list whose length changed in both: the later write, and the notice says data could not all be kept; a row
removed in one tab and changed in the other is kept (nothing typed is lost) and the notice says so. New machines and gyms
get random ids, so two tabs creating one each keep both. A tab in the background never writes on its own (end of a rest,
timed hold). stabilite.js §1 switches profile with no wait, §8 runs 20 same-instant writes, §9 types in different sets /
the same set / creates machines in two tabs at once: nothing distinct may be lost, in Chromium and WebKit.
The workout in progress stores its sets by position, and a tab can change the order ("Machine occupée", swap, superset,
added or removed exercise): since v2026-12-04e its sets follow their exercise (slot + exercise), never a position; what
cannot be placed is kept aside in the workout ("Saisie d'un autre onglet à recopier") and the notice says so (§10, both
orders of the two writes).

Security: the page carries a Content-Security-Policy (it may only contact its own address; no outside scripts, images or
fonts). `iosinit.js` records any blocked request as a failure, so every suite proves the policy breaks nothing, and
`pages.js` checks that sending data to another site is blocked. `main` only accepts commits whose `all-tests` check is green.
