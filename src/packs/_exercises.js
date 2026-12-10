// Exercise library shared by every sport. Packs don't list exercises; they weight these.
//   slot  — the job it does in a lift (squat, hinge, plyo, rotational…); lift templates ask for slots
//   eq    — minimum equipment: 'bw' (bodyweight/band), 'db' (dumbbells/kettlebells/med ball), 'gym'
//   kind  — strength | power | prehab | core | hypertrophy (seasons favor different kinds)
//   p     — base preference when several fit (the "default pick" for a slot)
const x = (id, name, slot, eq, group, kind, p = 0) => ({ id, name, slot, eq, group, kind, p });

export const EXERCISES = [
  // Squat pattern
  x('back-squat', 'Back Squat', 'squat', 'gym', 'Legs', 'strength', 3),
  x('front-squat', 'Front Squat', 'squat', 'gym', 'Legs', 'strength', 2),
  x('trap-bar-squat', 'Trap Bar Squat (high handles)', 'squat', 'gym', 'Legs', 'strength', 1.5),
  x('goblet-squat', 'Goblet Squat', 'squat', 'db', 'Legs', 'strength', 1),
  x('db-front-squat', 'Dumbbell Front Squat', 'squat', 'db', 'Legs', 'strength', 0.8),
  x('tempo-squat', 'Tempo Bodyweight Squat (3 s down)', 'squat', 'bw', 'Legs', 'strength', 0),
  // Hinge
  x('trap-bar-deadlift', 'Trap Bar Deadlift', 'hinge', 'gym', 'Hamstrings & Glutes', 'strength', 3),
  x('rdl', 'Romanian Deadlift', 'hinge', 'gym', 'Hamstrings & Glutes', 'strength', 2.5),
  x('hip-thrust', 'Barbell Hip Thrust', 'hinge', 'gym', 'Hamstrings & Glutes', 'strength', 1.5),
  x('db-rdl', 'Dumbbell RDL', 'hinge', 'db', 'Hamstrings & Glutes', 'strength', 1),
  x('kb-swing', 'Kettlebell Swing', 'hinge', 'db', 'Hamstrings & Glutes', 'power', 0.9),
  x('sl-rdl', 'Single-Leg RDL', 'hinge', 'db', 'Hamstrings & Glutes', 'strength', 0.8),
  x('sl-glute-bridge', 'Single-Leg Glute Bridge', 'hinge', 'bw', 'Hamstrings & Glutes', 'strength', 0),
  // Single-leg
  x('bulgarian-split-squat', 'Bulgarian Split Squat', 'lunge', 'db', 'Legs', 'strength', 2),
  x('reverse-lunge', 'Reverse Lunge', 'lunge', 'db', 'Legs', 'strength', 1.5),
  x('lateral-lunge', 'Lateral Lunge', 'lunge', 'db', 'Legs', 'strength', 1.2),
  x('step-up', 'Step-Up', 'lunge', 'db', 'Legs', 'strength', 1),
  x('walking-lunge', 'Walking Lunge', 'lunge', 'db', 'Legs', 'strength', 0.8),
  x('cossack-squat', 'Cossack Squat', 'lunge', 'bw', 'Legs', 'strength', 0.5),
  x('bw-split-squat', 'Rear-Foot-Elevated Split Squat (bodyweight)', 'lunge', 'bw', 'Legs', 'strength', 0.3),
  // Hamstrings
  x('nordic-curl', 'Nordic Hamstring Curl', 'hamstring', 'bw', 'Hamstrings & Glutes', 'prehab', 2),
  x('leg-curl', 'Leg Curl (machine)', 'hamstring', 'gym', 'Hamstrings & Glutes', 'hypertrophy', 1),
  x('slider-curl', 'Slider / Towel Hamstring Curl', 'hamstring', 'bw', 'Hamstrings & Glutes', 'prehab', 0.8),
  x('back-extension', 'Back Extension', 'hamstring', 'gym', 'Hamstrings & Glutes', 'strength', 0.5),
  // Horizontal push
  x('bench-press', 'Barbell Bench Press', 'push-h', 'gym', 'Chest', 'strength', 2),
  x('db-bench', 'Dumbbell Bench Press', 'push-h', 'db', 'Chest', 'strength', 2.2),
  x('incline-db-press', 'Incline Dumbbell Press', 'push-h', 'db', 'Chest', 'strength', 1.2),
  x('push-up', 'Push-Up', 'push-h', 'bw', 'Chest', 'strength', 0.5),
  x('plyo-push-up', 'Plyo Push-Up', 'push-h', 'bw', 'Chest', 'power', 0.3),
  // Vertical push
  x('landmine-press', 'Half-Kneeling Landmine Press', 'push-v', 'gym', 'Shoulders', 'strength', 2),
  x('db-shoulder-press', 'Dumbbell Shoulder Press', 'push-v', 'db', 'Shoulders', 'strength', 1.5),
  x('overhead-press', 'Overhead Press', 'push-v', 'gym', 'Shoulders', 'strength', 1.2),
  x('sa-db-press', 'Half-Kneeling Single-Arm DB Press', 'push-v', 'db', 'Shoulders', 'strength', 1.3),
  x('pike-push-up', 'Pike Push-Up', 'push-v', 'bw', 'Shoulders', 'strength', 0.3),
  // Horizontal pull
  x('sa-db-row', 'Single-Arm Dumbbell Row', 'pull-h', 'db', 'Back', 'strength', 2),
  x('chest-supported-row', 'Chest-Supported Row', 'pull-h', 'db', 'Back', 'strength', 1.8),
  x('barbell-row', 'Barbell Row', 'pull-h', 'gym', 'Back', 'strength', 1.2),
  x('cable-row', 'Seated Cable Row', 'pull-h', 'gym', 'Back', 'hypertrophy', 1),
  x('inverted-row', 'Inverted Row', 'pull-h', 'bw', 'Back', 'strength', 0.5),
  // Vertical pull
  x('pull-up', 'Pull-Up', 'pull-v', 'bw', 'Back', 'strength', 2),
  x('chin-up', 'Chin-Up', 'pull-v', 'bw', 'Back', 'strength', 1.5),
  x('lat-pulldown', 'Lat Pulldown', 'pull-v', 'gym', 'Back', 'strength', 1),
  x('band-pulldown', 'Band Lat Pulldown', 'pull-v', 'bw', 'Back', 'strength', 0),
  // Plyometrics
  x('box-jump', 'Box Jump', 'plyo', 'bw', 'Power', 'power', 2),
  x('broad-jump', 'Broad Jump', 'plyo', 'bw', 'Power', 'power', 1.8),
  x('lateral-bound', 'Lateral Bound (stick it)', 'plyo', 'bw', 'Power', 'power', 1.5),
  x('depth-jump', 'Depth Jump', 'plyo', 'bw', 'Power', 'power', 1),
  x('pogo-jumps', 'Pogo Jumps', 'plyo', 'bw', 'Power', 'power', 0.8),
  x('sl-box-jump', 'Single-Leg Box Jump', 'plyo', 'bw', 'Power', 'power', 0.8),
  // Olympic / loaded power
  x('hang-clean', 'Hang Power Clean', 'olympic', 'gym', 'Power', 'power', 2),
  x('trap-bar-jump', 'Trap Bar Jump', 'olympic', 'gym', 'Power', 'power', 1.8),
  x('db-snatch', 'Single-Arm Dumbbell Snatch', 'olympic', 'db', 'Power', 'power', 1.2),
  x('db-jump-squat', 'Dumbbell Jump Squat', 'olympic', 'db', 'Power', 'power', 1),
  x('jump-squat', 'Jump Squat', 'olympic', 'bw', 'Power', 'power', 0.3),
  // Rotational power
  x('mb-rot-throw', 'Med Ball Rotational Throw', 'rotational', 'db', 'Power', 'power', 2),
  x('mb-scoop-toss', 'Med Ball Scoop Toss', 'rotational', 'db', 'Power', 'power', 1.5),
  x('landmine-rotation', 'Landmine Rotation', 'rotational', 'gym', 'Core', 'power', 1.2),
  x('cable-woodchop', 'Cable Woodchop', 'rotational', 'gym', 'Core', 'core', 1),
  x('band-woodchop', 'Band Woodchop', 'rotational', 'bw', 'Core', 'core', 0.5),
  // Anti-movement core
  x('pallof-press', 'Pallof Press', 'core-anti', 'bw', 'Core', 'core', 2),
  x('dead-bug', 'Dead Bug', 'core-anti', 'bw', 'Core', 'core', 1.5),
  x('side-plank', 'Side Plank', 'core-anti', 'bw', 'Core', 'core', 1.2),
  x('ab-wheel', 'Ab Wheel Rollout', 'core-anti', 'bw', 'Core', 'core', 1),
  x('hanging-leg-raise', 'Hanging Leg Raise', 'core-anti', 'bw', 'Core', 'core', 0.8),
  x('plank', 'Plank', 'core-anti', 'bw', 'Core', 'core', 0.5),
  // Carries
  x('farmers-carry', "Farmer's Carry", 'carry', 'db', 'Core', 'strength', 2),
  x('suitcase-carry', 'Suitcase Carry', 'carry', 'db', 'Core', 'core', 1.5),
  x('bear-crawl', 'Bear Crawl', 'carry', 'bw', 'Core', 'core', 0),
  // Lower leg
  x('sl-calf-raise', 'Single-Leg Calf Raise', 'calf', 'bw', 'Legs', 'prehab', 2),
  x('tib-raise', 'Tibialis Raise', 'calf', 'bw', 'Legs', 'prehab', 1.5),
  x('seated-calf', 'Seated Calf Raise', 'calf', 'gym', 'Legs', 'hypertrophy', 1),
  // Shoulder health
  x('face-pull', 'Face Pull', 'shoulder-health', 'gym', 'Shoulders', 'prehab', 2),
  x('band-pull-apart', 'Band Pull-Apart', 'shoulder-health', 'bw', 'Shoulders', 'prehab', 1.5),
  x('sidelying-er', 'Side-Lying External Rotation', 'shoulder-health', 'db', 'Shoulders', 'prehab', 1.4),
  x('prone-ytw', 'Prone Y-T-W', 'shoulder-health', 'bw', 'Shoulders', 'prehab', 1.2),
  x('band-er-9090', 'Band 90/90 External Rotation', 'shoulder-health', 'bw', 'Shoulders', 'prehab', 1),
  // Neck
  x('neck-iso', 'Neck Isometrics (4-way)', 'neck', 'bw', 'Neck', 'prehab', 2),
  x('neck-band', 'Band Neck Flexion / Extension', 'neck', 'bw', 'Neck', 'prehab', 1),
  // Groin / adductors
  x('copenhagen', 'Copenhagen Plank', 'adductor', 'bw', 'Legs', 'prehab', 2),
  x('adductor-squeeze', 'Adductor Squeeze (ball between knees)', 'adductor', 'bw', 'Legs', 'prehab', 1),
  // Knees
  x('spanish-squat', 'Spanish Squat (band)', 'knee', 'bw', 'Legs', 'prehab', 2),
  x('sl-step-down', 'Eccentric Step-Down', 'knee', 'bw', 'Legs', 'prehab', 1.5),
  // Arms / grip
  x('db-curl', 'Dumbbell Curl', 'arms', 'db', 'Arms', 'hypertrophy', 1),
  x('triceps-pushdown', 'Triceps Pushdown', 'arms', 'gym', 'Arms', 'hypertrophy', 1),
  x('wrist-roller', 'Wrist Flexion + Extension', 'arms', 'db', 'Arms', 'prehab', 0.8)
];

