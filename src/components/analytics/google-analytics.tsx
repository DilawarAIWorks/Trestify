"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export type ConsentState = "granted" | "denied" | null;

const STORAGE_KEY = "trestify.analytics-consent";
const EVENT_NAME = "trestify:consent-change";

export function readConsent(): ConsentState {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function writeConsent(value: "granted" | "denied") {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: value }));
  } catch {
    // Storage may be unavailable in private contexts; keep the session choice.
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: value }));
  }
}

function loadGa(measurementId: string) {
  if (document.getElementById("trestify-ga4-script")) return;
  const script = document.createElement("script");
  script.id = "trestify-ga4-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  const inline = document.createElement("script");
  inline.id = "trestify-ga4-init";
  inline.innerHTML = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${measurementId}', { anonymize_ip: true });`;
  document.head.appendChild(inline);
}

export function GoogleAnalytics({
  measurementId: configuredMeasurementId,
  enabled = true,
}: {
  measurementId?: string;
  enabled?: boolean;
} = {}) {
  const measurementId = enabled
    ? configuredMeasurementId ?? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ""
    : "";
  const [consent, setConsent] = useState<ConsentState>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setConsent(readConsent());
    setReady(true);
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail === "granted" || detail === "denied") setConsent(detail);
      else setConsent(readConsent());
    };
    window.addEventListener(EVENT_NAME, onChange);
    return () => window.removeEventListener(EVENT_NAME, onChange);
  }, []);

  useEffect(() => {
    if (consent === "granted" && measurementId) loadGa(measurementId);
  }, [consent, measurementId]);

  if (!ready) return null;

  return (
    <>
      {consent === null && measurementId ? (
        <div
          role="region"
          aria-label="Analytics consent"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-3xl rounded-xl border border-line bg-surface/95 p-4 shadow-2xl backdrop-blur md:left-6 md:right-auto md:bottom-6 md:max-w-md"
        >
          <p className="text-sm font-semibold text-ink">A small choice about measurement</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            We use privacy-conscious analytics to understand which guides and
            products are useful. Nothing loads until you choose. We never store
            raw IP addresses, and outbound clicks are counted as clicks — not
            sales.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                writeConsent("granted");
                setConsent("granted");
              }}
            >
              Allow analytics
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                writeConsent("denied");
                setConsent("denied");
              }}
            >
              Decline
            </button>
            <Link href="/privacy-policy" className="btn btn-ghost btn-sm">
              Details
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ConsentControls() {
  const [consent, setConsent] = useState<ConsentState>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setConsent(readConsent());
    setReady(true);
    const onChange = () => setConsent(readConsent());
    window.addEventListener(EVENT_NAME, onChange);
    return () => window.removeEventListener(EVENT_NAME, onChange);
  }, []);

  const choose = useCallback((value: "granted" | "denied") => {
    writeConsent(value);
    setConsent(value);
  }, []);

  if (!ready) return null;

  return (
    <div className="surface p-5">
      <p className="field-label">Analytics preference</p>
      <p className="text-sm text-muted">
        Current choice:{" "}
        <strong className="text-ink">
          {consent === "granted"
            ? "Analytics allowed"
            : consent === "denied"
              ? "Analytics declined"
              : "No choice yet"}
        </strong>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Choosing “declined” removes the GA4 script on the next page load. The
        private click counter still records anonymous outbound clicks so the
        owner can see which products are useful; that data never includes an IP
        address or cross-site identifier.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => choose("granted")}
          aria-pressed={consent === "granted"}
        >
          Allow analytics
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => choose("denied")}
          aria-pressed={consent === "denied"}
        >
          Decline analytics
        </button>
      </div>
    </div>
  );
}
