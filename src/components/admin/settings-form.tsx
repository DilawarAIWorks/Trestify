"use client";

import { useState } from "react";
import type { PromotionalProperty, StoredSettings } from "@/types/analytics";
import { CheckIcon, CloseIcon, SparkIcon, TagIcon } from "@/components/ui/icons";

interface SettingsFormProps {
  initialSettings: StoredSettings;
  demoMode: boolean;
}

interface ApiIssue {
  path?: string;
  message: string;
}

function newProperty(): PromotionalProperty {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `property-${Date.now()}`,
    name: "",
    url: "",
    notes: "",
  };
}

export function SettingsForm({ initialSettings, demoMode }: SettingsFormProps) {
  const [siteName, setSiteName] = useState(initialSettings.siteName);
  const [ga4MeasurementId, setGa4MeasurementId] = useState(initialSettings.ga4MeasurementId);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(initialSettings.analyticsEnabled);
  const [retentionDays, setRetentionDays] = useState(String(initialSettings.retentionDays));
  const [amazonTag, setAmazonTag] = useState(initialSettings.amazonTag);
  const [privacyContactEmail, setPrivacyContactEmail] = useState(
    initialSettings.privacyContactEmail,
  );
  const [properties, setProperties] = useState<PromotionalProperty[]>(
    initialSettings.promotionalProperties,
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [issues, setIssues] = useState<ApiIssue[]>([]);

  function updateProperty(id: string, patch: Partial<PromotionalProperty>) {
    setProperties((current) =>
      current.map((property) => (property.id === id ? { ...property, ...patch } : property)),
    );
  }

  function removeProperty(id: string) {
    setProperties((current) => current.filter((property) => property.id !== id));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setIssues([]);

    const cleanProperties = properties
      .map((property) => ({
        id: property.id,
        name: property.name.trim(),
        url: property.url.trim(),
        notes: property.notes.trim(),
      }))
      .filter((property) => property.name.length > 0 || property.url.length > 0);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteName: siteName.trim(),
          ga4MeasurementId: ga4MeasurementId.trim(),
          analyticsEnabled,
          retentionDays: Number(retentionDays),
          amazonTag: amazonTag.trim(),
          privacyContactEmail: privacyContactEmail.trim(),
          promotionalProperties: cleanProperties,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        settings?: StoredSettings;
        error?: string;
        issues?: ApiIssue[];
      };
      if (!response.ok) {
        setIssues(payload.issues ?? []);
        setMessage(payload.error || "Settings could not be saved.");
        return;
      }
      if (payload.settings) {
        setSiteName(payload.settings.siteName);
        setGa4MeasurementId(payload.settings.ga4MeasurementId);
        setAnalyticsEnabled(payload.settings.analyticsEnabled);
        setRetentionDays(String(payload.settings.retentionDays));
        setAmazonTag(payload.settings.amazonTag);
        setPrivacyContactEmail(payload.settings.privacyContactEmail);
        setProperties(payload.settings.promotionalProperties);
      }
      setMessage("Settings saved. Analytics changes apply to public pages on the next request.");
    } catch {
      setMessage("Network error. Settings were not saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {message ? (
        <div
          className={`admin-banner ${issues.length > 0 ? "admin-warning" : ""}`}
          role="status"
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p>{message}</p>
            {issues.length > 0 ? (
              <ul className="mt-1 list-inside list-disc text-[0.7rem]">
                {issues.map((issue) => (
                  <li key={`${issue.path ?? "field"}-${issue.message}`}>
                    {issue.path ? `${issue.path}: ` : ""}
                    {issue.message}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      <section className="admin-card">
        <div className="border-b border-[var(--admin-line)] px-4 py-3">
          <h2 className="admin-card-title">Site identity</h2>
          <p className="mt-0.5 text-[0.68rem] text-[var(--admin-muted)]">
            Stored for the admin console and compliance records. Public site name,
            URL, and contact address remain deployment environment values so
            metadata stays stable.
          </p>
        </div>
        <div className="grid gap-4 p-4 md:grid-cols-2">
          <label className="block">
            <span className="field-label">Site name</span>
            <input
              value={siteName}
              onChange={(event) => setSiteName(event.target.value)}
              className="field-input"
              maxLength={80}
              required
            />
          </label>
          <label className="block">
            <span className="field-label">Privacy contact email</span>
            <input
              type="email"
              value={privacyContactEmail}
              onChange={(event) => setPrivacyContactEmail(event.target.value)}
              className="field-input"
              maxLength={200}
              required
            />
          </label>
          <label className="block md:col-span-2">
            <span className="field-label">Amazon Associate tag</span>
            <input
              value={amazonTag}
              onChange={(event) => setAmazonTag(event.target.value)}
              className="field-input font-mono text-sm"
              maxLength={60}
              placeholder="yourtag-20"
            />
            <span className="mt-1 block text-[0.68rem] text-[var(--admin-muted)]">
              Displayed for auditing. The redirect validates against the
              deployment&apos;s <code className="font-mono">AMAZON_ASSOCIATE_TAG</code>{" "}
              environment variable.
            </span>
          </label>
        </div>
      </section>

      <section className="admin-card">
        <div className="border-b border-[var(--admin-line)] px-4 py-3">
          <h2 className="admin-card-title">Analytics & retention</h2>
          <p className="mt-0.5 text-[0.68rem] text-[var(--admin-muted)]">
            GA4 is optional and consent-gated. First-party click tracking runs
            without it.
          </p>
        </div>
        <div className="grid gap-4 p-4 md:grid-cols-2">
          <label className="block">
            <span className="field-label">GA4 measurement ID</span>
            <input
              value={ga4MeasurementId}
              onChange={(event) => setGa4MeasurementId(event.target.value)}
              className="field-input font-mono text-sm"
              maxLength={40}
              placeholder="G-XXXXXXXXXX"
            />
          </label>
          <label className="block">
            <span className="field-label">Event retention (days)</span>
            <input
              type="number"
              min={7}
              max={730}
              value={retentionDays}
              onChange={(event) => setRetentionDays(event.target.value)}
              className="field-input"
            />
          </label>
          <label className="flex items-start gap-2.5 md:col-span-2">
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(event) => setAnalyticsEnabled(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--admin-accent)]"
            />
            <span className="text-[0.76rem] leading-relaxed text-[var(--admin-muted)]">
              <strong className="text-[var(--admin-ink)]">Enable consent-gated GA4.</strong>{" "}
              Turning this off removes the GA4 loader entirely. It never disables
              the private first-party outbound click counter.
            </span>
          </label>
          {demoMode ? (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-[0.7rem] leading-relaxed text-amber-900 md:col-span-2">
              Demo mode is active. Analytics are seeded with clearly labelled demo
              events. Retention settings apply to all events, including demo rows.
            </p>
          ) : null}
        </div>
      </section>

      <section className="admin-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--admin-line)] px-4 py-3">
          <div>
            <h2 className="admin-card-title">Promotional properties</h2>
            <p className="mt-0.5 text-[0.68rem] text-[var(--admin-muted)]">
              Every website, social profile, or newsletter used to promote Amazon
              links must be declared in Associates Central.
            </p>
          </div>
          <span className="flex items-center gap-1.5 admin-chip">
            <TagIcon className="h-3 w-3" />
            {properties.length} recorded
          </span>
        </div>
        <div className="space-y-3 p-4">
          {properties.map((property, index) => (
            <div
              key={property.id}
              className="rounded-lg border border-[var(--admin-line)] bg-[#faf7f1] p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-[var(--admin-muted)]">
                  Property {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => removeProperty(property.id)}
                  disabled={properties.length <= 1}
                  className="text-[0.68rem] font-semibold text-[var(--admin-muted)] transition-colors hover:text-[#991b1b] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                <label className="block">
                  <span className="field-label">Name</span>
                  <input
                    value={property.name}
                    onChange={(event) => updateProperty(property.id, { name: event.target.value })}
                    className="field-input"
                    placeholder="Primary website"
                    maxLength={120}
                  />
                </label>
                <label className="block">
                  <span className="field-label">URL</span>
                  <input
                    type="url"
                    value={property.url}
                    onChange={(event) => updateProperty(property.id, { url: event.target.value })}
                    className="field-input"
                    placeholder="https://example.com"
                    maxLength={500}
                  />
                </label>
                <label className="block md:col-span-2">
                  <span className="field-label">Notes</span>
                  <input
                    value={property.notes}
                    onChange={(event) => updateProperty(property.id, { notes: event.target.value })}
                    className="field-input"
                    placeholder="What this property is used for"
                    maxLength={300}
                  />
                </label>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => setProperties((current) => [...current, newProperty()])}
            disabled={properties.length >= 20}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--admin-line)] bg-[var(--admin-panel)] px-3 py-2 text-[0.72rem] font-semibold text-[var(--admin-ink)] transition-colors hover:border-[var(--admin-accent)] disabled:opacity-50"
          >
            <SparkIcon className="h-3.5 w-3.5" />
            Add property
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[0.68rem] text-[var(--admin-muted)]">
          <CloseIcon className="h-3 w-3" />
          Changing the tag here does not change the deployment secret.
        </p>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--admin-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--admin-accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <CheckIcon className="h-4 w-4" />
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
