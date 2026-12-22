/* Fretboard Studio: progressive, instrument-aware music study and local song notebook. */
(function(){
'use strict';
const KEY='fbstudio-beta-study-v1', PC=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mod=n=>(n%12+12)%12;
const seg=(root,type)=>({root,type});
const suggestions={
 santana:['Black Magic Woman','Santana','Opening lead and solo: D minor pentatonic, natural minor and controlled bends.','D minor'],
 muse:['Falling Down','Muse','Intro / verse: use A-centered major and minor/blues colors; compare the chord tones before choosing a scale.','A'],
 wish:['Wish You Were Here','Pink Floyd','Intro: G major pentatonic; focus on the single-note fills.','G'],
 mygirl:['My Girl','The Temptations','Intro: C major pentatonic melody; transpose its five-note idea to A during practice.','C'],
 sunshine:['Sunshine of Your Love','Cream','Intro riff: D minor pentatonic with a blues note. Start with the smaller riff, not the solo.','D'],
 zombie:['Zombie','The Cranberries','Verse: E natural minor and a repeating chord progression. Learn the roots and chord tones.','E minor'],
 letitbe:['Let It Be','The Beatles','Study the C-major family of chords; learn the progression with open shapes.','C'],
 joy:['Pride and Joy','Stevie Ray Vaughan','E-centered blues shuffle; study how the dominant seventh chords and major/minor pentatonic colors interact.','E'],
 oye:['Oye Como Va','Santana','A Dorian vamp: listen for the major sixth, F♯, over the minor tonic.','A Dorian'],
 home:['Sweet Home Alabama','Lynyrd Skynyrd','Main D–C–G chord family: explore D Mixolydian as a possible lead sound, not a definitive key analysis.','D Mixolydian'],
 smooth:['Smooth','Santana','A-minor context: compare G with G♯ over E7; learn the harmony before the solo.','A minor'],
 comfortable:['Comfortably Numb','Pink Floyd','Second solo: study B minor pentatonic phrasing before attempting bends at speed.','B minor']
};
const lesson=(id,title,segments,why,rule,play,songs)=>({id,title,segments,why,rule,play,songs});
const levels=[
 {title:'Five-note foundations',sub:'Beginner · start with the scales you want to play',lessons:[
 lesson('a-major-pent','A major pentatonic',[seg(9,'Mp')],'Pentatonic means five notes. A is your home note. The major third C♯ gives it the bright major sound.','Start with degrees 1, 2, 3, 5, 6. Compared with the major scale, leave out 4 and 7. Every fret is one semitone. Two frets make a whole step.','Find A on the open A string, then follow the highlighted path. Say each note aloud as you play.', ['muse','mygirl','wish']),
 lesson('a-minor-pent','A minor pentatonic',[seg(9,'mp')],'Same home note, different color. C is a minor third above A. The scale feels darker and is widely used in blues and rock.','Degrees 1, ♭3, 4, 5, ♭7. A flat degree means lower that major-scale degree by one semitone.','Start on A. Play slowly, listen to A–C, and return to A.', ['muse','sunshine','comfortable','santana']),
 lesson('a-pent-compare','Major and minor colors',[seg(9,'Mp'),seg(9,'mp')],'Both scales share A and E (root and fifth). C♯ versus C is the major/minor third contrast. The other different notes add color.','Major: A B C♯ E F♯. Minor: A C D E G. Treat the two as distinct note sets; mixing them is a blues technique, not a rule that every note fits every chord.','Play each scale; listen for how changing the third changes the mood. When the harmony is A major, listen especially to C♯ as a resting note.', ['muse','joy'])
 ]},
 {title:'Seven notes and chords',sub:'Beginner → intermediate · see why chords belong together',lessons:[
 lesson('a-major','A major scale',[seg(9,'ion')],'The major scale adds D and G♯ to your major pentatonic. D is the fourth and G♯ is the leading tone that pulls toward A.','Whole, whole, half, whole, whole, whole, half (2–2–1–2–2–2–1 semitones). Use each letter once.','Play up to the octave and down; say 1–7 as you move.', ['muse','letitbe']),
 lesson('a-natural-minor','A natural minor',[seg(9,'aeo')],'Add B and F to A minor pentatonic. The natural minor sound is defined by ♭3, ♭6 and ♭7.','Whole–half–whole–whole–half–whole–whole. A natural minor has the same notes as C major but A is home.','Listen for F and G; contrast C♯ from A major with C in minor.', ['zombie']),
 lesson('triads','Major and minor triads',[seg(9,'maj'),seg(9,'min')],'A chord is notes sounding together; an arpeggio plays them separately. A major contains A C♯ E; A minor contains A C E.','Major = 1–3–5 (4 then 3 semitones). Minor = 1–♭3–5 (3 then 4). Change only the third to change quality.','Play each chord-tone arpeggio, then hear its notes together with Hear chord.', ['muse','letitbe']),
 lesson('major-diatonic','Chords inside A major',[seg(9,'maj'),seg(2,'maj'),seg(4,'maj'),seg(6,'min')],'A major gets its chords by stacking every other scale note. I, IV, V and vi make an especially useful family. A, D, E and F♯m all use only notes from A major.','The major-key triad pattern is I major, ii minor, iii minor, IV major, V major, vi minor, vii° diminished. I feels like home; V pulls back toward I.','Play the chord tones of I, IV, V and vi, not just the roots. Identify the third of each chord.', ['letitbe','muse']),
 lesson('relative-minor','Relative major and minor',[seg(0,'ion'),seg(9,'aeo')],'C major and A natural minor contain the same seven pitches, but a different home note. That is why a riff alone can suggest several keys.','Find the sixth degree of a major scale to locate its relative minor. A new tonal center changes the role of every note.','Play C-to-C and A-to-A. Hear which note feels like the point of rest.', ['zombie','letitbe'])
 ]},
 {title:'Blues and rock harmony',sub:'Intermediate · turn the scale into musical choices',lessons:[
 lesson('a-blues','A blues scale',[seg(9,'bl')],'Add E♭ to A minor pentatonic. The blue note is a colorful passing tone between D and E.','1–♭3–4–♭5–5–♭7. The ♭5 is one fret below the perfect fifth, not necessarily a safe note to sustain.','Play D–E♭–E slowly. Hear the tension move toward E.', ['sunshine','joy','muse','santana']),
 lesson('dominant7','Dominant seventh chords',[seg(9,'7'),seg(2,'7'),seg(4,'7')],'A7 contains A C♯ E G. C♯ is the major third and G is the minor seventh; their interval creates tension.','Dominant seventh = 1–3–5–♭7. In a blues, I7, IV7, V7 can all appear. In ordinary major harmony V7 points back to I.','Arpeggiate A7, D7 and E7. Focus on thirds and sevenths as each chord changes.', ['joy','muse']),
 lesson('chord-sevenths','Major and minor sevenths',[seg(9,'maj7'),seg(9,'m7'),seg(9,'7')],'Amaj7 has G♯; Am7 and A7 have G. Am7 uses C, while A7 uses C♯. Compare their distinct tension and color.','Major 7 = 1–3–5–7; minor 7 = 1–♭3–5–♭7; dominant 7 = 1–3–5–♭7.','Play all three arpeggios and listen for only the changed notes.', ['muse','oye'])
 ]},
 {title:'Modes and musical choices',sub:'Intermediate · extend your vocabulary',lessons:[
 lesson('a-dorian','A Dorian',[seg(9,'dor')],'Dorian is minor with a brighter natural sixth, F♯ rather than F. A minor pentatonic is contained inside it.','1–2–♭3–4–5–6–♭7. It shares pitches with G major, but A is home.','Play F♯ and return to E or A; listen to the lift in the minor sound.', ['oye','santana']),
 lesson('a-mixolydian','A Mixolydian',[seg(9,'mix')],'Mixolydian sounds major with a lowered seventh. It includes all the notes of A7 and A major pentatonic.','1–2–3–4–5–6–♭7. G replaces G♯ from A major.','Hear G against A7. Compare the G♯ of A major with G.', ['home','joy','muse']),
 lesson('a-harmonic-minor','A harmonic minor',[seg(9,'hm')],'The raised seventh G♯ creates a strong pull toward A, while C and F remain minor-scale colors.','1–2–♭3–4–5–♭6–7. There is a three-semitone leap from F to G♯. E7 has G♯, which can resolve to A.','Play F–G♯–A slowly; then compare the natural-minor seventh G.', ['smooth']),
 lesson('transport','Move the scale to a new key',[seg(4,'mp'),seg(7,'Mp')],'Scale formulas do not change when the root changes. You are learning notes and intervals, not one memorized pattern.','E minor pentatonic: E G A B D. G major pentatonic: G A B D E. Same notes; different home tones.','Find the new root and use your first-position knowledge to play the formulas from memory.', ['wish','zombie','comfortable'])
 ]}
];
const all=levels.flatMap((l,i)=>l.lessons.map(o=>({...o,level:i}))), getLesson=id=>all.find(l=>l.id===id);
// Original coaching guides informed by the tab editions. Source PDFs, lyrics and song tab are not embedded.
const COACH_GUIDES=[
  {
    "key": "muse",
    "id": "muse-falling-down",
    "title": "Falling Down",
    "artist": "Muse",
    "level": "Advanced beginner → intermediate",
    "meter": "6/8 · printed ♩ = 58 (≈39 dotted-quarter pulses/min)",
    "goal": "Play the eight-bar intro with a steady lilting pulse, clear sustained bass and controlled blues bends. Then use its ideas to learn the verse, chorus and outro.",
    "source": "Based on the three-page Ultimate Guitar Pro guitar tab: intro bars 1–8, verses from 9, chorus from 25, final chorus 73–80 and outro 81–88. The ending marks ♩ = 55. Keep your own tab open alongside this lesson.",
    "routine": "15–20 minutes: 4 min note/interval work, 4 min technique, 8 min focused tab loop, 2 min from memory. Start at the first unfinished stage, not the entire song.",
    "scales": [
      [
        "A major pentatonic",
        "A B C♯ E F♯",
        "1 2 3 5 6 · bright major sound",
        9,
        "Mp"
      ],
      [
        "A minor pentatonic",
        "A C D E G",
        "1 ♭3 4 5 ♭7 · blues/rock color",
        9,
        "mp"
      ],
      [
        "A Mixolydian",
        "A B C♯ D E F♯ G",
        "1 2 3 4 5 6 ♭7 · contains A7",
        9,
        "mix"
      ],
      [
        "A7 chord tones",
        "A C♯ E G",
        "1 3 5 ♭7 · tonic blues harmony",
        9,
        "7"
      ]
    ],
    "stages": [
      {
        "title": "Hear and name A's two colors",
        "ref": "Page 1 · intro, bars 1–2",
        "tempo": "Free tempo → 25–30 dotted-quarter pulses",
        "learn": "A is the home note. In bar 1 the open A bass and the A/C♯ fretted notes establish a major sound; bar 2 puts G natural against C♯, the characteristic A7 color. Major pentatonic and minor pentatonic share only A and E. The key isn't simply A major or A minor.",
        "drill": "Play A major pentatonic up and down; say A, B, C♯, E, F♯. Do the same with A minor pentatonic (A, C, D, E, G). Play C then C♯ on the G string (frets 5 and 6) over a sustained A bass. Hear tension versus resolution. Name the four notes of A7 out loud.",
        "apply": "Find the two upper notes at the start of the printed intro and identify their chord roles. Practice the first two bars without bends or speed; let the A bass ring without accidentally touching the neighboring strings.",
        "check": "From memory, name and play both five-note scales, explain C versus C♯, and play bars 1–2 without stopping."
      },
      {
        "title": "Control the half-step blues bends",
        "ref": "Page 1 · bars 2, 4–5",
        "tempo": "Free tempo → 30 dotted-quarter pulses",
        "learn": "A half-step bend (½) raises pitch by one fret. The G-string C♯ bend has D as its target; the later G-string C bend approaches C♯, the major third. This is why blues phrasing can cross between major and minor sounds.",
        "drill": "Play the target fret first, then bend from the fret below until the pitch matches. Use supporting fingers, turn the wrist gently, hold the target for a beat and release smoothly. Practice G string fret 5 to 6 and 6 to 7 as isolated drills. Mute adjacent strings.",
        "apply": "Isolate each ½ marking in bars 2 and 4–5. First play the notes straight, then add the bend and release exactly where printed. Keep the open bass ringing when indicated; avoid bending the bass.",
        "check": "Each bend matches its reference pitch by ear three times and releases cleanly; there is no unwanted string noise."
      },
      {
        "title": "Connect the whole intro",
        "ref": "Page 1 · bars 1–8; verse begins at 9",
        "tempo": "28 → 34 → 39 dotted-quarter pulses",
        "learn": "6/8 means six eighth-note subdivisions grouped in two pulses: ONE-two-three FOUR-five-six. Follow the tab's swing marking, ties and let-ring indications rather than flattening the rhythm. H is a hammer-on; play the following note with the fretting hand rather than picking again. The printed quarter-note tempo of 58 corresponds to about 39 dotted-quarter pulses per minute; use the recording to confirm feel.",
        "drill": "Tap the two big beats and count the six subdivisions. On an open A bass, pick separate chord tones with even spacing, then vary their timing. Practice hammer-ons between D-string frets 2 and 4: E to F♯.",
        "apply": "Loop bars 3–4, then 5–6, then 7–8. Join the full intro in two-bar chunks. Let long lower notes sustain, but mute when the harmony changes. Use the tab’s E7 sound in bar 6 to hear the pull back toward A.",
        "check": "Play all eight intro bars three times at a comfortable tempo with steady pulse, clean hammer-ons and sustained notes. Increase speed only when relaxed."
      },
      {
        "title": "Hear the harmony change",
        "ref": "Page 1 · verse 9–24 and chorus 25–32",
        "tempo": "32 → 39 dotted-quarter pulses",
        "learn": "The verse revisits the opening vocabulary. The first chorus changes the bass/harmony: bar 25 outlines F♯m (F♯ A C♯), 26 F major (F A C), and 27 A major (A C♯ E). F major borrows the ♭VI color from A minor; the F and C are outside A major. Bar 6's E7 includes G♯, outside both A pentatonic sets. Target chord tones instead of applying one scale blindly.",
        "drill": "Arpeggiate F♯m, F and A as separate chords: root, third, fifth. Say the third aloud. Practice changing a major third to minor and listen to the difference. On the A7 sound, play its four chord tones in no particular order.",
        "apply": "Learn the verse by reusing the intro loops, then practice the chorus bars one chord at a time. Add the written arpeggios after the chord change feels automatic. Hear F natural vs F♯ in the bass.",
        "check": "Identify those three chorus chords by their notes and play bars 25–27 in time with clean changes."
      },
      {
        "title": "Perform, then improvise",
        "ref": "Pages 2–3 · later verses, final chorus 73–80 and outro 81–88",
        "tempo": "35 → 39 dotted-quarter pulses; ending ≈37",
        "learn": "The final chorus moves from picked chord detail toward denser strumming; the outro returns to the intro's A-centered language. Dynamics, sustain and timing matter more than fretboard speed.",
        "drill": "Make your own two-bar answer over a held A/A7 sound using A major pentatonic plus G as a color. Try a C-to-C♯ bend; end on A or E. Count 6/8 and leave space. This is an original exercise, not the song melody.",
        "apply": "Play intro and verse together, then practice each transition into the chorus. Use the actual tab for the repeated strums and outro; compare with the recording at reduced speed, then normal speed.",
        "check": "Play intro, one verse/chorus and outro without stopping; explain where the major/minor colors appear and recover from small mistakes without losing time."
      }
    ]
  },
  {
    "key": "bon",
    "id": "bon-jovi-bed-of-roses",
    "title": "Bed of Roses",
    "artist": "Bon Jovi",
    "level": "Beginner-friendly foundations → intermediate lead",
    "meter": "12/8 with 6/8 bars · printed ♩ = 82",
    "goal": "Learn the recognizable lead intro in small phrases with accurate bend pitch, even vibrato and musical rests. Add the fills and solo only after the intro feels comfortable.",
    "source": "Based on the three-page Ultimate Guitar Pro lead-guitar tab: intro bars 1–8, fills in 19/21 and 37/39–41, solo at 58–66 (pickup into 59), outro fill 83–85. Many verse/chorus bars are blank because this is a lead part, not a full acoustic accompaniment or piano chord chart.",
    "routine": "15–20 minutes: 4 min scale/notes, 5 min bend and sustain, 8 min intro or current phrase loop, 2 min from memory. On acoustic, begin with unbent target notes; electric is easier for accurate high-fret bends.",
    "scales": [
      [
        "D minor pentatonic",
        "D F G A C",
        "1 ♭3 4 5 ♭7 · lead box at fret 10",
        2,
        "mp"
      ],
      [
        "F major pentatonic",
        "F G A C D",
        "1 2 3 5 6 · same notes, different root",
        5,
        "Mp"
      ],
      [
        "F major",
        "F G A B♭ C D E",
        "1 2 3 4 5 6 7 · includes the intro's E",
        5,
        "ion"
      ]
    ],
    "stages": [
      {
        "title": "Learn the notes under the lead",
        "ref": "Page 1 · intro bars 1–8",
        "tempo": "Free tempo, then 45–50 slow clicks",
        "learn": "The lead is consistent with F-major harmony and its relative minor, D minor. D minor pentatonic and F major pentatonic have exactly the same five pitches, with different roots. E is in F major but outside those pentatonic scales; the intro uses E and raises it to F. A lead line alone cannot prove the full chord progression.",
        "drill": "Play the D minor pentatonic box around fret 10: locate D and F on high E (10, 13); A and C on B (10, 13); F and G on G (10, 12). Say each pitch. Then play the F major scale and locate E and F on B string (17 and 18). The app scale map shows the note sets at other positions too.",
        "apply": "Look at the first two bars and identify the B-string notes and the G-string landing note. Play the pitches without expressive markings first; do not worry about the exact speed yet.",
        "check": "Name both related pentatonic scales, find D/F/A/C around fret 10, and identify the E-to-F bend target on B string."
      },
      {
        "title": "Bend to the right note",
        "ref": "Page 1 · intro bars 1–4",
        "tempo": "No metronome until pitch is accurate",
        "learn": "½ means a semitone and 1 means a whole tone (two frets). In the intro, B-string fret 17 sounds E; the half-step target is F (18). B-string fret 13 is C; the whole-step target is D (15). A curved arrow down means release toward the original pitch.",
        "drill": "Sound the target note first, then bend the lower fret until it matches. Use ring finger with middle/index support and rotate your wrist. Hold briefly, release without re-picking and mute other strings. If needed use the target fret unbent as an easier version.",
        "apply": "Practice the bend in bar 1, then isolate the two different bend sizes in bars 3–4. Avoid starting with the entire intro. Stop and relax if the hand gets tired.",
        "check": "Hit the intended pitch and release smoothly on three repetitions of each bend. Do not count a pass if the note is sharp or flat."
      },
      {
        "title": "Make the melody sing",
        "ref": "Page 1 · intro bars 1–8",
        "tempo": "45–55 dotted-quarter pulses; build toward recording",
        "learn": "12/8 groups twelve eighth-note subdivisions into four big beats (ONE-two-three TWO-two-three THREE-two-three FOUR-two-three). The printed tempo is quarter note = 82; the equivalent dotted-quarter pulse is roughly 55 BPM. Wavy lines indicate vibrato, and ties are sustained notes, not extra attacks.",
        "drill": "Hold a comfortable G-string A (14) for a full pulse, then add small even vibrato near the end. Alternate a sustained tone with a silent beat; tap the four big beats while counting the triplet subdivisions. Practice shifting from fret 10 to 13 and 15 to 17 without squeezing.",
        "apply": "Loop bars 1–2, then 3–4. The related phrases in bars 5–8 reuse the same skills; join the first four and second four before playing the entire intro. Let notes ring through the ties, and match the recording’s phrasing.",
        "check": "Play all eight bars with a clear pulse, in-tune bends, deliberate sustain and no unintended notes. Start without vibrato if necessary, then add it."
      },
      {
        "title": "Add the fills and leave space",
        "ref": "Pages 1–2 · bars 19, 21, 37, 39–41",
        "tempo": "45–55 dotted-quarter pulses",
        "learn": "The lead guitar often leaves entire measures silent so the vocal and accompaniment can carry the song. The bar 37 fill uses the D minor pentatonic region around fret 10; the long notes in the next pre-chorus need controlled vibrato and releases.",
        "drill": "Play the D minor pentatonic in a descending direction, one note per big beat. Repeat with two notes then rest. Practice an unbent reference at the desired pitch for each whole-step bend, then match that pitch on the bend.",
        "apply": "Practice each fill in isolation with generous rests. Listen to the recording to locate the entrances rather than filling empty tab bars with strumming. If you want to sing and accompany yourself, add a separate chord-sheet arrangement later.",
        "check": "Enter and stop each studied fill at the right moment, keeping time through the silent measures."
      },
      {
        "title": "Take on the solo and ending",
        "ref": "Pages 2–3 · lead pickup 58, solo 59–66, final fill 83–85",
        "tempo": "35–45 dotted-quarter pulses → recording speed",
        "learn": "The solo jumps from lower positions into the 10th–17th fret area, combining D minor pentatonic/F-major colors with full-step bends and sustained notes. It also uses 6/8 bars between the 12/8 measures; count two big beats instead of four there.",
        "drill": "Shift between a lower D minor pentatonic position and fret 10. Practice two-note original phrases, then pause. Isolate the high-string bend target before playing any fast run. For a long bent note, establish pitch before adding vibrato.",
        "apply": "Use the tab to split the solo into small loops: 58–60, 61–62, 63–64, 65–66. Slow down dense notes and master transitions; save the last fill for after the solo. Play along at a reduced speed before trying the record tempo.",
        "check": "Play the intro, selected fills and solo from your own tab with correct entries, bends and rests; maintain a steady pulse through the meter changes."
      }
    ]
  },
  {
    "key": "santana",
    "coreStages": 5,
    "id": "santana-black-magic-woman",
    "title": "Black Magic Woman",
    "artist": "Santana",
    "level": "Advanced beginner foundations → intermediate lead guitar",
    "meter": "4/4 · printed ♩ = 120 · bridge ♩ = 90 in 2/4 · Gypsy Queen ♩ = 140",
    "goal": "Play the opening melody with intentional sustain and an accurate pulse. Use D minor pentatonic, D natural minor and the chord tones to learn Solo 1, the rhythm part and Solo 2. Save the faster Gypsy Queen ending as an optional advanced challenge.",
    "source": "Based on the five-page Ultimate Guitar Pro guitar tab in standard tuning: intro 1–22 (guitar enters at bar 6), Solo 1 at 23–35, organ solo at 36–43, verses at 44–66, Solo 2 at 68–91 with pickup in 67, verse 3 at 92–102, outro 103–111, 2/4 bridge 112–114, and Gypsy Queen 115–171. Keep your own tab open alongside the lesson; these are section references, not a substitute for the score.",
    "routine": "15–20 minutes: 4 min scale recall, 4 min bends/vibrato, 8 min on the current tab phrase, 2 min from memory. Start around 50–60 BPM and increase by 5–10 BPM only after clean repetitions. Use the metronome in 4/4 unless working on the short bridge.",
    "scales": [
      [
        "D minor pentatonic",
        "D F G A C",
        "1 ♭3 4 5 ♭7 · main lead vocabulary; same minor box you learned in A, moved from fret 5 to fret 10",
        2,
        "mp"
      ],
      [
        "D natural minor",
        "D E F G A B♭ C",
        "1 2 ♭3 4 5 ♭6 ♭7 · E appears in the opening and B♭ belongs to G minor harmony",
        2,
        "aeo"
      ],
      [
        "D blues",
        "D F G A♭ A C",
        "1 ♭3 4 ♭5 5 ♭7 · A♭ adds a passing color between G and A, heard in the first solo",
        2,
        "bl"
      ],
      [
        "D Dorian",
        "D E F G A B C",
        "1 2 ♭3 4 5 6 ♭7 · B natural is a local minor-sixth-chord color; not the default scale over Gm",
        2,
        "dor"
      ],
      [
        "D minor 7 chord tones",
        "D F A C",
        "1 ♭3 5 ♭7 · chord targets for resolving phrases",
        2,
        "m7"
      ]
    ],
    "stages": [
      {
        "title": "Find D and learn the opening notes",
        "ref": "Page 1 · intro bars 1–13",
        "tempo": "Free tempo → 50–60 BPM",
        "learn": "D is the home note. The opening melody spends time on the notes D and F, with G (the fourth) and E (the second). E is not in the D minor pentatonic, so learn natural minor too. The 10th-fret D minor pentatonic is the same movable shape as A minor pentatonic at fret 5, shifted five frets higher.",
        "drill": "Locate D on the low E string at fret 10 and the G string at fret 7. Say and play D F G A C up to the octave and down, then D E F G A B♭ C D. On the G string play D at fret 7 and E at fret 9 individually; identify them by ear. On B string find F at fret 6. Practice sustaining a D note for four steady beats, then repeat with gentle vibrato.",
        "apply": "Count through the opening five bars of rest. Isolate the long, relatively slow lead phrases in bars 6–9 and 10–13. Listen for the pull-off (P), slide and tied notes. A tied note sustains rather than being picked again. Count the whole bar, including rests.",
        "check": "Name both scales and their formulas without looking; play the opening two phrases in your PDF without stopping, with notes and rests held to their written lengths."
      },
      {
        "title": "Shift positions and bend in tune",
        "ref": "Page 1 · intro bars 14–22",
        "tempo": "50–65 BPM; bends free tempo first",
        "learn": "The melody moves up the D string before arriving in the 10th-fret lead area. A minor-scale note remains the same pitch class wherever you find it. A whole-step bend marked 1 raises the pitch two semitones; for example, B-string fret 13 is C, and bending it a whole step targets D.",
        "drill": "Play one octave of the D minor pentatonic around the 10th fret, saying each pitch. For the C-to-D bend, sound the B-string target at fret 15, then bend from fret 13 to match it. Support the bend with two fretting fingers and rotate the wrist gently. Hold the target steady and release without unwanted string noise. Practice a separate Dm triad arpeggio, D–F–A.",
        "apply": "Practice bars 14–20 as two-bar movements, then isolate the arpeggio and whole-step bend in 21–22. Keep the same pulse as you move between fretboard areas. If bends are difficult, play the unbent target first, then add the bend.",
        "check": "Find the D, F and A chord tones in the new position and match the bend target by ear on three repetitions. Play the intro from bar 6 through bar 22 at your chosen tempo."
      },
      {
        "title": "Learn Solo 1 through chord-tone targets",
        "ref": "Page 1 · Solo 1 bars 23–35",
        "tempo": "50–70 BPM → progressively toward 120",
        "learn": "Most of the lead vocabulary fits D minor pentatonic, with extra natural-minor notes and the occasional blues passing note. A♭, the lowered fifth, appears in the descending line at bar 34 (A string fret 11). Use it as a brief tension between G and A, not a note to sustain over every chord. Pull-offs and hammer-ons articulate the phrases; triplets divide a beat into three equal parts.",
        "drill": "Play D minor pentatonic backward, then find the D blues scale by adding A♭. Practice G-string fret 12 (G) bent to A, verifying the pitch at fret 14. Create a new three-note answer using F, A and C over a Dm sound, then leave a full beat of silence. Use a tuner to check each bend if helpful.",
        "apply": "Loop the printed solo in groups 23–25, 26–28, 29–32 and 33–35. First finger the pitches without ornamentation, then add bends, pull-offs, hammer-ons and triplets. Isolate the fast run in 33–34 rather than restarting the solo repeatedly.",
        "check": "Play the first solo slowly with controlled bend targets and even triplets; explain why the passing A♭ creates tension and identify a D or F resolution in your practice."
      },
      {
        "title": "Learn Santana's rhythm and chord shapes",
        "ref": "Pages 1–2 · organ solo 36–43 and verses 44–66",
        "tempo": "60–80 BPM → 100 → 120",
        "learn": "The main harmony is minor: Dm/Dm7 (D F A, plus C), Gm (G B♭ D), and Am/Am7 (A C E, plus G). These belong to D natural minor. Some rhythm voicings introduce B natural (for example the upper note at high-E fret 7 in bar 39), which is the raised sixth relative to D natural minor and suggests a local Dorian/minor-sixth flavor. Avoid applying Dorian's B against Gm's B♭ indiscriminately.",
        "drill": "Play Dm as a small top-three-string voicing: G string fret 7, B fret 6, high E fret 5. Play the Gm triad G string fret 3, B fret 3, high E fret 3 (B♭ D G). Name their notes in string order. Practice a separate muted stroke by resting your fretting fingers lightly across the strings; X means a muted rhythmic attack, not a pitched note. Set a metronome and alternate a chord with muted strokes in an original pattern.",
        "apply": "Start with the chord stabs and muted rhythm in bars 36–43. Work through verse 1 (44–55) and verse 2 (56–66) in short loops; listen for the space between attacks and the chord changes. Clap the rhythm before trying to fret the chords.",
        "check": "Name Dm7, Gm and Am7 chord tones and play a verse-length rhythm section with a steady 4/4 beat, clear chord changes and controlled muted strokes."
      },
      {
        "title": "Play the second solo and return to the melody",
        "ref": "Pages 2–3 · pickup 67, Solo 2 bars 68–91, verse 3 and outro 92–111",
        "tempo": "50–75 BPM → recording tempo in small increments",
        "learn": "Solo 2 intensifies the same D-minor vocabulary with quicker legato runs, half- and full-step bends, and even a one-and-a-half-step bend. A 1½ marking means three semitones, not one fret. Longer vibrato and rests are as important as the quick passages. The outro returns to the opening's sustained melody.",
        "drill": "Practice the D minor pentatonic with varied rhythm: one note per beat, then three even notes per beat. On a comfortable string, sound a target three frets higher before attempting a 1½-step bend. Stay at the pitch you can comfortably control; use the unbent note if necessary. Practice isolated legato on two neighboring scale tones, then return to separate picking.",
        "apply": "Split the solo into 68–73, 74–78, 79–85 and 86–91. Choose just one group per session, using the score to isolate the difficult bends and short bursts. Learn the outro at 103–111 by returning to the skills from stage 1. Do not try to play the faster ending as a substitute for building this foundation.",
        "check": "Perform the intro, first solo, verse rhythm and outro at a comfortable consistent tempo. Play at least one learned group from Solo 2 in time with controlled pitch, and revisit the other groups as separate challenges."
      },
      {
        "title": "Bonus challenge: Gypsy Queen",
        "ref": "Pages 3–5 · bridge 112–114, ending 115–171",
        "tempo": "Bridge: start 45–60 BPM (printed 90); Gypsy Queen: 60–80 BPM (printed 140)",
        "learn": "This is a separate section within the supplied arrangement: a short 2/4 bridge, then a faster 4/4 Gypsy Queen. The D major voicing at 115 (D F♯ A) contrasts with Black Magic Woman's D minor (D F A). Later, bars 160–167 use a low-string A-minor-pentatonic riff region. The time and color change, so don't treat the entire medley as one unchanging scale.",
        "drill": "Hear the difference between D major and D minor by changing only F to F♯. Practice A minor pentatonic at fret 5 (A C D E G) on the low strings — the same pattern already studied in Falling Down. Practice short, even alternate-picking bursts with a metronome, leaving time to relax. If your guitar lacks fret 22, practice the high repeated-note technique lower on the neck before attempting the written pitch.",
        "apply": "First count the three short 2/4 bars. Learn the sustained chord section at 115–132, then take separate lead loops at 133–146. Treat the repeated high notes at 147–150 as an advanced picking exercise. Learn the lower riff at 160–167 last and work through the ending chords from the printed tab.",
        "check": "Optional advanced goal: distinguish the major/minor colors, maintain the correct meter through the bridge, and play the ending in small sections at a comfortable tempo without tension or lost beats."
      }
    ]
  },
{
  "key": "letitbe",
  "id": "coach-let-it-be",
  "title": "Let It Be",
  "artist": "The Beatles",
  "level": "Beginner · 2/5 for strumming; solo is intermediate+",
  "meter": "4/4 · chart ♩ = 72 · C major · no capo",
  "goal": "Your first acoustic song: relaxed, uninterrupted C-major chord changes. The supplied Pro PDF is the lead-guitar part; the accompaniment below is a simplified coaching arrangement, not a transcription of that track.",
  "source": "The Beatles – Let It Be – Pro.pdf, 2 pages. Verse 1 starts m. 5; chorus m. 13; bridge mm. 33–35; lead solo mm. 36–44, with later fills and outro on page 2. The early verse and chorus staves are blank because this is the lead part. Use the recording or a separate chord/rhythm chart for exact accompaniment timing.",
  "routine": "12–15 minutes: 3 minutes chord preparation, 5 minutes changes and pulse, 5 minutes playing with the recording. Start with the accompaniment; ignore lead notes until the core lesson is mastered.",
  "scales": [
    [
      "C major",
      "C D E F G A B",
      " · I, IV, V and vi are the core harmonic family.",
      0,
      "ion"
    ],
    [
      "C major triad",
      "C E G",
      " · I: home; listen for E, the major third.",
      0,
      "maj"
    ],
    [
      "A minor triad",
      "A C E",
      " · vi: shares C and E with C major.",
      9,
      "min"
    ],
    [
      "F major triad",
      "F A C",
      " · IV: an easy small F shape works on acoustic.",
      5,
      "maj"
    ],
    [
      "G major triad",
      "G B D",
      " · V: B pulls toward C.",
      7,
      "maj"
    ],
    [
      "C major pentatonic",
      "C D E G A",
      " · A useful starting color for lead phrases; follow the chord.",
      0,
      "Mp"
    ]
  ],
  "coreStages": 4,
  "stages": [
    {
      "title": "1. Four friendly chords",
      "ref": "Foundation · open-position chord family",
      "tempo": "50–60 BPM · one chord per four beats",
      "learn": "C, G, Am and F. Shape notation runs low E to high e; x means mute. Open C x32010, G 320003, Am x02210; small F xx3211 (two-string mini-barre), or F/C x33211.",
      "drill": "Pick each string individually, then gently strum. C ↔ Am: keep index on B1 and middle on D2; move ring finger. Practice C ↔ small F, then G ↔ C with relaxed fingers.",
      "apply": "The lead PDF has rests before the solo; do not interpret blank bars as a chord chart. Use these as your accompaniment vocabulary.",
      "check": "All four chord shapes ring clearly; perform eight steady C/Am and eight G/C changes without stopping."
    },
    {
      "title": "2. Keep the pulse during a change",
      "ref": "Original practice drill · C-major family",
      "tempo": "55 → 72 BPM",
      "learn": "I = C, IV = F, V = G, vi = Am. Use a small wrist motion; change during the last up-motion rather than interrupting time.",
      "drill": "Play a practice loop C–Am–F–G, one bar per chord. Start with four downstrokes; then count 1 & 2 & 3 & 4 & with down/up hand motion. Sound only the numbered beats first; add a light upstroke once stable.",
      "apply": "Listen to the first verse (m. 5) and chorus (m. 13). Identify the chord roots by ear; use a separate rhythm chart to place the actual changes.",
      "check": "Three uninterrupted rounds of your drill at 72 BPM, with clean first beats and no extra pause."
    },
    {
      "title": "3. Accompany the verse and chorus",
      "ref": "Page 1 · mm. 5–16",
      "tempo": "55 → 72 BPM",
      "learn": "Recognize the difference between the C-major verse and chorus by listening. When two changes fit a bar, allow two beats per chord. Reduce F to the mini-barre if needed.",
      "drill": "Practice the pairs C/G, Am/F and F/C in separate two-beat-change loops. Count through any rests; let the chord ring rather than filling all the space.",
      "apply": "Use mm. 5–12 and 13–16 as listening landmarks. Play your simplified chord accompaniment with a chord chart or by ear, not the lead notes printed on this page.",
      "check": "Accompany a verse and chorus at an easy tempo without losing the beat, then try the recording."
    },
    {
      "title": "4. Play musically from beginning to end",
      "ref": "Pages 1–2 · verse, chorus and outro landmarks",
      "tempo": "72 BPM target · slower if needed",
      "learn": "Support the song rather than overpower it: softer verses, slightly wider strums in the chorus, and gentle chord releases. Leave space around the solo.",
      "drill": "Practice quiet downstrokes, then add a light upstroke on an offbeat. Record yourself and compare the pulse and changes to the song.",
      "apply": "Follow the section landmarks in your PDF and the recording; keep strumming through the bridge/solo, using the rhythm chart for harmony.",
      "check": "Finish an uninterrupted simplified accompaniment with clear chord changes, steady time and dynamic contrast."
    },
    {
      "title": "Bonus. Learn the lead, one fragment at a time",
      "ref": "Page 1 · bridge mm. 33–35 and solo mm. 36–44; page 2 fills",
      "tempo": "35–50 BPM first · electric guitar easier",
      "learn": "The lead includes sliding shapes, hammer-ons, pull-offs and full-step bends. A full-step bend must sound two frets higher; check against that target pitch. C major pentatonic is a starting point, not every note in the solo.",
      "drill": "Play C major pentatonic ascending/descending; practice a single clean hammer-on and controlled bend separately. For bends, use supporting fingers and stay relaxed.",
      "apply": "Choose one short phrase from your own PDF, starting at m. 36, and slow it down. Skip wide bends on acoustic until comfortable.",
      "check": "Match the rhythm and pitch of one chosen two-bar fragment three times without excess tension."
    }
  ]
},
{
  "key": "unwell",
  "id": "coach-unwell",
  "title": "Unwell",
  "artist": "Matchbox Twenty",
  "level": "Beginner–intermediate · 2.5/5 chorus; 3.5/5 full tab",
  "meter": "4/4 · chart ♩ = 82 · A major · no capo",
  "goal": "Develop flowing open-string chord changes and rhythmic accuracy. Learn the chorus first; the high-position pre-chorus and bridge can wait.",
  "source": "Matchbox Twenty – Unwell – Pro.pdf, 3 pages. Intro mm. 1–8; verse begins m. 9 (this track is mostly silent there); high-position pre-chorus mm. 17–20; chorus mm. 21–28; verse 2 m. 29; chorus m. 41 and bridge mm. 49–56 on p. 2.",
  "routine": "15 minutes: 4 minutes open voicings, 5 minutes changing chords, 6 minutes playing the chorus. Build speed only after the open strings ring cleanly.",
  "scales": [
    [
      "A major",
      "A B C♯ D E F♯ G♯",
      " · A is the tonal home; learn the supporting chord family.",
      9,
      "ion"
    ],
    [
      "A sus2",
      "A B E",
      " · Open B replaces C♯ in the intro/chorus voicing.",
      9,
      "sus2"
    ],
    [
      "D sus2",
      "D E A",
      " · Open E replaces F♯; listen to the shared A and E.",
      2,
      "sus2"
    ],
    [
      "F♯ minor 7",
      "F♯ A C♯ E",
      " · vi7; the tab uses a more open voicing with B and omits C♯, adding an 11th color.",
      6,
      "m7"
    ],
    [
      "E major triad",
      "E G♯ B",
      " · V: G♯ leads back into A.",
      4,
      "maj"
    ],
    [
      "C♯ minor triad",
      "C♯ E G♯",
      " · iii: harmonic color in the pre-chorus.",
      1,
      "min"
    ]
  ],
  "coreStages": 4,
  "stages": [
    {
      "title": "1. Open strings and shared fingers",
      "ref": "Page 1 · mm. 1–4",
      "tempo": "50–60 BPM · four beats per shape",
      "learn": "The tab uses Asus2 (x02200), Dsus2 (xx0230), an open F♯-minor color (2x2200, F♯/E/A/B/E, no fifth) and E (022100). Keep the high E ringing; x = muted string. A chord with sus2 lacks a third.",
      "drill": "Start with regular A, D, F♯m or F♯m7, and E if unfamiliar. Compare A to Asus2 and D to Dsus2. For the F♯ shape, use your index for low E2 and other fingers on D2/G2; mute A with index edge. Don't force the stretch.",
      "apply": "Look at the single chord attacks in mm. 1–4. Compare the sound of those shapes to simpler A/D/F♯m/E alternatives.",
      "check": "Each chord sounds clean alone, and you can move between the first two at 60 BPM eight times."
    },
    {
      "title": "2. Chorus: steady acoustic groove",
      "ref": "Page 1 · mm. 21–28",
      "tempo": "50 → 82 BPM",
      "learn": "The chorus has eighth-note motion with smaller sixteenth-note groups and tied attacks. A tie means hold rather than re-strike. Simplify the strum before copying details.",
      "drill": "Use an original drill: Asus2 → Dsus2 → Asus2 → E, four beats per chord. Then practice the open F♯ shape into E separately. Let the hand swing down/up in eighths, even when you skip an attack.",
      "apply": "Apply your simple downstroke or eighth-note pulse to the actual chorus chords in your PDF. Read its bar-by-bar shapes; don't chase every printed strum yet.",
      "check": "Play the chorus twice at 60 BPM with correct chord starts, then increase toward 82."
    },
    {
      "title": "3. From verse into chorus",
      "ref": "Page 1 · mm. 9–28; page 2 mm. 29–48",
      "tempo": "50–70 BPM",
      "learn": "The first verse is mostly blank on this guitar part; the next verse uses less dense chords. The pre-chorus uses upper voicings over C♯m, F♯m, A and E harmony. Let the vocal space breathe.",
      "drill": "Try C♯m x46654 or the small high-three-string version xxx654 (C♯ E G♯; play only the top three strings), and F♯m xx4222; practice changing from each into E. You may omit the first verse's printed rests or play quiet simplified accompaniment using a separate chord chart.",
      "apply": "Listen through mm. 9–20 and enter the chorus at m. 21 exactly on time; compare second verse and chorus on p. 2.",
      "check": "Enter the chorus at the right time three times, maintaining pulse even during sparse sections."
    },
    {
      "title": "4. Bridge and whole-song accompaniment",
      "ref": "Page 2 · mm. 49–56, then m. 57 onward",
      "tempo": "60 → 82 BPM",
      "learn": "The bridge alternates Dsus2 and a fuller F♯m barre shape, then E. The change from open to closed shape is the physical challenge.",
      "drill": "Practice Dsus2 ↔ small F♯m xx4222: slow release, place fingertips, then squeeze only as much as necessary. Add light eighth-note strums. Use your own tab for the exact bridge.",
      "apply": "Play the bridge into the final chorus. Keep your simplified strumming throughout and follow the recording's section order.",
      "check": "Complete the bridge and chorus at 82 BPM with no stopped beats; then do a whole-song accompaniment pass."
    },
    {
      "title": "Bonus. Match the upper-voicing tab",
      "ref": "Page 1 · mm. 17–20; page 2 mm. 35–40",
      "tempo": "40–60 BPM",
      "learn": "These high-position chords and small arpeggios are a texture change, not a prerequisite to strumming the song. Learn the chord tone names before attempting quick travel up the neck.",
      "drill": "Find C♯, F♯, A and E roots on the fretboard; then pick a three-note chord shape in the same region. Practice moving without gripping.",
      "apply": "Isolate one chord from mm. 17–20 at a time; connect only two attacks before trying the complete phrase. Follow the PDF, including ties and rests.",
      "check": "Play the four pre-chorus bars slowly from the source with clean voicing changes and accurate rhythm."
    }
  ]
},
{
  "key": "holdmyhand",
  "id": "coach-hold-my-hand",
  "title": "Hold My Hand",
  "artist": "Hootie & the Blowfish",
  "level": "Intermediate · 3/5 no capo; easier with capo 2",
  "meter": "4/4 · chart ♩ = 82 intro, 87 pre-chorus · B major",
  "goal": "Train the relaxed pop-rock groove, muted strums and barre-chord changes. Standard tuning without a capo is the main path. Optional capo 2 lets you use A/D/E shapes while sounding B/E/F♯.",
  "source": "Hootie the Blowfish – Hold My Hand – Pro.pdf, 4 pages. Intro mm. 1–4 and verse mm. 5–12 repeatedly use B and E; pre-chorus starts m. 13 (F♯ enters); chorus m. 29 (p. 2); solo backing m. 61 and outro m. 85 (p. 3). The notation is a rhythm part with frequent x-muted strums.",
  "routine": "15 minutes: 5 minutes shapes, 5 minutes mute and groove, 5 minutes verse/chorus. If barre chords tire your hand, use the small shapes instead. Optional capo 2 is an alternative, not a tuning change.",
  "scales": [
    [
      "B major",
      "B C♯ D♯ E F♯ G♯ A♯",
      " · I = B, IV = E, V = F♯. Same relationships as A/D/E or C/F/G.",
      11,
      "ion"
    ],
    [
      "B major triad",
      "B D♯ F♯",
      " · I; use the small B shape or A-shape barre.",
      11,
      "maj"
    ],
    [
      "E major triad",
      "E G♯ B",
      " · IV; B is the common tone with the tonic.",
      4,
      "maj"
    ],
    [
      "F♯ major triad",
      "F♯ A♯ C♯",
      " · V; learn the compact voicing first.",
      6,
      "maj"
    ]
  ],
  "coreStages": 4,
  "stages": [
    {
      "title": "1. Learn the three-chord family",
      "ref": "Page 1 · mm. 1–4 and 13–16",
      "tempo": "50–60 BPM",
      "learn": "Start with compact shapes: B xx4442, E xx2100 (or full open E 022100), F♯ xx4322. Full B x24442 and F♯ 244322 are later upgrades. Capo 2 alternative: use A, D, E relative to capo.",
      "drill": "Sound each string, then practice B ↔ E, E ↔ F♯ and F♯ ↔ B at one change every four clicks. Try holding the fret-2 index mini-barre on the top two strings between B and F♯.",
      "apply": "Compare the printed B/E verse shapes and F♯ in the pre-chorus. Use small shapes as a deliberate acoustic simplification; no capo needed.",
      "check": "Eight clean changes of each pair at 60 BPM; no wrist pain or unwanted low strings."
    },
    {
      "title": "2. Add the groove and muted attack",
      "ref": "Page 1 · intro mm. 1–4 and verse mm. 5–12",
      "tempo": "55 → 82 BPM",
      "learn": "An x is a percussive muted attack. Release pressure on fretted strings; keep contact. On open strings, lightly touch them to mute. Keep wrist movement smooth; a mute is not a stopped strumming hand.",
      "drill": "On one shape, count 1 & 2 & 3 & 4 &. Play downstrokes on beats 1 and 3, gentle muted attacks on 2 and 4, with silent up-motion. Add a light upstroke when steady. Then practice B/E every two beats.",
      "apply": "Use the PDF's intro or verse. Begin with the chord changes only, then add a few printed x attacks. Copy the exact busy pattern only when ready.",
      "check": "Play eight measures with clean chord starts and clearly percussive muted attacks without losing the beat."
    },
    {
      "title": "3. Pre-chorus and chorus",
      "ref": "Page 1 · mm. 13–16; page 2 mm. 29–36",
      "tempo": "60 → 87 BPM",
      "learn": "The V chord F♯ creates tension before resolving back to B. The chorus has quicker changes and sustained chords. A held chord should keep sounding while your hand keeps time.",
      "drill": "Practice F♯/E/B with one bar per shape; then shorten to two beats each. Accent beats 2 and 4 softly. Lift pressure on muted hits, not the entire hand.",
      "apply": "Follow the chord starts in the printed pre-chorus and chorus; keep the longer held E chord ringing where written in mm. 35–36.",
      "check": "Play these two sections through with clean changes and no rushing, first slowed and then near chart tempo."
    },
    {
      "title": "4. Play along from start to finish",
      "ref": "Pages 1–4 · intro, verses, choruses, solo backing, outro",
      "tempo": "82–87 BPM · follow chart tempo shifts",
      "learn": "This is a rhythm guitar track even where the section is labelled Solo. Keep the groove simple; contrast the quieter verse with a stronger chorus.",
      "drill": "Alternate four clean downstrokes and your light eighth-note groove. Take a short break if barre grip fatigues. Use the compact voicings consistently before adding full ones.",
      "apply": "Play with the recording and your tab; keep accompanying during the solo backing on p. 3.",
      "check": "Complete one uninterrupted accompaniment with steady timing and clean muted strokes."
    },
    {
      "title": "Bonus. Full barres and printed rhythm",
      "ref": "Page 1 · mm. 1–4, 13–16; page 2 chorus",
      "tempo": "50–87 BPM",
      "learn": "Build the A-shape B and E-shape F♯ barre chords with fingertip precision, then use short sixteenth-note groupings and controlled rests.",
      "drill": "Hold each full shape for two seconds, release and recover. Practice slow changes with only the strings you can sound cleanly. Count 1 e & a before attempting sixteenths.",
      "apply": "Use the printed chord grips and rhythms in short sections, never forcing endurance to keep up.",
      "check": "Clean full-shape changes and one printed four-bar rhythm fragment three times."
    }
  ]
},
{
  "key": "inmylife",
  "id": "coach-in-my-life",
  "title": "In My Life",
  "artist": "The Beatles",
  "level": "Intermediate · 3.5/5; simplified open shapes approachable",
  "meter": "4/4 · chart ♩ = 103, brief 2/4 near ending · A major · no capo",
  "goal": "Learn major-to-minor chord color, bass-led accompaniment and flowing changes. Study the open-position acoustic arrangement first; add the tab’s higher grips later.",
  "source": "The Beatles – In My Life – Pro.pdf, 2 pages. Intro mm. 1–4, verse mm. 5–12, chorus mm. 13–20 (p. 1). Solo section mm. 39–46 shows this accompaniment track, followed by chorus m. 47 and outro m. 55 (p. 2); m. 58 is 2/4 before returning to 4/4.",
  "routine": "15–18 minutes: 5 minutes chord pairs and D-to-Dm comparison; 5 minutes verse; 5 minutes chorus and play-along. Keep quarter notes until the changes are easy.",
  "scales": [
    [
      "A major",
      "A B C♯ D E F♯ G♯",
      " · I, IV, V, vi; compare chromatic notes outside this scale.",
      9,
      "ion"
    ],
    [
      "D major triad",
      "D F♯ A",
      " · IV: the F♯ is its major third.",
      2,
      "maj"
    ],
    [
      "D minor triad",
      "D F A",
      " · Borrowed iv: only the third moves F♯ → F, making a bittersweet sound.",
      2,
      "min"
    ],
    [
      "F♯ minor triad",
      "F♯ A C♯",
      " · vi: relative minor harmony.",
      6,
      "min"
    ],
    [
      "G major triad",
      "G B D",
      " · Borrowed ♭VII in the chorus; G natural is outside A major.",
      7,
      "maj"
    ],
    [
      "A major triad",
      "A C♯ E",
      " · I: your resolution point.",
      9,
      "maj"
    ]
  ],
  "coreStages": 4,
  "stages": [
    {
      "title": "1. Map the open shapes",
      "ref": "Page 1 · mm. 1–12",
      "tempo": "50–65 BPM",
      "learn": "A x02220, E 022100, D xx0232, Dm xx0231, small F♯m xx4222. The printed track uses A and D higher on the neck too, but these are equivalent simpler voicings.",
      "drill": "Alternate A/E eight times. Then D/Dm: keep ring on B3, move the top E string from fret 2 to fret 1 with the required refingering; keep G2. Hear F♯ become F. Pick chord tones separately.",
      "apply": "Play the opening A/E harmony from mm. 1–4 and locate the D/Dm contrast in m. 7 and again m. 11.",
      "check": "Eight A/E and D/Dm changes at 60 BPM with an audible, clean third change."
    },
    {
      "title": "2. Verse: bass-to-strum movement",
      "ref": "Page 1 · mm. 5–12",
      "tempo": "55 → 85 BPM",
      "learn": "The printed rhythm guitar has bass notes, chord attacks and lighter arpeggios. First play simplified strums; F♯m is a small closed shape that needs care.",
      "drill": "On A and E practice a bass-root downstroke on 1 followed by a gentle chord on beats 2, 3, 4. Practice F♯m ↔ D and Dm ↔ A with two beats per shape.",
      "apply": "Use your chart to follow the verse harmony, substituting the open chord shapes where the tab uses higher-position grips. Add bass notes only after the changes are smooth.",
      "check": "Play mm. 5–12 accompaniment twice at 80 BPM without pausing when D changes quality."
    },
    {
      "title": "3. Chorus: borrowed colors",
      "ref": "Page 1 · mm. 13–20",
      "tempo": "60 → 90 BPM",
      "learn": "Notice F♯m, D/A, G and A in the chart. G is ♭VII in A major, another borrowed color. The later B-root power grip has no third; don't assume it is B minor from the tab alone.",
      "drill": "Practice G ↔ A and F♯m ↔ D. Use a compact B5 x244xx for the printed B-root figure; practice moving B5 into D. Listen for the change from G natural to G♯ elsewhere.",
      "apply": "Play the chorus from your PDF at a steady pulse: simplify repeated eighth-note attacks and let chords ring where needed.",
      "check": "Play the chorus and return to the next section without losing time."
    },
    {
      "title": "4. Accompany with dynamics and a clean ending",
      "ref": "Pages 1–2 · entire song",
      "tempo": "75 → 103 BPM",
      "learn": "Treat the solo label as accompaniment, not the keyboard solo. Preserve the short two-beat measure near the ending; don't add two extra beats.",
      "drill": "Rehearse lighter verse strumming and stronger chorus; count four beats in regular measures, then two in m. 58. Practice the ending slowly using the source.",
      "apply": "Follow the entire arrangement, keeping open shapes and the original rhythm only where manageable.",
      "check": "One uninterrupted simplified play-along with the ending counted correctly at a comfortable tempo; work gradually toward 103."
    },
    {
      "title": "Bonus. Move the shapes up the neck",
      "ref": "Page 1 · mm. 5–12; page 2 mm. 39–46",
      "tempo": "45–65 BPM",
      "learn": "The tab moves from open shapes into upper-position A, D and Dm grips and small bass fills. Identify the roots and thirds before changing position.",
      "drill": "Find A at low E5 and D at A5. Practice a single high A grip, then the D-to-Dm change and release your hand between attempts.",
      "apply": "Work from the source in two-bar snippets, gradually incorporating the bass notes and specific rhythms.",
      "check": "Play one selected two-bar high-position excerpt with clear chord tones and bass attacks three times."
    }
  ]
},
{
  "key": "beautifulmess",
  "id": "coach-beautiful-mess",
  "title": "A Beautiful Mess",
  "artist": "Jason Mraz",
  "level": "Challenging · 4.5/5 full arrangement; core is simplified",
  "meter": "6/8 · chart ♩ = 60 at opening (swing indicated), later tempo/meter changes · E major · no capo",
  "goal": "Start with a small, beautiful 6/8 acoustic accompaniment rather than the exact extended-chord and picking part. Revisit the original arrangement after mastering the other four lessons.",
  "source": "Jason Mraz – A Beautiful Mess – Pro.pdf, 4 pages. Opening mm. 1–9 introduces partial G♯m7/F♯m7 and ringing upper A/B voicings; verse m. 10, pre-chorus m. 22, chorus m. 30 (p. 1); interlude m. 42 (p. 2), bridge m. 74 and final chorus m. 90 (p. 3). The ending changes tempo and briefly meter; follow the score, not a single fixed click.",
  "routine": "10 minutes at first, after your easier songs: 3 minutes counting six, 3 minutes compact chord changes, 4 minutes one slow phrase. Full voicings and interlude are optional stretch work, not expected today.",
  "scales": [
    [
      "E major",
      "E F♯ G♯ A B C♯ D♯",
      " · Tonal family; E is home. The actual part colors these chords with sevenths and open strings.",
      4,
      "ion"
    ],
    [
      "G♯ minor 7",
      "G♯ B D♯ F♯",
      " · iii7; the high grips feature these chord tones.",
      8,
      "m7"
    ],
    [
      "F♯ minor 7",
      "F♯ A C♯ E",
      " · ii7; a mellow minor-seventh sound.",
      6,
      "m7"
    ],
    [
      "A add9",
      "A C♯ E B",
      " · IV color; open B and E ring against the movable A voicing.",
      9,
      "add9"
    ],
    [
      "B major triad",
      "B D♯ F♯",
      " · V: later open strings add color beyond the triad.",
      11,
      "maj"
    ]
  ],
  "coreStages": 3,
  "stages": [
    {
      "title": "1. Feel two groups of three",
      "ref": "Foundation · page 1 mm. 1–9",
      "tempo": "40–50 dotted-quarter beats per minute for drill; not the printed quarter-note marking",
      "learn": "6/8 has six eighth notes grouped 1-2-3, 4-5-6. Feel two big pulses. In a steady 6/8 drill, set the click to each dotted quarter and count three subdivisions between clicks.",
      "drill": "On muted strings, make six small strokes; accent 1 and 4. On open E, play a soft bass note on 1 and light strum on 4. Use free wrist movement; no fingerpicking yet.",
      "apply": "Listen to the intro and tap the two larger pulses. The chart's tempo marking uses a quarter note; this drill uses a dotted-quarter click intentionally, separate from the original swing feel.",
      "check": "Count and play eight bars without losing the two-group feel."
    },
    {
      "title": "2. Compact accompaniment chords",
      "ref": "Page 1 · intro and verse mm. 2–21",
      "tempo": "40–50 dotted-quarter BPM",
      "learn": "Use E 022100, small G♯m xx6444, small F♯m xx4222, A x02220, B xx4442. These are triad simplifications, not the full tab. Add F♯m7 with xx2222 when comfortable (E/A/C♯/F♯).",
      "drill": "Practice E ↔ A first, then G♯m ↔ F♯m and B ↔ E. Use a tiny barre if it is comfortable. One chord per six counts; then practice two chords per measure, three counts each.",
      "apply": "Read the chord changes from the verse in your own tab, leaving out syncopated embellishments. Use the simpler grips and sustain notes instead of copying the picking. If a shape is too strenuous, play only its root and fifth.",
      "check": "Play each pair cleanly eight times while counting six. No strain; don't rush the high-to-low changes."
    },
    {
      "title": "3. A simplified verse and chorus",
      "ref": "Page 1 · verse m. 10 and chorus m. 30; page 2 mm. 33–41",
      "tempo": "40–50 dotted-quarter BPM · slow recording as needed",
      "learn": "The arrangement blends E, G♯m7, F♯m7 and A/B harmonic colors. Simplify extensions to triads. In the chorus's later bars the F♯ dominant color can be simplified to F♯ major xx4322; hear the A♯ against earlier A natural.",
      "drill": "Play bass on 1 and a gentle downstroke on 4; then optionally strum on 1 and 4. Practice a single quick A/B change with three counts each. Prioritize the compound pulse over exact embellishment.",
      "apply": "Use the PDF section starts as landmarks and choose a short verse or chorus segment. Follow its harmony, substituting compact shapes. No need to tackle the interlude or ending yet.",
      "check": "Accompany one verse or chorus at a slow tempo through its transitions. Complete core before attempting the bonus."
    },
    {
      "title": "Bonus. Ringing voicings and exact picking",
      "ref": "Pages 1–3 · mm. 22–29, 42–45, 82–89",
      "tempo": "Start at half-speed with the source; count subdivisions",
      "learn": "The printed voicings mix fretted bass and open treble strings. Aadd9 and B with open E make color tones, while the 2nd/4th-fret shapes introduce minor sevenths. 'Let ring' means sustain the notes; P.M. means palm mute. Slides need clean release.",
      "drill": "Practice an Aadd9 x02420 or the high shape from the score; pick its strings one at a time. Compare G♯m7 and F♯m7 chord tones. Practice switching between similar high-position shapes while letting open strings sustain.",
      "apply": "Pick two bars of the pre-chorus or interlude from your own PDF, slowly and with correct note lengths; later follow the changing meter and tempo near the ending. Do not attempt the whole arrangement until the earlier four songs feel secure.",
      "check": "Three clean passes of your chosen two bars, with steady subdivisions and controlled ringing notes."
    }
  ]
},
{
  "key": "lethercry",
  "id": "coach-let-her-cry",
  "title": "Let Her Cry",
  "artist": "Hootie & the Blowfish",
  "level": "Beginner · 2/5 simplified; 3/5 exact strumming",
  "meter": "4/4 · chart ♩ = 71 · G major · no capo",
  "goal": "One of your best acoustic strumming songs: build smooth open-chord changes, especially the anchored G to Cadd9 change, and add gentle syncopation only after the pulse is steady. No barre chords necessary.",
  "source": "Hootie the Blowfish – Let Her Cry – Pro.pdf, 3 pages. Verse 1 mm. 1–16; chorus mm. 17–24, with the quicker changes in m. 20; solo 1 backing mm. 25–28 (pp. 1–2). Verse 2 m. 29, chorus m. 37, solo 2 backing m. 45 (p. 2). Break m. 61, verse 3 m. 65, choruses m. 73 and m. 81, held ending mm. 87–89 (p. 3). This is a rhythm-guitar track, including accompaniment under the solos, not the lead solo transcription.",
  "routine": "15 minutes: 3 minutes G major and chord tones; 4 minutes anchored changes; 5 minutes verse/chorus; 3 minutes play with the recording. Use a light pick and a relaxed wrist. Start at a slow click; keep the original busy attacks as a bonus.",
  "scales": [
    [
      "G major",
      "G A B C D E F♯",
      " · I, IV, V and vi; the same major-key relationships you are practicing in C and A.",
      7,
      "ion"
    ],
    [
      "G major triad",
      "G B D",
      " · I: home; the two high strings in 320033 are D and G.",
      7,
      "maj"
    ],
    [
      "C add9",
      "C E G D",
      " · IV(add9): keep the C major third E and add D for a ringing color.",
      0,
      "add9"
    ],
    [
      "D major triad",
      "D F♯ A",
      " · V: F♯ pulls up to G.",
      2,
      "maj"
    ],
    [
      "E minor triad",
      "E G B",
      " · vi: relative minor; all three notes belong to G major.",
      4,
      "min"
    ]
  ],
  "coreStages": 4,
  "stages": [
    {
      "title": "1. Learn four open chords",
      "ref": "Page 1 · mm. 1–16, 20",
      "tempo": "45–55 BPM · four beats per shape",
      "learn": "Shapes low E to high e: G 320033, Cadd9 x32033, D xx0232, Em 022000; x = mute. Finger G with middle on low E3, index on A2, ring on B3, pinky on high e3. Cadd9 is nearly the same shape: middle moves to A3 and index to D2; keep ring and pinky planted. Ring finger B3 can stay as a pivot when changing to D.",
      "drill": "Pick each string for clarity; lightly strum. Alternate G/Cadd9 eight times, then G/D and Em/G. Hold each chord for four clicks. For D, start at the open D string; for Cadd9, start at A. Avoid accidentally sounding low E on either.",
      "apply": "Find these grips in the opening verse and m. 20 of your own PDF. Hear the shared high D and G on G and Cadd9.",
      "check": "Eight clean changes of each pair with a clearly ringing first beat and no pause."
    },
    {
      "title": "2. Verse: keep a relaxed pulse",
      "ref": "Page 1 · mm. 1–16",
      "tempo": "50 → 71 BPM",
      "learn": "The printed rhythm has dotted eighths, sixteenths, and occasional ties. You do not need these on day one. Count four main beats and keep the wrists moving during the gaps.",
      "drill": "Original exercise: G for four beats, D for four, G for four, Cadd9 for four. Start with downstrokes on each beat. Add gentle eighth-note upstrokes after the changes are comfortable. Count aloud 1 & 2 & 3 & 4 &.",
      "apply": "Follow the actual verse chord placements in your tab. In m. 3, let the tied chord sustain rather than striking it again. Keep the accompaniment light even while changing.",
      "check": "Play the verse slowly with no extra beat at changes, then comfortably work up to chart tempo."
    },
    {
      "title": "3. Chorus: faster open-chord transitions",
      "ref": "Page 1 · mm. 17–24; page 2 mm. 37–44",
      "tempo": "45 → 71 BPM",
      "learn": "Em adds the relative-minor color. The printed chorus turnaround at m. 20, and later m. 40, includes faster Em, G and D movement. Practice the mechanics separately before adding the detailed rhythm.",
      "drill": "Two-beat practice drill: Em to G, G to D, D to G; then G to Cadd9. Focus on a clean first attack on the new chord. Lightly accent beats 2 and 4; keep your fretting fingers close to the strings.",
      "apply": "Read the chorus directly from the PDF. Play m. 20 as a separate slow-loop challenge, then connect to the surrounding measures. Repeat with simplified strums before matching the exact pattern.",
      "check": "Three passes of the chorus with the right chords, quicker changes in time and an uninterrupted pulse."
    },
    {
      "title": "4. Dynamics and full-song accompaniment",
      "ref": "Pages 1–3 · complete rhythm part",
      "tempo": "60 → 71 BPM",
      "learn": "Think of yourself as the rhythm guitarist in a band. Softer attacks under the vocal, a slightly bigger chorus, and space when chords are held. The two labelled solo sections are still your rhythm part.",
      "drill": "Record a quiet verse and a fuller chorus. Listen for consistent time, clean bass strings and changes without gaps. Rehearse the held D, Cadd9, and G ending from the chart, counting the complete bars.",
      "apply": "Follow the recording and section landmarks including solo backing, break and third verse. On page 3, allow the held ending to ring naturally.",
      "check": "Complete a simplified full-song accompaniment at a comfortable tempo, aiming for the printed 71 BPM; no stops, clean changes and audible dynamic contrast."
    },
    {
      "title": "Bonus. Match the detailed strumming and embellishments",
      "ref": "Page 1 · mm. 1–4, 20; page 3 m. 62 and final choruses",
      "tempo": "40 → 71 BPM",
      "learn": "The dotted rhythms and clusters of sixteenths mean attacks do not always fall on the numbered beats. Count 1 e & a, 2 e & a, 3 e & a, 4 e & a. A dotted eighth spans three sixteenth subdivisions. The brief Dsus4 sound in m. 62 comes from raising the high F♯ to G (add pinky at e3 while holding D).",
      "drill": "On muted strings, accent the numbered beats while counting sixteenths. Then add a few light offbeat strokes. Practice a gentle D-to-Dsus4-to-D embellishment as an independent exercise; keep the ring on B3.",
      "apply": "Select one measure from the PDF and read its rhythmic notation; loop slowly, then connect the next measure. Work on the quick chord changes separately from the printed strumming. Approach the m. 62 embellishment only after clean D changes.",
      "check": "Exactly match the chosen two-bar printed rhythm three times at a relaxed tempo, then bring it toward 71 BPM."
    }
  ]
}
];
const normalizedSong=s=>String(s||'').trim().toLowerCase();
const normalizedArtist=s=>{const a=normalizedSong(s);return ({'beatles':'the beatles','hootie':'hootie & the blowfish','hootie and the blowfish':'hootie & the blowfish','hootie  the blowfish':'hootie & the blowfish','matchbox 20':'matchbox twenty','matchbox20':'matchbox twenty'})[a]||a};
const guideFor=s=>s&&COACH_GUIDES.find(g=>normalizedSong(s.title)===normalizedSong(g.title)&&(!normalizedArtist(s.artist)||normalizedArtist(s.artist)===normalizedArtist(g.artist)));
const newGuidedSong=g=>({id:g.id,title:g.title,artist:g.artist,starter:g.key==='muse'?'muse':null,notes:'',practicePlan:'',excerpts:[],coachProgress:[]});
const cleanCoachProgress=(p,g)=>Array.from({length:g?.stages.length||0},(_,i)=>Math.min(3,Math.max(0,Math.floor(Number(p?.[i])||0))));
const stageProgress=s=>cleanCoachProgress(s.coachProgress,guideFor(s));
const coreCount=g=>g.coreStages||g.stages.length;
const coreDone=(s,g)=>stageProgress(s).slice(0,coreCount(g)).filter(n=>n===3).length;
// v1 seeded Muse/Bon Jovi; v2 added Santana; v3 added five acoustic songs; v4 adds Let Her Cry, without restoring previously deleted songs.
const guideVersion=g=>g.key==='muse'||g.key==='bon'?1:g.key==='santana'?2:g.key==='lethercry'?4:3;
function seedGuides(state){
 const version=state.coachSeededVersion??(state.coachSeeded?1:0);
 if(version>=4)return false;
 for(const g of COACH_GUIDES){
  if(guideVersion(g)<=version)continue;
  if(!state.songs.some(s=>guideFor(s)===g)&&state.songs.length<200)state.songs.push(newGuidedSong(g));
 }
 state.coachSeeded=true;state.coachSeededVersion=4;
 return true;
}
let state={v:1,tracks:{},songs:COACH_GUIDES.map(newGuidedSong),coachSeeded:true,coachSeededVersion:4};
function cleaned(x){
 const ret={v:1,tracks:{},songs:[],coachSeeded:x?.coachSeeded===true,coachSeededVersion:[1,2,3,4].includes(x?.coachSeededVersion)?x.coachSeededVersion:x?.coachSeeded===true?1:0};if(!x||typeof x!=='object')return ret;
 for(const inst of ['gtr','uke','bari']){
  const a=x.tracks?.[inst];if(!a||typeof a!=='object')continue;
  ret.tracks[inst]={cur:getLesson(a.cur)?a.cur:all[0].id,records:{}};
  for(const l of all){const r=a.records?.[l.id];if(r&&typeof r==='object'){
    const passes=Math.max(0,Math.min(2,Math.floor(+r.passes||0))),attempts=Math.max(0,Math.min(100000,Math.floor(+r.attempts||0)));
    ret.tracks[inst].records[l.id]={guided:!!r.guided,passes,attempts,mastered:passes===2&&typeof r.mastered==='string'?r.mastered.slice(0,40):null};
  }}
 }
 const str=(s,n)=>String(typeof s==='string'?s:'').slice(0,n);
 if(Array.isArray(x.songs))ret.songs=x.songs.slice(0,200).filter(s=>s&&typeof s.id==='string'&&typeof s.title==='string'&&s.title.trim()).map(s=>({id:str(s.id,80),title:str(s.title,120),artist:str(s.artist,120),coachProgress:cleanCoachProgress(s.coachProgress,guideFor(s)),starter:s.starter==='muse'?'muse':null,notes:str(s.notes,8000),practicePlan:str(s.practicePlan,16000),excerpts:(Array.isArray(s.excerpts)?s.excerpts:[]).slice(0,50).filter(e=>e&&typeof e.id==='string'&&typeof e.text==='string').map(e=>({id:str(e.id,80),label:str(e.label,120),text:str(e.text,20000),comment:str(e.comment,3000),home:typeof e.home==='string'&&/^(auto|[0-9]{1,2}:(maj|min))$/.test(e.home)?e.home:'auto',saved:str(e.saved,40),attachments:(Array.isArray(e.attachments)?e.attachments:[]).slice(0,30).filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string'&&/^[-a-z0-9]+$/i.test(f.id)).map(f=>({id:str(f.id,80),name:str(f.name,240),type:str(f.type,100),size:Math.max(0,Math.min(25*1024*1024,+f.size||0)),scaleReport:f.scaleReport&&Array.isArray(f.scaleReport.counts)&&f.scaleReport.counts.length===12?{counts:f.scaleReport.counts.map(n=>Math.max(0,Math.min(100000,Math.floor(+n||0)))),read:Math.max(0,Math.min(30,+f.scaleReport.read||0)),total:Math.max(0,Math.min(10000,+f.scaleReport.total||0)),tuning:str(f.scaleReport.tuning,20),shift:Math.max(-1,Math.min(12,+f.scaleReport.shift||0))}:null}))}))}));
 return ret;
}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved){state=cleaned(saved);if(seedGuides(state))localStorage.setItem(KEY,JSON.stringify(state))}}catch(e){}
let A,view='path',lessonId=null,phase='learn',run=null,notice='',activeSong=null,draft=null,pending=null,scanToken=0,scanBusy=false,saving=false,scanMsg='',libraryPrefill='',librarySource=null,lastInstrument=null,mic=null,micNonce=0,micMessage='',demoTimers=[];
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
// The actual source files live in IndexedDB. The normal study backup is metadata/text only.
const FILE_DB='fbstudio-beta-source-files-v1',FILE_STORE='files',MAX_FILE=25*1024*1024,MAX_ATTACH=30;
let dbPromise=null, previewUrl=null;
function fileDb(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(new Error('Local file storage is not available in this browser.'));return}
  const req=indexedDB.open(FILE_DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(FILE_STORE))req.result.createObjectStore(FILE_STORE,{keyPath:'id'})};
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();dbPromise=null};resolve(db)};
  req.onerror=()=>reject(req.error||new Error('Could not open local file storage.'));
  req.onblocked=()=>reject(new Error('Close other app tabs and try saving again.'));
 }).catch(e=>{dbPromise=null;throw e});
 return dbPromise;
}
async function fileWrite(records,remove=[]){
 if(!records.length&&!remove.length)return;
 const db=await fileDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(FILE_STORE,'readwrite'),store=tx.objectStore(FILE_STORE);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('Local file storage failed.'));tx.onabort=()=>reject(tx.error||new Error('Local file storage was interrupted.'));
  try{records.forEach(r=>store.put(r));remove.forEach(id=>store.delete(id))}catch(e){try{tx.abort()}catch(_){}reject(e)}
 });
}
async function fileRead(id){
 const db=await fileDb();
 return new Promise((resolve,reject)=>{const req=db.transaction(FILE_STORE,'readonly').objectStore(FILE_STORE).get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error||new Error('Could not open the saved file.'))});
}
function fileType(f){
 if(StudioScreenshot.isPDF(f))return 'application/pdf';
 const t=String(f?.type||'').toLowerCase();
 return /^image\/(?:png|jpeg|jpg|webp|gif|avif|bmp|heic|heif|tiff)$/.test(t)?t:'';
}
function fileSize(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function attachmentsHtml(files=[],editing=false){
 if(!files.length)return '';
 return '<div class="ss-attachments"><h4>Original files</h4>'+files.map(f=>{
  const added=editing&&draft?.newFiles?.has(f.id),label=f.type==='application/pdf'?'PDF':'Image';
  return '<div class="ss-file-row"><div><strong>'+esc(f.name)+'</strong><small>'+label+' · '+fileSize(f.size)+(added?' · Ready to save':' · Library attachment')+'</small></div><div class="ss-actions">'+btn('view-file','View '+label,'','data-id="'+esc(f.id)+'"')+(!editing&&f.type==='application/pdf'?btn('scale-map','Scale colors','','data-id="'+esc(f.id)+'"'):'')+(editing?btn('use-file','Use for theory','','data-id="'+esc(f.id)+'"')+btn('remove-file','Remove','warn','data-id="'+esc(f.id)+'"'):'')+'</div></div>';
 }).join('')+'</div>';
}
function closePreview(){
 const el=$('ss-file-dialog');if(el){if(el.open)el.close();el.remove()}
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
}
async function showFile(id,opts={}){
 const s=opts.song||song(activeSong),meta=(!opts.song?draft?.attachments?.find(f=>f.id===id):null)||s?.excerpts.flatMap(e=>e.attachments||[]).find(f=>f.id===id);
 if(!meta)return;
 try{
  const staged=!opts.song&&draft?.newFiles?.get(id);
  const record=staged?{blob:staged}:await fileRead(id);
  if(!record?.blob){throw Error('The original file is not on this device. Reattach the PDF or image to restore it.');}
  const safeType=meta.type==='application/pdf'?'application/pdf':fileType({type:meta.type});
  if(!safeType)throw new Error('This saved file type cannot be previewed.');
  closePreview();previewUrl=URL.createObjectURL(new Blob([record.blob],{type:safeType}));
  const pageLink=previewUrl+(safeType==='application/pdf'&&Number.isInteger(opts.page)&&opts.page>0?'#page='+opts.page:'');
  const dialog=document.createElement('dialog');dialog.id='ss-file-dialog';dialog.className='ss-file-dialog';
  dialog.innerHTML='<header><div><b>'+esc(meta.name)+'</b><small>Original '+(safeType==='application/pdf'?'PDF':'image')+' · '+fileSize(meta.size)+'</small></div><button class="ss-btn" type="button" id="ss-file-close">Close</button></header><div class="ss-file-links"><a class="ss-btn primary" href="'+esc(pageLink)+'" target="_blank" rel="noopener">Open original</a><a class="ss-btn" href="'+esc(previewUrl)+'" download="'+esc(meta.name)+'">Download file</a></div>'+(safeType==='application/pdf'?'<iframe title="Original PDF preview" src="'+esc(pageLink)+'"></iframe><p class="ss-muted">If the embedded preview is blank, tap Open original or Download file.</p>':'<img src="'+esc(previewUrl)+'" alt="'+esc(meta.name)+'">');
  document.body.append(dialog);dialog.querySelector('#ss-file-close').onclick=closePreview;dialog.addEventListener('cancel',e=>{e.preventDefault();closePreview()});
  dialog.showModal();
 }catch(e){const msg=e?.message||'Could not open the original file.';if(opts.onError)opts.onError(msg);else{notice=msg;render()}}
}
async function openScaleMap(id,opts={}){
 const s=opts.song||song(activeSong),e=s?.excerpts.find(e=>e.attachments?.some(f=>f.id===id)),meta=e?.attachments?.find(f=>f.id===id);
 if(!meta||meta.type!=='application/pdf')return;
 try{
  const record=await fileRead(id);if(!record?.blob)throw Error('The saved PDF is not on this device. Attach it to the song again.');
  let guide=guideFor(s);if(!guide&&e.text.trim()){try{const a=analysis(e.text,e.home);if(!a.empty)guide={scales:[[name(a.primary),'','',a.primary.root,a.primary.type],[name(a.parallel),'','',a.parallel.root,a.parallel.type]]}}catch(_){}}
  if(!window.StudioScaleMap)throw Error('The scale color viewer is not loaded. Refresh the app.');
  window.StudioScaleMap.open(record.blob,meta,{guide,page:opts.page||1,cached:record.scaleMap,onSave:async r=>{
    const latest=await fileRead(id);if(!latest?.blob)return;
    await fileWrite([{...latest,scaleMap:r}]).catch(()=>{});
    meta.scaleReport={counts:r.counts,read:r.pages.filter(p=>p.marks.length).length,total:r.totalPages,tuning:r.tuning,shift:r.shift};persist();
  }});
 }catch(e){const msg=e?.message||'Could not open the scale color viewer.';if(opts.onError)opts.onError(msg);else{notice=msg;render()}}
}
function attachmentReport(f,s,e){
 const r=f.scaleReport;if(!r||!window.StudioScaleMap)return '';
 let g=guideFor(s);if(!g&&e.text.trim()){try{const a=analysis(e.text,e.home);if(!a.empty)g={scales:[['','','',a.primary.root,a.primary.type],['','','',a.parallel.root,a.parallel.type]]}}catch(_){}}
 if(!g)return '<p class="ss-muted">Scale colors saved for '+esc(f.name)+'. Open Scale colors to choose your comparison.</p>';
 const [a,b]=window.StudioScaleMap.seeds(g).map(x=>window.StudioScaleMap.build(...x));
 return window.StudioScaleMap.gauge(r.counts,a,b,'Saved scan · '+r.read+' of '+r.total+' pages · '+r.tuning+' · pitch shift '+r.shift,true);
}
function discardDraft(){readDraft();return !draft||(!draft.text.trim()&&!draft.newFiles?.size)||confirm('Leave this unsaved excerpt? Unsaved files and edits will be discarded.')}
async function saveExcerpt(s){
 if(!draft||saving||scanBusy)return;
 readDraft();
 if(!draft.text.trim()&&!draft.attachments.length){scanMsg='Attach a PDF or image, or add notes/chords first.';render();return}
 const d=draft,x={id:d.id,label:d.label.trim()||'Excerpt',text:normalizeText(d.text,d.tuning),comment:d.comment,home:d.home,saved:new Date().toISOString(),attachments:d.attachments.map(f=>({...f}))};
 const index=s.excerpts.findIndex(e=>e.id===x.id),old=index>=0?s.excerpts[index]:null;
 const records=[...d.newFiles].filter(([id])=>x.attachments.some(f=>f.id===id)).map(([id,f])=>({id,blob:f}));
 const previous=new Set((old?.attachments||[]).map(f=>f.id)),removed=[...previous].filter(id=>!x.attachments.some(f=>f.id===id));
 saving=true;scanMsg='Saving original files on this device…';render();
 try{
  await fileWrite(records);
  if(index>=0)s.excerpts[index]=x;else s.excerpts.unshift(x);
  if(!persist()){
   if(index>=0)s.excerpts[index]=old;else s.excerpts.shift();
   throw new Error('Could not save the library entry. Your selection is still here; free device storage or try again.');
  }
  if(removed.length)fileWrite([],removed).catch(()=>{});
  if(records.length&&navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
  draft=null;pending=null;scanToken++;scanBusy=false;
  notice='Saved excerpt'+(x.attachments.length?' and '+x.attachments.length+' original file'+(x.attachments.length===1?'':'s'):'')+(x.text.trim()?' with theory':'')+'.';
 }catch(e){scanMsg='Not saved: '+(e?.message||'Local file storage failed. Free up space and try again.');}
 finally{saving=false;render()}
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){notice='Storage is full or unavailable. Copy a backup before closing.';return false}}
const track=()=>state.tracks[A.instId()]||(state.tracks[A.instId()]={cur:all[0].id,records:{}});
const rec=id=>track().records[id]||(track().records[id]={guided:false,passes:0,attempts:0,mastered:null});
const next=()=>all.find(l=>!rec(l.id).mastered);
const unlocked=id=>{const i=all.findIndex(l=>l.id===id),n=next();return i>=0&&(!n||i<=all.indexOf(n))};
function count(){return A?all.filter(l=>rec(l.id).mastered).length:0}
const name=s=>A.rootName(s.type,s.root)+' '+A.type(s.type).n;
const spec=s=>{const t=A.type(s.type);return {...s,t,notes:A.spell(s.type,s.root),degrees:t.d,pcs:t.iv.map(v=>mod(s.root+v))}};
function stopDemo(){demoTimers.forEach(clearTimeout);demoTimers=[]}
function stopMic(renderUI=false){
 micNonce++;if(mic){clearInterval(mic.timer);try{mic.stream.getTracks().forEach(t=>t.stop());mic.ctx.close()}catch(e){}mic=null}
 micMessage='';if(renderUI&&view==='lesson')updateRun();
}
function pause(){stopMic();stopDemo();scanToken++;scanBusy=false;if(draft&&!saving){scanMsg='Your selected files and editable text are still here. Save the excerpt to keep them.'}}
function buildPath(s,open,maxF){
 const t=spec(s),iv=t.t.iv,steps=[...iv,12],positions=[];
 const min=Math.min(...open),max=Math.max(...open)+maxF;
 let best=null;
 for(let base=min;base<=max-12;base++){
  if(mod(base)!==s.root)continue;
  const choices=steps.map(d=>open.map((o,i)=>({s:i,f:base+d-o,m:base+d})).filter(p=>p.f>=0&&p.f<=maxF));if(choices.some(x=>!x.length))continue;
  let paths=choices[0].map(p=>({cost:p.f*.4+(base-min)*.07,seq:[p]}));
  for(let j=1;j<choices.length;j++)paths=choices[j].map(p=>paths.map(x=>({cost:x.cost+Math.abs(p.f-x.seq.at(-1).f)*.55+Math.abs(p.s-x.seq.at(-1).s)*.25+p.f*.12,seq:[...x.seq,p]})).sort((a,b)=>a.cost-b.cost)[0]);
  const candidate=paths.sort((a,b)=>a.cost-b.cost)[0];if(!best||candidate.cost<best.cost)best=candidate;
 }
 if(!best)return null;
 return best.seq.map((p,i)=>({...p,pc:mod(p.m),degree:i===iv.length?'1′':t.degrees[i],note:i===iv.length?t.notes[0]:t.notes[i],section:name(s),seg:s}));
}
function sequence(l,memory=false,variation=0){
 const open=A.open(),limit=5;let maxF=limit,paths=[];
 for(let f=limit;f<=15;f++){paths=l.segments.map(s=>buildPath(s,open,f));if(paths.every(Boolean)){maxF=f;break}}
 if(paths.some(x=>!x))return null;
 const steps=paths.flatMap(p=>{
  if(!memory||variation===0)return [...p,...p.slice(0,-1).reverse()];
  // Alternating low/high degrees prevents relying only on an ascending motor pattern.
  const inner=p.slice(0,-1),ordered=[];let lo=0,hi=inner.length-1;
  while(lo<=hi){ordered.push(inner[lo++]);if(lo<=hi)ordered.push(inner[hi--])}
  return [...ordered,p.at(-1),...ordered.slice().reverse()];
 });
 return {steps,maxF};
}
function switchView(v){stopDemo();stopMic();if(view==='library'&&v!=='library'){scanToken++;scanBusy=false}view=v;notice='';render();A.scrollTop()}
function openLesson(id){if(!unlocked(id)){notice='Master the preceding lesson to unlock practice here.';render();return}
 stopDemo();stopMic();view='lesson';lessonId=id;track().cur=id;persist();phase='learn';run=null;notice='';render();A.scrollTop()}
function startRun(memory){
 const l=getLesson(lessonId);if(!l)return;
 if(memory&&!rec(l.id).guided){notice='Play the guided notes first.';render();return}
 const q=sequence(l,memory,rec(l.id).passes);if(!q){notice='Unable to find a playable path for this instrument.';render();return}
 stopDemo();stopMic();phase=memory?'recall':'guided';run={...q,i:0,errors:0,hints:false,showHint:false,complete:false,message:memory?'Play the requested degree. You may use any octave.':'Follow the highlighted note and say its name.',wrong:false};
 render();requestAnimationFrame(()=>$('study-run')?.scrollIntoView({block:'start',behavior:'smooth'}))
}
function typeMatch(p,pc){return p.pc===mod(pc)}
function answer(pc,source){
 if(!run||run.complete||!(phase==='guided'||phase==='recall'))return;
 if(source==='screen'&&mic){stopMic()}
 const p=run.steps[run.i];
 if(!typeMatch(p,pc)){run.errors++;run.wrong=true;run.message='That was '+PC[mod(pc)]+'. '+(phase==='guided'?'Follow '+p.note+' on the highlighted fret.':'Try that degree again, or reveal a hint.');updateRun();return}
 run.i++;run.showHint=false;run.wrong=false;
 if(run.i>=run.steps.length){
  run.complete=true;stopMic();stopDemo();
  const r=rec(lessonId);
  if(phase==='guided'){r.guided=true;notice='Guided practice complete. Listen again or try from memory.'}
  else {r.attempts++;if(!run.errors&&!run.hints){r.passes=Math.min(2,r.passes+1);if(r.passes===2&&!r.mastered)r.mastered=new Date().toISOString();notice=r.mastered?'Mastered! The next lesson is unlocked.':'One clean round! Try another pattern to make it stick.'}
  else{if(!r.mastered)r.passes=0;notice='Good practice. Review the formula and repeat; mastery needs two consecutive clean rounds.'}}
  persist();render();A.refresh();return
 }
 run.message='Good! Next note.';updateRun();
}
async function startMic(){
 if(!run||run.complete)return;if(mic||micMessage==='Requesting microphone…'){stopMic(true);return}
 stopDemo();const token=++micNonce;micMessage='Requesting microphone…';updateRun();
 let ctx,stream;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable.');
  ctx=new AC();await ctx.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  if(token!==micNonce||!run||run.complete||view!=='lesson'){stream.getTracks().forEach(t=>t.stop());ctx.close();return}
  const an=ctx.createAnalyser(),src=ctx.createMediaStreamSource(stream),gain=ctx.createGain();an.fftSize=4096;gain.gain.value=0;src.connect(an);an.connect(gain);gain.connect(ctx.destination);
  const buf=new Float32Array(an.fftSize);let candidate=null,stable=0,last=null,silent=0;
  mic={stream,ctx,timer:setInterval(()=>{
   if(!mic||token!==micNonce)return;
   an.getFloatTimeDomainData(buf);const f=A.detect(buf,ctx.sampleRate);
   if(!Number.isFinite(f)||f<65||f>1400){if(++silent>=3){last=null;candidate=null;stable=0}return}
   silent=0;const v=69+12*Math.log2(f/440),m=Math.round(v);
   if(Math.abs(v-m)>.45)return;
   if(candidate===m)stable++;else{candidate=m;stable=1}
   if(stable<3||m===last)return;last=m;
   micMessage='Heard '+PC[mod(m)]+' · play the next note';answer(m,'mic');
  },90)};
  stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(token===micNonce){stopMic();micMessage='Microphone disconnected.';updateRun()}}));
  micMessage='Listening — pluck one note at a time.';updateRun();
 }catch(e){try{stream?.getTracks().forEach(t=>t.stop());ctx?.close()}catch(_){}if(token===micNonce){micMessage='Microphone unavailable or blocked. You can tap the fretboard instead.';updateRun()}}
}
function demo(s){
 stopMic();stopDemo();const l={segments:[s]},q=sequence(l,false);if(!q)return;
 q.steps.forEach((p,i)=>demoTimers.push(setTimeout(()=>{A.play(p.m);const tile=$('study-demo-'+p.pc);if(tile){tile.classList.add('playing');setTimeout(()=>tile.classList.remove('playing'),300)}},i*420)));
}
const btn=(action,label,cls='',extra='')=>'<button class="btn '+cls+'" data-ss="'+action+'" '+extra+'>'+esc(label)+'</button>';
const ug=(title,artist)=>'https://www.ultimate-guitar.com/search.php?search_type=title&value='+encodeURIComponent(artist+' '+title);
const artistLink=(title,artist)=>'<a class="btn ss-link" target="_blank" rel="noopener noreferrer" href="'+ug(title,artist)+'">Find on Ultimate Guitar</a>';
function nav(){return '<div class="ss-nav" role="group" aria-label="Learning sections">'+['path','library','legacy'].map(v=>'<button class="chip" data-ss="nav" data-v="'+v+'" aria-pressed="'+(view===v||(view==='lesson'&&v==='path'))+'">'+({path:'Learning path',library:'Song library',legacy:'Practice routines'})[v]+'</button>').join('')+'</div>'}
function pathHtml(){
 const n=next(),done=count();
 return '<section class="ss-card ss-pathhero"><div class="ss-eyebrow">Your learning path</div><h2>Learn it. Play it. Remember it.</h2><p>Start with the notes and the rules, practice with hints, then play the notes back from memory. Two clean recall rounds unlock the next lesson.</p><div class="ss-progress"><span>'+done+' of '+all.length+' mastered · '+esc(A.instName())+'</span><progress max="'+all.length+'" value="'+done+'"></progress></div>'+(n?btn('lesson',done?'Continue: '+n.title:'Start: '+n.title,'primary','data-id="'+n.id+'"'): '<p>Course complete. Revisit any lesson or study a new song.</p>')+'</section>'+
 levels.map((L,i)=>{const list=all.filter(l=>l.level===i),completed=list.filter(l=>rec(l.id).mastered).length;return '<details class="ss-level" '+((!n||n.level===i)?'open':'')+'><summary><span><strong>'+esc(L.title)+'</strong><small>'+esc(L.sub)+'</small></span><span>'+completed+'/'+list.length+'</span></summary><div class="ss-lessons">'+list.map(l=>{const r=rec(l.id),locked=!unlocked(l.id);return '<button class="ss-lessonrow" data-ss="lesson" data-id="'+l.id+'" '+(locked?'disabled title="Master the previous lesson to unlock"':'')+'><span><b>'+esc(l.title)+'</b><small>'+(r.mastered?'Mastered · revisit':locked?'Unlock after previous lesson':r.guided?r.passes+'/2 clean rounds':'Ready to learn')+'</small></span><span class="ss-state">'+(r.mastered?'✓':locked?'Locked':'Open')+'</span></button>'}).join('')+'</div></details>'}).join('')+'<div class="ss-card"><h3>Put the theory into a song</h3><p>Save music you like and connect each excerpt to the scales and chords you know.</p>'+btn('nav','Open your song library','','data-v="library"')+'</div>';
}
function intervalWords(iv){return iv.concat(12).slice(1).map((n,i)=>{const d=n-iv[i];return d===1?'H':d===2?'W':String(d)+' frets'}).join(' · ')}
// Playable references use standard guitar tuning for the song guides, and the
// selected tuning in the progressive course. These are theory shapes, not song transcriptions.
const GUITAR_REF={open:[40,45,50,55,59,64],strings:['E','A','D','G','B','e'],label:'Standard guitar · no capo'};
const REFERENCE_SHAPES={
 '0:maj':[null,3,2,0,1,0],'2:maj':[null,null,0,2,3,2],'4:maj':[0,2,2,1,0,0],
 '5:maj':[null,null,3,2,1,1],'6:maj':[null,null,4,3,2,2],'7:maj':[3,2,0,0,3,3],
 '9:maj':[null,0,2,2,2,0],'11:maj':[null,null,4,4,4,2],
 '1:min':[null,4,6,6,5,4],'2:min':[null,null,0,2,3,1],'4:min':[0,2,2,0,0,0],
 '6:min':[null,null,4,2,2,2],'7:min':[null,null,null,3,3,3],'8:min':[null,null,6,4,4,4],
 '9:min':[null,0,2,2,1,0],
 '0:7':[null,3,5,3,5,3],'2:7':[null,null,0,2,1,2],'4:7':[0,2,0,1,0,0],
 '6:7':[2,4,2,3,2,2],'7:7':[3,2,0,0,0,1],'9:7':[null,0,2,0,2,0],
 '11:7':[null,2,1,2,0,2],
 '9:maj7':[null,0,2,1,2,0],
 '2:m7':[null,null,0,2,1,1],'4:m7':[0,2,0,0,0,0],
 '6:m7':[null,null,2,2,2,2],'8:m7':[null,null,4,4,4,4],'9:m7':[null,0,2,0,1,0],
 '9:sus2':[null,0,2,2,0,0],'2:sus2':[null,null,0,2,3,0],
 '2:sus4':[null,null,0,2,3,3],'0:add9':[null,3,2,0,3,3],'9:add9':[null,0,2,4,2,0],
 '11:5':[null,2,4,4,null,null]
};
const CHORD_SUFFIX={maj:'',min:'m','7':'7',maj7:'maj7',m7:'m7',sus2:'sus2',sus4:'sus4',add9:'add9','5':'5',dim:'dim',aug:'aug',dim7:'dim7',m7b5:'m7♭5','6':'6',m6:'m6','9':'9'};
const chordName=s=>s.notes[0]+(CHORD_SUFFIX[s.type]??s.t.sh);
function selectedRef(){return {open:A.open(),strings:A.strings(),label:A.instName()+' · '+A.strings().join('–')}}
// A compact scale starts and ends on its root. Favor frets 0–4; widen only when needed.
function compactScalePath(s,ref=GUITAR_REF){
 for(let f=4;f<=12;f++){const p=buildPath(s,ref.open,f);if(p)return {path:p,max:Math.max(...p.map(n=>n.f))}}
 return null;
}
function scaleTab(s,ref=GUITAR_REF){
 const result=compactScalePath(s,ref);if(!result)return '';
 const {path,max}=result,desc='Ascending '+name(s)+'; '+path.map(p=>p.note+' on '+ref.strings[p.s]+' '+(p.f?'fret '+p.f:'open')).join(', ');
 return '<figure class="ss-mini-reference"><figcaption><b>'+ (max<=4?'Open-position scale tab':max<=5?'Low-position scale tab':'Scale tab · frets 0–'+max)+'</b><small>'+esc(ref.label)+' · ascend, then reverse</small></figcaption><table class="ss-mini-tab" aria-label="'+esc(desc)+'"><thead><tr><th scope="col">Note</th>'+path.map(p=>'<th scope="col">'+esc(p.note)+'</th>').join('')+'</tr></thead><tbody>'+ref.strings.map((n,i)=>({n,i})).reverse().map(({n,i})=>'<tr><th scope="row">'+esc(n)+'</th>'+path.map(p=>'<td class="'+(p.s===i?'ss-tab-play':'')+'">'+(p.s===i?p.f:'')+'</td>').join('')+'</tr>').join('')+'</tbody></table><small>0 = open string · read left to right'+(max>4?' · reaches fret '+max:'')+'</small></figure>';
}
function shapeFor(s,ref=GUITAR_REF){
 const standard=ref.open.join(',')===GUITAR_REF.open.join(',');
 const known=standard&&REFERENCE_SHAPES[s.root+':'+s.type];
 const valid=fr=>Array.isArray(fr)&&fr.length===ref.open.length&&fr.every(f=>f===null||Number.isInteger(f)&&f>=0)&&s.pcs.every(pc=>fr.some((f,i)=>f!==null&&mod(ref.open[i]+f)===pc))&&fr.every((f,i)=>f===null||s.pcs.includes(mod(ref.open[i]+f)));
 if(known&&valid(known))return known;
 // The app's voicing engine follows the current tuning. Only use it for that same tuning,
 // and verify every pitch class; don't silently omit chord tones or add notes.
 if(ref.open.join(',')===A.open().join(',')){
  const v=A.voicings?.(s.type,s.root)||[];
  const candidates=v.filter(x=>valid(x.fr)).sort((a,b)=>Math.max(...a.fr.filter(f=>f!==null))-Math.max(...b.fr.filter(f=>f!==null)));
  if(candidates.length)return candidates[0].fr;
 }
 return null;
}
function chordDiagram(s,ref=GUITAR_REF){
 const fr=shapeFor(s,ref);if(!fr)return '<p class="ss-muted">No complete compact voicing found for this tuning. Use the fretboard map for this chord’s notes.</p>';
 const fretted=fr.filter(f=>f>0),first=fretted.length&&Math.max(...fretted)>4?Math.min(...fretted):1,rows=Math.max(4,...fretted.map(f=>f-first+1));
 const names=fr.map((f,i)=>f===null?'×':s.notes[s.pcs.indexOf(mod(ref.open[i]+f))]);
 const degrees=fr.map((f,i)=>f===null?'':s.degrees[s.pcs.indexOf(mod(ref.open[i]+f))]);
 const desc=chordName(s)+': '+ref.strings.map((n,i)=>n+' '+(fr[i]===null?'muted':(fr[i]===0?'open':'fret '+fr[i])+', '+names[i])).join('; ');
 return '<figure class="ss-mini-reference ss-chord-figure"><figcaption><b>'+esc(chordName(s))+' chord shape</b><small>'+esc(ref.label)+'</small></figcaption><div class="ss-chord-diagram" style="--strings:'+fr.length+'" role="img" aria-label="'+esc(desc)+'"><div class="ss-chord-line"><span></span>'+fr.map(f=>'<span class="ss-openmark">'+(f===null?'×':f===0?'○':'&nbsp;')+'</span>').join('')+'</div>'+Array.from({length:rows},(_,j)=>{const fret=first+j;return '<div class="ss-chord-line ss-chord-fret '+(first===1&&j===0?'ss-nut':'')+'"><span class="ss-chord-fretno">'+fret+'</span>'+fr.map((f,i)=>'<span class="ss-chord-wire">'+(f===fret?'<i class="'+(degrees[i]==='1'?'ss-chord-root':'')+'"></i>':'')+'</span>').join('')+'</div>'}).join('')+'<div class="ss-chord-line ss-chord-tuning"><span></span>'+ref.strings.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div><div class="ss-chord-line ss-chord-pitches"><span>Note</span>'+names.map((n,i)=>'<span class="'+(degrees[i]==='1'?'ss-chord-rootnote':'')+'">'+esc(n)+'</span>').join('')+'</div><div class="ss-chord-line ss-chord-degrees"><span>Degree</span>'+degrees.map(n=>'<span>'+esc(n||'–')+'</span>').join('')+'</div></div><small class="ss-diagram-foot">Frets: '+fr.map(f=>f===null?'x':f).join('–')+' · × mute · ○ open</small></figure>';
}
function chordInScale(chord,scale){
 const outside=chord.notes.filter((_,i)=>!scale.pcs.includes(chord.pcs[i]));
 return '<div class="ss-chord-scale"><small>'+esc(name(scale))+'</small><div class="ss-chord-scale-notes" style="--notes:'+scale.notes.length+'" aria-label="'+esc(name(scale)+': chord tones '+scale.notes.filter((_,i)=>chord.pcs.includes(scale.pcs[i])).join(', '))+'">'+scale.notes.map((n,i)=>'<span class="'+(chord.pcs.includes(scale.pcs[i])?'ss-in-chord':'')+'"><small>'+esc(scale.degrees[i])+'</small><b>'+esc(n)+'</b></span>').join('')+'</div>'+(outside.length?'<p class="ss-outside-chord">Outside this scale: <b>'+esc(outside.join(' · '))+'</b></p>':'')+'</div>';
}
function chordScaleReference(chord,scales){
 if(!scales.length)return '';
 return '<div class="ss-chord-connection"><small><b>Notes in the chord</b> · highlighted in the scale</small>'+chordInScale(chord,scales[0])+(scales.length>1?'<details class="ss-other-scales"><summary>Compare '+(scales.length-1)+' other scale'+(scales.length===2?'':'s')+'</summary>'+scales.slice(1).map(scale=>chordInScale(chord,scale)).join('')+'</details>':'')+'</div>';
}
function parentScale(s){return spec(seg(s.root,s.type==='7'?'mix':s.type==='min'||s.type==='m7'?'aeo':'ion'))}
function tonicChord(s){return spec(seg(s.root,s.t.iv.includes(3)&&!s.t.iv.includes(4)?'min':'maj'))}
function courseReference(s,lesson=null){
 const ref=selectedRef();
 if(s.t.k==='c'){
  const related=lesson?.id==='major-diatonic'?[spec(seg(9,'ion'))]:lesson?.segments.filter(x=>A.type(x.type).k==='s').map(spec)||[];
  if(!related.length)related.push(parentScale(s));
  return chordDiagram(s,ref)+chordScaleReference(s,related);
 }
 const c=tonicChord(s);
 return scaleTab(s,ref)+chordDiagram(c,ref)+chordScaleReference(c,[s]);
}
// Additional chords explicitly taught inside the existing guided drills.
const GUIDE_CHORDS={
 muse:[[9,'maj'],[9,'7'],[6,'min'],[5,'maj'],[4,'7']],
 bon:[[2,'min'],[5,'maj']],
 santana:[[2,'min'],[2,'m7'],[7,'min'],[9,'min'],[9,'m7'],[2,'maj']],
 letitbe:[],
 unwell:[[9,'maj'],[2,'maj'],[6,'min']],
 holdmyhand:[],
 inmylife:[[4,'maj'],[11,'5']],
 beautifulmess:[[4,'maj'],[8,'min'],[6,'min'],[9,'maj'],[6,'maj']],
 lethercry:[[2,'sus4']]
};
function coachTheory(g){
 const entries=g.scales.map(([title,notes,rule,root,type])=>({s:spec(seg(root,type)),title,context:rule.split(' · ').slice(1).join(' · ')}));
 const scales=entries.filter(e=>e.s.t.k==='s');
 const chords=entries.filter(e=>e.s.t.k==='c');
 for(const [root,type] of GUIDE_CHORDS[g.key]||[])if(!chords.some(e=>e.s.root===root&&e.s.type===type)){
  const s=spec(seg(root,type));chords.push({s,title:chordName(s),context:'Practice voicing'});
 }
 // Prefer the full scale for comparison. Pentatonic, blues, or alternate modal colors
 // remain available as comparisons without stacking every scale under every chord.
 const ranked=scales.slice().sort((a,b)=>b.s.notes.length-a.s.notes.length).map(e=>e.s);
 const cards=(entries,options)=>entries.map(({s,title,context})=>songScaleCard(s,{title,context,...options})).join('');
 return '<h3>Learn the scales and chord tones</h3>'+songScaleLegend()+'<div class="ss-compare ss-song-scale-grid">'+cards(scales,{reference:true})+'</div>'+
  (chords.length?'<h3 class="ss-chords-heading">Chord shapes &amp; scale connections</h3><p class="ss-scale-legend">These are playable practice shapes, not necessarily the exact voicings in your tab. Gold notes belong to the chord; notes outside the selected scale are listed separately.</p><div class="ss-compare ss-song-scale-grid">'+cards(chords,{reference:true,related:ranked})+'</div>':'');
}

