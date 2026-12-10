// Premium hook. Everything is free for now; later this reads a purchase/subscription record
// (App Store via Capacitor, or a backend) and gates features and packs with tier: 'premium'.
const ALL_FREE = true;

export function can(feature) { return ALL_FREE || feature === 'core'; }
export function canUsePack(pack) { return ALL_FREE || pack.tier !== 'premium'; }
