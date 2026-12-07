export type GymMuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Legs'
  | 'Core'
  | 'APT';

export type WorkoutId = 'P1' | 'B1' | 'L1' | 'P2' | 'B2' | 'L2';

export interface GymExercise {
  slug: string;
  name: string;
  muscleGroup: GymMuscleGroup;
  setsReps: string;
  setsCount: number;
  target: string;
  cue: string;
  mistake: string;
}

export interface GymWorkout {
  id: WorkoutId;
  shortTitle: string;
  title: string;
  focus: string;
  exerciseSlugs: string[];
  coreFinisherSlug?: string;
  note?: string;
}

export interface AnatomyCardInfo {
  muscle: Exclude<GymMuscleGroup, 'Back' | 'APT'> | 'Back';
  difficulty: 'Easy' | 'Medium' | 'Tough';
  parts: string[];
  emphasisNote: string;
}

export const ROTATION_ORDER: WorkoutId[] = ['P1', 'B1', 'L1', 'P2', 'B2', 'L2'];

export const GYM_EXERCISES: GymExercise[] = [
  // Chest (6)
  {
    slug: 'flat-barbell-bench-press',
    name: 'Flat Barbell Bench Press',
    muscleGroup: 'Chest',
    setsReps: '3 × 8–10',
    setsCount: 3,
    target: 'Middle chest',
    cue: 'Feet flat, elbows ~45°, bar touches mid-chest, press up in control',
    mistake: "Don't bounce the bar off your chest",
  },
  {
    slug: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Upper chest',
    cue: 'Bench at 30°, dumbbells to upper chest, press up',
    mistake: "Don't flare elbows out wide",
  },
  {
    slug: 'incline-barbell-press',
    name: 'Incline Barbell Press',
    muscleGroup: 'Chest',
    setsReps: '3 × 8–10',
    setsCount: 3,
    target: 'Upper chest',
    cue: 'Bench at 30°, bar to upper chest, controlled',
    mistake: "Don't arch your lower back off the bench",
  },
  {
    slug: 'flat-dumbbell-press',
    name: 'Flat Dumbbell Press',
    muscleGroup: 'Chest',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Middle chest',
    cue: 'Dumbbells to mid-chest, wrists straight',
    mistake: "Don't let dumbbells drift toward your face",
  },
  {
    slug: 'pec-deck',
    name: 'Pec Deck / Cable Fly',
    muscleGroup: 'Chest',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Chest',
    cue: 'Slight elbow bend, squeeze chest at the end',
    mistake: "Don't let shoulders roll forward",
  },
  {
    slug: 'cable-fly',
    name: 'Cable Fly',
    muscleGroup: 'Chest',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Chest',
    cue: 'Slight elbow bend, handles meet in front of chest',
    mistake: "Don't swing the weight with momentum",
  },

  // Back (5)
  {
    slug: 'pull-ups',
    name: 'Pull-Ups',
    muscleGroup: 'Back',
    setsReps: '3 × 6–10',
    setsCount: 3,
    target: 'Lats',
    cue: 'Full hang to chin over bar, control the way down',
    mistake: "Don't swing or kip",
  },
  {
    slug: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Back width',
    cue: 'Chest up, pull bar to upper chest',
    mistake: "Don't lean back too far",
  },
  {
    slug: 'seated-cable-row',
    name: 'Seated Cable Row',
    muscleGroup: 'Back',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Mid back',
    cue: 'Straight back, pull to belly button, squeeze shoulder blades',
    mistake: "Don't round your back",
  },
  {
    slug: 'barbell-row',
    name: 'Barbell Row',
    muscleGroup: 'Back',
    setsReps: '3 × 8–10',
    setsCount: 3,
    target: 'Mid back',
    cue: 'Hinge at hips, flat back, pull bar to lower ribs',
    mistake: "Don't stand up straight to cheat the weight",
  },
  {
    slug: 'single-arm-dumbbell-row',
    name: 'Single-Arm Dumbbell Row',
    muscleGroup: 'Back',
    setsReps: '2 × 10–12',
    setsCount: 2,
    target: 'Back',
    cue: 'One hand on bench, flat back, pull dumbbell to hip',
    mistake: "Don't twist your torso",
  },

  // Shoulders (5)
  {
    slug: 'shoulder-press',
    name: 'Shoulder Press',
    muscleGroup: 'Shoulders',
    setsReps: '3 × 8–10',
    setsCount: 3,
    target: 'Front delts',
    cue: 'Press overhead, core tight',
    mistake: "Don't arch your lower back",
  },
  {
    slug: 'dumbbell-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    setsReps: '3 × 12–15',
    setsCount: 3,
    target: 'Side delts',
    cue: 'Slight elbow bend, raise to shoulder height',
    mistake: "Don't swing the dumbbells up",
  },
  {
    slug: 'rear-delt-fly',
    name: 'Rear Delt Fly',
    muscleGroup: 'Shoulders',
    setsReps: '3 × 12–15',
    setsCount: 3,
    target: 'Rear delts',
    cue: 'Hinge forward, open arms wide, squeeze rear delts',
    mistake: "Don't use your lower back to lift",
  },
  {
    slug: 'face-pull',
    name: 'Face Pull',
    muscleGroup: 'Shoulders',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Rear delts',
    cue: 'Rope to forehead, elbows high, squeeze rear delts',
    mistake: "Don't pull with your arms only",
  },
  {
    slug: 'dumbbell-shrugs',
    name: 'Dumbbell Shrugs',
    muscleGroup: 'Shoulders',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Traps',
    cue: 'Shoulders straight up to ears, hold a second, lower slowly',
    mistake: "Don't roll your shoulders",
  },

  // Biceps (4)
  {
    slug: 'barbell-curl',
    name: 'Barbell Curl',
    muscleGroup: 'Biceps',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Biceps',
    cue: 'Elbows pinned to sides, curl up',
    mistake: "Don't swing your body",
  },
  {
    slug: 'incline-dumbbell-curl',
    name: 'Incline Dumbbell Curl',
    muscleGroup: 'Biceps',
    setsReps: '2 × 10–12',
    setsCount: 2,
    target: 'Biceps (long head, lengthened)',
    cue: 'Lean back on incline bench, full stretch at bottom',
    mistake: "Don't shorten the range",
  },
  {
    slug: 'hammer-curl',
    name: 'Hammer Curl',
    muscleGroup: 'Biceps',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Brachialis',
    cue: 'Palms facing each other, curl up',
    mistake: "Don't let elbows drift forward",
  },
  {
    slug: 'preacher-curl',
    name: 'Preacher Curl',
    muscleGroup: 'Biceps',
    setsReps: '2 × 10–12',
    setsCount: 2,
    target: 'Biceps (short head)',
    cue: 'Upper arms on pad, lower slowly, full stretch',
    mistake: "Don't lift elbows off the pad",
  },

  // Triceps (3)
  {
    slug: 'rope-tricep-pushdown',
    name: 'Rope Tricep Pushdown',
    muscleGroup: 'Triceps',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Triceps',
    cue: 'Elbows pinned, push rope down, lock out at bottom',
    mistake: "Don't lean into it with your body",
  },
  {
    slug: 'overhead-rope-extension',
    name: 'Overhead Rope Extension',
    muscleGroup: 'Triceps',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Tricep long head',
    cue: 'Elbows close to head, extend up',
    mistake: "Don't let elbows flare out",
  },
  {
    slug: 'overhead-dumbbell-extension',
    name: 'Overhead Dumbbell/Cable Extension',
    muscleGroup: 'Triceps',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Tricep long head',
    cue: 'One dumbbell overhead, elbows in, extend up fully',
    mistake: "Don't arch your back",
  },
  {
    slug: 'tricep-dips',
    name: 'Tricep Dips',
    muscleGroup: 'Triceps',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Triceps & lower chest',
    cue: 'Upright torso, elbows tucked back, lower to 90°, press up',
    mistake: "Don't flare elbows out or shrug shoulders",
  },

  // Legs (11)
  {
    slug: 'barbell-squat',
    name: 'Barbell Squat',
    muscleGroup: 'Legs',
    setsReps: '3 × 8–10',
    setsCount: 3,
    target: 'Overall legs',
    cue: 'Chest up, hips back, knees track over toes, thighs parallel',
    mistake: "Don't let knees cave in",
  },
  {
    slug: 'leg-press',
    name: 'Leg Press',
    muscleGroup: 'Legs',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Quads',
    cue: 'Feet shoulder-width, lower until 90°, hips stay on seat',
    mistake: "Don't let hips lift off the seat",
  },
  {
    slug: 'leg-extension',
    name: 'Leg Extension',
    muscleGroup: 'Legs',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Quads',
    cue: 'Lift to full extension, lower slowly',
    mistake: "Don't swing the weight up",
  },
  {
    slug: 'seated-leg-curl',
    name: 'Seated Leg Curl',
    muscleGroup: 'Legs',
    setsReps: '3 × 12–15',
    setsCount: 3,
    target: 'Hamstrings',
    cue: 'Curl heels to glutes, control the return',
    mistake: "Don't lift hips off the seat",
  },
  {
    slug: 'leg-curl',
    name: 'Leg Curl',
    muscleGroup: 'Legs',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Hamstrings',
    cue: 'Squeeze hamstrings at the top',
    mistake: "Don't rush the lowering phase",
  },
  {
    slug: 'standing-calf-raise',
    name: 'Standing Calf Raise',
    muscleGroup: 'Legs',
    setsReps: '3 × 12–15',
    setsCount: 3,
    target: 'Calves',
    cue: 'Full stretch at bottom, rise on toes, pause at top',
    mistake: "Don't bounce",
  },
  {
    slug: 'seated-calf-raise',
    name: 'Seated Calf Raise',
    muscleGroup: 'Legs',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Soleus',
    cue: 'Knees bent, rise on toes',
    mistake: "Don't use partial reps",
  },
  {
    slug: 'conventional-deadlift',
    name: 'Conventional Deadlift',
    muscleGroup: 'Legs',
    setsReps: '2 × 5',
    setsCount: 2,
    target: 'Posterior chain',
    cue: 'Bar a small equal distance from legs (not scraping shins), flat back, drive through heels',
    mistake: "Don't round your back — get a trainer to check form",
  },
  {
    slug: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'Legs',
    setsReps: '2 × 10',
    setsCount: 2,
    target: 'Hamstrings',
    cue: 'Slight knee bend, hinge hips back, feel hamstring stretch',
    mistake: "Don't bend knees like a squat",
  },
  {
    slug: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'Legs',
    setsReps: '2 × 10 each leg',
    setsCount: 2,
    target: 'Quads + glutes',
    cue: 'Rear foot on bench, front knee over toes',
    mistake: "Don't let front knee cave in",
  },
  {
    slug: 'hip-thrust',
    name: 'Hip Thrust',
    muscleGroup: 'Legs',
    setsReps: '3 × 10–12',
    setsCount: 3,
    target: 'Glutes',
    cue: 'Shoulders on bench, drive hips up, squeeze glutes at top',
    mistake: "Don't over-arch your lower back",
  },

  // Core (5)
  {
    slug: 'plank',
    name: 'Plank',
    muscleGroup: 'Core',
    setsReps: '2 × 30–45 sec',
    setsCount: 2,
    target: 'Core',
    cue: 'Straight line head to heels, core tight',
    mistake: "Don't let hips sag",
  },
  {
    slug: 'cable-rope-crunch',
    name: 'Cable Rope Crunch',
    muscleGroup: 'Core',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Abs',
    cue: 'Kneel, rope behind head, crunch down',
    mistake: "Don't pull with your arms",
  },
  {
    slug: 'reverse-crunch',
    name: 'Reverse Crunch',
    muscleGroup: 'Core',
    setsReps: '2 × 12–15',
    setsCount: 2,
    target: 'Lower abs',
    cue: 'Lift hips off floor, knees to chest, lower slowly',
    mistake: "Don't swing your legs",
  },
  {
    slug: 'side-plank',
    name: 'Side Plank',
    muscleGroup: 'Core',
    setsReps: '2 × 20–30 sec each side',
    setsCount: 2,
    target: 'Obliques',
    cue: 'Straight line, hips up',
    mistake: "Don't let hips drop",
  },
  {
    slug: 'hanging-knee-raise',
    name: 'Hanging Knee Raise',
    muscleGroup: 'Core',
    setsReps: '2 × 10–12',
    setsCount: 2,
    target: 'Core',
    cue: 'Hang, raise knees to chest, no swinging',
    mistake: "Don't swing your body",
  },

  // APT Routine (5)
  {
    slug: 'hip-flexor-stretch',
    name: 'Half-Kneeling Hip Flexor Stretch',
    muscleGroup: 'APT',
    setsReps: '30 sec each side',
    setsCount: 2,
    target: 'Hip flexors',
    cue: 'Half-kneel, torso upright, tuck pelvis, feel front of hip',
    mistake: "Don't arch your lower back",
  },
  {
    slug: 'glute-bridges',
    name: 'Glute Bridges',
    muscleGroup: 'APT',
    setsReps: '2 × 15',
    setsCount: 2,
    target: 'Glutes',
    cue: 'Squeeze glutes, lift hips, hold 2 sec at top',
    mistake: "Don't push through your lower back",
  },
  {
    slug: 'dead-bugs',
    name: 'Dead Bugs',
    muscleGroup: 'APT',
    setsReps: '2 × 10 each side',
    setsCount: 2,
    target: 'Deep core',
    cue: 'Opposite arm and leg extend, lower back stays flat',
    mistake: "Don't let lower back lift off the floor",
  },
  {
    slug: 'bird-dogs',
    name: 'Bird Dogs',
    muscleGroup: 'APT',
    setsReps: '2 × 10 each side',
    setsCount: 2,
    target: 'Spinal stabilizers',
    cue: 'Opposite arm and leg, no hip rotation, hold briefly',
    mistake: "Don't rotate your hips",
  },
  {
    slug: 'pelvic-tilts',
    name: 'Supine Posterior Pelvic Tilts',
    muscleGroup: 'APT',
    setsReps: '2 × 12',
    setsCount: 2,
    target: 'Core control',
    cue: 'Flatten lower back to floor, tighten abs, hold 3–5 sec',
    mistake: "Don't hold your breath",
  },
];

