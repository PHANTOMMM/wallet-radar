// Per server process: share an in-flight load, cache only successful results.
const store = new Map<string, { t: number; v: unknown }>();
const pending = new Map<string, Promise<unknown>>();

export async function memo<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.t < ttl) return hit.v as T;
  const active = pending.get(key);
  if (active) return active as Promise<T>;
  const work = Promise.resolve().then(load);
  pending.set(key, work);
  try {
    const value = await work;
    store.set(key, { t: Date.now(), v: value });
    if (store.size > 400) store.delete(store.keys().next().value!);
    return value;
  } finally {
    pending.delete(key);
  }
}
