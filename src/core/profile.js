// The active athlete profile and their settings. One device can hold several profiles (future coach view).
import * as repo from '../data/repo.js';
import { getPack } from '../packs/index.js';

export const DEFAULT_SETTINGS = { weeklyGoal: 4, restDefault: 0, autoRest: true, units: 'lbs' };

export const profile = () => repo.get('profiles', repo.ownerId());
export const settings = () => ({ ...DEFAULT_SETTINGS, ...profile()?.settings });
export const pack = () => getPack(profile()?.sport);
export const unit = () => settings().units;
export function ctx() {
  const p = profile();
  return { pack: getPack(p.sport), position: p.position, season: p.season, equipment: p.equipment };
}

export function createProfile({ name = '', sport, position, season, daysPerWeek, equipment }) {
  const p = repo.put('profiles', { name, sport, position, season, daysPerWeek, equipment, seasonSince: Date.now(), role: 'athlete', settings: { ...DEFAULT_SETTINGS } });
  repo.setOwner(p.id);
  return p;
}
export function updateProfile(patch) { return repo.put('profiles', { ...profile(), ...patch }); }
export function updateSettings(patch) { return updateProfile({ settings: { ...settings(), ...patch } }); }