export const EXERCISE_BY_SLUG = new Map<string, GymExercise>(
  GYM_EXERCISES.map((ex) => [ex.slug, ex])
);

export const GYM_WORKOUTS: Record<WorkoutId, GymWorkout> = {
  P1: {
    id: 'P1',
    shortTitle: 'P1 · Push A',
    title: 'Chest + Triceps + Shoulders',
    focus: 'Middle & Upper Chest, Front/Side Delts, Triceps',
    exerciseSlugs: [
      'flat-barbell-bench-press',
      'incline-dumbbell-press',
      'pec-deck',
      'shoulder-press',
      'dumbbell-lateral-raise',
      'rope-tricep-pushdown',
      'overhead-rope-extension',
    ],
    coreFinisherSlug: 'plank',
  },
  B1: {
    id: 'B1',
    shortTitle: 'B1 · Pull A',
    title: 'Back + Biceps',
    focus: 'Lats, Back Width, Mid Back, Rear Delts, Biceps, Traps',
    exerciseSlugs: [
      'pull-ups',
      'lat-pulldown',
      'seated-cable-row',
      'rear-delt-fly',
      'barbell-curl',
      'incline-dumbbell-curl',
      'dumbbell-shrugs',
    ],
    coreFinisherSlug: 'cable-rope-crunch',
    note: "Alternate pull-ups and lat pulldowns if excessively fatigued — don't push both to failure.",
  },
  L1: {
    id: 'L1',
    shortTitle: 'L1 · Legs A',
    title: 'Quads + Hamstrings + Calves',
    focus: 'Quads, Hamstrings, Calves & Soleus',
    exerciseSlugs: [
      'barbell-squat',
      'leg-press',
      'leg-extension',
      'seated-leg-curl',
      'standing-calf-raise',
      'seated-calf-raise',
    ],
    coreFinisherSlug: 'reverse-crunch',
  },
  P2: {
    id: 'P2',
    shortTitle: 'P2 · Push B',
    title: 'Upper Chest + Shoulders + Triceps',
    focus: 'Upper Chest, Side Delts, Tricep Long Head',
    exerciseSlugs: [
      'incline-barbell-press',
      'flat-dumbbell-press',
      'cable-fly',
      'dumbbell-lateral-raise',
      'overhead-dumbbell-extension',
      'rope-tricep-pushdown',
    ],
    note: 'Shoulder press can be added occasionally, but front delts already get heavy work from chest pressing.',
  },
  B2: {
    id: 'B2',
    shortTitle: 'B2 · Pull B',
    title: 'Back Thickness + Arms',
    focus: 'Mid Back, Lats, Rear Delts, Brachialis, Short-Head Biceps, Traps',
    exerciseSlugs: [
      'barbell-row',
      'lat-pulldown',
      'single-arm-dumbbell-row',
      'face-pull',
      'hammer-curl',
      'preacher-curl',
      'dumbbell-shrugs',
    ],
    coreFinisherSlug: 'side-plank',
  },
  L2: {
    id: 'L2',
    shortTitle: 'L2 · Legs B',
    title: 'Deadlift + Hamstrings + Glutes + Core',
    focus: 'Posterior Chain, Hamstrings, Quads, Glutes, Calves',
    exerciseSlugs: [
      'conventional-deadlift',
      'romanian-deadlift',
      'bulgarian-split-squat',
      'hip-thrust',
      'leg-curl',
      'standing-calf-raise',
    ],
    coreFinisherSlug: 'hanging-knee-raise',
    note: 'Conventional + Romanian deadlift together is demanding. Keep both light at first; alternate them if recovery suffers, and have a trainer check deadlift technique.',
  },
};

