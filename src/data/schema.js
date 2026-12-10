// Storage schema. Every synced record carries the same base fields so a backend can be added
// later without migrating data shapes:
//   id (uuid string) · ownerId (profile id) · createdAt · updatedAt · deletedAt (soft delete)
export const SCHEMA_VERSION = 1;

// Synced stores (each write is recorded in the `changes` outbox).
export const SYNCED = ['profiles', 'plans', 'sessions', 'workouts', 'logs', 'exercises'];
// Device-local stores: `kv` (active profile, in-progress workout, schema version) and the outbox itself.
export const LOCAL = ['kv', 'changes'];
export const STORES = [...SYNCED, ...LOCAL];

// Stores not scoped to one athlete.
export const UNSCOPED = ['profiles', 'kv', 'changes'];

/* Record shapes (documentation only)
profile  { id, name, sport, position, season, daysPerWeek, equipment, seasonSince,
           settings: { weeklyGoal, restDefault, autoRest, units },
           role: 'athlete' }                        // later: 'coach'
plan     { id, ownerId, name, active, source: { kind: 'pack'|'user'|'coach', ref }, assignedBy,
           week: { 0..6: [sessionId] }, packId, position, season }
session  { id, ownerId, planId, title, type, intensity: 'low'|'med'|'high', note,
           items: [{ name, target, yt }] }
workout  { id, ownerId, sessionId, title, date, start, end, sets, volume, prs, exercises: [name] }
log      { id, ownerId, kind, date, ... }
  lift      { exercise, sets: [{ w, r }], workoutId }
  metric    { metricId, variant, value, notes }
  check     { sessionId, items: [bool], done }      // one per session per day
  readiness { sleep, energy, soreness, body }
  body      { weight }
exercise { id, ownerId, name, group, custom: true }  // user-created; library exercises are static
change   { id: 'store:recordId', store, recordId, op: 'put'|'delete', at }

Reserved for coach / team features (not used yet):
team       { id, name, ownerId, sport, inviteCode }
membership { id, teamId, profileId, role: 'athlete'|'coach' }
*/
