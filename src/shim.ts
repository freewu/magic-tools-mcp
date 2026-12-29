// Minimal browser storage shim so vendored pure-TS app modules can run under Node.
interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();
  getItem(key: string): string | null { return this.data.has(key) ? this.data.get(key)! : null; }
  setItem(key: string, value: string): void { this.data.set(key, String(value)); }
  removeItem(key: string): void { this.data.delete(key); }
  clear(): void { this.data.clear(); }
}

const g = globalThis as any;
if (typeof g.localStorage === 'undefined') {
  Object.defineProperty(g, 'localStorage', { value: new MemoryStorage(), configurable: true });
}
if (typeof g.innerWidth === 'undefined') g.innerWidth = 1920;
if (typeof g.innerHeight === 'undefined') g.innerHeight = 1080;
if (typeof g.window === 'undefined') {
  // Some vendored libs probe window at runtime.
  try { Object.defineProperty(g, 'window', { value: g, configurable: true }); } catch { /* ignore */ }
}
