// The only way the app reads or writes data.
// Everything is loaded into memory at boot so screens can render synchronously; writes update the
// cache immediately and are flushed to the adapter in small batches. Every write to a synced store
// is also recorded in the `changes` outbox (latest op per record) for a future sync backend.
import { STORES, SYNCED, UNSCOPED, SCHEMA_VERSION } from './schema.js';

export const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const cache = Object.fromEntries(STORES.map(s => [s, new Map()]));
let adapter = null, owner = null, pending = [], flushTimer = null;
const listeners = new Set();

export async function openRepo(a) {
  adapter = a; pending = [];
  STORES.forEach(s => cache[s].clear());
  const all = await adapter.loadAll(STORES);
  STORES.forEach(s => (all[s] || []).forEach(r => cache[s].set(r.id, r)));
  if (!kvGet('schemaVersion')) kvSet('schemaVersion', SCHEMA_VERSION);
  owner = kvGet('activeProfile') || null;
}

export const adapterName = () => adapter?.name;
export const ownerId = () => owner;
export function setOwner(id) { owner = id; kvSet('activeProfile', id); }

const visible = (store, r) => !r.deletedAt && (UNSCOPED.includes(store) || r.ownerId === owner);

export function list(store, pred) {
  const out = [];
  for (const r of cache[store].values()) if (visible(store, r) && (!pred || pred(r))) out.push(r);
  return out;
}
export function get(store, id) {
  const r = cache[store].get(id);
  return r && visible(store, r) ? r : null;
}

export function put(store, rec) {
  const now = Date.now(), prev = cache[store].get(rec.id);
  const r = { ...rec, id: rec.id || newId(), createdAt: rec.createdAt || prev?.createdAt || now, updatedAt: now, deletedAt: rec.deletedAt ?? null };
  if (!UNSCOPED.includes(store)) r.ownerId ||= owner;
  cache[store].set(r.id, r);
  queue(store, r);
  return r;
}

// Soft delete so the deletion can sync; the record stays in storage with deletedAt set.
export function remove(store, id) {
  const r = cache[store].get(id);
  if (!r || r.deletedAt) return;
  const d = { ...r, deletedAt: Date.now(), updatedAt: Date.now() };
  cache[store].set(id, d);
  queue(store, d, 'delete');
}

function queue(store, rec, op = 'put') {
  pending.push({ store, rec });
  if (SYNCED.includes(store)) {
    const c = { id: `${store}:${rec.id}`, store, recordId: rec.id, op, at: rec.updatedAt };
    cache.changes.set(c.id, c);
    pending.push({ store: 'changes', rec: c });
  }
  listeners.forEach(fn => fn(store, rec));
  schedule();
}
function schedule() { clearTimeout(flushTimer); flushTimer = setTimeout(flush, 30); }

export async function flush() {
  clearTimeout(flushTimer);
  const ops = pending; pending = [];
  if (ops.length && adapter) await adapter.write(ops);
}

// Device-local key/value (active profile, in-progress workout, ...). Not synced.
export function kvGet(key) { return cache.kv.get(key)?.value; }
export function kvSet(key, value) {
  if (value === undefined || value === null) { cache.kv.delete(key); pending.push({ store: 'kv', rec: { id: key }, del: true }); }
  else { const r = { id: key, value }; cache.kv.set(key, r); pending.push({ store: 'kv', rec: r }); }
  schedule();
}

// Outbox for a future SyncAdapter: read pending changes, then ack them once the server has them.
export const outbox = () => [...cache.changes.values()].sort((a, b) => a.at - b.at);
export function ackChanges(ids) {
  ids.forEach(id => { cache.changes.delete(id); pending.push({ store: 'changes', rec: { id }, del: true }); });
  return flush();
}

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// Full backup of every store (including soft-deleted records), and restore from one.
export function exportAll() {
  return {
    app: 'you-train', schema: SCHEMA_VERSION, exportedAt: new Date().toISOString(),
    data: Object.fromEntries(STORES.filter(s => s !== 'changes').map(s => [s, [...cache[s].values()]]))
  };
}
export async function importAll(dump) {
  if (dump?.app !== 'you-train' || !dump.data) throw new Error('Not a You Train backup file');
  await flush();
  await adapter.clear();
  STORES.forEach(s => cache[s].clear());
  const ops = [];
  Object.entries(dump.data).forEach(([s, recs]) => {
    if (!cache[s] || s === 'changes') return;
    recs.forEach(r => {
      cache[s].set(r.id, r); ops.push({ store: s, rec: r });
      if (SYNCED.includes(s)) {
        const c = { id: `${s}:${r.id}`, store: s, recordId: r.id, op: r.deletedAt ? 'delete' : 'put', at: r.updatedAt || Date.now() };
        cache.changes.set(c.id, c); ops.push({ store: 'changes', rec: c });
      }
    });
  });
  await adapter.write(ops);
  owner = kvGet('activeProfile') || list('profiles')[0]?.id || null;
}

export async function wipe() { pending = []; await adapter.clear(); STORES.forEach(s => cache[s].clear()); owner = null; }
