// Football pack: explosive power and strength, acceleration, position skills by group, and neck
// and shoulder prehab for a contact sport.
export default {
  id: 'football',
  name: 'Football',
  icon: 'football',
  accent: '#3b82f6',
  tier: 'free',
  tagline: 'Explosive power, speed and position skills.',

  positions: [
    { id: 'qb', name: 'Quarterback', blurb: 'Footwork, throwing on time and on the move, arm care.',
      swaps: { 'pos-skill': 'pos-qb' },
      lift: { prefer: { 'overhead-press': [-2], 'landmine-press': [2, 'Shoulder-friendly pressing for throwers'], 'mb-rot-throw': [2, 'Rotational power for throwing'], 'sidelying-er': [1.5, 'Rotator cuff strength for the throwing arm'] } } },
    { id: 'skill', name: 'RB / WR', blurb: 'Routes, hands, cuts and top-end speed.',
      lift: { prefer: { 'lateral-bound': [1.5, 'Cutting power'], 'nordic-curl': [1.5, 'Hamstrings handle top-speed sprints'], 'depth-jump': [1, 'Reactive power out of cuts'] } } },
    { id: 'db', name: 'Defensive back', blurb: 'Backpedal, breaks, press and ball skills.',
      swaps: { 'pos-skill': 'pos-db' },
      lift: { prefer: { 'lateral-bound': [1.5, 'Hip turn and break power'], 'nordic-curl': [1.5, 'Hamstrings handle top-speed sprints'] } } },
    { id: 'hybrid', name: 'LB / TE', blurb: 'Reads, shedding blocks, contact and catching.',
      swaps: { 'pos-skill': 'pos-lb' },
      lift: { prefer: { 'trap-bar-deadlift': [1, 'Strength through contact'], 'farmers-carry': [1, 'Grip and trunk strength'] } } },
    { id: 'line', name: 'Lineman (OL / DL)', blurb: 'Get-off, hand fighting, leverage and strength.',
      swaps: { 'pos-skill': 'pos-line', 'speed-maxv': 'agility' },
      lift: { prefer: { 'bench-press': [1, 'Pressing strength for blocking and shedding'], 'front-squat': [1, 'Upright leg drive'], 'farmers-carry': [1.5, 'Anchor and grip strength'] } } },
    { id: 'specialist', name: 'Kicker / Punter', blurb: 'Kicking leg power, hip mobility and consistency.',
      swaps: { 'pos-skill': 'pos-kick', 'cond-football': 'conditioning-tempo' },
      lift: { prefer: { 'sl-rdl': [2, 'Plant-leg stability'], 'copenhagen': [2, 'Groin strength for kicking'], 'hang-clean': [-1] } } },
    { id: 'general', name: 'Not sure / athlete', blurb: 'General football speed, power and skill work.' }
  ],

  readiness: { label: 'Body (contact soreness)', hint: '1 = beat up, 5 = fresh' },

  types: {
    position: { label: 'Position Work', icon: 'helmet', color: '#a78bfa', order: 40 },
    passing:  { label: 'QB Throwing', icon: 'football', color: '#34d399', order: 38 },
    prehab:   { label: 'Prehab' }
  },

  sessions: {
    'speed-accel': { type: 'speed', title: 'Acceleration + Starts', intensity: 'high',
      note: 'Football is won in the first 10 yards. Full rest, perfect starts.',
      items: [['Warm-up: jog, dynamic mobility, A/B-skips', '10–12 min', 'sprint warm up a skips b skips'], ['Wall drill switches', '3 × 5/side', 'wall drill acceleration'],
        ['Starts from your stance (2- or 3-point)', '6 × 10 yd', '3 point stance start'], ['Sled sprints', '4 × 15 yd', 'sled sprint acceleration'], ['Time a 10-yd split — log it', '2 tries', '40 yard dash start']] },
    'agility': { type: 'agility', title: 'Change of Direction', intensity: 'med',
      note: 'Sink the hips, plant, and drive out. Timed reps all-out, the rest crisp.',
      items: [['Bag drills: high knees, shuffle, weave', '3 rounds', 'football bag drills'], ['Pro agility (5-10-5) — log time', '3 reps', 'pro agility shuttle technique'],
        ['3-cone (L-drill) — log time', '3 reps', '3 cone drill technique'], ['Reactive mirror drill', '4 × 10s', 'mirror drill football']] },
    'pos-skill': { type: 'position', title: 'Skill Position: Routes + Hands', intensity: 'med',
      note: 'Sharp breaks at full speed, eyes the ball all the way in, ball high and tight after the catch.',
      items: [['Release vs press', '3 × 5', 'wr release drills'], ['Route tree at full speed', '2 × each route', 'wr route running drills'],
        ['Hands: JUGS or partner catches', '50 catches', 'wr catching drills'], ['Ball security (high and tight)', '3 × 10', 'ball security drill'], ['RB: cut and accelerate through bags', '6 reps', 'running back cut drill']] },
    'pos-db': { type: 'position', title: 'DB: Backpedal + Breaks', intensity: 'med',
      note: 'Low pedal, quick breaks, find the ball.',
      items: [['Backpedal → T-step / speed turn', '3 × 6', 'db backpedal drill'], ['W-drill breaks', '4 reps', 'db w drill'], ['Press technique (mirror)', '3 × 30s', 'db press technique'],
        ['Ball skills: high-point catches', '20 reps', 'db ball skills drill'], ['Tackling form (fit + wrap)', '8 reps', 'tackling form drill']] },
    'pos-qb': { type: 'passing', title: 'QB: Footwork + Throwing', intensity: 'med',
      note: 'Band warm-up first. Throw on rhythm with your drops. Count throws.',
      items: [['Band activation + catch', '~10 min', 'quarterback warm up'], ['Drops: 3/5-step + hitch', '10 each', 'qb drop back footwork'],
        ['Throws on the move (boot / sprint-out)', '2 × 10', 'qb throwing on the run'], ['Route-timing throws vs air', '30 throws', 'qb routes on air'], ['Pocket movement (climb, slide)', '3 × 6', 'qb pocket movement drill'], ['Log throws', '—']] },
    'pos-line': { type: 'position', title: 'Line: Stance, Get-Off + Hands', intensity: 'med',
      note: 'Low pad level wins. Fast first step, violent hands.',
      items: [['Stance and get-off', '10 reps', 'lineman get off drill'], ['Drive block / pass set footwork', '3 × 6', 'offensive line pass set drill'],
        ['Hand fighting / punch', '3 × 10', 'lineman hand drills'], ['Sled drive', '6 × 5 yd', 'football sled drive'], ['Pass rush moves (swim / rip / club)', '3 × 5/side', 'pass rush moves drill']] },
    'pos-lb': { type: 'position', title: 'LB / TE: Read, Flow + Contact', intensity: 'med',
      note: 'Read, trigger, finish. TEs add catching and releases.',
      items: [['Read steps / key reads', '3 × 6', 'linebacker read steps'], ['Shed blocks + tackle form', '3 × 6', 'linebacker block shed drill'],
        ['Zone drops', '3 × 6', 'linebacker zone drop'], ['TE: chip-and-release + catches', '20 reps', 'tight end release drill'], ['Bag shuffle → burst', '6 reps']] },
    'pos-kick': { type: 'position', title: 'Kicking / Punting', intensity: 'med',
      note: 'Quality over quantity. Track makes and hang time.',
      items: [['Leg swings + hip mobility', '2 × 10/side', 'kicker warm up'], ['Short kicks / form drops', '15 reps', 'kicking form drills'],
        ['Field goals by distance (log makes)', '20 kicks', 'field goal kicking drills'], ['Punts: hang time focus', '15 punts', 'punting technique'], ['Kickoff approach', '6 reps']] },
    'cond-football': { type: 'conditioning', title: 'Football Conditioning', intensity: 'high',
      note: 'Plays last about 5 seconds with 25–40 s between. Train that rhythm.',
      items: [['Dynamic warm-up', '8 min'], ['Tempo-play sprints (10-yd bursts, 25 s rest)', '3 × 6'], ['Gassers (sideline to sideline × 2)', '6 reps', 'gassers conditioning'],
        ['110s by position group', '6 reps', 'football 110s conditioning'], ['Cool-down', '5 min']] },
    'prehab-football': { type: 'prehab', title: 'Neck + Shoulder Prehab', intensity: 'low',
      note: 'Short and often. A stronger neck and healthy shoulders take contact better.',
      items: [['Neck isometrics (4-way)', '2 × 10s each', 'neck isometrics football'], ['Band pull-aparts', '2 × 20', 'band pull apart'],
        ['Band external rotation', '2 × 15', 'band external rotation'], ['Ankle mobility + calf raises', '2 × 15', 'ankle mobility drill']] },
    'game': { type: 'game', title: 'Game Day', intensity: 'high',
      note: 'Same routine every week. Hydrate the day before.',
      items: [['Dynamic warm-up', '15 min', 'football pre game warm up'], ['Position group warm-up', '15 min'], ['Play', '—'], ['Post-game cool-down + refuel', '10 min']] }
  },

  lift: {
    extra: { lower: [{ slot: 'neck', target: '2 × 10s each way' }], full: [{ slot: 'neck', target: '2 × 10s each way' }] },
    prefer: {
      'hang-clean': [2.5, 'Triple-extension power for blocking, tackling and sprinting'],
      'bench-press': [2, 'Pressing strength (and the 225 rep test)'],
      'back-squat': [1, 'Base leg strength'],
      'trap-bar-deadlift': [1.5, 'Big hip power with less back stress'],
      'neck-iso': [2, 'A stronger neck helps absorb contact'],
      'broad-jump': [1.5, 'Horizontal power for starts'],
      'farmers-carry': [1, 'Grip and trunk strength']
    }
  },

  daily: ['mobility-am'],
  seasons: {
    off: {
      week: { 1: ['speed-accel', 'pos-skill', '@lower-a'], 2: ['pos-skill', 'prehab-football', '@upper-a'], 3: ['agility', 'recovery'],
        4: ['speed-maxv', 'pos-skill', '@lower-b'], 5: ['cond-football', 'prehab-football', '@upper-b'], 6: ['pos-skill', 'conditioning-tempo'], 0: ['recovery'] },
      priority: [1, 4, 2, 5, 6, 3]
    },
    pre: {
      week: { 1: ['speed-accel', 'pos-skill', '@pre-a'], 2: ['cond-football', 'pos-skill'], 3: ['agility', 'prehab-football', '@pre-b'],
        4: ['speed-maxv', 'pos-skill'], 5: ['pos-skill', '@pre-c'], 6: ['cond-football'], 0: ['recovery'] },
      priority: [1, 3, 5, 2, 4, 6]
    },
    in: {
      // Friday games: lift Saturday after the game recovery and again midweek; Thursday stays light.
      week: { 6: ['recovery', '@in-a'], 0: ['recovery'], 1: ['prehab-football', 'pos-skill'], 2: ['pos-skill', 'cond-football'],
        3: ['pos-skill', '@in-b'], 4: ['pos-skill'], 5: ['game'] },
      priority: [5, 6, 3, 2, 1, 4]
    }
  },

  metrics: [
    { id: 'forty', name: '40-yd dash', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'ten-split', name: '10-yd split', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'pro-agility', name: 'Pro agility (5-10-5)', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'three-cone', name: '3-cone', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'vertical', name: 'Vertical jump', unit: 'in', better: 'higher', group: 'Power', decimals: 1 },
    { id: 'broad', name: 'Broad jump', unit: 'in', better: 'higher', group: 'Power' },
    { id: 'bench-225', name: '225 bench reps', unit: 'reps', better: 'higher', group: 'Strength', hint: 'Bench 225 lb for max reps' },
    { id: 'fg-made', name: 'Field goals made', unit: 'makes', better: 'none', group: 'Kicking', positions: ['specialist'] }
  ]
};
