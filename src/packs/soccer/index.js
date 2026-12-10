// Soccer pack: repeat-sprint ability, technical work, finishing, a big aerobic engine, and the
// hamstring + groin prevention work (Nordics, Copenhagens, FIFA 11+ style warm-ups).
export default {
  id: 'soccer',
  name: 'Soccer',
  icon: 'soccer',
  accent: '#22c55e',
  tier: 'free',
  tagline: 'Repeat sprints, touch, finishing and a big engine.',

  positions: [
    { id: 'goalkeeper', name: 'Goalkeeper', blurb: 'Handling, diving, distribution and explosive footwork.',
      swaps: { 'touch-mastery': 'gk-handling', 'one-v-one': 'gk-distribution', 'finishing': 'gk-handling', 'cond-intervals': 'agility', 'speed-repeat': 'speed-accel' },
      lift: { prefer: { 'lateral-bound': [2, 'Explosive lateral push for diving saves'], 'box-jump': [1.5, 'Vertical reach for high balls'], 'pull-up': [1, 'Upper body for catching and collisions'] } } },
    { id: 'defender', name: 'Defender', blurb: 'Defending 1v1, aerial duels, long passing.',
      lift: { prefer: { 'box-jump': [1, 'Jumping for headers'], 'trap-bar-deadlift': [1, 'Strength for duels'] } } },
    { id: 'midfielder', name: 'Midfielder', blurb: 'The biggest engine on the field, passing range, turning.',
      lift: { prefer: { 'sl-rdl': [1, 'Single-leg strength for constant cutting'] } } },
    { id: 'forward', name: 'Forward', blurb: 'Finishing, acceleration and beating defenders.',
      swaps: { 'touch-passing': 'finishing' },
      lift: { prefer: { 'broad-jump': [1.5, 'Horizontal power for acceleration'], 'hang-clean': [1, 'Explosive hips for sprints and shots'] } } },
    { id: 'general', name: 'Not sure / all-around', blurb: 'A balanced week of touch, speed and fitness.' }
  ],

  readiness: { label: 'Legs (hamstrings & groin)', hint: '1 = tight/sore, 5 = fresh' },

  types: {
    touch:       { label: 'Technical', icon: 'soccer', color: '#a78bfa', order: 38 },
    finishing:   { label: 'Finishing', icon: 'goal', color: '#f43f5e', order: 42 },
    goalkeeping: { label: 'Goalkeeping', icon: 'glove', color: '#2dd4bf', order: 40 },
    prehab:      { label: 'Injury Prevention' }
  },

  sessions: {
    'mobility-am': { type: 'mobility', title: 'Morning Mobility', intensity: 'low',
      note: '3 minutes for hips, groin and hamstrings, the areas soccer strains most.',
      items: [['Leg swings (front/back + side)', '10/side', 'leg swings'], ['90/90 hip switches', '5/side', '90 90 hip switch'],
        ['Adductor rock-backs', '8/side', 'adductor rock back'], ["World's greatest stretch", '3/side', 'worlds greatest stretch'], ['Deep squat hold', '30s', 'deep squat hold mobility']] },
    'touch-mastery': { type: 'touch', title: 'Ball Mastery', intensity: 'low',
      note: 'Thousands of touches with both feet. Light on the legs, big for skill.',
      items: [['Toe taps + sole rolls', '3 × 30s', 'soccer toe taps sole rolls'], ['Inside-outside touches', '3 × 30s', 'inside outside touches soccer'],
        ['Cone dribbling: both feet', '4 reps', 'cone dribbling drills soccer'], ['Turns: Cruyff, drag-back, step-over', '3 × 5/side', 'soccer turns drill'], ['Juggling — log your record', '5 min', 'soccer juggling tips']] },
    'touch-passing': { type: 'touch', title: 'Passing + First Touch', intensity: 'med',
      note: 'Open your hips to receive and take your first touch away from pressure.',
      items: [['Wall passes: one-touch, both feet', '3 × 1 min', 'wall passing drills soccer'], ['Receive across the body', '3 × 10', 'receiving across the body soccer'],
        ['Long-ball switches', '2 × 10', 'long passing drill soccer'], ['Rondo or passing pattern', '10 min', 'rondo drill'], ['Weak-foot only round', '5 min']] },
    'finishing': { type: 'finishing', title: 'Finishing', intensity: 'high',
      note: 'Hit the target first, then power. Low and to the corners beats keepers.',
      items: [['Shooting technique: laces, low and hard', '2 × 10', 'soccer shooting technique'], ['First-time finishes from cutbacks', '3 × 8', 'cutback finishing drill'],
        ['Turn and shoot', '3 × 6', 'turn and shoot drill'], ['1v1 vs keeper', '10 reps', '1v1 finishing drill'], ['Volleys + headers', '2 × 8', 'volley finishing drill']] },
    'one-v-one': { type: 'touch', title: '1v1 Attacking + Defending', intensity: 'high',
      note: 'Game-speed duels. Short bursts, full effort, rest between.',
      items: [['Dribble moves at speed (cones)', '4 × 5', 'soccer dribble moves at speed'], ['1v1 to small goals', '8 × 30s', '1v1 soccer drill'],
        ['Defending: jockey + recovery runs', '3 × 6', 'soccer jockey defending'], ['Shielding the ball', '3 × 30s', 'shielding drill soccer']] },
    'speed-repeat': { type: 'speed', title: 'Repeat Sprints', intensity: 'high',
      note: 'Soccer is repeated sprints with little rest. Hold your speed across the set.',
      items: [['Dynamic warm-up + strides', '12 min', 'soccer dynamic warm up'], ['Curved sprints (in-out runs)', '6 × 30 m', 'curved sprint soccer'],
        ['Repeat sprints: 6 × 20 m, 20 s rest', '2 sets', 'repeated sprint ability training'], ['Time a 30 m — log it', '2 tries', '30m sprint test']] },
    'cond-intervals': { type: 'conditioning', title: 'Match Fitness Intervals', intensity: 'high',
      note: 'High-intensity running builds the engine for 90 minutes.',
      items: [['Warm-up rondo', '8 min'], ['15-15 runs (15 s hard / 15 s easy)', '2 × 8 min', '15 15 intervals soccer'],
        ['Box-to-box runs', '6 reps', 'box to box run soccer'], ['Cool-down jog + stretch', '5 min']] },
    'prehab-soccer': { type: 'prehab', title: 'Injury Prevention (FIFA 11+ style)', intensity: 'low',
      note: 'Based on the FIFA 11+ program, which cut injuries by about a third in studies. Twice a week minimum.',
      items: [['Nordic hamstring curls', '2 × 5', 'nordic hamstring curl'], ['Copenhagen plank', '2 × 20s/side', 'copenhagen plank'],
        ['Single-leg balance + reach', '2 × 30s/side', 'single leg balance reach'], ['Jump, land, stick (knees out)', '2 × 6', 'jump landing technique acl'], ['Lateral band walks', '2 × 10/side', 'lateral band walk']] },
    'gk-handling': { type: 'goalkeeping', title: 'GK Handling + Diving', intensity: 'med',
      note: 'Clean hands first, then dives. Land on your side, never your elbow.',
      items: [['Handling: W-catch + basket catch', '3 × 10', 'goalkeeper handling drills'], ['Low dives (both sides)', '2 × 6/side', 'goalkeeper low dive'],
        ['Collapse dives', '2 × 6/side', 'goalkeeper collapse dive'], ['Reaction saves (close range)', '3 × 8', 'goalkeeper reaction drill'], ['High balls / crosses', '10 reps', 'goalkeeper crosses drill']] },
    'gk-distribution': { type: 'goalkeeping', title: 'GK Distribution + Footwork', intensity: 'med',
      note: 'Modern keepers start attacks. Quick set feet, accurate distribution.',
      items: [['Set-position shuffles', '3 × 20s', 'goalkeeper footwork drills'], ['Goal kicks / long distribution', '10 reps', 'goalkeeper distribution'],
        ['Throws + rolls to feet', '10 reps'], ['Playing out under pressure', '10 min', 'goalkeeper playing out from the back'], ['1v1 breakaway technique', '8 reps', 'goalkeeper 1v1 technique']] },
    'game': { type: 'game', title: 'Match Day', intensity: 'high',
      note: 'Same warm-up every match. Refuel within an hour after.',
      items: [['Dynamic warm-up (FIFA 11+ part 1)', '10 min', 'fifa 11 plus warm up'], ['Passing + finishing warm-up', '10 min'], ['Play', '—'], ['Cool-down + refuel', '10 min']] }
  },

  lift: {
    extra: { lower: [{ slot: 'calf', target: '2 × 12/side' }], full: [{ slot: 'adductor', target: '2 × 15s/side' }] },
    prefer: {
      'nordic-curl': [3, 'Nordics cut hamstring injuries roughly in half'],
      'copenhagen': [2.5, 'Copenhagen planks protect against groin strains'],
      'sl-rdl': [1.5, 'Hamstring and hip control on one leg'],
      'bulgarian-split-squat': [1, 'Single-leg strength for sprinting and kicking'],
      'lateral-bound': [1, 'Cutting power'],
      'sl-calf-raise': [1, 'Calf strength for running volume'],
      'bench-press': [-1], 'overhead-press': [-1]
    }
  },

  daily: ['mobility-am'],
  seasons: {
    off: {
      week: { 1: ['speed-accel', 'touch-mastery', '@lower-a'], 2: ['touch-passing', 'conditioning-tempo', '@upper-a'],
        3: ['touch-mastery', 'prehab-soccer', 'recovery'], 4: ['speed-repeat', 'finishing', '@lower-b'],
        5: ['one-v-one', 'touch-passing', '@upper-b'], 6: ['cond-intervals', 'finishing'], 0: ['recovery'] },
      priority: [1, 4, 2, 5, 6, 3]
    },
    pre: {
      week: { 1: ['speed-accel', 'touch-passing', '@pre-a'], 2: ['cond-intervals', 'one-v-one'],
        3: ['speed-repeat', 'finishing', 'prehab-soccer', '@pre-b'], 4: ['touch-passing', 'conditioning-tempo'],
        5: ['speed-maxv', 'one-v-one', '@pre-c'], 6: ['cond-intervals', 'finishing'], 0: ['recovery'] },
      priority: [1, 3, 5, 2, 6, 4]
    },
    in: {
      week: { 1: ['prehab-soccer', 'touch-mastery'], 2: ['touch-passing', '@in-a'], 3: ['speed-repeat', 'finishing'],
        4: ['one-v-one', '@in-b'], 5: ['touch-passing', 'prehab-soccer'], 6: ['game'], 0: ['recovery'] },
      priority: [6, 2, 4, 3, 1, 5]
    }
  },

  metrics: [
    { id: 'sprint-30', name: '30 m sprint', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'sprint-10', name: '10 m sprint', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'five-oh-five', name: '505 agility', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'yoyo', name: 'Yo-Yo IR1', unit: 'level', better: 'higher', group: 'Fitness', decimals: 1 },
    { id: 'beep', name: 'Beep test', unit: 'level', better: 'higher', group: 'Fitness', decimals: 1 },
    { id: 'juggle', name: 'Juggling record', unit: 'touches', better: 'higher', group: 'Technical' },
    { id: 'shot-speed', name: 'Shot speed', unit: 'mph', better: 'higher', group: 'Technical' },
    { id: 'vertical', name: 'Vertical jump', unit: 'in', better: 'higher', group: 'Power', decimals: 1 }
  ]
};
