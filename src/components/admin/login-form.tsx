"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockIcon } from "@/components/ui/icons";

interface LoginFormProps {
  next: string;
  demoMode: boolean;
}

export function LoginForm({ next, demoMode }: LoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(payload.error || "Sign-in failed");
        return;
      }
      router.replace(next);
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="admin-password" className="field-label">
          Owner password
        </label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field-input pl-9"
            placeholder="Enter the admin password"
            autoComplete="current-password"
            required
            autoFocus
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="form-error">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary btn-block" disabled={loading || !password}>
        {loading ? "Checking…" : "Enter the console"}
      </button>

      {demoMode ? (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-900">
          <strong className="font-semibold">Demo mode.</strong> The default local
          password is{" "}
          <code className="rounded bg-black/10 px-1 py-0.5 font-mono">
            change-me-demo-password
          </code>
          . Set <code>ADMIN_PASSWORD_HASH</code> or <code>ADMIN_PASSWORD</code> in
          <code> .env.local</code> before deploying.
        </div>
      ) : null}
    </form>
  );
}
