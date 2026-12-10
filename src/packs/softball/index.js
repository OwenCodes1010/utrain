// Softball extends the baseball pack: same week structure and most sessions, with windmill pitching,
// no lead-offs (rocker starts off the bag), and softball distances.
export default {
  id: 'softball',
  extends: 'baseball',
  name: 'Softball',
  icon: 'softball',
  accent: '#eab308',
  tier: 'free',
  tagline: 'Bat speed, first step, arm care and windmill pitching.',

  positions: [
    { id: 'pitcher', name: 'Pitcher', blurb: 'Windmill pitching, spins and arm care replace hitting days.',
      swaps: { 'hit-power': 'pitch-bullpen', 'hit-approach': 'pitch-flat', 'hit-live': 'pitch-dev', 'def-glove': 'pitch-pfp', 'def-reaction': 'pitch-pfp' },
      lift: { prefer: { 'sl-rdl': [2, 'Single-leg control for the stride and drive'], 'mb-rot-throw': [1, 'Hip-to-shoulder power for pitch speed'], 'sidelying-er': [1.5, 'Rotator cuff strength for high pitch counts'] } } },
    { id: 'catcher', name: 'Catcher', blurb: 'Receiving, blocking and pop time in place of general glove work.',
      swaps: { 'def-glove': 'catch-receive', 'def-reaction': 'catch-block' },
      lift: { prefer: { 'copenhagen': [1.5, 'Groin strength for the squat stance'], 'cossack-squat': [1.5, 'Hip mobility for receiving'] } } },
    { id: 'infield', name: 'Infielder', blurb: 'Quick hands, short reaction time, slappers and bunts.',
      lift: { prefer: { 'lateral-lunge': [1.5, 'Lateral strength for range'], 'lateral-bound': [1.5, 'First-step explosiveness'] } } },
    { id: 'outfield', name: 'Outfielder', blurb: 'Routes, reads and top-end speed.',
      swaps: { 'def-glove': 'def-of' },
      lift: { prefer: { 'nordic-curl': [1, 'Hamstrings handle the top-speed sprinting'] } } },
    { id: 'general', name: 'Not sure / utility', blurb: 'A balanced week across hitting, defense and throwing.' }
  ],

  sessions: {
    'speed-accel': { type: 'speed', title: 'Acceleration + Steal Starts', intensity: 'high',
      note: 'No lead-offs in softball: the jump comes from a rocker start off the bag, timed to the pitch. Full rest between reps.',
      items: [['Warm-up: jog, dynamic mobility, A/B-skips', '10–12 min', 'sprint warm up a skips b skips'], ['Rocker starts off the bag', '6 × 10 yd', 'softball rocker start stealing'],
        ['Accelerations from 2-point stance', '4 × 20 yd', 'acceleration sprint technique'], ['Hill or light sled sprints', '4 × 15 yd', 'sled sprint acceleration'], ['Time a 10 — log it', '2 tries', '10 yard sprint start technique']] },
    'speed-maxv': { type: 'speed', title: 'Max Velocity + Base Running', intensity: 'high',
      note: 'Top-speed day. 60 ft bases: the race to first is short, so the first three steps decide it.',
      items: [['Warm-up: jog, dynamic mobility, A/B-skips', '10–12 min', 'sprint warm up a skips b skips'], ['Build-up runs (70→95%)', '3 × 40 yd', 'build up runs sprint'],
        ['Flying 20s', '3–4 reps', 'flying 20 sprint'], ['Home to first out of the box — log it', '3 reps', 'softball home to first'], ['Rounding first + going to second', '3 reps', 'softball base running turns']] },
    'hit-live': { type: 'hitting', title: 'Live / Machine: Rise + Drop', intensity: 'med',
      note: 'Short reaction time: 43 ft (or 40 ft) pitching distance. Train recognition of rise and drop balls at game speed.',
      items: [['Machine: fastballs at game speed', '4 × 6', 'softball pitching machine drills'], ['Rise-ball recognition (lay off up)', '2 × 8', 'softball rise ball hitting'],
        ['Drop-ball / change-up recognition', '2 × 8', 'softball drop ball hitting'], ['Slap / bunt round', '10 reps', 'softball slap hitting drills'], ['Log exit velo', 'best 3', 'exit velocity training']] },
    'pitch-bullpen': { type: 'pitching', title: 'Windmill Bullpen', intensity: 'high',
      note: 'Full warm-up first. Track pitch count; stop when your arm circle or hip drive breaks down.',
      items: [['Band activation + arm circles', '~10 min', 'softball pitcher warm up'], ['Fastball: spot work (in/out)', '20 pitches', 'softball fastball location drill'],
        ['Drop / rise / curve', '20 pitches', 'softball pitch movement drills'], ['Change-up', '10 pitches', 'softball change up'], ['Log pitch count + top velo', '—']] },
    'pitch-flat': { type: 'pitching', title: 'Spins + Drill Work', intensity: 'med',
      note: 'Mechanics at 70–80%. Own one cue at a time.',
      items: [['Wrist snaps', '2 × 15', 'softball wrist snap drill'], ['K position drill', '2 × 10', 'softball k drill pitching'], ['Walk-throughs', '2 × 10', 'softball walk through drill'],
        ['Spin drills (each pitch)', '10 each', 'softball spin drill'], ['Log throws', '—']] },
    'pitch-dev': { type: 'pitching', title: 'Pitch Development', intensity: 'med',
      note: 'Pick one pitch you are building and give it focused, quality reps.',
      items: [['Arm circles + snaps', '5 min'], ['Half-distance spins on the new pitch', '20 pitches', 'softball pitch spin'], ['Full-distance reps, chart location', '20 pitches'], ['Log throws', '—']] }
  },

  metrics: [
    { id: 'exit-velo', name: 'Exit velo', unit: 'mph', better: 'higher', group: 'Hitting' },
    { id: 'bat-speed', name: 'Bat speed', unit: 'mph', better: 'higher', group: 'Hitting', variants: ['Game bat', 'Overload', 'Underload'] },
    { id: 'throw-velo', name: 'Throwing velo', unit: 'mph', better: 'higher', group: 'Throwing', variants: ['Position', 'Pitching'] },
    { id: 'throws', name: 'Throws / pitches', unit: 'throws', better: 'none', group: 'Throwing', hint: 'Daily count for workload' },
    { id: 'home-first', name: 'Home to first', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'ten-yd', name: '10-yd sprint', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'pro-agility', name: '5-10-5', unit: 's', better: 'lower', group: 'Speed', decimals: 2 },
    { id: 'pop-time', name: 'Pop time', unit: 's', better: 'lower', group: 'Defense', decimals: 2, positions: ['catcher'] }
  ]
};
