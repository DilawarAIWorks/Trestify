"use client";

import { useSyncExternalStore } from "react";

function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("trestify:filter", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("trestify:filter", refresh);
  };
}

// Keep the unfiltered catalogue in cached HTML, including for non-JS readers.
export function useCatalogueParams() {
  const search = useSyncExternalStore(subscribe, () => location.search, () => "");
  function update(changes: Record<string, string>, replace = false) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href === location.href) return;
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    window.dispatchEvent(new Event("trestify:filter"));
  }
  return { params: new URLSearchParams(search), update };
}
