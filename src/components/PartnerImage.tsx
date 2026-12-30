"use client";

/* eslint-disable @next/next/no-img-element -- the direct fallback below
   intentionally bypasses the optimizer when it cannot fetch. */

import Image from "next/image";
import { useState } from "react";

/**
 * Partner illustration (my1story.top, owner's API permission).
 *
 * Rendering ladder, most reliable first on mobile:
 * 1. Next image optimizer (resized + runtime cache; caching allowed).
 * 2. Direct hotlink from the source in the reader's browser.
 * 3. Caller's placeholder (emoji/gradient) via onFail / fallback node.
 * No illustration files are copied into this repo either way.
 */
export function PartnerImage({
  src,
  alt,
  sizes,
  priority = false,
  className,
  fallback,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [stage, setStage] = useState<"optimizer" | "direct" | "failed">(
    "optimizer",
  );

  if (stage === "failed") return <>{fallback}</>;

  if (stage === "direct" || src.endsWith(".svg")) {
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        onError={() => setStage("failed")}
        className={`absolute inset-0 h-full w-full ${className ?? ""}`}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      onError={() => setStage("direct")}
      className={className}
    />
  );
}
