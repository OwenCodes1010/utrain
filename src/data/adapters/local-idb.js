// IndexedDB adapter (web + Capacitor WKWebView). One object store per repo store, keyed by `id`.
import { STORES } from '../schema.js';

const DB_NAME = 'utrain', DB_VERSION = 1;
const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

function open() {
  const r = indexedDB.open(DB_NAME, DB_VERSION);
  r.onupgradeneeded = () => STORES.forEach(s => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
  return req(r);
}

export async function idbAdapter() {
  const db = await open();
  // Ask the browser not to evict our data under storage pressure.
  navigator.storage?.persist?.().catch(() => {});
  const done = tx => new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
  return {
    name: 'indexeddb',
    async loadAll(stores) {
      const tx = db.transaction(stores, 'readonly'), out = {};
      await Promise.all(stores.map(async s => { out[s] = await req(tx.objectStore(s).getAll()); }));
      return out;
    },
    write(ops) {
      if (!ops.length) return Promise.resolve();
      const tx = db.transaction([...new Set(ops.map(o => o.store))], 'readwrite');
      ops.forEach(({ store, rec, del }) => { const os = tx.objectStore(store); del ? os.delete(rec.id) : os.put(rec); });
      return done(tx);
    },
    clear() {
      const tx = db.transaction(STORES, 'readwrite');
      STORES.forEach(s => tx.objectStore(s).clear());
      return done(tx);
    }
  };
}
