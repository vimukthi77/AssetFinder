import { ROWS, SECTIONS, type SectionId } from "./data";

export type Device = "Laptop" | "Desktop" | "MacBook" | "Device";

export type Fields = {
  code: string; // LDV-EPC-LT-0001
  user: string;
  hostname: string;
  os: string;
  status: string;
  email: string;
  section: SectionId;
};

export const FIELDS = ["code", "user", "hostname", "os", "status", "email", "section"] as const;

export type Asset = Fields & {
  id: string; // the code in data.ts; stays the same when the code is edited
  prefix: string; // LDV-EPC
  tail: string; // LT-0001
  device: Device;
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CODE_PATTERN = /^(.+)-((LT|DT|MB)-?\d{1,5})$/;

const DEVICES: Record<string, Device> = { LT: "Laptop", DT: "Desktop", MB: "MacBook" };

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function formatOs(raw: string) {
  if (!raw) return "";
  if (/^mac/i.test(raw)) return raw.replace(/^mac\s*(os)?/i, "macOS").trim();
  return "Windows " + raw.replace(/^windows\s*/i, "").split(/\s+/).map(capitalize).join(" ");
}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export function makeAsset(id: string, fields: Fields): Asset {
  const code = clean(fields.code);
  const parts = code.match(CODE_PATTERN);
  return {
    id,
    code,
    prefix: parts?.[1] ?? "",
    tail: parts?.[2] ?? code,
    user: clean(fields.user),
    hostname: clean(fields.hostname),
    os: formatOs(clean(fields.os)),
    status: capitalize(clean(fields.status)),
    email: clean(fields.email),
    section: fields.section,
    device: DEVICES[parts?.[3] ?? ""] ?? "Device",
  };
}

function parse(section: SectionId): Asset[] {
  return ROWS[section]
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [code = "", user = "", hostname = "", os = "", status = "", email = ""] = line
        .split("\t")
        .map((cell) => cell.trim());
      return makeAsset(code, { code, user, hostname, os, status, email, section });
    });
}

/** The assets exactly as written in data.ts, without changes made in Settings. */
export const BASE_ASSETS: Asset[] = SECTIONS.flatMap((s) => parse(s.id));

/** The next free code in a section, in the style that section already uses. */
export function nextCode(assets: Asset[], section: SectionId, type: string) {
  const parts = assets
    .filter((a) => a.section === section)
    .flatMap((a) => {
      const m = a.code.toUpperCase().match(/^(.+)-(LT|DT|MB)(-?)(\d+)$/);
      return m ? [{ prefix: m[1], type: m[2], dash: m[3], digits: m[4] }] : [];
    });
  const style = parts.find((p) => p.type === type) ?? parts[0];
  if (!style) return "";
  const last = Math.max(0, ...parts.filter((p) => p.type === type).map((p) => Number(p.digits)));
  return `${style.prefix}-${type}${style.dash}${String(last + 1).padStart(style.digits.length, "0")}`;
}

export const sectionName = (id: SectionId) => SECTIONS.find((s) => s.id === id)!.name;

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const squash = (s: string) => words(s).join("");

const toEntry = (asset: Asset) => ({
  asset,
  nameWords: words(asset.user),
  hostWords: words(asset.hostname),
  name: squash(asset.user),
  host: squash(asset.hostname),
  code: squash(asset.code),
  email: squash(asset.email),
  rest: squash(`${asset.os} ${asset.device} ${asset.status} ${sectionName(asset.section)}`),
});

type Entry = ReturnType<typeof toEntry>;

// Lower is better; -1 means the term is not found in this asset.
function rank(entry: Entry, term: string): number {
  if (entry.nameWords.includes(term)) return 0;
  if (entry.hostWords.includes(term)) return 1;
  if (entry.nameWords.some((w) => w.startsWith(term))) return 2;
  if (entry.code.endsWith(term)) return 3;
  if (entry.hostWords.some((w) => w.startsWith(term))) return 4;
  if (entry.name.includes(term)) return 5;
  if (entry.host.includes(term)) return 6;
  if (entry.code.includes(term)) return 7;
  if (entry.email.includes(term)) return 8;
  if (entry.rest.includes(term)) return 9;
  return -1;
}

function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

export type SearchResult = { assets: Asset[]; close: boolean };

/** `close` is true when nothing matched and the assets are similar spellings. */
export function search(assets: Asset[], query: string): SearchResult {
  const terms = words(query);
  if (!terms.length) return { assets, close: false };
  const index = assets.map(toEntry);

  // The whole query without separators ("epclapamali", "lt0001") also counts.
  const whole = terms.join("");
  const hits = index.flatMap((entry) => {
    const ranks = terms.map((t) => rank(entry, t));
    const byTerms = ranks.includes(-1) ? Infinity : ranks.reduce((a, b) => a + b, 0) / terms.length;
    const fields = [entry.name, entry.host, entry.code, entry.email];
    const byWhole = fields.includes(whole)
      ? -1
      : fields.some((f) => f.includes(whole))
        ? 5
        : Infinity;
    const score = Math.min(byTerms, byWhole);
    return score === Infinity ? [] : [{ asset: entry.asset, score }];
  });
  if (hits.length) {
    return { assets: hits.sort((a, b) => a.score - b.score).map((h) => h.asset), close: false };
  }

  const near = index.flatMap((entry) => {
    const pool = [...entry.nameWords, ...entry.hostWords].filter((w) => w.length > 3);
    let total = 0;
    for (const term of terms) {
      const best = Math.min(Infinity, ...pool.map((w) => editDistance(term, w)));
      if (term.length < 4 || best > (term.length > 6 ? 2 : 1)) return [];
      total += best;
    }
    return [{ asset: entry.asset, score: total }];
  });
  return { assets: near.sort((a, b) => a.score - b.score).map((h) => h.asset), close: true };
}