export const APT_SLUGS = [
  'hip-flexor-stretch',
  'glute-bridges',
  'dead-bugs',
  'bird-dogs',
  'pelvic-tilts',
];

export const ANATOMY_CARDS: AnatomyCardInfo[] = [
  {
    muscle: 'Chest',
    difficulty: 'Medium',
    parts: ['Upper Chest (Clavicular)', 'Middle Chest (Sternal)', 'Inner / Lower Fibers'],
    emphasisNote: 'Hit incline 30° + flat press + flyes for full chest development.',
  },
  {
    muscle: 'Biceps',
    difficulty: 'Medium',
    parts: ['Long Head (Outer Peak)', 'Short Head (Inner Thickness)', 'Brachialis'],
    emphasisNote: 'Incline curls stretch long head; preacher hits short head; hammer hits brachialis.',
  },
  {
    muscle: 'Triceps',
    difficulty: 'Medium',
    parts: ['Long Head (Overhead)', 'Lateral Head', 'Medial Head'],
    emphasisNote: 'Overhead extensions bias the long head; pushdowns hit lateral & medial heads.',
  },
  {
    muscle: 'Shoulders',
    difficulty: 'Tough',
    parts: ['Front Delts', 'Side Delts', 'Rear Delts', 'Upper Traps'],
    emphasisNote: 'Rear delts and traps are tough to target—keep strict form without swinging.',
  },
  {
    muscle: 'Legs',
    difficulty: 'Tough',
    parts: ['Quads', 'Hamstrings', 'Glutes', 'Calves & Soleus'],
    emphasisNote: 'Calves are easy to target; hamstrings & posterior chain need controlled hinges.',
  },
  {
    muscle: 'Core',
    difficulty: 'Easy',
    parts: ['Rectus Abdominis (Upper/Lower)', 'Obliques', 'Deep Transverse Core'],
    emphasisNote: 'Abs are easy to target—finishers + APT deep core build stability.',
  },
];

export const TRAINING_RULES = [
  'Warm-up 5 minutes before every session.',
  'Compound rest: 2–3 min. Isolation rest: 60–90 sec.',
  'Work with 2–3 reps left in reserve — do not chase failure on every set.',
  'Session length: 60–85 minutes. Take at least 1 rest day per week.',
  'Progressive overload: hit the top of the rep range on all sets cleanly, then add 2.5 kg (big lifts) or 1–2 kg (isolation).',
  'Golden Rule: Never double volume to compensate for a missed session — just resume the rotation.',
];
