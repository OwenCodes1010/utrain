import { describe, it, expect, beforeEach } from 'vitest';
import * as repo from '../src/data/repo.js';
import { memoryAdapter } from '../src/data/adapters/memory.js';

let mem;
beforeEach(async () => { mem = memoryAdapter(); await repo.openRepo(mem); });

describe('repo', () => {
  it('stamps base fields and scopes records to the active profile', () => {
    const p = repo.put('profiles', { name: 'A' });
    repo.setOwner(p.id);
    const s = repo.put('sessions', { title: 'Speed' });
    expect(s.id).toBeTruthy();
    expect(s.ownerId).toBe(p.id);
    expect(s.createdAt).toBeGreaterThan(0);
    expect(s.deletedAt).toBeNull();
    const q = repo.put('profiles', { name: 'B' });
    repo.setOwner(q.id);
    expect(repo.list('sessions')).toHaveLength(0);
    repo.setOwner(p.id);
    expect(repo.list('sessions')).toHaveLength(1);
  });

  it('soft deletes and keeps one outbox entry per record', async () => {
    repo.setOwner('me');
    const s = repo.put('logs', { kind: 'metric', value: 1 });
    repo.put('logs', { ...s, value: 2 });
    repo.remove('logs', s.id);
    expect(repo.get('logs', s.id)).toBeNull();
    const ob = repo.outbox().filter(c => c.recordId === s.id);
    expect(ob).toHaveLength(1);
    expect(ob[0].op).toBe('delete');
    await repo.flush();
    expect(mem.dump().logs[s.id].deletedAt).toBeGreaterThan(0);
    await repo.ackChanges(ob.map(c => c.id));
    expect(repo.outbox().filter(c => c.recordId === s.id)).toHaveLength(0);
  });

  it('persists through the adapter and reloads', async () => {
    repo.setOwner('me');
    repo.put('plans', { name: 'Week' });
    repo.kvSet('x', 5);
    await repo.flush();
    await repo.openRepo(mem);
    expect(repo.list('plans')).toHaveLength(1);
    expect(repo.kvGet('x')).toBe(5);
    expect(repo.ownerId()).toBe('me');
  });

  it('exports and imports a full backup', async () => {
    repo.setOwner('me');
    repo.put('logs', { kind: 'body', weight: 180 });
    const dump = JSON.parse(JSON.stringify(repo.exportAll()));
    await repo.wipe();
    expect(repo.list('logs')).toHaveLength(0);
    await repo.importAll(dump);
    expect(repo.list('logs')).toHaveLength(1);
    await expect(repo.importAll({ nope: 1 })).rejects.toThrow();
  });
});
