// Data migrations between schema versions. Each step upgrades records in place through the repo.
import { SCHEMA_VERSION } from './schema.js';
import * as repo from './repo.js';

const STEPS = {
  // 2: r => { ... }   (add a step here whenever a record shape changes)
};

export function migrate() {
  let v = repo.kvGet('schemaVersion') || SCHEMA_VERSION;
  while (v < SCHEMA_VERSION) { v++; STEPS[v]?.(repo); repo.kvSet('schemaVersion', v); }
}
