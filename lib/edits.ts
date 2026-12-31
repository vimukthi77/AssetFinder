"use client";

import { useMemo, useSyncExternalStore } from "react";
import { BASE_ASSETS, FIELDS, makeAsset, type Asset, type Fields } from "./assets";
import { SECTIONS } from "./data";

// Changes made in Settings are kept in this browser only (localStorage).
// They are stored per asset, and only for the fields that differ from data.ts.
type Edits = Record<string, Partial<Fields>>;

const KEY = "asset-finder-edits";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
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

function write(edits: Edits) {
  try {
    if (Object.keys(edits).length) localStorage.setItem(KEY, JSON.stringify(edits));
    else localStorage.removeItem(KEY);
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

/** Returns false when the browser refuses to store the change. */
export function saveEdit(id: string, fields: Fields) {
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

export const resetAllEdits = () => write({});

export function useAssets() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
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
    return { assets, editedIds };
  }, [raw]);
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
