"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { search, sectionName, type Asset } from "@/lib/assets";
import { SECTIONS, type SectionId } from "@/lib/data";
import { resetAllEdits, toCode, useAssets } from "@/lib/edits";
import EditForm from "./edit-form";

const ICONS = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4 4",
  sections: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  settings: "M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  back: "M19 12H5M11 6l-6 6 6 6",
  add: "M12 5v14M5 12h14",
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

function AssetCard({ asset, active, mark, onOpen }: {
  asset: Asset;
  active: boolean;
  mark?: string;
  onOpen: () => void;
}) {
  return (
    <li>
      <button type="button" className="card" data-active={active} onClick={onOpen}>
        <span className="card-who">
          <span className="card-name">{asset.user}</span>
          <span className="card-sub">{asset.hostname || "No hostname"}</span>
          {asset.email && <span className="card-sub">{asset.email}</span>}
          {mark && <span className="card-sub">{mark}</span>}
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

function Detail({ asset, onClose, onEdit }: { asset: Asset; onClose: () => void; onEdit: () => void }) {
  const [type, number] = asset.tail.split(/-|(?<=[A-Z])(?=\d)/);
  const rows: [string, React.ReactNode][] = [
    ["Email", asset.email || (
      <button key="email" type="button" className="add" onClick={onEdit}>Add email</button>
    )],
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
      <div className="actions">
        {asset.hostname && <CopyButton text={asset.hostname} label="Copy hostname" />}
        {asset.email && <CopyButton text={asset.email} label="Copy email" />}
        <button type="button" className="copy" onClick={onEdit}>Edit details</button>
      </div>
    </>
  );
}

function SettingsIntro({ assets, editedCount }: { assets: Asset[]; editedCount: number }) {
  return (
    <div className="settings-intro">
      <p>Select an asset to change its details, or use + to add a new one. Changes are saved on this device only.</p>
      {editedCount > 0 && (
        <>
          <p>{editedCount} {editedCount === 1 ? "asset" : "assets"} added or changed on this device.</p>
          <div className="actions">
            <CopyButton text={toCode(assets)} label="Copy updated list" />
            <button type="button" className="copy" onClick={() => {
              if (window.confirm("Undo all changes on this device? Assets you added here will be deleted.")) resetAllEdits();
            }}>Undo all</button>
          </div>
        </>
      )}
    </div>
  );
}

function SectionList({ assets, onPick }: { assets: Asset[]; onPick: (id: SectionId) => void }) {
  return (
    <ul className="list">
      {SECTIONS.map((section) => {
        const items = assets.filter((a) => a.section === section.id);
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
  const { assets, editedIds, addedIds } = useAssets();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const openedHere = useRef(false);

  const section = SECTIONS.find((s) => s.id === params.get("section"))?.id ?? null;
  const showSections = params.get("view") === "sections";
  const showSettings = params.get("view") === "settings";
  const selected = assets.find((a) => a.id === params.get("asset")) ?? null;
  const selectedId = selected?.id;
  const adding = !selected && params.get("add") === "1";
  const editing = params.get("edit") === "1";

  const found = useMemo(() => search(assets, query), [assets, query]);
  const visible = section ? found.assets.filter((a) => a.section === section) : found.assets;
  const searching = query.trim() !== "";

  useEffect(() => {
    if (!selectedId && !adding) return;
    detail.current?.scrollTo(0, 0);
    detail.current?.focus({ preventScroll: true });
  }, [selectedId, editing, adding]);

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

  function openAsset(id: string) {
    openPanel({ asset: id, edit: showSettings ? "1" : null, add: null });
  }

  function openPanel(changes: Record<string, string | null>) {
    const open = selected || adding;
    if (!open) openedHere.current = true;
    go(changes, open ? "replace" : "push");
  }

  function closeAsset() {
    if (openedHere.current) {
      openedHere.current = false;
      window.history.back();
    } else {
      go({ asset: null, edit: null, add: null }, "replace");
    }
  }

  function closeEdit() {
    if (showSettings) closeAsset();
    else go({ edit: null }, "replace");
  }

  function pickSection(id: SectionId | null) {
    if (showSections) go({ section: id, view: null }, "push");
    else go({ section: id }, "replace");
    scroller.current?.scrollTo(0, 0);
  }

  function openSearch() {
    if (showSections || showSettings) go({ view: null, asset: null, edit: null, add: null }, "push");
    scroller.current?.scrollTo(0, 0);
    // Wait for the search field to be back on screen before focusing it.
    setTimeout(() => input.current?.focus(), 50);
  }

  function openView(view: "sections" | "settings") {
    if (params.get("view") !== view) go({ view, asset: null, edit: null, add: null }, "push");
    scroller.current?.scrollTo(0, 0);
  }

  return (
    <main className="stage">
      <section className="panel" data-covered={!!selected || adding} aria-label="Find an asset">
        <div className="scroll" ref={scroller}>
          <div className="top">
            <h1>{showSections ? "Sections" : showSettings ? "Settings" : "Asset Finder"}</h1>
            <button type="button" className="round" aria-label="Add asset" title="Add asset"
              onClick={() => openPanel({ asset: null, edit: null, add: "1" })}>
              <Icon name="add" />
            </button>
          </div>
          {showSettings && <SettingsIntro assets={assets} editedCount={editedIds.size + addedIds.size} />}

          {showSections ? (
            <SectionList assets={assets} onPick={(id) => { setQuery(""); pickSection(id); }} />
          ) : (
            <>
              <div className="finder-bar">
                <form className="search" role="search"
                  onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
                  <Icon name="search" />
                  <input ref={input} type="search" value={query} placeholder="Name, email, host or code"
                    aria-label="Search by name, email, hostname or asset code" autoComplete="off"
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
                  <AssetCard key={asset.id} asset={asset} onOpen={() => openAsset(asset.id)}
                    mark={addedIds.has(asset.id) ? "Added" : editedIds.has(asset.id) ? "Edited" : undefined}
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
                    <p>Try part of the name or email, or the last digits of the asset code.</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <nav className="nav" aria-label="Main">
          <button type="button" className="round" aria-label="Search"
            aria-current={!showSections && !showSettings ? "page" : undefined} onClick={openSearch}>
            <Icon name="search" />
          </button>
          <button type="button" className="round" aria-label="Sections"
            aria-current={showSections ? "page" : undefined}
            onClick={() => openView("sections")}>
            <Icon name="sections" />
          </button>
          <button type="button" className="round" aria-label="Settings"
            aria-current={showSettings ? "page" : undefined}
            onClick={() => openView("settings")}>
            <Icon name="settings" />
          </button>
        </nav>
      </section>

      <section className="panel detail" data-open={!!selected || adding} ref={detail} tabIndex={-1}
        aria-label="Asset details">
        {adding
          ? <EditForm key="new" assets={assets} section={section ?? undefined} onDone={closeAsset}
              onAdded={(id) => go({ asset: id, add: null, edit: null }, "replace")} />
          : selected && editing
          ? <EditForm key={selected.id} asset={selected} assets={assets}
              edited={editedIds.has(selected.id)} added={addedIds.has(selected.id)}
              onDone={closeEdit} onDeleted={closeAsset} />
          : selected
          ? <Detail key={selected.id} asset={selected} onClose={closeAsset}
              onEdit={() => go({ edit: "1" }, "replace")} />
          : <p className="detail-empty">Select an asset to see its details.</p>}
      </section>
    </main>
  );
}