export const EX_BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
export const EX_BY_NAME = Object.fromEntries(EXERCISES.map(e => [e.name, e]));

export const SLOT_LABEL = {
  squat: 'Squat', hinge: 'Hinge', lunge: 'Single-leg', hamstring: 'Hamstrings', 'push-h': 'Push',
  'push-v': 'Overhead push', 'pull-h': 'Row', 'pull-v': 'Vertical pull', plyo: 'Jumps', olympic: 'Explosive',
  rotational: 'Rotational power', 'core-anti': 'Core', carry: 'Carry', calf: 'Lower leg',
  'shoulder-health': 'Shoulder health', neck: 'Neck', adductor: 'Groin', knee: 'Knees', arms: 'Arms'
};

// Muscle group for exercises not in the library (custom ones), by name.
const GROUP_RULES = [
  [/jump|clean|snatch|med ball|plyo|slam|throw|bound/i, 'Power'],
  [/leg curl|nordic|hamstring|\brdl\b|romanian|deadlift|hip thrust|glute|swing|good morning|back extension/i, 'Hamstrings & Glutes'],
  [/squat|lunge|leg press|step|leg extension|cossack|calf|tib/i, 'Legs'],
  [/plank|pallof|woodchop|crunch|leg raise|ab wheel|rollout|dead bug|twist|carry|core/i, 'Core'],
  [/tricep|skull|pushdown|curl|wrist/i, 'Arms'],
  [/shoulder|overhead|military|lateral raise|rear delt|face pull|landmine|arnold|upright|external rotation/i, 'Shoulders'],
  [/row|pull-?up|chin|pulldown|\blat\b|shrug/i, 'Back'],
  [/bench|chest|push-?up|\bfly\b|\bdips?\b|incline/i, 'Chest'],
  [/neck/i, 'Neck']
];
export function groupOf(name) {
  if (EX_BY_NAME[name]) return EX_BY_NAME[name].group;
  const r = GROUP_RULES.find(([re]) => re.test(name));
  return r ? r[1] : 'Other';
}
export const GROUPS = ['Legs', 'Hamstrings & Glutes', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Power', 'Neck'];
