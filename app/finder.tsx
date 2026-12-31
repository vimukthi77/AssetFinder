"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ASSETS, search, sectionName, type Asset } from "@/lib/assets";
import { SECTIONS, type SectionId } from "@/lib/data";

const ICONS = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4 4",
  sections: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  back: "M19 12H5M11 6l-6 6 6 6",
  close: "M6 6l12 12M18 6 6 18",
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function statusTone(status: string) {
  if (/^done$/i.test(status)) return "ok";
  if (/^pending$/i.test(status)) return "wait";
  return "bad";
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The clipboard API is unavailable over plain http (e.g. a phone on the office network).
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button type="button" className="copy" aria-live="polite"
      onClick={async () => setState((await copyText(text)) ? "done" : "failed")}>
      {state === "done" ? "Copied" : state === "failed" ? "Copy failed" : label}
    </button>
  );
}

function AssetCard({ asset, active, onOpen }: { asset: Asset; active: boolean; onOpen: () => void }) {
  return (
    <li>
      <button type="button" className="card" data-active={active} onClick={onOpen}>
        <span className="card-who">
          <span className="card-name">{asset.user}</span>
          <span className="card-sub">{asset.hostname || "No hostname"}</span>
        </span>
        <span className="card-code">
          <span className="card-sub">{asset.prefix}</span>
          <span className="card-tail">{asset.tail}</span>
        </span>
        {asset.status && (
          <span className="dot" data-tone={statusTone(asset.status)} role="img"
            aria-label={`Status: ${asset.status}`} title={asset.status} />
        )}
      </button>
    </li>
  );
}

function Detail({ asset, onClose }: { asset: Asset; onClose: () => void }) {
  const [type, number] = asset.tail.split(/-|(?<=[A-Z])(?=\d)/);
  const rows: [string, React.ReactNode][] = [
    ["Hostname", asset.hostname || "Not recorded"],
    ["System", asset.os || "Not recorded"],
    ["Section", sectionName(asset.section)],
  ];
  if (asset.status) {
    rows.push(["Status", (
      <span key="status" className="status">
        <span className="dot" data-tone={statusTone(asset.status)} />
        {asset.status}
      </span>
    )]);
  }
  return (
    <>
      <div className="detail-top">
        <button type="button" className="round" onClick={onClose} aria-label="Back to list">
          <Icon name="back" />
        </button>
        <CopyButton text={asset.code} label="Copy asset code" />
      </div>
      <p className="full-code">{asset.code}</p>
      <div className="big" aria-hidden="true">
        <span>{type}</span>
        <span className="big-side">{asset.device}</span>
        <span className="big-number">{number}</span>
      </div>
      <h2 className="detail-name">{asset.user}</h2>
      <dl>
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {asset.hostname && <CopyButton text={asset.hostname} label="Copy hostname" />}
    </>
  );
}

