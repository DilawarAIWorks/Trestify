"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { consentCookie } from "@/lib/consent";

export type ConsentState = "granted" | "denied" | null;

export const EVENT_NAME = "trestify:consent-change";

export function readConsent(): ConsentState {
  if (typeof document === "undefined") return null;
  const value = document.cookie.split("; ").find(c => c.startsWith(consentCookie + "="))?.split("=")[1];
  return value === "granted" || value === "denied" ? value : null;
}

export function writeConsent(value: "granted" | "denied") {
  document.cookie = `${consentCookie}=${value}; Path=/; SameSite=Lax; Max-Age=15552000${location.protocol === "https:" ? "; Secure" : ""}`;
  if (value === "denied") {
    for (const pair of document.cookie.split("; ")) {
      const name = pair.split("=")[0];
      if (!/^_ga($|_)/.test(name)) continue;
      for (const domain of ["", "; Domain=" + location.hostname]) {
        document.cookie = name + "=; Path=/; Max-Age=0" + domain;
      }
    }
  }
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: value }));
}

function loadGa(measurementId: string) {
  if (!/^G-[A-Z0-9]+$/i.test(measurementId)) return;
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
    if (consent === "denied" && document.getElementById("trestify-ga4-script")) {
      window.location.reload();
    }
  }, [consent, measurementId]);

  if (!ready) return null;

  return (
    <>
      {consent === null && enabled ? (
        <div
          role="region"
          aria-label="Analytics consent"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-3xl rounded-xl border border-line bg-surface/95 p-4 shadow-2xl backdrop-blur md:left-6 md:right-auto md:bottom-6 md:max-w-md"
        >
          <p className="text-sm font-semibold text-ink">Optional analytics cookies</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            With your permission we measure product views and Amazon clicks{measurementId ? " and use Google Analytics cookies" : ""}.
            We save your choice for six months. Change it anytime in Privacy.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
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
        Declining stops optional analytics, including product view and click tracking. You can still use every shopping link.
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
