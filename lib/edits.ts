"use client";

import { useMemo, useSyncExternalStore } from "react";
import { BASE_ASSETS, FIELDS, makeAsset, type Asset, type Fields } from "./assets";
import { SECTIONS } from "./data";

// Changes made in Settings are kept in this browser only (localStorage).
// They are stored per asset, and only for the fields that differ from data.ts.
type Edits = Record<string, Partial<Fields>>;

// Assets added in the app are stored whole, next to the edits.
type Added = Fields & { id: string };

const KEY = "asset-finder-edits";
const ADDED_KEY = "asset-finder-added";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

const readRaw = () => read(KEY);
const readAdded = () => read(ADDED_KEY);

function parseAdded(raw: string): Added[] {
  try {
    const value: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((a) =>
      a && typeof a.id === "string" && FIELDS.every((f) => typeof a[f] === "string") &&
      SECTIONS.some((s) => s.id === a.section));
  } catch {
    return [];
  }
}

function parseEdits(raw: string): Edits {
  try {
    const value = JSON.parse(raw || "{}");
    // Ignore anything that is not a known text field, so bad data cannot break the page.
    return Object.fromEntries(
      Object.entries(value ?? {}).map(([id, edit]) => [
        id,
        Object.fromEntries(
          Object.entries(edit ?? {}).filter(([field, v]) =>
            field === "section"
              ? SECTIONS.some((s) => s.id === v)
              : FIELDS.some((f) => f === field) && typeof v === "string",
          ),
        ),
      ]),
    );
  } catch {
    return {};
  }
}

function store(key: string, value: Edits | Added[]) {
  try {
    if (Object.keys(value).length) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

const write = (edits: Edits) => store(KEY, edits);

const toAdded = (id: string, fields: Fields): Added => {
  const asset = makeAsset(id, fields);
  return { id, ...(Object.fromEntries(FIELDS.map((f) => [f, asset[f]])) as Fields) };
};

/** Returns the new asset's id, or null when the browser refuses to store it. */
export function addAsset(fields: Fields) {
  const id = `new-${Date.now()}`;
  return store(ADDED_KEY, [...parseAdded(readAdded()), toAdded(id, fields)]) ? id : null;
}

export const deleteAdded = (id: string) =>
  store(ADDED_KEY, parseAdded(readAdded()).filter((a) => a.id !== id));

/** Returns false when the browser refuses to store the change. */
export function saveEdit(id: string, fields: Fields) {
  const added = parseAdded(readAdded());
  if (added.some((a) => a.id === id)) {
    return store(ADDED_KEY, added.map((a) => (a.id === id ? toAdded(id, fields) : a)));
  }
  const base = BASE_ASSETS.find((a) => a.id === id);
  if (!base) return false;
  const next = makeAsset(id, fields);
  const changed = FIELDS.filter((f) => next[f] !== base[f]).map((f) => [f, next[f]]);
  const edits = parseEdits(readRaw());
  if (changed.length) edits[id] = Object.fromEntries(changed);
  else delete edits[id];
  return write(edits);
}

export function resetEdit(id: string) {
  const edits = parseEdits(readRaw());
  delete edits[id];
  return write(edits);
}

export function resetAllEdits() {
  write({});
  store(ADDED_KEY, []);
}

export function useAssets() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  const rawAdded = useSyncExternalStore(subscribe, readAdded, () => "");
  return useMemo(() => {
    const edits = parseEdits(raw);
    const editedIds = new Set<string>();
    const assets = BASE_ASSETS.map((base) => {
      if (!edits[base.id]) return base;
      const asset = makeAsset(base.id, { ...base, ...edits[base.id] });
      if (FIELDS.every((f) => asset[f] === base[f])) return base;
      editedIds.add(base.id);
      return asset;
    });
    // Once an added asset has been pasted into data.ts, the local copy is no longer shown.
    const added = parseAdded(rawAdded)
      .filter((a) => !assets.some((b) => b.code === a.code && b.user === a.user))
      .map((a) => makeAsset(a.id, a));
    return { assets: [...assets, ...added], editedIds, addedIds: new Set(added.map((a) => a.id)) };
  }, [raw, rawAdded]);
}

/** The ROWS block of data.ts, including the changes made in Settings. */
export function toCode(assets: Asset[]) {
  const escape = (s: string) => s.replace(/[\\`]|\$(?=\{)/g, "\\$&");
  const blocks = SECTIONS.map(({ id }) => {
    const rows = assets
      .filter((a) => a.section === id)
      .map((a) => escape([a.code, a.user, a.hostname, a.os, a.status, a.email].join("\t").trimEnd()));
    return `  ${id}: \`\n${rows.join("\n")}\n\`,\n`;
  });
  return `export const ROWS: Record<SectionId, string> = {\n${blocks.join("\n")}};\n`;
}
