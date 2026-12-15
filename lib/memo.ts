// Per server process: share an in-flight load, cache only successful results.
const store = new Map<string, { t: number; v: unknown }>();
const pending = new Map<string, Promise<unknown>>();
const starts: number[] = [];

export async function memo<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.t < ttl) return hit.v as T;
  const active = pending.get(key);
  if (active) return active as Promise<T>;
  if (/^(w|t|k):/.test(key)) {
    const now = Date.now();
    while (starts.length && starts[0] <= now - 60000) starts.shift();
    if (starts.length >= 60) throw Object.assign(new Error('Busy'), {name:'LookupLimit'});
    starts.push(now);
  }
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
