"use client";

import { useEffect } from "react";

export function Fonts() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,600,700&f[]=satoshi@400,500,700&f[]=clash-display@400,500,600,700&f[]=switzer@400,500,600&display=optional";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
  return null;
}
