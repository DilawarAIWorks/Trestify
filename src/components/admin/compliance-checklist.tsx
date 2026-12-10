"use client";

import { useMemo, useState } from "react";
import type { ComplianceItem } from "@/lib/compliance";
import { CheckIcon } from "@/components/ui/icons";

interface ComplianceChecklistProps {
  items: ComplianceItem[];
  initialChecklist: Record<string, boolean>;
}

export function ComplianceChecklist({ items, initialChecklist }: ComplianceChecklistProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>(initialChecklist);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mandatory = useMemo(() => items.filter((item) => item.mandatory), [items]);
  const recommended = useMemo(() => items.filter((item) => !item.mandatory), [items]);

  const mandatoryDone = mandatory.filter((item) => checked[item.id]).length;
  const recommendedDone = recommended.filter((item) => checked[item.id]).length;
  const totalDone = mandatoryDone + recommendedDone;
  const percent = Math.round((totalDone / Math.max(1, items.length)) * 100);

  async function toggle(item: ComplianceItem) {
    const next = !checked[item.id];
    setChecked((current) => ({ ...current, [item.id]: next }));
    setPending(item.id);
    setError(null);
    try {
      const response = await fetch("/api/admin/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, completed: next }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setChecked((current) => ({ ...current, [item.id]: !next }));
        setError(payload.error || "Could not save that item.");
      }
    } catch {
      setChecked((current) => ({ ...current, [item.id]: !next }));
      setError("Network error. That change was not saved.");
    } finally {
      setPending(null);
    }
  }

  function renderGroup(group: ComplianceItem[], label: string, note: string) {
    const done = group.filter((item) => checked[item.id]).length;
    return (
      <section className="admin-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--admin-line)] px-4 py-3">
          <div>
            <h2 className="admin-card-title">{label}</h2>
            <p className="mt-0.5 text-[0.68rem] text-[var(--admin-muted)]">{note}</p>
          </div>
          <span className="admin-chip">
            {done}/{group.length}
          </span>
        </div>
        <ul className="divide-y divide-[var(--admin-line)]">
          {group.map((item) => {
            const isChecked = Boolean(checked[item.id]);
            return (
              <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  aria-label={`Mark “${item.title}” as ${isChecked ? "incomplete" : "complete"}`}
                  disabled={pending === item.id}
                  onClick={() => toggle(item)}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                    isChecked
                      ? "border-emerald-700 bg-emerald-700 text-white"
                      : "border-[var(--admin-line)] bg-[var(--admin-panel)] text-transparent hover:border-[var(--admin-accent)]"
                  } ${pending === item.id ? "opacity-50" : ""}`}
                >
                  <CheckIcon className="h-3.5 w-3.5" />
                </button>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[0.82rem] font-semibold text-[var(--admin-ink)]">
                    {item.title}
                    <span
                      className="admin-chip"
                      style={
                        item.mandatory
                          ? { borderColor: "rgba(194,65,12,.3)", color: "#8a3a12" }
                          : undefined
                      }
                    >
                      {item.mandatory ? "Mandatory" : "Recommended"}
                    </span>
                  </p>
                  <p className="mt-1 text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[0.62rem] uppercase tracking-[0.08em] text-[var(--admin-muted)]">
                    {item.reference}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="admin-card admin-card-pad">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="admin-card-title">Progress</p>
            <p className="mt-1 text-[0.78rem] text-[var(--admin-muted)]">
              {mandatoryDone}/{mandatory.length} mandatory ·{" "}
              {recommendedDone}/{recommended.length} recommended
            </p>
          </div>
          <p className="font-display text-2xl font-semibold text-[var(--admin-ink)]">
            {percent}%
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eae4d9]">
          <div
            className="h-full rounded-full bg-[var(--admin-accent)] transition-[width]"
            style={{ width: `${percent}%` }}
          />
        </div>
        {error ? (
          <p role="alert" className="mt-3 text-[0.72rem] text-[#8a3a12]">
            {error}
          </p>
        ) : null}
      </div>

      {renderGroup(
        mandatory,
        "Mandatory requirements",
        "Verify each item against the current Amazon Associates Operating Agreement for your marketplace.",
      )}
      {renderGroup(
        recommended,
        "Recommended practices",
        "Not formal Amazon requirements, but they reduce operational and reputational risk.",
      )}
    </div>
  );
}
