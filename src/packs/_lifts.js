// Lift-day templates per season. Each day asks for exercise *slots*; the generator fills every slot
// with the best-scoring exercise for the athlete's sport, position, season and equipment.
// Sport packs append extra slots per body part (e.g. baseball adds rotational power to upper days).
//   Off-season: 4 days, strength focus (more sets, moderate reps)
//   Pre-season: 3 days, power focus (fewer reps, more speed)
//   In-season:  2 short days, keep strength with low volume so games stay fresh
const s = (slot, target) => ({ slot, target });

export const LIFT_DAYS = {
  off: {
    'lower-a': { title: 'Lower Strength', part: 'lower', intensity: 'high', note: 'Heavy day. Jumps first while fresh, then the main lift. Rest 2–3 min on the first two exercises.',
      slots: [s('plyo', '3 × 3'), s('squat', '4 × 5-6'), s('hinge', '3 × 6-8'), s('lunge', '3 × 8/side'), s('hamstring', '3 × 5'), s('core-anti', '3 × 10/side')] },
    'upper-a': { title: 'Upper Strength', part: 'upper', intensity: 'med', note: 'Pull at least as much as you push to keep shoulders healthy.',
      slots: [s('push-h', '4 × 6-8'), s('pull-h', '4 × 8-10'), s('push-v', '3 × 8-10'), s('pull-v', '3 × 6-10'), s('shoulder-health', '3 × 12-15'), s('carry', '3 × 40 yd')] },
    'lower-b': { title: 'Lower Power', part: 'lower', intensity: 'high', note: 'Move every rep fast. Stop a set when speed drops.',
      slots: [s('olympic', '4 × 3'), s('plyo', '3 × 5'), s('hinge', '3 × 4-6'), s('lunge', '3 × 6/side'), s('adductor', '2 × 20s/side'), s('core-anti', '3 × 30s')] },
    'upper-b': { title: 'Upper Power', part: 'upper', intensity: 'med', note: 'Explosive first, then build.',
      slots: [s('rotational', '4 × 5/side'), s('push-h', '3 × 8-10'), s('pull-h', '3 × 10-12'), s('push-v', '3 × 8/side'), s('arms', '2 × 12'), s('core-anti', '3 × 10')] }
  },
  pre: {
    'pre-a': { title: 'Total Body Power A', part: 'full', intensity: 'high', note: 'Low reps, full speed, full rest. Quality over fatigue.',
      slots: [s('olympic', '4 × 3'), s('plyo', '4 × 3'), s('squat', '4 × 3-5'), s('pull-h', '3 × 6-8'), s('core-anti', '3 × 10/side')] },
    'pre-b': { title: 'Total Body Strength', part: 'full', intensity: 'med', note: 'Keep strength up while speed work ramps up.',
      slots: [s('hinge', '4 × 4-6'), s('push-h', '4 × 5-6'), s('lunge', '3 × 6/side'), s('pull-v', '3 × 6-8'), s('hamstring', '2 × 5'), s('shoulder-health', '2 × 15')] },
    'pre-c': { title: 'Total Body Power B', part: 'full', intensity: 'high', note: 'Explosive and rotational. Stop sets before speed drops.',
      slots: [s('plyo', '3 × 5'), s('rotational', '4 × 4/side'), s('hinge', '3 × 3-5'), s('push-v', '3 × 6-8'), s('pull-h', '3 × 8'), s('carry', '2 × 40 yd')] }
  },
  in: {
    'in-a': { title: 'In-Season Lift A', part: 'full', intensity: 'med', note: '30–40 minutes. Heavy-ish but few sets; leave 2 reps in the tank. Never the day before a game.',
      slots: [s('plyo', '2 × 3'), s('squat', '3 × 3-5'), s('push-h', '3 × 5-6'), s('pull-h', '3 × 8'), s('hamstring', '2 × 5'), s('core-anti', '2 × 10/side')] },
    'in-b': { title: 'In-Season Lift B', part: 'full', intensity: 'med', note: '30–40 minutes. Keep strength, protect the body, stay fresh.',
      slots: [s('hinge', '3 × 3-5'), s('lunge', '2 × 6/side'), s('push-v', '2 × 8'), s('pull-v', '3 × 6-8'), s('shoulder-health', '2 × 15'), s('carry', '2 × 40 yd')] }
  }
};
