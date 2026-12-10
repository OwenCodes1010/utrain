// In-memory adapter: used by tests, and as a fallback when IndexedDB is unavailable.
export function memoryAdapter(seed = {}) {
  const db = structuredClone(seed);
  return {
    name: 'memory',
    async loadAll(stores) { return Object.fromEntries(stores.map(s => [s, Object.values(db[s] || {})])); },
    async write(ops) {
      ops.forEach(({ store, rec, del }) => {
        db[store] ||= {};
        if (del) delete db[store][rec.id]; else db[store][rec.id] = structuredClone(rec);
      });
    },
    async clear() { Object.keys(db).forEach(k => delete db[k]); },
    dump: () => db
  };
}
