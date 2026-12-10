"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SyncRun } from "@/types/analytics";
import { RefreshIcon, CheckIcon, CloseIcon } from "@/components/ui/icons";

interface SyncPanelProps {
  demoMode: boolean;
}

interface SyncResponse {
  ok?: boolean;
  run?: SyncRun;
  error?: string;
}

export function SyncPanel({ demoMode }: SyncPanelProps) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SyncRun | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runSync() {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "auto" }),
      });
      const payload = (await response.json().catch(() => ({}))) as SyncResponse;
      if (!response.ok) {
        setError(payload.error || "Sync failed before it could start.");
        return;
      }
      if (payload.run) setResult(payload.run);
      router.refresh();
    } catch {
      setError("Network error. The sync did not start.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="admin-card admin-card-pad">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="admin-card-title">Run the sync</p>
          <p className="mt-1 text-[0.78rem] leading-relaxed text-[var(--admin-muted)]">
            {demoMode
              ? "Demo mode is active: this will rebuild the catalogue from the local fixture source."
              : "Fetches the sheet, validates every row, resolves Drive images, and replaces the published catalogue atomically."}
          </p>
        </div>
        <button
          type="button"
          onClick={runSync}
          disabled={running}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--admin-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--admin-accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <RefreshIcon className={running ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          {running ? "Syncing…" : "Sync now"}
        </button>
      </div>

      {error ? (
        <div className="admin-banner admin-warning mt-4">
          <CloseIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      ) : null}

      {result ? (
        <div
          className={`admin-banner mt-4 ${
            result.status === "success"
              ? ""
              : result.status === "failed"
                ? "admin-warning"
                : "admin-warning"
          }`}
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p>
              <strong className="capitalize">{result.status}</strong> · fetched{" "}
              {result.fetched}, created {result.created}, updated {result.updated},
              unpublished {result.unpublished}, skipped {result.skipped}.
            </p>
            {result.errors.length > 0 ? (
              <p className="mt-1 text-[0.72rem]">{result.errors.join(" ")}</p>
            ) : null}
            {result.diagnostics.length > 0 ? (
              <p className="mt-1 text-[0.72rem]">
                {result.diagnostics.length} diagnostic
                {result.diagnostics.length === 1 ? "" : "s"} recorded. Open the run
                below for details.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
