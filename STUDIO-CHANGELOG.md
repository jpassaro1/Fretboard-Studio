# Fretboard Master — Studio edition preview
December 18, 2026

Based on the original GitHub main commit 3bb051216bfcb04ac402bbf393a2215d9dcb30e0. Main is not changed.

- New Studio, Explore, Practice, Tools and Progress screens route into the existing modes.
- Preserves every original static control ID and the existing local storage schema, including tabs, lesson completion and instrument-specific practice statistics.
- Fretboard map now uses a single selector; scale comparison, shape system and backing tracks are in an expandable drawer.
- Realistic generated studio and guitar collection artwork: compact Mini Martin, wine-red Les Paul Studio, mahogany Telecaster, sapele Martin Road Series grand auditorium, PRS T60E, black Hummingbird and Fiesta Red Jaguar. Approximations, not photos of the actual guitars.
- Retains the install manifest and updates the service-worker cache for the added artwork and CSS.
- Browser smoke tests: home, all original mode and map view entrances, note-answer scoring, progress update, scale comparison, CAGED, metronome start/stop.
- Hardware microphone, Safari/iPhone installation, Anthropic sheet music scan (requires user's key), and comprehensive edge-case regression testing remain to be validated. A separate preview origin has separate browser storage; original backup/restore can transfer supported progress.

## Studio 2.1
- Select any of the seven instruments and independently customize fretboard wood and inlays. Six-string mastery remains shared; these are visual profiles, not different tunings.
- Find tools by keyword, pin up to six shortcuts, and toggle a distraction-free practice view.
- Track a daily answer goal and seven-day accuracy/activity; new daily history begins with this update. Existing stats are retained.
- Preferences persist locally and are included in the original backup/restore flow.
- Browser smoke-tested selecting the Jaguar and PRS, reloading saved preferences, note scoring, goal tracking, pinning and launching CAGED via search, and focus mode. Full iPhone, live mic/audio, and tab scan testing remain outstanding.

## GitHub Pages beta
- Separately named installable PWA and independently namespaced local progress and cache so the original GitHub Pages trainer is not overwritten. Import an existing backup manually if desired.
- Static assets and relative paths support hosting under a GitHub Pages repository subpath.

## Studio 2.2 — accessible settings and fret range
- Move Settings into the fixed bottom navigation on every regular screen, with an accessible settings button in Focus mode.
- Make the 0–5, 0–7, 0–12 and 0–15 fret presets the first setting and show the active range on note-drill screens.
- Honor the selected maximum for timed note-on-string exercises and the note drills in guided daily practice. The reference library, chord shapes, tabs and deliberate lesson positions remain available.
- Improve narrow screen and landscape navigation, including safe-area padding and minimum tap sizes.
- Preserve progress, instrument profiles and settings using the existing Studio beta local-storage keys.

## Studio 2.3 — Leolani ukulele
- Add a separate studio portrait of the family’s Leolani ukulele, generated from their reference photo.
- Include the Leolani in the eight-instrument collection and the instrument chooser. Selecting it switches the trainer to the existing four-string GCEA ukulele mode and its own mastery records.
- Keep all seven prior guitar portraits and profiles intact, retain baritone ukulele support, and cache the new portrait for offline use.

## Studio 2.4 — Key Finder screenshot import
- Read chord-sheet screenshots, including visible key and capo labels, using an on-device OCR reader loaded on demand. No paid API or image upload.
- Attempt to read ASCII or graphical tab fret numbers with a selectable tuning; extract pitches for an editable review. A riff suggests possible keys, not a definitive song key. Standard staff notation is not supported by this import.
- Keep manual chord entry, paste, example, and scale-map navigation; allow manually entered Notes: lines and printed keys.
- Do not replace the existing input without confirmation. The screenshot is temporary and is not included in progress data.

## Studio 2.5 — progressive learning and song library
- Replace the primary lesson experience with 15 sequenced music-theory lessons across four levels. Start with A major and A minor pentatonic; progress through major/natural minor scales, triads, diatonic harmony, blues, seventh chords, modes, harmonic minor and transposition.
- Each lesson teaches note names, interval degrees and step/chord formulas, demonstrates original scale/arpeggio exercises, and provides guided fretboard play followed by two consecutive clean recall rounds. Next lesson unlocks only after mastery; mistakes or hints require another clean round. Screen input or optional device microphone, pitch-class accuracy rather than timing/technique assessment.
- Preserve the old 35-lesson routine course and its completion history under Practice routines; new mastery is independent and instrument-specific.
- Song library starts with a source-linked theory guide for Muse’s Falling Down. Add songs and named sections, read up to six screenshots per excerpt locally, edit recognized tab notes/chords, specify a home key if known, and save notes and theory. Link from lessons and Key Finder; no copyrighted tab included in the app assets. Recognized music text, not screenshots, is saved on-device and included in progress backup.
- Suggest song sections with Ultimate Guitar search links. The theory estimate is not an authoritative transcription or performance evaluation; a short riff can fit several keys, and chord OCR requires user review.
- Both the Key Finder and song library accept PDF downloads in addition to screenshots. Select up to six pages per import. PDF.js reads native text and maps fret digits to detected string lines; OCR is a fallback for scanned pages. Review results, tuning and page/instrument selection before saving. PDF documents stay on-device; the uploaded source file is not stored or shipped with the app.

## Studio 2.6 — keep original tab files
- Store original PDFs and supported images privately in IndexedDB along with the song excerpt. Save directly without OCR, or read the file for theory and keep the original after scanning. Reopen or download the saved source, edit attachments, or use a saved source for another analysis. A successful Key Finder import can transfer its original into a library draft.
- Add a dedicated song practice-plan field for suggestions from ChatGPT; no paid API or account required. Text/progress backup includes plan and attachment metadata but not binary PDF/image contents, which can be separately downloaded. Files are local to the device/browser, not synced.

## Song coaching update
- Adds two built-in, tab-edition-specific Jimi Gibson lessons for Falling Down (Muse) and Bed of Roses (Bon Jovi), including scale maps, original drills, section references and independent three-pass mastery checkpoints.
- Existing device libraries receive missing lessons once without replacing existing song notes, plans, files or learning-path progress. Source PDFs stay local and are not included in the public repository. Song lesson progress is self-assessed and backed up with the study data. Offline cache bumped to v42.

## Studio 2.7 — Ocean Turquoise Stratocaster
- Replace the returned Fiesta Red Jaguar with the Fender Player II Stratocaster HSS (Ocean Turquoise, rosewood board, tortoiseshell pickguard and HSS pickups) in the home hero, instrument gallery and chooser. Keep all seven other instruments and the 1970s studio look.
- Migrate the previous Jaguar selection and custom neck-style settings to the replacement Stratocaster. Guitar-wide progress and song lessons remain unchanged. Bump the offline cache and portrait URLs to refresh installed apps.

## Studio 2.7.1 — refresh instrument artwork
- Give the new Stratocaster rack and hero artwork unique filenames, version the stylesheet, and revalidate navigation and precached assets when upgrading the offline app. Keep all local practice and song data intact.


## Studio 2.8 — song-first home and scale rules
- Put the Song Library on the home hero as the primary action, with daily practice still available alongside it.
- In each curated song lesson and analyzed song excerpt, show the spelled notes with degree tiles, the interval formula, whole/half-step sequence including the octave, fret distances and how the scale is constructed. For a dominant seventh chord, show its chord-tone formula and semitone spacing instead of scale steps.
- Preserve existing song files, notes, practice plans, mastery and instrument settings. Bump offline assets to v45.

## Studio 2.9 — Black Magic Woman
- Adds a five-stage guided Santana song lesson, an optional Gypsy Queen challenge, five scale/chord-tone rule cards and practice links from relevant course lessons. References the player's own Pro tab without bundling it.
- Migrates existing song libraries once, preserving existing song notes, attachments, mastery and intentional deletions. Cache version v46; existing home shortcut and scale rule updates retained.

## Studio 3.0 — personal gear and tone
- Add the Mustang GTX50, Champion 20 and BOSS Katana Head MkII to the home amplifier collection. The Katana uses its built-in monitor, with no external cabinet assumed.
- Add individually curated Gear & Tone sections to Falling Down, Bed of Roses and Black Magic Woman, including recommended guitar, pickup and guitar controls, an amp-specific recipe for each of the three amps, onboard effects, an alternate guitar and listening/technique guidance. Settings are manually dialed starting points, not uploaded presets or verified artist rigs.
- Preserve all existing song files, notes, mastery, practice and settings. Cache studio gear assets at v47.

## Studio 3.1 — acoustic song practice
- Five guided acoustic lessons: Let It Be, Unwell, Hold My Hand, In My Life and A Beautiful Mess, ordered by difficulty. Core chord-change practice and optional original-tab challenges, with technique, scale and chord construction, and source bar references. Let It Be's supplied part is lead guitar, so core accompaniment is a simplified study; the other four use simplified rhythm arrangements where needed. Standard tuning; optional capo 2 for Hold My Hand. Original PDF files remain on the user's device, not in the repository.
- Migrate song-library guide seeds to v3; keep saved notes, progress and attachments, do not restore previously removed songs; recognize common artist variants.

## Studio 3.2 — Let Her Cry
- Add a beginner-friendly acoustic rhythm guide for Hootie & the Blowfish's Let Her Cry: G major, open G/D/Cadd9/Em chords, finger anchors, slow strumming through the verse and chorus, full-song accompaniment, and optional exact-rhythm work. References use the supplied PDF's measures; the original PDF is not bundled.
- Migrate library guide seeds to v4, adding only this lesson for v3 libraries and preserving user content and progress.

## Studio 3.3 — tab difficulty ratings
- Display a color-coded, arrangement-specific 1–5 difficulty on each reviewed song's library row, with a separate easier practice version rating where applicable.
- Explain technique, rhythm, position and chord demands in each song detail; offer a suggested starting section. The nine reviewed guides receive individual ratings; unreviewed uploads remain Not rated rather than inferring technique difficulty from extracted pitch classes.
- Ratings are instructional metadata only; saved song data and mastery are unchanged. Bump cache to v50.

## Studio 3.4 — play the theory
- Add compact ascending scale tabs with note names above each picked note and open/low-position fingerings, in the progressive lessons and reviewed song guides.
- Add named chord diagrams with muted/open strings, fret positions, actual pitches and chord-relative degrees. Song guides use standard tuning and no capo; course references follow the selected tuning.
- Highlight the chord tones within the related scale and identify outside-scale tones, with additional scale comparisons where available. Add chord-shape references for chords already taught in the song drills, not transcriptions of the original arrangements.
- Preserve all library, attachment and mastery state. Bump offline cache to v51.

## Studio 3.5 — song-driven daily practice
- Choose a song and section from Daily practice. Default to the first unfinished reviewed stage; review other sections without bypassing mastery gates.
- Pick recommended scale/chord notes, an individual scale or chord, or individual pitches. Play a guided round then recall them on the selected tuning and configured fret range. Unhinted fret taps feed existing note statistics; self-checks are labeled separately.
- Continue to the section-specific chord/technique drill and exact page/measure loop references from the reviewed guide. Log a clean pass or repeat using existing song mastery; finishing increments daily practice sessions and streak without altering the old general practice level.
- Access saved original PDFs/images from daily practice; attach originals directly once to the device-local library. PDF previews attempt to start at the relevant page. Do not bundle licensed or private source files into the public repository.
- Preserve the original general seven-step routine under a disclosure. No saved song/attachment migration; bump cache to v52.

## Studio 3.6 — understand the sound of every scale
- Add original musical mood, practical chord/progression use cases, defining degrees with actual notes in the chosen key, and short ear-training experiments for all 15 scales.
- Expand the Scale rules reference; display compact scale guides on the fretboard map (including comparisons), scale lessons, song theory cards and daily practice's individual scale selection.
- Explain moods as tendencies, harmonic context as essential, and distinguish modal colors from parallel major or minor. No new saved data or progress migration; bump offline cache to v53.

## Studio 3.7 — color-coded scale analysis
- Add a four-color pitch-membership gauge: first scale only, second scale only, shared notes and outside both. The reviewed Muse tab has 985 printed fret-note occurrences and a four-moment harmonic explanation; only aggregate counts and original explanatory text are published, not the licensed PDF.
- Add an on-device annotated PDF viewer for saved tab PDFs in the song library and daily practice. Choose two roots/scales, tuning and capo/down-tuning adjustment; scan embedded fret glyphs, display approximate color overlays and per-page / all-readable-page gauges, and cache the analysis alongside the local attachment. Image-only or unlocated notes are excluded, and bend targets, rests and elapsed time are not inferred.
- Old files and progress remain unchanged. Bump offline cache to v54.

## Studio 3.8 — Scale & chord builder
- Added a new game and a direct Practice tile. Build any of the existing scale or chord formulas one degree at a time.
- Guided mode shows pitch labels and Recall mode removes unearned labels. Select a string/fret, name the pitch, then check both. Accepted degrees are marked; hints and errors do not count toward a clean mastery round.
- Switch strings when possible, or turn that challenge off. The game uses all strings, the configured fret range, and a selectable tuning for guitar or either ukulele. Any octave counts; this is degree location rather than a fixed ascending fingering or simultaneous chord shape.
- Persist three-clean-Recall-round mastery per tuning, root, formula, fret range and string-switch setting. Include progress in the existing backup export/import. Keep all existing games and user data. Offline cache v55.

## Studio 3.9 — playable scale paths and chord shapes
- Replace pitch-class jumps with a concrete ascending fingering from the root to its octave. Prefer neighboring strings, open/low positions, one-finger-per-fret windows and minimal shifts. Show the next string; distinguish correct pitch in the wrong octave from the chosen fingering.
- Add an advanced two-octave range with consecutive pitches, octave checkpoints and indicated hand position shifts. When a complete path is unavailable, explain how to adjust range or tuning; never skip pitches.
- Build a real chord voicing string by string, including repeated degrees and muted strings. Prefer common open shapes in standard guitar tuning; search complete low-stretch shapes in other tunings. Let the player hear the actual completed fingering or strummed chord. No incomplete extended voicing is silently substituted.
- Preserve prior game data; use separate mastery for the new playable exercises. Offline cache v56.

## Studio 4.0 — whole-neck scale discovery
- Add Whole neck as a third scale range, defaulting to frets 0–12 independently of the ordinary drill range; choose 0–5, 0–7, 0–12, 0–15, 0–17 or 0–22.
- Find every scale-note location once, in any octave or string, and name it. Guided and Recall both work; solved notes retain note and degree labels, with roots distinguished in brass.
- Focus by string, degree or fret region before attempting free search. Fret-region jump buttons show coverage counts and enable practicing 5–8 followed by 0–4. Counts per degree, region and overall location update as you find notes.
- Keep separate mastery and recent in-progress maps per range/focus/tuning, included in backups. Prior one-/two-octave and chord exercises unchanged. Offline cache v57.

## Studio 4.1 — Chord Tone Navigator
- Explore all seven diatonic triads in 12 major or natural minor keys. The fretboard distinguishes the chord root, chord tones and other key notes. Hear the chord and tap any fret to identify its function. Choose a fret region, whole range, instrument tuning, free chord or common example progression. Manual chord changes show shared tones. Guided and blank-neck quizzes ask for root, third and fifth, recording accuracy locally and in the existing daily goal. Backups include Navigator settings and lifetime scores.
- Add Practice and Explore shortcuts, search/pinning, and resume support; refresh offline assets.

## Studio 4.2 — octave shapes
- New Practice and Explore tool: drill movable octave shapes with a fixed or random note and a known starting fret. Learn the shape in either direction; practice two-string diagonals, same-string 12-fret jumps, outer-string two-octave patterns and adjacent-string unisons. Derive exact pitch relationships from the selected tuning, including alternate tunings and ukulele.
- Find every copy starts from a selectable anchor, asks the player to identify every other fret/string location with the same pitch class, and labels each found note by its octave displacement (or unison). Feedback relates new locations to the nearest known note.
- Guided and blank-neck recall; selectable range up to fret 22; independent mastery, daily answer tracking, search/pinning and existing backup integration. Preserve all existing user data. Offline cache v59.

## Studio 4.3 — Technique & Dexterity
- Add seven original single-note practice drills: chromatic, spider, finger permutations, string skipping, position shifts, legato and playable scale runs. Select starting fret, tuning, key/scale, quarter or eighth notes, and tempo from 40–160 BPM; choose song-related warm-up presets (not song transcriptions).
- Animated finger and pick-direction cues, four-beat count-in, metronome, untimed note preview, optional local microphone pitch checks, and self-assessed clean-pass personal-best BPM. Microphone checks are approximate and do not verify finger, attack or timing; no audio retained or uploaded. Permission/tempo interruptions stop the round. A +5 BPM action unlocks after three clean passes at the current tempo. Scores and settings are device-local and included in backups.
- New Practice shortcut, pin/search and resume support; refresh offline cache.
