"use client";

import { useState } from "react";
import { ProductImage } from "./product-image";

export function Gallery({ src, alt, additional, name, illustrationAlt, children }: {
  src: string;
  alt: string;
  additional: string[];
  name: string;
  illustrationAlt?: string;
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(0);
  const editorial = !!illustrationAlt && !src.includes("/listing-");
  const views = [
    { src, alt, label: editorial ? "Styling idea" : "Main view" },
    ...additional.filter(image => image !== src).map((image, i) => ({
      src: image,
      alt: image.startsWith("/catalogue/") && illustrationAlt ? illustrationAlt : name + " — view " + (i + 2),
      label: image.startsWith("/catalogue/") ? "Styling idea" : "View " + (i + 2),
    })),
    { src, alt: "Enlarged detail · " + alt, label: "Zoom", zoom: true },
  ];
  const current = views[active] ?? views[0];
  return (
    <>
      <div className="hero-glass overflow-hidden rounded-[1.2rem] p-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-accent-soft">
          <ProductImage
            src={current.src}
            alt={current.alt}
            priority
            sizes="(min-width: 1280px) 640px, (min-width: 1024px) 49vw, 92vw"
            className={`h-full w-full object-contain ${"zoom" in current ? "scale-[1.65]" : ""}`}
          />
          {children}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Image views">
        {views.map((view, index) => (
          <button type="button" key={index} onClick={() => setActive(index)}
            className="w-24 text-xs font-medium" aria-pressed={index === active}>
            <span className={`mb-1 block aspect-[4/3] overflow-hidden rounded-lg border ${index === active ? "border-accent" : "border-line"}`}>
              <ProductImage src={view.src} alt={view.alt} sizes="96px"
                className={`h-full w-full object-cover ${"zoom" in view ? "scale-[1.65]" : ""}`} />
            </span>
            {view.label}
          </button>
        ))}
      </div>
      {(current.label === "Styling idea" || (editorial && "zoom" in current)) && <p className="mt-3 text-xs text-muted">Editorial illustration. Check the exact item and color in the Amazon listing.</p>}
    </>
  );
}
