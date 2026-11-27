"use client";

import Link from "next/link";
import { Snowflake } from "lucide-react";
import { CloudinaryImage } from "@/components/CloudinaryImage";
import { Snowfall } from "@/components/home/Snowfall";
import { getTrekCoverImage } from "@/data";

/**
 * Mid-page winter promo — full-bleed trail image with live snow and a clear CTA.
 */
export function PromoBanner() {
  return (
    <section data-ocid="promo.section" className="relative overflow-hidden">
      <div className="relative h-[320px] md:h-[380px]">
        <CloudinaryImage
          src={getTrekCoverImage("kedarkantha")}
          alt="Snow-covered summit trail on the Kedarkantha winter trek"
          width={1920}
          height={760}
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover"
          transform={{
            width: 1920,
            height: 760,
            crop: "fill",
            gravity: "auto",
            quality: "auto:good",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(8,22,36,0.82) 0%, rgba(12,32,48,0.55) 48%, rgba(20,40,60,0.25) 100%)",
          }}
        />
        <Snowfall density={1.1} opacity={0.85} zIndex={2} />

        <div className="relative z-[3] h-full flex items-center">
          <div className="lux-container">
            <div className="max-w-xl">
              <p className="font-body text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 mb-2 inline-flex items-center gap-1.5">
                <Snowflake size={12} strokeWidth={2.25} aria-hidden />
                Winter highlight
              </p>
              <p className="font-body text-sm font-bold text-white mb-2">
                Kedarkantha Trek
              </p>
              <h2
                className="font-display text-2xl md:text-3xl lg:text-[34px] leading-tight mb-4"
                style={{ color: "#FFC107" }}
              >
                Summit a snow peak this winter — India&apos;s finest beginner climb
              </h2>
              <p className="font-body text-[13px] text-white/85 mb-6 max-w-md">
                Pine forests, white clearings, and a sunrise summit above the
                clouds. Batches fill early once the first snow settles.
              </p>
              <Link
                href="/treks/kedarkantha"
                data-ocid="promo.cta"
                className="no-retro inline-flex items-center px-5 py-2.5 font-body text-xs font-bold text-[#1A1A1A]"
                style={{ backgroundColor: "#FFC107" }}
              >
                Explore Kedarkantha Winter Trek
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
