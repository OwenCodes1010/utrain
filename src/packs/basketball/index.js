// Basketball pack: vertical and reactive jumping, ball handling, shooting volume, court speed,
// and tendon care for knees and ankles.
export default {
  id: 'basketball',
  name: 'Basketball',
  icon: 'basketball',
  accent: '#f97316',
  tier: 'free',
  tagline: 'Vertical, handles, shooting and court speed.',

  positions: [
    { id: 'guard', name: 'Guard', blurb: 'More ball handling, pull-ups and quickness.',
      swaps: { 'skill-post': 'skill-handle' },
      lift: { prefer: { 'lateral-bound': [1.5, 'Lateral quickness to stay in front'], 'pogo-jumps': [1, 'Quick ground contacts for first steps'] } } },
    { id: 'wing', name: 'Wing', blurb: 'Shooting off movement, finishing and defending the best scorer.',
      lift: { prefer: { 'sl-box-jump': [1, 'One-foot takeoffs on drives'] } } },
    { id: 'big', name: 'Big', blurb: 'Post moves, rebounding, rim protection.',
      swaps: { 'skill-handle': 'skill-post' },
      lift: { prefer: { 'front-squat': [1, 'Upright leg strength for post position'], 'farmers-carry': [1.5, 'Strength to hold position in the post'] } } },
    { id: 'general', name: 'Not sure / all-around', blurb: 'A balanced week of handles, shooting and finishing.' }
  ],

  readiness: { label: 'Knees & ankles', hint: '1 = sore/achy, 5 = springy' },

  types: {
    handling:  { label: 'Ball Handling', icon: 'basketball', color: '#a78bfa', order: 36 },
    shooting:  { label: 'Shooting', icon: 'hoop', color: '#f97316', order: 40 },
    finishing: { label: 'Finishing', icon: 'target', color: '#e879f9', order: 42 },
    defense:   { label: 'Defense', icon: 'shield', color: '#22d3ee', order: 45 }
  },

  sessions: {
    'mobility-am': { type: 'mobility', title: 'Morning Mobility', intensity: 'low',
      note: '3 minutes. Ankles and hips take the most from jumping and cutting.',
      items: [['Ankle rocks (knee over toe)', '10/side', 'ankle dorsiflexion rocks'], ['Calf + Achilles wall stretch', '30s/side', 'calf wall stretch'],
        ['90/90 hip switches', '5/side', '90 90 hip switch'], ["World's greatest stretch", '3/side', 'worlds greatest stretch'], ['Deep squat hold', '30s', 'deep squat hold mobility']] },
    'speed-court': { type: 'speed', title: 'Court Speed + First Step', intensity: 'high',
      note: 'Short, all-out efforts with full rest. Explode out of a defensive stance.',
      items: [['Dynamic warm-up + skips', '10 min', 'basketball dynamic warm up'], ['First-step pushes from stance', '4 × 5 yd/side', 'basketball first step drill'],
        ['Baseline to free-throw line sprints', '6 reps'], ['Backpedal → turn and sprint', '4 reps', 'backpedal turn sprint drill'], ['3/4-court sprint — log time', '2–3 tries', 'three quarter court sprint']] },
    'skill-handle': { type: 'handling', title: 'Ball Handling', intensity: 'med',
      note: 'Eyes up. Go fast enough to lose the ball sometimes; that is where you improve.',
      items: [['Stationary pound dribbles (both hands)', '3 × 30s', 'pound dribble drill'], ['Two-ball dribbling', '3 × 30s', 'two ball dribbling drills'],
        ['Crossover / between / behind combos', '3 × 1 min', 'basketball dribble combo moves'], ['Cone attack: change of pace + finish', '8 reps', 'cone dribble attack drill'],
        ['Full-court speed dribble, weak hand', '4 reps']] },
    'skill-shoot': { type: 'shooting', title: 'Shooting: Form + Spot-Up', intensity: 'med',
      note: 'Same release every time. Count makes so you can log your percentages.',
      items: [['Form shooting close to the rim (one hand)', '25 makes', 'form shooting drill'], ['Free throws — log your %', '50 shots', 'free throw routine'],
        ['Catch-and-shoot: 5 spots mid-range', '5 × 10', 'catch and shoot drill'], ['Catch-and-shoot: 5 spots three', '5 × 10', 'three point shooting drill'], ['Log makes', '—']] },
    'skill-shoot-game': { type: 'shooting', title: 'Shooting: Game Speed', intensity: 'high',
      note: 'Game shots at game speed, including when tired.',
      items: [['Off-the-dribble pull-ups (1–2 dribbles)', '3 × 10/side', 'pull up jumper drill'], ['Relocation threes (sprint to spot)', '4 × 8', 'relocation shooting drill'],
        ['Sprint-and-shoot', '5 × 1 min', 'conditioning shooting drill'], ['Free throws while tired', '2 × 10']] },
    'skill-finish': { type: 'finishing', title: 'Finishing at the Rim', intensity: 'med',
      note: 'Both hands, through contact, off one foot and two.',
      items: [['Mikan drill', '3 × 30s', 'mikan drill'], ['Euro-step + reverse layups', '2 × 10/side', 'euro step layup drill'],
        ['Contact finishes (pad or partner)', '2 × 8/side', 'contact finishing drill'], ['Floaters', '3 × 10', 'floater drill'], ['Weak-hand layup series', '20 makes']] },
    'skill-post': { type: 'finishing', title: 'Post Moves + Footwork', intensity: 'med',
      note: 'Seal, catch, read the defender, then go.',
      items: [['Drop step (both ways)', '2 × 10', 'post drop step'], ['Up-and-under', '2 × 8/side', 'up and under post move'], ['Jump hook', '3 × 10', 'jump hook drill'],
        ['Face-up jab series', '2 × 8', 'face up post moves'], ['Rebound → outlet or putback', '10 reps']] },
    'def-slides': { type: 'defense', title: 'On-Ball Defense + Closeouts', intensity: 'med',
      note: 'Low stance, no crossing feet, active hands.',
      items: [['Slides lane-line to lane-line', '4 × 30s', 'defensive slide drill'], ['Zig-zag slides full court', '3 reps', 'zig zag defensive drill'],
        ['Closeouts (chop feet, high hand)', '3 × 6', 'closeout drill basketball'], ['Shell drill / help rotations', '10 min', 'shell drill basketball'], ['Box-out drill', '10 reps', 'box out drill']] },
    'cond-court': { type: 'conditioning', title: 'Court Conditioning', intensity: 'high',
      note: 'Game conditioning: short bursts, quick changes, little rest.',
      items: [['Dynamic warm-up', '8 min'], ['Sideline-to-sideline 17s (goal: under 1:05)', '3 reps', 'basketball 17s conditioning'],
        ['Full-court layup sprints', '6 × 30s'], ['Suicides', '4 reps', 'basketball suicides'], ['Cool-down + stretch', '5 min']] },
    'game': { type: 'game', title: 'Game Day', intensity: 'high',
      note: 'Same routine every game. Hydrate all day.',
      items: [['Dynamic warm-up', '10 min', 'basketball pre game warm up'], ['Ball handling + form shooting', '10 min'], ['Shootaround: your game shots', '10 min'], ['Play', '—'], ['Cool-down + refuel', '10 min']] }
  },

  lift: {
    extra: { lower: [{ slot: 'calf', target: '3 × 12/side' }, { slot: 'knee', target: '2 × 30s' }], full: [{ slot: 'calf', target: '2 × 12/side' }] },
    prefer: {
      'box-jump': [2, 'Vertical jump power'], 'depth-jump': [1.5, 'Reactive jumping for rebounds and blocks'],
      'sl-box-jump': [1.5, 'One-foot takeoffs for layups'], 'sl-calf-raise': [2, 'Achilles and ankles handle thousands of jumps'],
      'spanish-squat': [1.5, "Patellar tendon health (jumper's knee)"], 'trap-bar-deadlift': [1.5, 'Big hip power with less back stress'],
      'lateral-bound': [1.5, 'Lateral power for defense'], 'trap-bar-jump': [1.5, 'Loaded jumps build vertical']
    }
  },

  daily: ['mobility-am'],
  seasons: {
    off: {
      week: { 1: ['speed-court', 'skill-handle', 'skill-shoot', '@lower-a'], 2: ['skill-finish', 'def-slides', 'skill-shoot', '@upper-a'],
        3: ['agility', 'skill-shoot', 'recovery'], 4: ['speed-court', 'skill-handle', 'skill-shoot-game', '@lower-b'],
        5: ['skill-finish', 'skill-post', 'skill-shoot', '@upper-b'], 6: ['cond-court', 'skill-shoot-game'], 0: ['recovery'] },
      priority: [1, 4, 2, 5, 6, 3]
    },
    pre: {
      week: { 1: ['speed-court', 'skill-handle', 'skill-shoot', '@pre-a'], 2: ['def-slides', 'skill-shoot-game', 'cond-court'],
        3: ['skill-finish', 'skill-shoot', '@pre-b'], 4: ['agility', 'skill-handle', 'skill-shoot-game'],
        5: ['speed-court', 'skill-post', 'skill-shoot', '@pre-c'], 6: ['cond-court', 'skill-shoot-game'], 0: ['recovery'] },
      priority: [1, 3, 5, 2, 4, 6]
    },
    in: {
      week: { 1: ['skill-shoot', '@in-a'], 2: ['skill-handle', 'skill-shoot-game'], 3: ['skill-finish', 'skill-shoot'],
        4: ['skill-shoot', '@in-b'], 5: ['skill-shoot'], 6: ['game'], 0: ['recovery'] },
      priority: [6, 1, 4, 2, 3, 5]
    }
  },

  metrics: [
    { id: 'vertical', name: 'Vertical jump', unit: 'in', better: 'higher', group: 'Power', decimals: 1, variants: ['Standing', 'Approach'] },
    { id: 'three-quarter', name: '3/4-court sprint', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'lane-agility', name: 'Lane agility', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'pro-agility', name: '5-10-5', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'ft-pct', name: 'Free throw %', unit: '%', better: 'higher', group: 'Shooting', hint: 'Out of 50 or more shots' },
    { id: 'three-pct', name: '3-point %', unit: '%', better: 'higher', group: 'Shooting', hint: 'Catch-and-shoot, out of 50 or more' },
    { id: 'makes', name: 'Shots made', unit: 'makes', better: 'none', group: 'Shooting', hint: 'Daily makes for shooting volume' }
  ]
};