function theoryCard(s,i){
 const x=spec(s);
 return '<div class="ss-theory"><div class="ss-theory-head"><h3>'+esc(name(s))+'</h3>'+btn('demo','Hear '+(x.t.k==='c'?'arpeggio':'scale'),'','data-i="'+i+'"')+(x.t.k==='c'?btn('hear-chord','Hear chord','','data-i="'+i+'"'):'')+'</div><div class="ss-tiles" aria-label="Notes and scale degrees">'+x.notes.map((n,j)=>'<div '+(j===0?'class="ss-root"':'')+' id="study-demo-'+x.pcs[j]+'"><small>'+esc(x.degrees[j])+'</small><strong>'+esc(n)+'</strong></div>').join('')+'</div><p><b>Formula:</b> '+esc(x.degrees.join(' – '))+(x.t.k==='s'?'<br><b>Steps:</b> '+esc(intervalWords(x.t.iv))+' <span class="ss-muted">(W = whole, H = half)</span>':'<br><b>Semitones from root:</b> '+x.t.iv.join(' – '))+'</p>'+(window.StudioScaleGuide?.render(x.t,x.notes,{compact:true})||'')+courseReference(x,getLesson(lessonId))+btn('map','Explore on full fretboard','','data-i="'+i+'"')+'</div>'
}
function songCards(ids){
 return ids.map(id=>{const s=suggestions[id];return '<div class="ss-song-suggestion"><strong>'+esc(s[0])+' <span class="ss-muted">· '+esc(s[1])+'</span></strong><p>'+esc(s[2])+'</p><div class="ss-actions">'+artistLink(s[0],s[1])+btn('save-suggestion','Open in library','','data-id="'+id+'"')+'</div></div>'}).join('')
}
function lessonHtml(){
 const l=getLesson(lessonId)||next()||all[0],r=rec(l.id);
 const recalling=phase==='recall'&&run&&!run.complete;
 return '<div class="ss-actions">'+btn('nav','‹ Learning path','','data-v="path"')+'</div><section class="ss-card ss-lessonhead"><div class="ss-eyebrow">'+esc(levels[l.level].title)+'</div><h2>'+esc(l.title)+'</h2><div class="ss-small-progress">'+(r.mastered?'Mastered ✓':r.passes+' / 2 clean recall rounds')+'</div><div class="ss-stage"><span class="'+(phase==='learn'?'on':'')+'">1 Learn</span><span class="'+(phase==='guided'?'on':'')+'">2 Play together</span><span class="'+(phase==='recall'?'on':'')+'">3 Remember</span></div>'+(recalling?'':'<p>'+esc(l.why)+'</p><p class="ss-rule"><b>The rule</b><br>'+esc(l.rule)+'</p><p>'+esc(l.play)+'</p>')+'</section>'+
 (phase==='recall'&&!run?.complete?'<details class="ss-level ss-reference"><summary>Study reference (counts as a hint)</summary><p>'+esc(l.rule)+'</p>'+l.segments.map(theoryCard).join('')+'</details>':l.segments.map(theoryCard).join(''))+
 '<section class="ss-card" id="study-run" aria-label="Practice the lesson">'+(run?runHtml():'<h3>Your turn</h3><p>Practice slowly with the notes visible. Play on your instrument with the microphone, or tap a fret on screen.</p><div class="ss-actions">'+btn('guided','Play together','primary')+btn('recall','Play from memory','',r.guided?'':'disabled')+'</div>')+'</section>'+(recalling?'':'<section class="ss-card"><h3>Songs to try</h3><p>Use the suggested section, not necessarily the entire song. Look up a version suited to your level.</p>'+songCards(l.songs)+'</section>')
}
function boardHtml(p){
 const open=A.open(),names=A.strings(),max=run.maxF,t=spec(p.seg),show=phase==='guided'||run.showHint,noteByPc=new Map(t.pcs.map((pc,i)=>[pc,t.notes[i]])),rows=[];
 const order=[...open.keys()].reverse();
 for(const s of order){
  let cells='<span class="ss-string">'+esc(names[s])+'</span>';
  for(let f=0;f<=max;f++){const pc=mod(open[s]+f),inScale=show&&noteByPc.has(pc),target=show&&s===p.s&&f===p.f;
   cells+='<button class="ss-fret '+(inScale?'tone ':'')+(target?'target ':'')+(f===0?'open ':'')+'" data-ss="fret" data-s="'+s+'" data-f="'+f+'" aria-label="'+esc(names[s])+' string, '+(f===0?'open':'fret '+f)+'" '+(mic?'disabled':'')+'><span>'+(inScale?esc(noteByPc.get(pc)):'·')+'</span></button>'
  }rows.push(cells);
 }
 return '<div class="ss-board-scroll"><div class="ss-board" style="--frets:'+String(max+1)+'"><span></span>'+Array.from({length:max+1},(_,i)=>'<span class="ss-fretlabel">'+(i===0?'Open':i)+'</span>').join('')+rows.join('')+'</div></div>'
}
function runHtml(){
 if(run.complete){const r=rec(lessonId),memory=phase==='recall',l=getLesson(lessonId),n=next();return '<h3>'+esc(memory?(r.mastered?'Lesson mastered':'Round complete'):'Guided round complete')+'</h3><p>'+esc(notice)+'</p><p><b>'+run.steps.length+' notes played</b> · '+run.errors+' wrong attempts'+(run.hints?' · hints used':'')+'</p><div class="ss-actions">'+btn('guided','Repeat guided practice')+btn('recall',r.mastered?'Review from memory':'Play from memory','primary')+(r.mastered&&n?btn('lesson','Next: '+n.title,'','data-id="'+n.id+'"'):'')+'</div>'}
 const p=run.steps[run.i],guided=phase==='guided';
 return '<div class="ss-runhead"><h3>'+esc(guided?'Play together':'Play from memory')+'</h3><span>'+run.i+' / '+run.steps.length+'</span></div><progress max="'+run.steps.length+'" value="'+run.i+'"></progress><div class="ss-target"><small>'+esc(p.section)+'</small><strong>'+esc(guided?p.note+' · '+p.degree:'Degree '+p.degree)+'</strong><p>'+(guided||run.showHint?esc(A.strings()[p.s]+' string · '+(p.f?'fret '+p.f:'open')+' · '+p.note):'Recall the note that belongs to this degree. Any octave counts.')+'</p></div>'+boardHtml(p)+'<div class="ss-actions">'+btn('mic',mic?'Stop microphone':micMessage==='Requesting microphone…'?'Cancel mic':'Play real instrument (mic)',mic?'':'primary')+(guided?btn('hear-target','Hear this note'):btn('hint','Show a hint'))+btn('restart','Restart round')+'</div><p class="ss-status '+(run.wrong?'bad':'')+'" role="status" aria-live="polite">'+esc(run.message)+'</p><p class="ss-muted" id="ss-mic-status">'+esc(micMessage||'Tap the fretboard or enable the microphone. Single notes only; no rhythm or technique grading.')+'</p>'+ (run.maxF>A.maxF()?' <p class="ss-muted">This position needs up to fret '+run.maxF+'; your drill settings remain unchanged.</p>':'');
}
function updateRun(){const el=$('study-run');if(el&&run&&!run.complete)el.innerHTML=runHtml()}
function song(id){return state.songs.find(s=>s.id===id)}
function findSuggestion(id){const s=suggestions[id];return state.songs.find(x=>x.title.toLowerCase()===s[0].toLowerCase()&&x.artist.toLowerCase()===s[1].toLowerCase())}
function saveSuggestion(id){
 const s=suggestions[id];if(!s)return;let x=findSuggestion(id);
 if(!x){x={id:uid(),title:s[0],artist:s[1],starter:id==='muse'?'muse':null,notes:s[2],excerpts:[]};state.songs.push(x);persist()}
 activeSong=x.id;draft=null;switchView('library')
}
// Song theory uses the same interval definitions and note spelling as the fretboard.
function songScaleSteps(t){
 const end=t.k==='s'?[...t.iv,12]:t.iv;
 return end.slice(1).map((n,i)=>n-end[i]);
}
const songScaleRules={
 maj:'Stack 1, 3 and 5. The major third is 4 semitones above the root; the fifth is 7.',
 min:'Stack 1, ♭3 and 5. Lower only the third of the major triad by one fret.',
 sus2:'Replace the major or minor third with the second degree: 1, 2, 5.',
 add9:'Keep the major triad (1, 3, 5) and add degree 9, the second scale degree an octave higher.',
 Mp:'Build from the major scale: keep 1, 2, 3, 5 and 6; leave out 4 and 7.',
 mp:'Build from natural minor: keep 1, ♭3, 4, 5 and ♭7; leave out 2 and ♭6.',
 ion:'Start on the root and follow the major-scale step pattern. Use each note letter once.',
 aeo:'Start with the major scale on the same root and lower degrees 3, 6 and 7 by one semitone.',
 mix:'Start with the major scale and lower degree 7 by one semitone.',
 bl:'Build from minor pentatonic, then add the lowered fifth (♭5) between degrees 4 and 5.',
 dor:'Build from natural minor, then raise the lowered sixth (♭6) by one semitone to 6.',
 m7:'Build a minor triad (1, ♭3, 5), then add the lowered seventh (♭7).',
 '7':'Build a major triad (1, 3, 5), then add the lowered seventh (♭7).'
};
function songScaleLegend(){
 return '<p class="ss-scale-legend">Read each note with its scale degree. <strong>1</strong> = root (home note); ♭ = one fret below the corresponding major-scale degree. <strong>W</strong> = 2 frets, <strong>H</strong> = 1 fret, <strong>1½W</strong> = 3 frets. Scale steps include the final step back to the root one octave higher.</p>';
}
function songScaleCard(s,{title=name(s),context='',fit='',button='Show on fretboard',reference=false,related=[]}={}){
 const steps=songScaleSteps(s.t),isChord=s.t.k==='c',stepLabel=n=>n===1?'H':n===2?'W':n===3?'1½W':n+' frets',rule=songScaleRules[s.type];
 return '<div class="ss-song-scale"><h4>'+esc(title)+'</h4>'+(context?'<p class="ss-scale-context">'+esc(context)+'</p>':'')+
  '<div class="ss-tiles ss-song-scale-tiles" style="--notes:'+s.notes.length+'" aria-label="Notes and degrees">'+s.notes.map((n,j)=>'<div'+(j===0?' class="ss-root"':'')+'><small>'+esc(s.degrees[j])+'</small><strong>'+esc(n)+'</strong></div>').join('')+'</div>'+
  '<div class="ss-scale-formula"><span>Degree formula</span><strong>'+esc(s.degrees.join(' – '))+'</strong></div>'+
  (isChord?'<div class="ss-scale-formula"><span>Semitones between chord tones</span><strong>'+steps.join(' – ')+'</strong></div><div class="ss-scale-formula"><span>Semitones from root</span><strong>'+s.t.iv.join(' – ')+'</strong></div>':
  '<div class="ss-scale-formula"><span>Whole / half step rule</span><strong>'+esc(steps.map(stepLabel).join(' – '))+'</strong></div><div class="ss-scale-formula"><span>Fret distances (one string)</span><strong>'+steps.join(' – ')+'</strong></div>')+
  (rule?'<p class="ss-scale-build"><strong>How to build it:</strong> '+esc(rule)+'</p>':'')+(window.StudioScaleGuide?.render(s.t,s.notes,{compact:true})||'')+(fit?'<p class="ss-muted ss-scale-fit">'+esc(fit)+'</p>':'')+
  (reference?(isChord?chordDiagram(s)+chordScaleReference(s,related):scaleTab(s)):'')+ (button?btn('scale',button,'','data-root="'+s.root+'" data-type="'+s.type+'"'):'')+'</div>';
}
function coachGuide(s,message=''){
 const g=guideFor(s);if(!g)return '';
 const p=stageProgress(s),total=coreCount(g),done=coreDone(s,g),active=p.findIndex(n=>n<3);
 return '<section class="ss-card ss-muse" id="ss-coach"><div class="ss-eyebrow">Jimi Gibson · Song lesson</div><h3>'+esc(g.title)+' — guided practice</h3><p><b>'+esc(g.level)+'</b><br>'+esc(g.meter)+' · standard tuning</p><p>'+esc(g.goal)+'</p><div class="ss-progress"><span>'+done+' of '+total+' '+(total<g.stages.length?'core ':'')+'stages mastered</span><progress max="'+total+'" value="'+done+'"></progress>'+(total<g.stages.length?'<small>'+ (p[total]===3?'Bonus challenge mastered':done===total?'Core lesson mastered · optional bonus available':'Optional bonus unlocks after core stages')+'</small>':'')+'</div><p>'+esc(g.routine)+'</p><details class="ss-level"><summary><span><b>Tab reference</b><small>Open your own PDF alongside the lesson</small></span></summary><div class="ss-excerpt-saved"><p>'+esc(g.source)+'</p><p class="ss-muted">The original PDF is not bundled. Attach your copy under Tab and chord excerpts to view it on this device.</p></div></details>'+((window.StudioGear?.renderSong(g.key))||'')+coachTheory(g)+'<p class="ss-scale-practice"><strong>Put the rule into practice:</strong> Find the root, say each degree and note as you play, and use the step pattern to build the scale on another string. For a chord, play its notes separately, then hear them together.</p><h3 style="margin-top:18px">Your practice path</h3><p>Learn the concept, play the drill, apply it to your own tab, then repeat until you can meet the mastery check three consecutive times. The checks are self-assessed, not microphone-graded. Complete each stage before logging progress on the next.</p>'+
 g.stages.map((st,i)=>{
  const locked=active>=0&&i>active,completed=p[i]===3,current=i===active;
  return '<details class="ss-level" '+(current?'open':'')+'><summary><span><b>'+esc(st.title)+'</b><small>'+esc(st.ref)+'</small></span><span class="ss-state">'+(completed?'Mastered':locked?'Later':p[i]+'/3')+'</span></summary><div class="ss-excerpt-saved"><p class="ss-muted">'+esc(st.tempo)+'</p><p><b>Learn:</b> '+esc(st.learn)+'</p><p><b>Play:</b> '+esc(st.drill)+'</p><p><b>Apply to the tab:</b> '+esc(st.apply)+'</p><p class="ss-rule"><b>Mastery check:</b> '+esc(st.check)+'</p>'+(current?'<div class="ss-actions">'+btn('coach-pass','Clean pass','primary','data-i="'+i+'"')+btn('coach-repeat','Needs more practice','','data-i="'+i+'"')+'</div>':completed?'<p class="ss-muted">Mastered — revisit whenever you like.</p>':'<p class="ss-muted">Complete the preceding stages before logging mastery here.</p>')+'</div></details>'
 }).join('')+(active===-1?'<p class="ss-status" role="status">All stages mastered. Revisit a difficult section whenever you need it.</p>':'')+(message?'<p class="ss-status" role="status">'+esc(message)+'</p>':'')+'</section>';
}
function recordCoach(s,i,pass){
 const g=guideFor(s);if(!g)return '';
 const p=stageProgress(s);if(i!==p.findIndex(n=>n<3)||i<0)return '';
 const before=s.coachProgress;
 p[i]=pass?p[i]+1:0;s.coachProgress=p;
 if(!persist()){s.coachProgress=before;return 'Progress could not be saved. Try again after freeing device storage.'}
 if(!pass)return 'Keep practicing this stage. Your consecutive-pass count has reset.';
 if(p[i]===3)return i===g.stages.length-1?'Song lesson mastered!':i===coreCount(g)-1?'Core lesson mastered! The optional bonus is ready.':'Stage mastered! The next stage is ready.';
 return 'Clean pass recorded — '+p[i]+' of 3. Repeat the mastery check.';
}
function makeDraft(e=null,prefill='',source=null){draft={id:e?.id||uid(),label:e?.label||'Intro / riff',text:e?.text||prefill,comment:e?.comment||'',home:e?.home||(song(activeSong)?.starter==='muse'?'9:maj':'auto'),kind:'tab',tuning:'guitar',pageRange:'',attachments:(e?.attachments||[]).map(f=>({...f})),newFiles:new Map()};pending=null;scanMsg='';scanBusy=false;scanToken++;if(source){stageFiles([source]);pending=null;scanMsg='Original file attached from Key Finder. Save files & excerpt to keep it.'}render()}
function homeOptions(v){return '<option value="auto" '+(v==='auto'?'selected':'')+'>Estimate from excerpt</option>'+['maj','min'].flatMap(m=>PC.map((n,i)=>'<option value="'+i+':'+m+'" '+(v===i+':'+m?'selected':'')+'>'+esc(n+' '+(m==='maj'?'major':'minor'))+'</option>')).join('')}
function normalizeText(txt,tuning='guitar'){
 const s=String(txt||'').slice(0,20000);
 if(/(?:^|\n)\s*Notes\s*:/i.test(s))return s;
 const t=StudioScreenshot.TUNINGS[tuning]||StudioScreenshot.TUNINGS.guitar;
 const p=StudioScreenshot.tabFromText(s,t);return p.length?'Notes: '+p.map(n=>PC[n]).join(' '):s
}
function analysis(text,home){
 const p=A.parse(text),r=A.estimate(p),shift=A.shift(p,r),songShift=p.notes.length||p.chords.length?(p.capo||0)-(p.half?1:0):0;
 const forced=/^(\d{1,2}):(maj|min)$/.exec(home||'');
 const valid=forced&&+forced[1]<12;
 const root=valid?+forced[1]:r&&!r.err?mod(r.t+shift):null,mode=valid?forced[2]:r?.mode;
 if(root===null)return {p,r,empty:true};
 const notePcs=p.notes.map(n=>mod(n+songShift)),notes=[...new Set(notePcs)];
 const chords=[...new Map(p.chords.map(c=>[c.nm,c])).values()].slice(0,20);
 const degree=['I','♭II','II','♭III','III','IV','♭V','V','♭VI','VI','♭VII','VII'];
 const keySpec=spec(seg(root,mode==='min'?'aeo':'ion')),primary=spec(seg(root,mode==='min'?'mp':'Mp')),parallel=spec(seg(root,mode==='min'?'Mp':'mp'));
 const fit=s=>notes.filter(n=>s.pcs.includes(n));
 const outside=s=>notes.filter(n=>!s.pcs.includes(n));
 const chordRows=chords.map(c=>{
  const cr=mod(c.root+songShift),d=mod(cr-root),tones=c.iv.map(n=>mod(cr+n)),inside=tones.every(n=>keySpec.pcs.includes(n));
  let role=degree[d];if(c.k==='min'||c.k==='dim')role=role.toLowerCase();if(c.k==='dom')role+='7';if(c.k==='dim')role+='°';
  let why=inside?'Chord tones are in the '+(mode==='min'?'natural minor':'major')+' scale.':'Some chord tones are outside that scale; listen for borrowing, blues color, or a temporary key change.';
  if(d===0)why='Tonic: the home chord. '+(c.k==='dom'?'Its lowered seventh adds dominant/blues color.':why);
  else if(d===7&&['maj','dom'].includes(c.k))why='Dominant: often points back to the tonic. Aim for its third and fifth.';
  else if(mode==='maj'&&d===5&&c.k==='min')why='Borrowed minor IV: its lowered third creates a bittersweet pull toward the tonic.';
  else if(mode==='maj'&&d===8)why='Borrowed ♭VI color from the parallel minor; not diatonic to the major scale.';
  return {name:c.nm,role,tones,why,inside}
 });
 const alternatives=r?.evidence==='notes'?(r.alternatives||[]).map(x=>A.key(mod(x.t+shift),x.mode)):r&&!r.err?[...(r.relClose&&r.rel?[A.key(mod(r.rel.t+shift),r.rel.mode)]:[]),...(r.alt?[A.key(mod(r.alt.t+shift),r.alt.mode)]:[])]:[];
 return {p,r,root,mode,forced:!!valid,key:A.key(root,mode),notes,primary,parallel,keySpec,chordRows,fit,outside,alternatives};
}
function analysisHtml(text,home){
 const a=analysis(text,home);
 if(a.empty)return '<p class="ss-status">Not enough music for a useful key estimate. Add at least three distinct notes, two different chords, a printed key, or choose a known home key.</p>';
 const {primary,parallel,keySpec,notes,chordRows}=a;
 const noteName=n=>{const i=keySpec.pcs.indexOf(n);return i>=0?keySpec.notes[i]:PC[n]};
 const names=arr=>arr.map(noteName).join(' · ')||'None';
 const showSpec=s=>songScaleCard(s,{fit:notes.length?a.fit(s).length+'/'+notes.length+' distinct recognized notes fit'+(a.outside(s).length?' · outside: '+names(a.outside(s)):''):''});
 return '<section class="ss-theory ss-analysis"><h3>'+esc(a.forced?'Home key selected: '+a.key:a.r?.evidence==='label'?'Printed key: '+a.key:'Possible key: '+a.key)+'</h3><p>'+esc(a.forced?'Theory below is interpreted against your chosen home key.':a.r?.evidence==='notes'?'A riff can fit more than one key. Use the harmony to verify which note feels like home.':'This estimate is based on the recognized chords or key label; verify against the song.')+'</p>'+(a.alternatives.length?'<p>Other possible readings: '+esc(a.alternatives.join(', '))+'.</p>':'')+
 (notes.length?'<p><b>Recognized pitch classes:</b> '+esc(names(notes))+'</p>':'')+'<h4>Notes and scale rules</h4>'+songScaleLegend()+'<div class="ss-compare ss-song-scale-grid">'+showSpec(keySpec)+showSpec(primary)+showSpec(parallel)+'</div><p><b>What connects them:</b> '+esc(names(primary.pcs.filter(n=>parallel.pcs.includes(n))))+' are common. Listen for major vs minor thirds and target the notes of the chord currently sounding. Notes outside a scale are not automatically wrong.</p>'+
 (chordRows.length?'<h4>Chord-by-chord theory</h4><div class="ss-chordrows">'+chordRows.map(c=>'<div><strong>'+esc(c.name)+' · '+esc(c.role)+'</strong><small>Core chord tones: '+esc(names(c.tones))+'</small><p>'+esc(c.why)+'</p></div>').join('')+'</div><p class="ss-muted">Chord tones show the core triad/seventh, not all extensions or inversions. Capo and half-step-down information adjust sounding notes if present.</p>':'<p class="ss-muted">This excerpt does not establish the underlying chords. Add a chord screenshot to explain the harmony, not merely the scale fit.</p>')+
 '<div class="ss-actions">'+btn('scale','Compare pentatonic scales','','data-root="'+a.root+'" data-type="'+primary.type+'" data-compare="'+parallel.type+'"')+'</div></section>'
}
function draftHtml(){
 if(!draft)return'';
 const d=draft;
 return '<section class="ss-card ss-excerpt" id="ss-editor"><h3>Study an excerpt</h3><label>Section<input id="ss-section" maxlength="120" value="'+esc(d.label)+'" placeholder="Intro, verse, solo…"></label><div class="ss-excerpt-fields"><label>File type<select id="ss-kind" '+(scanBusy?'disabled':'')+'><option value="tab" '+(d.kind==='tab'?'selected':'')+'>Tab / riff</option><option value="chords" '+(d.kind==='chords'?'selected':'')+'>Chord sheet / key</option></select></label><label>Tab tuning<select id="ss-tuning" '+(scanBusy?'disabled':'')+'>'+[['guitar','Guitar · standard'],['dropd','Guitar · Drop D'],['uke','Ukulele · GCEA'],['bari','Baritone · DGBE']].map(([v,n])=>'<option value="'+v+'" '+(d.tuning===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><p class="ss-muted">Attach your original PDF or pictures to keep them in this song. Reading the music for theory is optional. For a PDF scan, choose the pages for this section.</p><input id="ss-images" type="file" accept="image/*,application/pdf,.pdf" multiple hidden><div class="ss-actions">'+btn('pick','Choose images or PDF','',scanBusy||saving?'disabled':'')+btn('scan',scanBusy?'Reading…':'Read files','',scanBusy||saving||!pending?'disabled':'')+(pending?btn('clear-images','Clear scan selection'):'')+'</div><p id="ss-scanstatus" class="ss-status" aria-live="polite">'+esc(scanMsg||'Original files are saved on this device when you save the excerpt. You can save without scanning.')+'</p>'+attachmentsHtml(d.attachments,true)+(d.attachments.length&&!d.text.trim()?'<div class="ss-actions">'+btn('save-excerpt',saving?'Saving…':'Save original file'+(d.attachments.length===1?'':'s'),'primary',saving||scanBusy?'disabled':'')+'</div>':'')+(pending?'<p class="ss-muted">'+esc(pending.map(f=>f.name).join(', '))+'</p>':'')+(pending?.some(StudioScreenshot.isPDF)?'<label>PDF pages (blank = first six)<input id="ss-pages" value="'+esc(d.pageRange)+'" placeholder="1–3 or 1,3" '+(scanBusy?'disabled':'')+'></label>':'')+'<label>Recognized or pasted music<textarea id="ss-music" rows="5" maxlength="20000" placeholder="A F#m D E or Notes: A B C# E F#">'+esc(d.text)+'</textarea></label><label>Home key (optional)<select id="ss-home">'+homeOptions(d.home)+'</select></label><label>My theory notes<textarea id="ss-comment" rows="2" maxlength="3000" placeholder="What did I notice? What should I practice?">'+esc(d.comment)+'</textarea></label><div class="ss-actions">'+btn('analyze','Explain theory','')+btn('save-excerpt',saving?'Saving…':'Save files & excerpt','primary',saving||scanBusy?'disabled':'')+btn('cancel-excerpt','Cancel')+'</div><div id="ss-analysis">'+(d.text.trim()?analysisHtml(normalizeText(d.text,d.tuning),d.home):'')+'</div></section>';
}
// Difficulty refers to the reviewed tab edition, not every possible arrangement of a song.
const TAB_DIFFICULTY={
 muse:{score:3.5,reason:'Independent ringing bass and upper notes, half-step bends, hammer-ons, borrowed chord colors and a lilting 6/8 pulse. The complete arrangement needs coordination beyond open-chord strumming.',start:'Begin with the intro in two-bar loops at a slow pulse.'},
 bon:{score:4,reason:'The supplied lead track needs accurate half/full-step bends, sustained vibrato, high-fret position changes and a later solo, with 12/8 and 6/8 groupings.',start:'Learn the intro slowly, using unbent target notes before expressive bends.'},
 santana:{score:4.5,reason:'Singing lead bends, vibrato, position shifts, two solos and rhythmic accompaniment. The optional faster Gypsy Queen section adds another technique and timing challenge.',easier:4,easierLabel:'Core lesson',start:'Learn the opening D-minor melody and two-bar phrases first; leave Gypsy Queen until the core lesson is mastered.'},
 letitbe:{score:4,reason:'The supplied PDF is the lead guitar part: it includes slides, hammer-ons, pull-offs, full-step bends, solo phrases and fills. It is more challenging than basic accompaniment.',easier:2,easierLabel:'Strumming version',start:'Start with C, G, Am and a small F shape in the separate simplified acoustic lesson.'},
 unwell:{score:3.5,reason:'Ringing open strings and suspended chords are approachable, but the printed part also needs tied and sixteenth-note strums, upper-neck voicings and a barre-shaped bridge.',easier:2.5,easierLabel:'Chorus first',start:'Start with the open-string chorus; master its steady changes before the upper-voicing sections.'},
 holdmyhand:{score:3,reason:'The standard-tuning rhythm tab uses repeated B, E and F♯ shapes, muted strums, quicker chord changes and occasional sixteenth-note groupings.',easier:2,easierLabel:'Capo 2 version',start:'Use compact grips, or put the capo at fret 2 and learn the A, D and E shapes relative to the capo.'},
 inmylife:{score:3.5,reason:'Bass-led strums, light arpeggios, minor-major chord changes, closed and upper-position grips, and a short two-beat measure make the full rhythm part more demanding.',easier:2.5,easierLabel:'Simplified lesson',start:'Use open-position A, E, D and Dm plus a compact F♯m; add bass movement and higher voicings later.'},
 beautifulmess:{score:4.5,reason:'The exact arrangement combines extended chord voicings, fretted bass with open treble strings, picking, palm muting, slides, compound meter and tempo changes.',easier:3,easierLabel:'Simplified lesson',start:'First feel the two big pulses of 6/8, then use the simplified compact chords before attempting the detailed picking.'},
 lethercry:{score:3,reason:'The rhythm part uses friendly open G, D, Cadd9 and Em chords, but the exact tab adds dotted rhythms, sixteenth-note groups, ties, quick chorus changes and embellishments.',easier:2,easierLabel:'Simplified lesson',start:'Start here for acoustic chord changes: anchor the ring and pinky through G–Cadd9 and use four steady downstrokes before adding syncopation.'}
};
function difficultyFor(s){const g=guideFor(s);return g&&(g.difficulty||TAB_DIFFICULTY[g.key])||null}
function difficultyLevel(score){
 if(score<=2)return {label:'Beginner',tone:'beginner'};
 if(score<3)return {label:'Advanced beginner',tone:'beginner'};
 if(score<=3.5)return {label:'Intermediate',tone:'intermediate'};
 if(score===4)return {label:'Intermediate+',tone:'challenging'};
 return {label:'Advanced',tone:'advanced'};
}
function difficultyBadge(d){
 if(!d)return '<span class="ss-difficulty-badge unrated">Not rated</span>';
 const l=difficultyLevel(d.score);
 return '<span class="ss-difficulty-badge '+l.tone+'"><span class="ss-difficulty-score">Tab '+esc(d.score)+'/5</span> · '+esc(l.label)+'</span>';
}
function difficultyRow(s){
 const d=difficultyFor(s);
 return '<span class="ss-song-rating">'+difficultyBadge(d)+(d?.easier?'<small class="ss-easier-rating">'+esc(d.easierLabel)+' · '+esc(d.easier)+'/5</small>':'')+'</span>';
}
function difficultyDetails(s){
 const d=difficultyFor(s);
 if(!d)return '<div class="ss-difficulty-details"><div>'+difficultyBadge(null)+'</div><p>This arrangement has not been reviewed for difficulty yet. Key and note recognition alone cannot reliably judge the rhythm, fingerings or technique demands.</p></div>';
 return '<div class="ss-difficulty-details"><div>'+difficultyBadge(d)+'</div><p><strong>Why this rating:</strong> '+esc(d.reason)+'</p>'+(d.easier?'<p><strong>'+esc(d.easierLabel)+' · '+esc(d.easier)+'/5:</strong> ' +esc(d.start)+'</p>':'<p><strong>Where to start:</strong> '+esc(d.start)+'</p>')+'<small>Rating is for the reviewed tab edition in the guide. A different arrangement can have a different difficulty.</small></div>';
}
function libraryHtml(){
 const s=song(activeSong);
 if(!s)return '<section class="ss-card"><h2>My song library</h2><p>Keep the music, theory and practice targets from every song you study. Original PDFs, images, practice plans and theory stay on this device.</p><p class="ss-difficulty-legend"><strong>Tab difficulty:</strong> 1 = easiest, 5 = advanced. Easier practice versions are rated separately. Ratings reflect the reviewed arrangement, not just the song.</p>'+btn('new-song','Add a song','primary')+'</section>'+state.songs.map(s=>'<button class="ss-songrow ss-rated-songrow" data-ss="song" data-id="'+esc(s.id)+'"><span class="ss-song-summary"><strong>'+esc(s.title)+'</strong><small>'+esc(s.artist||'Unknown artist')+' · '+s.excerpts.length+' saved excerpt'+(s.excerpts.length===1?'':'s')+' · '+s.excerpts.reduce((n,e)=>n+(e.attachments||[]).length,0)+' files'+(guideFor(s)?' · Lesson: '+coreDone(s,guideFor(s))+'/'+coreCount(guideFor(s)):'')+'</small></span>'+difficultyRow(s)+'</button>').join('')+(view==='library'&&activeSong==='new'?newSongHtml():'');
 return '<div class="ss-actions">'+btn('library-home','‹ My songs')+'</div><section class="ss-card"><h2>'+esc(s.title)+'</h2><p>'+esc(s.artist)+'</p>'+difficultyDetails(s)+btn('daily-song','Practice this song','primary')+artistLink(s.title,s.artist)+'<label class="ss-song-notes">My practice notes<textarea id="ss-songnotes" rows="2" maxlength="8000">'+esc(s.notes)+'</textarea></label>'+btn('save-song-notes','Save notes')+'</section>'+(window.StudioScaleMap?.overview(guideFor(s))||'')+coachGuide(s)+'<details class="ss-level" '+(s.practicePlan&&!guideFor(s)?'open':'')+'><summary><span><b>ChatGPT practice plan</b><small>Personal coaching notes</small></span><span>Plan</span></summary><div class="ss-excerpt-saved"><p class="ss-muted">Upload a tab in your ChatGPT conversation, ask for a personalized plan, and paste the response here.</p><label>Practice plan<textarea id="ss-practice-plan" rows="6" maxlength="16000" placeholder="Paste your practice suggestions from ChatGPT…">'+esc(s.practicePlan||'')+'</textarea></label>'+btn('save-plan','Save practice plan','primary')+'</div></details>'+
 '<section class="ss-card"><h3>Tab and chord excerpts</h3><p>Save a complete PDF or study each riff/section separately. Scan only when you want theory.</p>'+btn('add-excerpt','Add image / PDF / text excerpt','primary')+'</section>'+draftHtml()+
 s.excerpts.map(e=>'<details class="ss-level"><summary><span><b>'+esc(e.label)+'</b><small>Saved '+esc(e.saved.slice(0,10))+'</small></span><span>'+((e.attachments||[]).length?(e.attachments.length+' file'+(e.attachments.length===1?'':'s')):'Theory')+'</span></summary><div class="ss-excerpt-saved">'+attachmentsHtml(e.attachments)+(e.attachments||[]).map(f=>attachmentReport(f,s,e)).join('')+(e.text.trim()?'<details class="ss-recognized"><summary>Recognized music</summary><pre>'+esc(e.text)+'</pre></details>':'')+(e.comment?'<p><b>My notes:</b> '+esc(e.comment)+'</p>':'')+(e.text.trim()?analysisHtml(e.text,e.home):'<p class="ss-muted">Original file saved. Edit excerpt to add notes or scan music for theory.</p>')+'<div class="ss-actions">'+btn('edit-excerpt','Edit excerpt','','data-id="'+esc(e.id)+'"')+btn('delete-excerpt','Remove excerpt','warn','data-id="'+esc(e.id)+'"')+'</div></div></details>').join('')+
 '<div class="ss-actions">'+btn('delete-song','Remove song','warn')+'</div>'
}
function newSongHtml(){return '<section class="ss-card" id="ss-new"><h3>Add a song</h3><label>Song title<input id="ss-title" maxlength="120" placeholder="Song title"></label><label>Artist<input id="ss-artist" maxlength="120" placeholder="Artist"></label><div class="ss-actions">'+btn('create-song','Create song','primary')+btn('library-home','Cancel')+'</div></section>'}
function readDraft(){if(!draft)return;for(const [id,k] of [['ss-section','label'],['ss-music','text'],['ss-comment','comment'],['ss-home','home'],['ss-kind','kind'],['ss-tuning','tuning'],['ss-pages','pageRange']])if($(id))draft[k]=$(id).value}
async function scan(){
 if(!draft||!pending?.length||scanBusy)return;readDraft();const token=++scanToken,files=pending.slice(),kind=draft.kind,tuning=draft.tuning,range=draft.pageRange;
 scanBusy=true;scanMsg='Preparing files…';render();
 const tell=m=>{if(token!==scanToken)return;scanMsg=m;if($('ss-scanstatus'))$('ss-scanstatus').textContent=m};
 const materials=[],info=[],errors=[];let failures=0;
 for(let i=0;i<files.length;i++){
  if(token!==scanToken)return;
  try{const report=m=>tell('File '+(i+1)+'/'+files.length+' · '+m),active=()=>token===scanToken;const r=StudioScreenshot.isPDF(files[i])?await StudioScreenshot.readPDF(files[i],kind,tuning,range,report,active):await StudioScreenshot.read(await StudioScreenshot.decode(files[i]),kind,tuning,report,active);if(r.text)materials.push(r.text);else failures++;if(r.info)info.push(r.info)}catch(e){if(token!==scanToken)return;failures++;errors.push(e.message);tell('File '+(i+1)+': '+e.message)}
 }
 if(token!==scanToken)return;
 readDraft();scanBusy=false;
 if(materials.length){
  const extracted=materials.join('\n');
  draft.text=(draft.text.trim()?draft.text.trim()+'\n':'')+extracted;
  scanMsg='Read '+materials.length+' of '+files.length+' files. '+info.join(' ')+(failures?' Some were unreadable. ':' ')+'Review and correct extracted music; the original files are still attached. Save files & excerpt to keep both.';
 }else scanMsg=errors.length?errors.join(' '):'No readable chords or tab notes. Try another page, a closer crop, another file type, or paste the text.';
 if(materials.length)pending=null;render();
}
function render(){
 if(!A||!$('studio-study-view'))return;
 if(lastInstrument!==null&&lastInstrument!==A.instId()&&view==='lesson'){stopMic();stopDemo();view='path';run=null;lessonId=null;phase='learn'}lastInstrument=A.instId();
 if(view==='lesson'&&!unlocked(lessonId)){view='path';run=null;phase='learn'}
 const root=$('studio-study-view'),legacy=$('studio-legacy-view');
 root.innerHTML=nav()+(notice&&view!=='lesson'?'<p class="ss-status" role="status">'+esc(notice)+'</p>':'')+(view==='legacy'?'<section class="ss-card"><h2>Practice routines</h2><p>Your original lesson routines and completion history are preserved here. The new learning path tracks mastery separately.</p></section>':view==='library'?libraryHtml():view==='lesson'?lessonHtml():pathHtml());
 if(legacy)legacy.hidden=view!=='legacy';
 if(view==='legacy')A.legacy();
 const ref=root.querySelector('.ss-reference');if(ref)ref.addEventListener('toggle',()=>{if(ref.open&&run&&!run.complete){run.hints=true;run.showHint=true;updateRun()}});
}
function handle(e){
 const b=e.target.closest('[data-ss]');if(!b)return;
 const a=b.dataset.ss,id=b.dataset.id,v=b.dataset.v,l=getLesson(lessonId);if(saving)return;
 if(a==='nav'){switchView(v);return}if(a==='lesson'){openLesson(id);return}
 if(a==='guided'||a==='recall'){startRun(a==='recall');return}
 if(a==='fret'){if(!run||run.complete)return;const m=A.open()[+b.dataset.s]+ +b.dataset.f;A.play(m);answer(m,'screen');return}
 if(a==='mic'){startMic();return}
 if(a==='hint'){if(run&&!run.complete){run.hints=true;run.showHint=true;run.message='Hint: '+run.steps[run.i].note;updateRun()}return}
 if(a==='restart'){startRun(phase==='recall');return}
 if(a==='hear-target'){if(run&&!run.complete){stopMic();A.play(run.steps[run.i].m);updateRun()}return}
 if(a==='demo'&&l){if(phase==='recall'&&run&&!run.complete){run.hints=true;run.showHint=true;updateRun()}demo(l.segments[+b.dataset.i]);return}
 if(a==='hear-chord'&&l){stopMic();if(run&&phase==='recall'&&!run.complete){run.hints=true;updateRun()}const s=l.segments[+b.dataset.i];A.type(s.type).iv.forEach((v,i)=>A.play(48+s.root+v));return}
 if(a==='map'&&l){const s=l.segments[+b.dataset.i];if(run&&phase==='recall'&&!run.complete)run.hints=true;pause();A.map(s.root,s.type,'');return}
 if(a==='scale'){const root=+b.dataset.root,type=b.dataset.type,cmp=b.dataset.compare||'';if(root>=0&&root<12&&A.type(type).id===type){pause();A.map(root,type,cmp)}return}
 if(a==='save-suggestion'){saveSuggestion(id);return}
 if(a==='library-home'){if(!discardDraft())return;scanToken++;scanBusy=false;activeSong=null;draft=null;pending=null;render();A.scrollTop();return}
 if(a==='new-song'){activeSong='new';render();requestAnimationFrame(()=>$('ss-new')?.scrollIntoView({block:'start'}));return}
 if(a==='create-song'){const title=$('ss-title')?.value.trim(),artist=$('ss-artist')?.value.trim();if(!title){notice='Enter a song title.';render();return}
 const existing=state.songs.find(s=>s.title.toLowerCase()===title.toLowerCase()&&s.artist.toLowerCase()===(artist||'').toLowerCase());
 const x=existing||{id:uid(),title,artist:artist||'',notes:'',excerpts:[]};if(!existing)state.songs.push(x);activeSong=x.id;const text=libraryPrefill,source=librarySource;libraryPrefill='';librarySource=null;persist();notice='';makeDraft(null,text,source);return}
 if(a==='song'){activeSong=id;draft=null;notice='';if(libraryPrefill||librarySource){const t=libraryPrefill,source=librarySource;libraryPrefill='';librarySource=null;makeDraft(null,t,source)}else render();A.scrollTop();return}
 const s=song(activeSong);if(!s)return;
 if(a==='daily-song'){if(draft&&!discardDraft())return;draft=null;pending=null;dp.songId=s.id;dp.section=null;dp.focus='all';dp.chosen=null;dp.run=null;dp.notice='';try{localStorage.setItem(DAILY_PICK_KEY,s.id)}catch(_){}A.enterDaily();return}
 if(a==='coach-pass'||a==='coach-repeat'){const msg=recordCoach(s,Number(b.dataset.i),a==='coach-pass');if(msg){const el=$('ss-coach');if(el){el.outerHTML=coachGuide(s,msg);const target=$('ss-coach')?.querySelector('details[open]');if(target&&a==='coach-pass'&&stageProgress(s)[Number(b.dataset.i)]===3)target.scrollIntoView({block:'nearest'});}}return}
 if(a==='save-plan'){s.practicePlan=$('ss-practice-plan').value.slice(0,16000);notice=persist()?'Practice plan saved.':'Practice plan could not be saved.';render();return}
 if(a==='view-file'){showFile(id);return}
 if(a==='scale-map'){openScaleMap(id);return}
 if(a==='use-file'&&draft&&!scanBusy){readDraft();const d=draft,meta=d.attachments.find(f=>f.id===id);if(!meta)return;(async()=>{try{const source=d.newFiles.get(id)|| (await fileRead(id))?.blob;if(draft!==d)return;if(!source)throw new Error('Original file is missing. Reattach it from Files.');pending=[new File([source],meta.name,{type:meta.type})];draft.pageRange='';scanMsg='Ready to read '+meta.name+'. Choose the pages and tap Read files.';render()}catch(e){scanMsg=e.message;render()}})();return}
 if(a==='remove-file'&&draft&&!scanBusy){readDraft();const f=draft.attachments.find(x=>x.id===id);if(f){draft.attachments=draft.attachments.filter(x=>x.id!==id);draft.newFiles.delete(id);if(pending){pending=pending.filter(x=>x.name!==f.name||x.size!==f.size);if(!pending.length)pending=null}scanMsg='File removed from this draft. Save to apply changes.';render()}return}
 if(a==='save-song-notes'){s.notes=$('ss-songnotes').value.slice(0,8000);persist();notice='Practice notes saved.';render();return}
 if(a==='add-excerpt'){if(draft&&!discardDraft())return;makeDraft();requestAnimationFrame(()=>$('ss-editor')?.scrollIntoView({block:'start'}));return}
 if(a==='edit-excerpt'){if(draft&&!discardDraft())return;const x=s.excerpts.find(e=>e.id===id);if(x){makeDraft(x);requestAnimationFrame(()=>$('ss-editor')?.scrollIntoView({block:'start'}))}return}
 if(a==='pick'){$('ss-images')?.click();return}if(a==='scan'){scan();return}
 if(a==='clear-images'){readDraft();scanToken++;scanBusy=false;pending=null;scanMsg='Scan selection cleared. Original attachments remain in the draft.';render();return}
 if(a==='analyze'&&draft){readDraft();draft.text=normalizeText(draft.text,draft.tuning);render();return}
 if(a==='save-excerpt'){saveExcerpt(s);return}
 if(a==='cancel-excerpt'){if(draft?.newFiles?.size&&!discardDraft())return;scanToken++;scanBusy=false;draft=null;pending=null;render();return}
 if(a==='delete-excerpt'&&confirm('Remove this saved excerpt, its theory and original files?')){const old=s.excerpts,removed=old.find(e=>e.id===id);s.excerpts=old.filter(e=>e.id!==id);if(persist()){fileWrite([], (removed?.attachments||[]).map(f=>f.id)).catch(()=>{});if(draft?.id===id){draft=null;pending=null;scanToken++;scanBusy=false}}else s.excerpts=old;render();return}
 if(a==='delete-song'&&confirm('Remove this song, its saved excerpts and original files?')){const old=state.songs;state.songs=old.filter(x=>x.id!==s.id);if(persist()){fileWrite([],s.excerpts.flatMap(e=>(e.attachments||[]).map(f=>f.id))).catch(()=>{});activeSong=null;draft=null;pending=null;scanToken++;scanBusy=false}else state.songs=old;render()}
}
function openLibrary(prefill='',source=null){
 if(view==='library'&&draft&&!discardDraft())return;pause();view='library';notice='';activeSong=prefill||source?'new':null;draft=null;pending=null;
 libraryPrefill=String(prefill||'').slice(0,20000);librarySource=source||null;
 A.enter();render();A.scrollTop()
}
function restore(raw){
 const x=cleaned(raw);
 for(const inst of Object.keys(x.tracks)){
  const b=state.tracks[inst]||(state.tracks[inst]=x.tracks[inst]);
  for(const [id,r] of Object.entries(x.tracks[inst].records)){const own=b.records[id];if(!own||r.mastered&&!own.mastered||r.passes>own.passes)b.records[id]=r;else if(r.guided)own.guided=true}
 }
 for(const s of x.songs){const own=state.songs.find(a=>a.id===s.id||a.title.toLowerCase()===s.title.toLowerCase()&&a.artist.toLowerCase()===s.artist.toLowerCase());if(!own)state.songs.push(s);else{if(!own.notes)own.notes=s.notes;if(!own.practicePlan)own.practicePlan=s.practicePlan;if(guideFor(own)){const a=stageProgress(own),b=stageProgress(s);own.coachProgress=a.map((v,i)=>Math.max(v,b[i]||0))}for(const e of s.excerpts)if(!own.excerpts.some(a=>a.id===e.id))own.excerpts.push(e)}}
 persist();render();
}
function stageFiles(selected){
   if(!draft||!selected.length)return;
   const pdf=selected.find(StudioScreenshot.isPDF),batch=pdf?[pdf]:selected.slice(0,6);
   pending=[];let skipped=0;
   for(const f of batch){
    const type=fileType(f);if(!type||f.size>MAX_FILE||!f.size){skipped++;continue}
    const existing=draft.attachments.find(x=>x.name===f.name&&x.size===f.size&&x.type===type);
    if(!existing&&draft.attachments.length>=MAX_ATTACH){skipped++;continue}
    const meta=existing||{id:uid(),name:f.name.slice(0,240),type,size:f.size};
    if(!existing)draft.attachments.push(meta);
    draft.newFiles.set(meta.id,f);pending.push(f);
   }
   if(!pending.length)pending=null;draft.pageRange='';
   scanMsg=pending?'Attached '+pending.length+' file'+(pending.length===1?'':'s')+' to this draft. Save files & excerpt to keep them, or read the files for theory.':'Choose a supported PDF or image under 25 MB.';
   if(skipped)scanMsg+=' '+skipped+' file(s) skipped (unsupported, too large, or excerpt limit).';
   if(pdf&&selected.length>1)scanMsg+=' Select other files in another batch.';else if(selected.length>6)scanMsg+=' Select remaining pictures in another batch.';
}
// Song-driven daily practice: original section-specific coaching, not the tab itself.
// Focus selection is local and independent of the generic seven-step routine.
const DAILY_PICK_KEY='fbstudio-beta-daily-song-v1';
const DAILY_FOCUS={
 muse:[
  [[9,'Mp'],[9,'mp'],[9,'7']],
  [[9,'mp'],[9,'mix'],[9,'7']],
  [[9,'Mp'],[9,'7'],[4,'7']],
  [[9,'ion'],[6,'min'],[5,'maj'],[9,'maj'],[4,'7']],
  [[9,'Mp'],[9,'mp'],[9,'7']]
 ],
 bon:[
  [[2,'mp'],[5,'ion'],[2,'min']],
  [[2,'mp'],[5,'Mp']],
  [[2,'mp'],[5,'ion']],
  [[2,'mp'],[5,'Mp']],
  [[2,'mp'],[5,'ion']]
 ],
 santana:[
  [[2,'mp'],[2,'aeo'],[2,'min']],
  [[2,'mp'],[2,'min']],
  [[2,'bl'],[2,'m7']],
  [[2,'aeo'],[2,'m7'],[7,'min'],[9,'min']],
  [[2,'mp'],[2,'bl']],
  [[9,'mp'],[2,'maj'],[2,'min']]
 ],
 letitbe:[
  [[0,'ion'],[0,'maj'],[9,'min'],[5,'maj'],[7,'maj']],
  [[0,'ion'],[0,'maj'],[9,'min'],[5,'maj'],[7,'maj']],
  [[0,'ion'],[0,'maj'],[7,'maj'],[9,'min'],[5,'maj']],
  [[0,'ion'],[0,'maj'],[9,'min'],[5,'maj'],[7,'maj']],
  [[0,'Mp'],[0,'ion']]
 ],
 unwell:[
  [[9,'ion'],[9,'sus2'],[2,'sus2'],[4,'maj'],[6,'m7']],
  [[9,'ion'],[9,'sus2'],[2,'sus2'],[6,'m7'],[4,'maj']],
  [[9,'ion'],[1,'min'],[6,'min'],[9,'maj'],[4,'maj']],
  [[9,'ion'],[2,'sus2'],[6,'min'],[4,'maj']],
  [[9,'ion'],[1,'min'],[6,'min'],[9,'sus2']]
 ],
 holdmyhand:Array.from({length:5},()=>[[11,'ion'],[11,'maj'],[4,'maj'],[6,'maj']]),
 inmylife:[
  [[9,'ion'],[9,'maj'],[4,'maj'],[2,'maj'],[2,'min'],[6,'min']],
  [[9,'ion'],[9,'maj'],[4,'maj'],[6,'min'],[2,'maj']],
  [[9,'ion'],[7,'maj'],[2,'min'],[6,'min'],[11,'5']],
  [[9,'ion'],[9,'maj'],[2,'maj'],[2,'min'],[7,'maj']],
  [[9,'ion'],[9,'maj'],[2,'maj'],[2,'min']]
 ],
 beautifulmess:[
  [[4,'ion'],[4,'maj']],
  [[4,'ion'],[4,'maj'],[8,'min'],[6,'min'],[9,'maj'],[11,'maj']],
  [[4,'ion'],[8,'m7'],[6,'m7'],[9,'maj'],[11,'maj'],[6,'maj']],
  [[4,'ion'],[8,'m7'],[6,'m7'],[9,'add9'],[11,'maj']]
 ],
 lethercry:[
  [[7,'ion'],[7,'maj'],[0,'add9'],[2,'maj'],[4,'min']],
  [[7,'ion'],[7,'maj'],[2,'maj'],[0,'add9']],
  [[7,'ion'],[4,'min'],[7,'maj'],[2,'maj'],[0,'add9']],
  [[7,'ion'],[7,'maj'],[0,'add9'],[2,'maj'],[4,'min']],
  [[7,'ion'],[2,'maj'],[2,'sus4']]
 ]
};
const DAILY_LOOPS={
 muse:[['Bar 1: establish the A bass and major color.','Bar 2: isolate the A7 color.','Join bars 1–2 at a relaxed pulse.'],['Bar 2: rehearse the bend against its unbent target.','Bars 4–5: isolate the next bend and release.','Join the short phrases slowly.'],['Bars 3–4, then 5–6, then 7–8.','Join bars 1–8 in two-bar chunks.','Replay the intro before entering the verse at bar 9.'],['Verse bars 9–24: reuse the intro vocabulary in short loops.','Chorus bars 25–27: rehearse each harmony change.','Connect the remainder of bars 25–32.'],['Connect intro, verse and chorus.','Final chorus bars 73–80.','Outro bars 81–88; practice the ending at the slower tempo.']],
 bon:[['Intro bars 1–2: slow note identification and phrasing.','Bars 3–4, then 5–6, then 7–8.','Link all eight bars without forcing bends.'],['Intro bars 1–2: match unbent target pitch before each bend.','Bars 3–4: isolate each bend and release.','Connect bars 1–4 slowly.'],['Intro bars 1–4: sustain and rests.','Bars 5–8: vibrato and position changes.','Join bars 1–8 with the printed pulse.'],['Fill in bar 19, then bar 21.','Bar 37; next bars 39–41.','Practice the lead entrances after the rests.'],['Pickup into bar 59; isolate phrases through bar 66.','Solo: two-bar loops, especially position shifts.','Final fill bars 83–85.']],
 santana:[['Intro bars 1–4: locate the notes and sustain.','Bars 5–8: practice at slow tempo.','Bars 9–13: connect the opening.'],['Bars 14–17: rehearse each bend target.','Bars 18–22: connect lead positions.','Repeat bars 14–22 with even phrasing.'],['Solo 1 bars 23–26; then 27–30.','Bars 31–35: isolate the blue-note passage.','Join Solo 1 with relaxed alternate picking.'],['Organ solo bars 36–43: rhythm and muted strokes.','Verse bars 44–66: chord changes in short loops.','Link rhythm sections, then compare Dm/Gm/Am tones.'],['Pickup 67 and Solo 2 bars 68–91 in two-bar loops.','Verse 3 and outro bars 92–111.','Reconnect the lead and rhythm sections.'],['Bridge bars 112–114: meter change.','Ending from bar 115: contrast the major voicing.','Bars 160–167: slow low-string riff-region practice; then remaining ending.']],
 letitbe:[['Practice C ↔ Am, then small F ↔ G.','Repeat one chord per bar in an original exercise.','Use a separate rhythm chord chart; the supplied PDF is lead guitar.'],['Original practice loop using the four chord shapes.','First downstrokes, then relaxed eighth-note hand motion.','Only increase pace when every change is clean.'],['Page 1 mm. 5–16: locate verse/chorus landmarks.','Play the simplified accompaniment with the recording or rhythm chart, not the lead tab.','Link verse and chorus without stopping.'],['Practice the verse and chorus separately.','Use the recording and rhythm chart to connect the transitions and outro.','The supplied lead PDF is a reference, not an exact accompaniment chart.'],['Page 1 bridge mm. 33–35.','Solo mm. 36–44 in two-measure loops.','Page 2: isolate each fill.']],
 unwell:[['Mm. 1–2: rehearse open-string shapes without rhythm.','Mm. 3–4: connect the changes.','Repeat the entire four-measure intro slowly.'],['Mm. 21–24: keep even subdivision.','Mm. 25–28: loop the chorus changes.','Join the eight-measure chorus.'],['Page 1 mm. 9–16, then 17–20: follow the active guitar part and rests.','Mm. 21–28: connect to chorus.','Page 2 mm. 29–48 in small loops.'],['Mm. 49–52, then 53–56: bridge.','From m. 57: reconnect to the last section.','Play the full simplified accompaniment.'],['Page 1 mm. 17–20: upper shapes.','Page 2 mm. 35–40: isolate changes.','Repeat one voicing at a time, then match the rhythm.']],
 holdmyhand:[['Mm. 1–4: rehearse compact shapes.','Mm. 13–16: practice the quicker changes.','Repeat the B/E/F♯ family slowly; capo 2 alternative is in the lesson.'],['Intro mm. 1–4: steady muted pulse.','Verse mm. 5–8, then 9–12.','Link intro and verse without extra beats.'],['Mm. 13–16: pre-chorus changes.','Page 2 mm. 29–32, then 33–36.','Practice transitions between sections.'],['Intro and verse, then chorus.','Solo backing and subsequent verse/chorus.','Outro; perform with uninterrupted pulse.'],['Mm. 1–4: full barre shapes at a slow tempo.','Mm. 13–16: changes with rests.','Page 2 chorus: add the detailed rhythm.']],
 inmylife:[['Mm. 1–4: open shapes and clean changes.','Mm. 5–8: practice the next short loop and listen for the D/Dm contrast wherever printed.','Mm. 9–12: link the verse shapes.'],['Mm. 5–8: bass-to-strum motion.','Mm. 9–12: keep pulse through changes.','Connect mm. 5–12.'],['Mm. 13–16: isolate the borrowed chord colors.','Mm. 17–20: practice the remaining chorus changes.','Join the chorus in a slow loop.'],['Page 1: verse into chorus.','Page 2: solo accompaniment and ending.','Count the shorter measure as printed; connect the song.'],['Page 1 mm. 5–12: practice upper grips in pairs.','Page 2 mm. 39–46: isolate shifts.','Match the printed voicings only after simplified chords feel easy.']],
 beautifulmess:[['Mm. 1–3: count the two big pulses.','Mm. 4–6, then 7–9: keep the 6/8 feel.','Play a simplified bass-and-strum exercise.'],['Mm. 2–9: prepare the intro chord shapes.','Mm. 10–15, then 16–21: verse changes.','Connect the simplified intro and verse.'],['From m. 10: verse, one small loop at a time.','From m. 30: chorus; page 2 mm. 33–41.','Connect the simplified verse and chorus.'],['Mm. 22–29: isolate ringing voicings.','Mm. 42–45: exact picking in short phrases.','Mm. 82–89: rehearse the ending details.']],
 lethercry:[['Mm. 1–4: open shape preparation.','Mm. 5–8, then 9–16: chord changes.','M. 20: isolate quicker transitions.'],['Mm. 1–4: relaxed intro pulse.','Mm. 5–8, then 9–12 and 13–16: verse.','Link intro and verse.'],['Mm. 17–20: chorus changes; isolate m. 20.','Mm. 21–24: connect the chorus.','Page 2 mm. 37–44: repeat the chorus pattern.'],['Pages 1–3: intro and verse, then chorus.','Solo backing, break and third verse.','Held ending, then a full simplified accompaniment.'],['Mm. 1–4: slower printed rhythm.','M. 20: quick changes.','Page 3 m. 62: Dsus4 embellishment; then final choruses.']]
};
let dp={songId:'',section:null,focus:'all',chosen:null,run:null,notice:'',busy:false};
try{dp.songId=String(localStorage.getItem(DAILY_PICK_KEY)||'')}catch(e){}
function dailyOptions(s){
 const g=guideFor(s);
 return g?g.stages.map((st,i)=>({title:st.title,ref:st.ref,tempo:st.tempo,learn:st.learn,drill:st.drill,apply:st.apply,check:st.check,loops:DAILY_LOOPS[g.key]?.[i]||[st.apply],specs:(DAILY_FOCUS[g.key]?.[i]||g.scales.map(x=>[x[3],x[4]])).map(([root,type])=>spec(seg(root,type))),index:i,reviewed:true})):
 s.excerpts.map((e,i)=>{
  let a=null;try{if(e.text.trim())a=analysis(e.text,e.home)}catch(_){}
  return {title:e.label||'Saved excerpt',ref:'Saved excerpt · '+(e.label||'original tab'),tempo:'Start slowly; follow your own tab',learn:'Check the recognized notes and chords against your original before practicing.',drill:'Name and play the notes of the selected scale slowly. Compare the chord tones in the song library.',apply:'Choose a one- or two-measure loop from this excerpt; repeat slowly, then connect to the next loop.',check:'Play the chosen loop cleanly three times at a comfortable tempo.',loops:['Choose a short loop in your saved excerpt.','Practice the loop slowly, then connect to the next phrase.'],specs:a&&!a.empty?[a.keySpec,a.primary,a.parallel]:[],index:i,reviewed:false};
 });
}
function dailyDefault(s){const g=guideFor(s);if(!g)return 0;const i=stageProgress(s).findIndex(n=>n<3);return i<0?0:i}
function dailySelection(){
 let s=song(dp.songId);if(!s){s=state.songs.find(x=>guideFor(x))||state.songs[0];dp.songId=s?.id||'';dp.section=null;dp.focus='all';dp.chosen=null;}
 if(!s)return {};
 const options=dailyOptions(s);
 if(dp.section===null||!options[dp.section])dp.section=dailyDefault(s);
 return {s,options,plan:options[dp.section]};
}
function dailyNotes(plan,focus='all'){
 if(!plan)return [];
 const chosen=focus==='all'?plan.specs:plan.specs.filter((_,i)=>String(i)===String(focus));
 const map=new Map(),chords=new Set(plan.specs.filter(s=>s.t.k==='c').flatMap(s=>s.pcs));
 for(const s of chosen)for(let i=0;i<s.pcs.length;i++){const pc=s.pcs[i];if(!map.has(pc))map.set(pc,{pc,note:s.notes[i],chord:chords.has(pc)})}
 return [...map.values()];
}
function dailyPositions(notes,open,maxF){
 // Two different string positions per pitch where possible, within the configured range.
 const positions=notes.map(n=>({note:n,positions:open.flatMap((m,s)=>Array.from({length:maxF+1},(_,f)=>({s,f,m:m+f})).filter(p=>mod(p.m)===n.pc))})).filter(n=>n.positions.length);
 return [0,1].flatMap(round=>positions.map(({note,positions},i)=>{const p=positions[(i+round)%positions.length];return {...p,...note}}));
}
function dpBtn(action,label,cls='',attrs=''){return '<button type="button" class="btn '+cls+'" data-dp="'+action+'" '+attrs+'>'+esc(label)+'</button>'}
function dailyFiles(s,plan){
 const files=s.excerpts.flatMap(e=>(e.attachments||[]).map(f=>({...f,excerpt:e.label})));
 const page=Number(/pages?\s+(\d+)/i.exec(plan?.ref||'')?.[1]||0);
 return '<section class="dp-files"><h4>Practice tab</h4>'+(files.length?files.map(f=>'<div class="dp-file"><span><strong>'+esc(f.name)+'</strong><small>'+esc(f.excerpt||'Saved original')+' · '+fileSize(f.size)+'</small></span>'+dpBtn('file','Open '+(f.type==='application/pdf'?'PDF':'image'),'primary','data-id="'+esc(f.id)+'" data-page="'+page+'"')+(f.type==='application/pdf'?dpBtn('scale-map','Scale colors','','data-id="'+esc(f.id)+'" data-page="'+page+'"'):'')+'</div>').join(''):'<p class="ss-muted">No original tab is saved for this song on this device. Add your downloaded PDF or screenshot once; it will also appear in your song library.</p>')+
 '<input id="dp-file-input" type="file" accept="application/pdf,.pdf,image/*" multiple hidden>'+dpBtn('attach',dp.busy?'Saving…':files.length?'Attach another tab':'Attach PDF or pictures','',dp.busy?'disabled':'')+(page&&files.length?'<p class="ss-muted">If your PDF viewer opens at the beginning, go to page '+page+' and use the measure references above.</p>':'')+'</section>';
}
function dailySetup(s,options,plan){
 const g=guideFor(s),p=g?stageProgress(s):[],active=g?dailyDefault(s):0;
 const focused=plan?.specs?.[Number(dp.focus)];
 const noteOptions=dailyNotes(plan,dp.focus),limit=Math.min(24,Math.max(0,A.maxF())),open=A.open();
 const playable=new Set(dailyPositions(noteOptions,open,limit).map(n=>n.pc));
 const picked=dp.chosen===null?noteOptions.filter(n=>playable.has(n.pc)).map(n=>n.pc):dp.chosen.filter(n=>playable.has(n));
 return '<section class="ss-card dp-setup"><h2>Practice a song</h2><label>Choose a song<select id="dp-song" aria-label="Practice song" '+(dp.busy?'disabled':'')+'>'+state.songs.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===s.id?'selected':'')+'>'+esc(x.title+' — '+(x.artist||'Unknown artist'))+'</option>').join('')+'</select></label>'+
 (options.length?'<label>Choose a section<select id="dp-section" aria-label="Practice section">'+options.map((o,i)=>'<option value="'+i+'" '+(i===dp.section?'selected':'')+'>'+esc((g?(p[i]===3?'✓ Mastered · ':i===active?'Next · ':'Review · '):'')+o.title)+'</option>').join('')+'</select></label>':'<p>No reviewed lesson or saved excerpt yet. Add a tab and recognized notes to the song library, or ask for a personalized song guide.</p>')+
 (plan?'<div class="dp-section-ref"><small>Today’s tab section</small><strong>'+esc(plan.ref)+'</strong><span>'+esc(plan.tempo)+'</span></div><label>Note focus<select id="dp-focus" aria-label="Note focus"><option value="all" '+(dp.focus==='all'?'selected':'')+'>Recommended: '+esc(plan.reviewed?'scale + relevant chord tones':'recognized scales')+'</option>'+plan.specs.map((sp,i)=>'<option value="'+i+'" '+(dp.focus===String(i)?'selected':'')+'>'+esc(sp.t.k==='c'?chordName(sp)+' chord tones':name(sp))+'</option>').join('')+'</select></label>'+
 (focused?(window.StudioScaleGuide?.render(focused.t,focused.notes,{compact:true})||''):'')+
 '<div class="dp-note-pick" aria-label="Choose notes to practice">'+noteOptions.map(n=>'<label class="dp-note-chip '+(n.chord?'chord':'')+'"><input type="checkbox" data-dp-note="'+n.pc+'" '+(picked.includes(n.pc)?'checked':'')+' '+(!playable.has(n.pc)?'disabled':'')+'><span>'+esc(n.note)+'</span></label>').join('')+'</div><small class="ss-muted">Gold = chord tone in this section. Note drill uses your selected tuning, frets 0–'+limit+'. '+(playable.size<noteOptions.length?'Some notes are unavailable in this range; adjust settings if needed.':'')+'</small><div class="dp-preview"><div><b>1 · Notes (4 min)</b><small>Find and play the selected pitches.</small></div><div><b>2 · Chords &amp; technique (4 min)</b><small>'+esc(plan.title)+'</small></div><div><b>3 · Tab loops (8 min)</b><small>'+esc(plan.ref)+'</small></div></div>'+dpBtn('start','Start song practice','primary',!picked.length?'disabled':'')+(!noteOptions.length?'<p class="ss-muted">No reliable note set yet. Add recognized notes or a reviewed lesson first.</p>':''):'')+
 '<div class="ss-actions">'+dpBtn('library','Open song lesson')+'</div>'+dailyFiles(s,plan)+'</section>';
}
function dailyBoard(r){
 const open=A.open(),strings=A.strings(),p=r.steps[r.i],rows=[];
 for(let s=open.length-1;s>=0;s--){
  let row='<span class="ss-string">'+esc(strings[s])+'</span>';
  for(let f=0;f<=r.max;f++){
   const pc=mod(open[s]+f),note=r.notes.find(n=>n.pc===pc),target=r.show&&s===p.s&&f===p.f;
   row+='<button type="button" class="ss-fret '+(r.show&&note?'tone ':'')+(target?'target ':'')+(f===0?'open':'')+'" data-dp="fret" data-s="'+s+'" data-f="'+f+'" aria-label="'+esc(strings[s]+' string '+(f?'fret '+f:'open'))+'"><span>'+(r.show&&note?esc(note.note):'·')+'</span></button>';
  }
  rows.push(row)
 }
 return '<div class="ss-board-scroll"><div class="ss-board" style="--frets:'+(r.max+1)+'"><span></span>'+Array.from({length:r.max+1},(_,i)=>'<span class="ss-fretlabel">'+(i===0?'Open':i)+'</span>').join('')+rows.join('')+'</div></div>';
}
function dailySession(s,plan,r){
 const header='<section class="ss-card dp-session"><div class="ss-eyebrow">Song practice</div><h2>'+esc(s.title)+'</h2><p>'+esc(plan.title)+'</p><div class="dp-steps">'+['Notes','Chords / technique','Tab loops'].map((n,i)=>'<span class="'+(r.stage===i?'on':r.stage>i?'done':'')+'">'+(i+1)+' '+n+'</span>').join('')+'</div>';
 if(r.stage===3)return header+'<h3>Session complete</h3><p>'+esc(r.result)+'</p><p>'+r.correct+' note positions found'+(r.self?' · '+r.self+' played by self-check':'')+(r.missed?' · '+r.missed+' missed attempts':'')+'.</p>'+dpBtn('again','Plan next session','primary')+'</section>';
 if(r.stage===0){
  const p=r.steps[r.i];
  return header+'<div class="ss-runhead"><h3>Find the song notes</h3><span>'+(r.i<r.steps.length/2?'Guided · ':'Recall · ')+r.i+' / '+r.steps.length+'</span></div><progress max="'+r.steps.length+'" value="'+r.i+'"></progress><p class="ss-muted">Start with a guided round, then find each note from memory. Play it on your instrument and tap the matching fret to check it; self-checks are not microphone-graded.</p><div class="ss-target"><small>'+esc(p.chord?'Chord tone':'Scale tone')+'</small><strong>'+esc(p.note)+'</strong><p>'+esc(A.strings()[p.s])+' string'+(r.show?' · '+(p.f?'fret '+p.f:'open'):' · find the fret')+'</p></div>'+dailyBoard(r)+'<div class="ss-actions">'+dpBtn('reveal',r.show?'Hide notes':'Show notes')+dpBtn('hear','Hear note')+(r.show?dpBtn('self','Played it on my instrument'):'')+dpBtn('skip-notes','Continue to technique')+'</div><p class="ss-status '+(r.bad?'bad':'')+'" role="status">'+esc(r.feedback)+'</p>'+dpBtn('cancel','Back to practice setup')+'</section>';
 }
 if(r.stage===1){
  const chords=plan.specs.filter(sp=>sp.t.k==='c'),scales=plan.specs.filter(sp=>sp.t.k==='s');
  return header+'<h3>Chords &amp; technique</h3><p><b>Learn:</b> '+esc(plan.learn)+'</p><p><b>Practice:</b> '+esc(plan.drill)+'</p><p class="ss-muted">'+esc(plan.tempo)+'</p>'+
   (chords.length?'<details class="ss-level"><summary>Chord shapes and scale connections</summary><div class="ss-compare ss-song-scale-grid">'+chords.map(sp=>songScaleCard(sp,{title:chordName(sp),reference:true,related:scales,button:''})).join('')+'</div></details>':'')+
   '<div class="ss-actions">'+dpBtn('tab','Continue to tab loops','primary')+dpBtn('cancel','Back to practice setup')+'</div></section>';
 }
 const g=guideFor(s),next=g?stageProgress(s).findIndex(n=>n<3):-1,canMaster=!!g&&next===plan.index;
 return header+'<h3>Play your tab section</h3><div class="dp-section-ref"><strong>'+esc(plan.ref)+'</strong><span>'+esc(plan.tempo)+'</span></div><ol class="dp-loops">'+plan.loops.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p><b>Apply:</b> '+esc(plan.apply)+'</p>'+dailyFiles(s,plan)+'<div class="ss-rule"><b>Mastery check</b><p>'+esc(plan.check)+'</p>'+(canMaster?'<p>'+stageProgress(s)[plan.index]+'/3 clean passes · self-assessed</p>':'<p class="ss-muted">'+(g?'This is a review; complete the earlier unfinished stage to advance mastery.':'This section is a saved excerpt, not a graded song guide.')+'</p>')+'</div><div class="ss-actions">'+(canMaster?dpBtn('finish-pass','Clean pass & finish','primary')+dpBtn('finish-repeat','Needs more practice'):dpBtn('finish-review','Finish practice','primary'))+dpBtn('cancel','Back to practice setup')+'</div></section>';
}
function renderDaily(){
 const root=$('studio-song-practice');if(!root||!A)return;
 const {s,options,plan}=dailySelection();
 if(!s){root.innerHTML='<section class="ss-card"><h2>Practice a song</h2><p>Add a song to your library to practice its scales, chords and tab.</p>'+dpBtn('library','Open song library','primary')+'</section>';return}
 if(dp.run&&(!plan||dp.run.songId!==s.id||dp.run.index!==plan.index||dp.run.tuning!==A.open().join(',')||dp.run.max!==Math.min(24,Math.max(0,A.maxF())))){dp.run=null;dp.notice='Practice settings changed. Start a fresh note warm-up.'}
 root.innerHTML=(dp.run?dailySession(s,plan,dp.run):dailySetup(s,options,plan))+(dp.notice?'<p class="ss-status" role="status">'+esc(dp.notice)+'</p>':'');
}
function dailyStart(s,plan){
 const notes=dailyNotes(plan,dp.focus).filter(n=>dp.chosen===null||dp.chosen.includes(n.pc)),max=Math.min(24,Math.max(0,A.maxF())),open=A.open(),steps=dailyPositions(notes,open,max);
 if(!steps.length){dp.notice='Choose at least one playable note.';renderDaily();return}
 dp.run={songId:s.id,index:plan.index,notes,steps,max,tuning:open.join(','),i:0,stage:0,show:true,hintUsed:true,bad:false,feedback:'Guided round: follow the highlighted fret and say the note aloud.',correct:0,self:0,missed:0,at:performance.now()};
 dp.notice='';renderDaily();A.scrollTop();
}
function dailyAdvance(r,kind){if(kind==='tap')r.correct++;else r.self++;r.i++;r.show=r.i<r.steps.length/2;r.hintUsed=r.show;r.bad=false;r.feedback=r.show?'Good. Follow the next highlighted note.':r.i===r.steps.length/2?'Now try the notes from memory. Reveal them whenever you need a hint.':'Good. Find the next note.';r.at=performance.now();if(r.i>=r.steps.length)r.stage=1;renderDaily()}
async function dailyAttach(s,selected){
 if(dp.busy||!s||!selected.length)return;
 dp.busy=true;dp.notice='Saving original files on this device…';renderDaily();
 try{
  const files=selected.slice(0,MAX_ATTACH),records=[],meta=[],existing=s.excerpts.flatMap(e=>e.attachments||[]);
  for(const f of files){
   const type=fileType(f);if(!type||!f.size||f.size>MAX_FILE)continue;
   const old=existing.find(x=>x.name===f.name&&x.size===f.size&&x.type===type)||meta.find(x=>x.name===f.name&&x.size===f.size&&x.type===type);
   const x=old||{id:uid(),name:f.name.slice(0,240),type,size:f.size};
   if(!old)meta.push(x);
   records.push({id:x.id,blob:f,name:x.name,type,size:x.size});
  }
  if(!records.length)throw Error('Choose supported PDFs or pictures under 25 MB.');
  if(meta.length&&s.excerpts.length>=50)throw Error('This song has reached its excerpt limit.');
  await fileWrite(records);
  if(!state.songs.includes(s))throw Error('Song was removed before saving.');
  if(meta.length){
   const entry={id:uid(),label:'Complete tab / original',text:'',comment:'',home:'auto',saved:new Date().toISOString(),attachments:meta};
   s.excerpts.unshift(entry);
   if(!persist()){s.excerpts.shift();await fileWrite([],meta.map(x=>x.id)).catch(()=>{});throw Error('Could not save the library entry. Free device storage and try again.')}
  }
  if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
  dp.notice='Saved '+records.length+' original file'+(records.length===1?'':'s')+' in '+s.title+' — available from the library and daily practice.'+(records.length<selected.length?' Some files were unsupported, too large or above the limit.':'');
 }catch(e){dp.notice='Not saved: '+(e?.message||'local storage error')}
 finally{dp.busy=false;renderDaily()}
}
function dailyChange(e){
 const el=e.target,{s,plan}=dailySelection();
 if(el.id==='dp-song'){dp.songId=el.value;dp.section=null;dp.focus='all';dp.chosen=null;dp.run=null;dp.notice='';try{localStorage.setItem(DAILY_PICK_KEY,dp.songId)}catch(_){}renderDaily()}
 else if(el.id==='dp-section'){dp.section=Number(el.value);dp.focus='all';dp.chosen=null;renderDaily()}
 else if(el.id==='dp-focus'){dp.focus=el.value;dp.chosen=null;renderDaily()}
 else if(el.hasAttribute('data-dp-note')){dp.chosen=[...$('studio-song-practice').querySelectorAll('[data-dp-note]:checked')].map(x=>Number(x.dataset.dpNote));$('studio-song-practice').querySelector('[data-dp="start"]').disabled=!dp.chosen.length}
 else if(el.id==='dp-file-input'){dailyAttach(s,[...el.files])}
}
function dailyClick(e){
 const b=e.target.closest('[data-dp]');if(!b)return;const a=b.dataset.dp,{s,plan}=dailySelection(),r=dp.run;
 if(a==='library'){if(s)openSong(s.id);else openLibrary();return}
 if(a==='attach'){$('dp-file-input')?.click();return}
 if(a==='scale-map'&&s){openScaleMap(b.dataset.id,{song:s,page:Number(b.dataset.page),onError:m=>{dp.notice=m;renderDaily()}});return}
 if(a==='file'&&s){showFile(b.dataset.id,{song:s,page:Number(b.dataset.page),onError:m=>{dp.notice=m;renderDaily()}});return}
 if(!s||!plan)return;
 if(a==='start'){dailyStart(s,plan);return}
 if(a==='cancel'||a==='again'){dp.run=null;dp.section=a==='again'?null:dp.section;dp.notice='';dp.chosen=null;dp.focus='all';renderDaily();A.scrollTop();return}
 if(!r)return;
 if(r.stage===0){
  const p=r.steps[r.i];
  if(a==='reveal'){r.show=!r.show;if(r.show)r.hintUsed=true;renderDaily();return}
  if(a==='hear'){A.play(p.m);return}
  if(a==='skip-notes'){r.stage=1;renderDaily();A.scrollTop();return}
  if(a==='self'&&r.show){dailyAdvance(r,'self');return}
  if(a==='fret'){
   const string=Number(b.dataset.s),fret=Number(b.dataset.f);
   if(!Number.isInteger(string)||!Number.isInteger(fret)||string<0||string>=A.open().length||fret<0||fret>r.max)return;
   const m=A.open()[string]+fret,ok=string===p.s&&mod(m)===p.pc;
   A.play(m);
   if(!r.hintUsed)A.recordDailyAnswer?.(p.s,p.f,ok,Math.min(10000,performance.now()-r.at));
   if(ok){dailyAdvance(r,'tap');return}
   r.missed++;r.bad=true;r.feedback='That is '+PC[mod(m)]+' on '+A.strings()[string]+'. Try '+p.note+' on '+A.strings()[p.s]+'.';renderDaily();return;
  }
 }
 if(a==='tab'&&r.stage===1){r.stage=2;renderDaily();A.scrollTop();return}
 if(r.stage!==2)return;
 if(['finish-pass','finish-repeat','finish-review'].includes(a)){
  const current=guideFor(s)?stageProgress(s).findIndex(n=>n<3):-1;
  if(a!=='finish-review'&&current!==plan.index)return;
  r.result=a==='finish-review'?'Review session logged.':recordCoach(s,plan.index,a==='finish-pass');
  if(!r.result||/could not be saved/i.test(r.result)){dp.notice=r.result||'Could not record mastery.';renderDaily();return}
  r.stage=3;A.finishDaily?.();dp.notice='';renderDaily();A.scrollTop();
 }
}
function openSong(id){
 if(view==='library'&&draft&&!discardDraft())return;
 pause();view='library';activeSong=id;draft=null;pending=null;notice='';libraryPrefill='';librarySource=null;A.enter();render();A.scrollTop();
}

