/**
 * Tolerant readers for backend payloads.
 *
 * The Factory backend is the source of truth. The Console reads the fields it
 * knows about, accepts both snake_case and camelCase, and returns null when a
 * value is absent — it never substitutes a default that looks like real data.
 */

export type Raw = Record<string, unknown>;

export function asRecord(value: unknown): Raw {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Raw) : {};
}

/** Unwraps common envelope shapes ({ data }, { result }, { summary }). */
export function unwrap(value: unknown, ...keys: string[]): Raw {
  const rec = asRecord(value);
  for (const key of ["data", "result", ...keys]) {
    const inner = rec[key];
    if (inner && typeof inner === "object" && !Array.isArray(inner)) return inner as Raw;
  }
  return rec;
}

function read(source: Raw, keys: string[]): unknown {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key];
    const snake = key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
    if (source[snake] !== undefined && source[snake] !== null) return source[snake];
  }
  return undefined;
}

export function str(source: Raw, ...keys: string[]): string | null {
  const value = read(source, keys);
  if (typeof value === "string" && value.trim() !== "") return value;
  if (typeof value === "number") return String(value);
  return null;
}

export function num(source: Raw, ...keys: string[]): number | null {
  const value = read(source, keys);
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

/** Reads a timestamp as ISO text; the Factory sends epoch seconds. */
export function time(source: Raw, ...keys: string[]): string | null {
  const value = read(source, keys);
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))
        ? Number(value)
        : null;
  if (numeric != null) {
    const date = new Date(numeric < 1e11 ? numeric * 1000 : numeric);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

/** "persistent_store" -> "Persistent store". */
export function humanize(value: string): string {
  const text = value.replace(/[_-]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function bool(source: Raw, ...keys: string[]): boolean | null {
  const value = read(source, keys);
  return typeof value === "boolean" ? value : null;
}

export function list(source: Raw, ...keys: string[]): Raw[] {
  const value = read(source, keys);
  return Array.isArray(value) ? value.map(asRecord) : [];
}

export function strList(source: Raw, ...keys: string[]): string[] {
  const value = read(source, keys);
  if (!Array.isArray(value)) return [];
  return value
    .map((item) =>
      typeof item === "string"
        ? item
        : (str(asRecord(item), "name", "id", "label", "factory") ?? null),
    )
    .filter((item): item is string => Boolean(item));
}

export function arrayOf(payload: unknown, ...keys: string[]): Raw[] {
  if (Array.isArray(payload)) return payload.map(asRecord);
  const rec = asRecord(payload);
  for (const key of ["data", "items", "results", ...keys]) {
    const value = rec[key];
    if (Array.isArray(value)) return value.map(asRecord);
  }
  return [];
}
