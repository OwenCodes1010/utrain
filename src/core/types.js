// Generic session types every sport shares. Packs add their own (Hitting, Shooting, Ball Mastery…)
// or relabel these. `order` is the order sessions run within a day: wake-up mobility, then fresh-legs
// speed and agility, then sport skills, conditioning, prehab, lifting last, recovery.
export const CORE_TYPES = {
  mobility:     { label: 'Mobility',     icon: 'stretch',  color: '#a3e635', order: 0 },
  speed:        { label: 'Speed',        icon: 'zap',      color: '#38bdf8', order: 10 },
  agility:      { label: 'Agility',      icon: 'ladder',   color: '#fb923c', order: 20 },
  skill:        { label: 'Skills',       icon: 'target',   color: '#a78bfa', order: 40 },
  game:         { label: 'Game',         icon: 'trophy',   color: '#facc15', order: 50 },
  conditioning: { label: 'Conditioning', icon: 'heart',    color: '#fb7185', order: 60 },
  prehab:       { label: 'Prehab',       icon: 'shield',   color: '#f472b6', order: 70 },
  lift:         { label: 'Strength',     icon: 'dumbbell', color: '#ef4444', order: 80 },
  recovery:     { label: 'Recovery',     icon: 'pulse',    color: '#a1a1aa', order: 90 }
};

export const INTENSITY = {
  high: { label: 'High', color: '#f87171' },
  med:  { label: 'Med',  color: '#fbbf24' },
  low:  { label: 'Low',  color: '#34d399' }
};

export const SEASONS = [
  { id: 'off', name: 'Off-season', blurb: 'Build strength, power and skills. Most volume, no games.' },
  { id: 'pre', name: 'Pre-season', blurb: 'Turn strength into speed and power. Game-speed skill work.' },
  { id: 'in',  name: 'In-season',  blurb: 'Stay fresh for games. Short lifts to keep strength, more recovery.' }
];

export const EQUIPMENT = [
  { id: 'gym', name: 'Full gym', blurb: 'Barbells, racks, cables, machines' },
  { id: 'db',  name: 'Dumbbells', blurb: 'Dumbbells or kettlebells, bands, a bench' },
  { id: 'bw',  name: 'Bodyweight', blurb: 'No weights. Bands and a pull-up bar help' }
];
export const EQ_RANK = { bw: 0, db: 1, gym: 2 };