function init(adapter){
 A=adapter;const el=$('studio-study-view');el.addEventListener('click',handle);const daily=$('studio-song-practice');if(daily){daily.addEventListener('click',dailyClick);daily.addEventListener('change',dailyChange);}
 el.addEventListener('input',e=>{if(draft&&e.target.closest('#ss-editor'))readDraft()});
 el.addEventListener('change',e=>{
  if(e.target.id==='ss-images'&&draft){
   readDraft();stageFiles([...e.target.files]);
   render();
  }
  else if(draft&&e.target.closest('#ss-editor'))readDraft();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();stopDemo()}});
 render()
}
window.StudioStudy={init,render,renderDaily,pause,openLibrary,count,total:all.length,next:()=>A?next():null,backup:()=>state,restore,_test:{levels,all,buildPath,sequence,analysis,cleaned,fileType,fileWrite,fileRead,guideFor,seedGuides,stageProgress,recordCoach,coachGuide,coreCount,coreDone,compactScalePath,shapeFor,chordDiagram,chordInScale,coachTheory,courseReference,spec,COACH_GUIDES,GUITAR_REF,REFERENCE_SHAPES,dailyOptions,dailyNotes,dailyPositions,dailyDefault,DAILY_FOCUS,DAILY_LOOPS,dailySetup,dailySession,dailyAttach}};
})();
