"use client";

import { useState } from "react";
import { CODE_PATTERN, EMAIL_PATTERN, type Asset, type Fields } from "@/lib/assets";
import { SECTIONS, type SectionId } from "@/lib/data";
import { resetEdit, saveEdit } from "@/lib/edits";

const STATUSES = ["Done", "Pending", "Device not found"];
const SYSTEMS = ["Windows 11 Pro", "Windows 11 Home", "Windows 11 Business", "Windows 10 Pro", "macOS"];

export default function EditForm({ asset, assets, edited, onDone }: {
  asset: Asset;
  assets: Asset[];
  edited: boolean;
  onDone: () => void;
}) {
  const [fields, setFields] = useState<Fields>({
    code: asset.code,
    user: asset.user,
    hostname: asset.hostname,
    os: asset.os,
    status: asset.status,
    email: asset.email,
    section: asset.section,
  });
  const [error, setError] = useState("");
  const set = (change: Partial<Fields>) => setFields((f) => ({ ...f, ...change }));
  const statuses = STATUSES.includes(asset.status) || !asset.status ? STATUSES : [...STATUSES, asset.status];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const code = fields.code.trim().toUpperCase();
    const email = fields.email.trim();
    const taken = assets.find((a) => a.id !== asset.id && a.code.toUpperCase() === code);
    if (!fields.user.trim()) return setError("Enter a user name.");
    if (email && !EMAIL_PATTERN.test(email)) return setError("Use an email address like name@example.com.");
    if (!CODE_PATTERN.test(code)) return setError("Use an asset code like LDV-EPC-LT-0001.");
    if (taken) return setError(`${code} is already used by ${taken.user}.`);
    if (!saveEdit(asset.id, { ...fields, code })) {
      return setError("This browser blocked saving. Turn off private browsing and try again.");
    }
    onDone();
  }

  function reset() {
    if (!window.confirm(`Undo all changes to ${asset.user}?`)) return;
    resetEdit(asset.id);
    onDone();
  }

  const text = { type: "text", autoComplete: "off", autoCorrect: "off", spellCheck: false } as const;

  return (
    <form className="edit" onSubmit={submit} noValidate>
      <h2 className="detail-name">Edit details</h2>
      <label>
        User name
        <input {...text} name="user" value={fields.user} onChange={(e) => set({ user: e.target.value })} />
      </label>
      <label>
        Email address
        <input {...text} type="email" name="email" autoCapitalize="none" value={fields.email}
          onChange={(e) => set({ email: e.target.value })} />
      </label>
      <label>
        Hostname
        <input {...text} name="hostname" autoCapitalize="characters" value={fields.hostname}
          onChange={(e) => set({ hostname: e.target.value })} />
      </label>
      <label>
        Asset code
        <input {...text} name="code" autoCapitalize="characters" value={fields.code}
          onChange={(e) => set({ code: e.target.value })} />
      </label>
      <label>
        System
        <input {...text} name="os" list="systems" value={fields.os} onChange={(e) => set({ os: e.target.value })} />
      </label>
      <datalist id="systems">{SYSTEMS.map((s) => <option key={s} value={s} />)}</datalist>
      <label>
        Section
        <select name="section" value={fields.section}
          onChange={(e) => set({ section: e.target.value as SectionId })}>
          {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <label>
        Status
        <select name="status" value={fields.status} onChange={(e) => set({ status: e.target.value })}>
          <option value="">No status</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <p className="error" role="alert">{error}</p>
      <div className="actions">
        <button type="submit" className="copy primary">Save changes</button>
        <button type="button" className="copy" onClick={onDone}>Cancel</button>
        {edited && <button type="button" className="copy" onClick={reset}>Undo changes</button>}
      </div>
    </form>
  );
}
