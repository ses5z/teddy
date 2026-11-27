// localStorage can throw (private mode, blocked data), so every access is guarded.
const PREFIX = 'teddy.';

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // App keeps working in memory.
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Storage blocked.
  }
}

/** Everything TEDDY stored on this device, for the data export. */
export function loadAll(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => (result[key.slice(PREFIX.length)] = load(key.slice(PREFIX.length), null)));
  } catch {
    // Storage blocked.
  }
  return result;
}

/** Removes everything TEDDY stored on this device. */
export function clearAll(): void {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Nothing stored or storage blocked.
  }
}