function SectionList({ onPick }: { onPick: (id: SectionId) => void }) {
  return (
    <ul className="list">
      {SECTIONS.map((section) => {
        const items = ASSETS.filter((a) => a.section === section.id);
        const counts = [["Laptop", "laptops"], ["Desktop", "desktops"], ["MacBook", "MacBooks"]]
          .map(([device, label]) => [items.filter((a) => a.device === device).length, label] as const)
          .filter(([n]) => n > 0)
          .map(([n, label]) => `${n} ${label}`)
          .join(", ");
        return (
          <li key={section.id}>
            <button type="button" className="card section-card" onClick={() => onPick(section.id)}>
              <span className="card-who">
                <span className="card-name">{section.name}</span>
                <span className="card-sub">{counts}</span>
              </span>
              <span className="card-tail">{items.length}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function Finder() {
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const openedHere = useRef(false);

  const section = SECTIONS.find((s) => s.id === params.get("section"))?.id ?? null;
  const showSections = params.get("view") === "sections";
  const selected = ASSETS.find((a) => a.code === params.get("asset")) ?? null;
  const selectedCode = selected?.code;

  const found = useMemo(() => search(query), [query]);
  const visible = section ? found.assets.filter((a) => a.section === section) : found.assets;
  const searching = query.trim() !== "";

  useEffect(() => {
    if (!selectedCode) return;
    detail.current?.scrollTo(0, 0);
    detail.current?.focus({ preventScroll: true });
  }, [selectedCode]);

  // Screens live in the URL, so the phone's back button works and links can be shared.
  function go(changes: Record<string, string | null>, mode: "push" | "replace") {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    const url = next.size ? `?${next}` : window.location.pathname;
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }

  function openAsset(code: string) {
    if (!selected) openedHere.current = true;
    go({ asset: code }, selected ? "replace" : "push");
  }

  function closeAsset() {
    if (openedHere.current) {
      openedHere.current = false;
      window.history.back();
    } else {
      go({ asset: null }, "replace");
    }
  }

  function pickSection(id: SectionId | null) {
    go({ section: id, view: null }, showSections ? "push" : "replace");
    scroller.current?.scrollTo(0, 0);
  }

  function openSearch() {
    if (showSections) go({ view: null }, "push");
    scroller.current?.scrollTo(0, 0);
    // Wait for the search field to be back on screen before focusing it.
    setTimeout(() => input.current?.focus(), 50);
  }

  return (
    <main className="stage">
      <section className="panel" data-covered={!!selected} aria-label="Find an asset">
        <div className="scroll" ref={scroller}>
          <h1>{showSections ? "Sections" : "Asset Finder"}</h1>

          {showSections ? (
            <SectionList onPick={(id) => { setQuery(""); pickSection(id); }} />
          ) : (
            <>
              <div className="finder-bar">
                <form className="search" role="search"
                  onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
                  <Icon name="search" />
                  <input ref={input} type="search" value={query} placeholder="Name, hostname or code"
                    aria-label="Search by name, hostname or asset code" autoComplete="off"
                    autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
                    onChange={(e) => {
                      setQuery(e.target.value);
                      scroller.current?.scrollTo(0, 0);
                    }} />
                  {query && (
                    <button type="button" aria-label="Clear search"
                      onClick={() => { setQuery(""); input.current?.focus(); }}>
                      <Icon name="close" />
                    </button>
                  )}
                </form>
                <div className="filter" role="group" aria-label="Section">
                  <button type="button" aria-pressed={!section} onClick={() => pickSection(null)}>All</button>
                  {SECTIONS.map((s) => (
                    <button key={s.id} type="button" aria-pressed={section === s.id}
                      onClick={() => pickSection(s.id)}>{s.short}</button>
                  ))}
                </div>
              </div>

              <p className="count" role="status">
                {visible.length === 0
                  ? `Nothing found${section ? ` in ${sectionName(section)}` : ""}`
                  : found.close
                    ? "No exact match. Similar spellings:"
                    : `${visible.length} ${visible.length === 1 ? "asset" : "assets"}${section ? ` in ${sectionName(section)}` : ""}`}
              </p>

              <ul className="list">
                {visible.map((asset, i) => (
                  <AssetCard key={asset.code} asset={asset} onOpen={() => openAsset(asset.code)}
                    active={selected ? asset === selected : searching && !found.close && i === 0} />
                ))}
              </ul>

              {visible.length === 0 && (
                <div className="empty">
                  {found.assets.length > 0 ? (
                    <button type="button" className="copy" onClick={() => pickSection(null)}>
                      Show {found.assets.length} in other sections
                    </button>
                  ) : (
                    <p>Try part of the name, or the last digits of the asset code.</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <nav className="nav" aria-label="Main">
          <button type="button" className="round" aria-label="Search"
            aria-current={!showSections ? "page" : undefined} onClick={openSearch}>
            <Icon name="search" />
          </button>
          <button type="button" className="round" aria-label="Sections"
            aria-current={showSections ? "page" : undefined}
            onClick={() => {
              if (!showSections) go({ view: "sections" }, "push");
              scroller.current?.scrollTo(0, 0);
            }}>
            <Icon name="sections" />
          </button>
        </nav>
      </section>

      <section className="panel detail" data-open={!!selected} ref={detail} tabIndex={-1}
        aria-label="Asset details">
        {selected
          ? <Detail key={selected.code} asset={selected} onClose={closeAsset} />
          : <p className="detail-empty">Select an asset to see its details.</p>}
      </section>
    </main>
  );
}
