import { ROWS, SECTIONS, type SectionId } from "./data";

export type Device = "Laptop" | "Desktop" | "MacBook" | "Device";

export type Asset = {
  code: string; // LDV-EPC-LT-0001
  prefix: string; // LDV-EPC
  tail: string; // LT-0001
  user: string;
  hostname: string;
  os: string;
  status: string;
  section: SectionId;
  device: Device;
};

const DEVICES: Record<string, Device> = { LT: "Laptop", DT: "Desktop", MB: "MacBook" };

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function formatOs(raw: string) {
  if (!raw) return "";
  if (/^mac/i.test(raw)) return raw.replace(/^mac\s*(os)?/i, "macOS").trim();
  return "Windows " + raw.split(/\s+/).map(capitalize).join(" ");
}

function parse(section: SectionId): Asset[] {
  return ROWS[section]
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [code = "", user = "", hostname = "", os = "", status = ""] = line
        .split("\t")
        .map((cell) => cell.trim());
      const parts = code.match(/^(.*?)-((LT|DT|MB)-?\d+)$/);
      return {
        code,
        prefix: parts?.[1] ?? "",
        tail: parts?.[2] ?? code,
        user,
        hostname,
        os: formatOs(os),
        status: status && capitalize(status),
        section,
        device: DEVICES[parts?.[3] ?? ""] ?? "Device",
      };
    });
}

export const ASSETS: Asset[] = SECTIONS.flatMap((s) => parse(s.id));

export const sectionName = (id: SectionId) => SECTIONS.find((s) => s.id === id)!.name;

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const squash = (s: string) => words(s).join("");

const INDEX = ASSETS.map((asset) => ({
  asset,
  nameWords: words(asset.user),
  hostWords: words(asset.hostname),
  name: squash(asset.user),
  host: squash(asset.hostname),
  code: squash(asset.code),
  rest: squash(`${asset.os} ${asset.device} ${asset.status} ${sectionName(asset.section)}`),
}));

type Entry = (typeof INDEX)[number];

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
  if (entry.rest.includes(term)) return 8;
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
export function search(query: string): SearchResult {
  const terms = words(query);
  if (!terms.length) return { assets: ASSETS, close: false };

  // The whole query without separators ("epclapamali", "lt0001") also counts.
  const whole = terms.join("");
  const hits = INDEX.flatMap((entry) => {
    const ranks = terms.map((t) => rank(entry, t));
    const byTerms = ranks.includes(-1) ? Infinity : ranks.reduce((a, b) => a + b, 0) / terms.length;
    const byWhole = [entry.name, entry.host, entry.code].includes(whole)
      ? -1
      : [entry.name, entry.host, entry.code].some((f) => f.includes(whole))
        ? 5
        : Infinity;
    const score = Math.min(byTerms, byWhole);
    return score === Infinity ? [] : [{ asset: entry.asset, score }];
  });
  if (hits.length) {
    return { assets: hits.sort((a, b) => a.score - b.score).map((h) => h.asset), close: false };
  }

  const near = INDEX.flatMap((entry) => {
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
