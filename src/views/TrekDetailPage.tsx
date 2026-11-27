"use client";

import type { DayItinerary, Trek } from "@/data";
import {
  getTrekBySlug,
  getTrekHeroImages,
  getTrekFacts,
  whatsappLink,
} from "@/data";
import { TrekCard } from "@/components/TrekCard";
import { AdvantageGrid } from "@/components/home/AdvantageGrid";
import { TreksByCategory } from "@/components/home/TreksByCategory";
import { DetailFeePanel } from "@/components/detail/DetailFeePanel";
import { DetailFactsGrid } from "@/components/detail/DetailFactsGrid";
import { DetailGallery } from "@/components/detail/DetailGallery";
import { CloudinaryImage } from "@/components/CloudinaryImage";
import { DetailHero } from "@/components/detail/DetailHero";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DEFAULT_TREK_FAQS } from "@/data/default-trek-faqs";
import {
  AeoFactsBlock,
  trekAeoFacts,
} from "@/components/detail/AeoFactsBlock";
import {
  relatedStaysForTrek,
  relatedTreksForTrek,
} from "@/lib/related";
import type { SanityPostCard } from "@/lib/sanity/types";
import {
  DetailInfoList,
  type InfoRow,
} from "@/components/detail/DetailInfoList";
import { DetailMobileBar } from "@/components/detail/DetailMobileBar";
import { DetailReviews } from "@/components/detail/DetailReviews";
import { DetailSectionNav } from "@/components/detail/DetailSectionNav";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Backpack,
  BarChart3,
  Car,
  Clock,
  HelpCircle,
  Luggage,
  MapPin,
  Mountain,
  Package,
  RotateCcw,
  RotateCw,
  Tent,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";

const TREK_FACT_ICONS: Record<string, LucideIcon> = {
  difficulty: BarChart3,
  duration: Timer,
  altitude: Mountain,
  suitableFor: Users,
  basecamp: MapPin,
  accommodation: Tent,
  fitness: Activity,
  pickup: RotateCw,
  dropoff: RotateCcw,
  packing: Backpack,
  cloakroom: Luggage,
  offloading: Package,
};

const WEATHER_TABLE = [
  { month: "Jan", temp: "-5°/5°", condition: "Snow", status: "avoid" },
  { month: "Feb", temp: "-3°/7°", condition: "Snow", status: "caution" },
  { month: "Mar", temp: "2°/12°", condition: "Mixed", status: "caution" },
  { month: "Apr", temp: "5°/18°", condition: "Clear", status: "ideal" },
  { month: "May", temp: "10°/22°", condition: "Clear", status: "ideal" },
  { month: "Jun", temp: "12°/24°", condition: "Pre-monsoon", status: "caution" },
  { month: "Jul", temp: "10°/20°", condition: "Monsoon", status: "avoid" },
  { month: "Aug", temp: "10°/20°", condition: "Monsoon", status: "avoid" },
  { month: "Sep", temp: "8°/18°", condition: "Post-monsoon", status: "ideal" },
  { month: "Oct", temp: "4°/15°", condition: "Clear", status: "ideal" },
  { month: "Nov", temp: "-2°/10°", condition: "Cold", status: "caution" },
  { month: "Dec", temp: "-6°/4°", condition: "Snow", status: "avoid" },
];

const PACKING_SECTIONS = [
  {
    label: "Clothing",
    items: [
      "Moisture-wicking base layers (2 sets)",
      "Insulating mid-layer (fleece/down jacket)",
      "Waterproof outer shell jacket",
      "Trekking pants (2 pairs)",
      "Warm socks (4 pairs)",
      "Thermal inner socks",
      "Lightweight gloves + heavy gloves",
      "Woollen cap / balaclava",
    ],
  },
  {
    label: "Footwear",
    items: [
      "Waterproof trekking boots (ankle support)",
      "Camp sandals / flip-flops",
      "Gaiters for snow treks",
    ],
  },
  {
    label: "Equipment",
    items: [
      "Trekking poles (collapsible)",
      "Headlamp + extra batteries",
      "Sleeping bag liner",
      "Daypack (20–25L)",
      "Rain cover for backpack",
    ],
  },
  {
    label: "Personal Medical Kit",
    items: [
      "Diamox tablets (AMS prevention)",
      "ORS sachets",
      "Ibuprofen / Paracetamol",
      "Bandages, antiseptic cream",
      "Blister plasters",
      "Sunscreen SPF 50+",
      "Lip balm",
    ],
  },
  {
    label: "Documents & Essentials",
    items: [
      "Government-issued photo ID (original + 2 copies)",
      "Booking confirmation printout",
      "Travel insurance documents",
      "Emergency contact card",
    ],
  },
];

const FAQS = DEFAULT_TREK_FAQS;

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "itinerary", label: "Itinerary" },
  { id: "inclusions", label: "Inclusions" },
  { id: "info", label: "Complete Info" },
  { id: "gallery", label: "Gallery" },
  { id: "reviews", label: "Reviews" },
  { id: "faqs", label: "FAQs" },
];

function DayBlock({
  day,
  defaultOpen = false,
}: {
  day: DayItinerary;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const meta: { label: string; value: string }[] = [];
  if (day.difficulty && day.difficulty !== "As per day plan") {
    meta.push({ label: "Time / Distance", value: day.difficulty });
  }
  if (day.campsite && day.campsite !== "As per itinerary") {
    meta.push({ label: "Stay", value: day.campsite });
  }
  if (day.mealsIncluded && day.mealsIncluded !== "As per itinerary") {
    meta.push({ label: "Meals", value: day.mealsIncluded });
  }
  if (Number(day.startAltitudeM) > 0 || Number(day.endAltitudeM) > 0) {
    meta.push({
      label: "Altitude",
      value: `${Number(day.startAltitudeM)}m → ${Number(day.endAltitudeM)}m`,
    });
  }
  if (day.landmarks?.[0]) {
    meta.push({ label: "Highlight", value: day.landmarks[0] });
  }

  return (
    <div
      className="border overflow-hidden"
      style={{ borderColor: open ? "#FFC107" : "#E8E8E8" }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="no-retro w-full flex items-center justify-between px-4 py-4 text-left hover:bg-[#FAFAFA] transition-colors"
        data-ocid={`trek.itinerary.day.${Number(day.day)}`}
        aria-expanded={open}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span
            className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold font-mono text-[#1A1A1A]"
            style={{ backgroundColor: "#FFC107" }}
          >
            {Number(day.day)}
          </span>
          <div className="min-w-0">
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.08em] text-[#888888] mb-0.5">
              Day {Number(day.day)}
              {Number(day.distanceKm) > 0 ? ` · ${day.distanceKm} km` : ""}
            </p>
            <p className="font-body text-sm md:text-[15px] font-semibold text-[#1A1A1A] leading-snug">
              {day.title}
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 ml-3 text-[#1A1A1A] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          ▾
        </span>
      </button>
      {open ? (
        <div
          className="px-4 pb-5 pt-1 border-t space-y-4"
          style={{ borderColor: "#F0F0F0", backgroundColor: "#FAFAFA" }}
        >
          {meta.length > 0 ? (
            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-3">
              {meta.map((row) => (
                <div key={row.label} className="min-w-0">
                  <dt className="font-body text-[10px] font-bold uppercase tracking-[0.1em] text-[#888888]">
                    {row.label}
                  </dt>
                  <dd className="font-body text-[13px] font-semibold text-[#1A1A1A] leading-snug mt-0.5">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <p className="font-body text-[13.5px] text-[#555555] leading-relaxed">
            {day.description}
          </p>
          {day.landmarks && day.landmarks.length > 1 ? (
            <ul className="space-y-1.5 pt-1">
              {day.landmarks.slice(1).map((l) => (
                <li
                  key={l}
                  className="font-body text-[12.5px] text-[#1A1A1A] flex gap-2"
                >
                  <span style={{ color: "#FFC107" }}>●</span>
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function OverviewExpand({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = text.length > 520;
  const shown = !long || expanded ? text : `${text.slice(0, 520).trim()}…`;

  return (
    <div>
      <p className="font-body text-[14.5px] md:text-[15px] text-[#555555] leading-[1.75]">
        {shown}
      </p>
      {long ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="no-retro mt-3 font-body text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#1A1A1A] underline underline-offset-4 decoration-[#FFC107] decoration-2"
          data-ocid="trek.overview_toggle"
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}

export default function TrekDetailPage({
  relatedGuides = [],
}: {
  relatedGuides?: Pick<SanityPostCard, "slug" | "title" | "excerpt">[];
}) {
  const params = useParams();
  const slug = String(params?.slug ?? "");
  const trek = getTrekBySlug(slug);
  const [activeTab, setActiveTab] = useState("overview");
  const [showInclusions, setShowInclusions] = useState(true);

  const heroImages = useMemo(
    () => (trek ? getTrekHeroImages(trek.slug, trek.imageUrl) : []),
    [trek],
  );

  const related = useMemo(() => {
    if (!trek) return [];
    return relatedTreksForTrek(trek, 3);
  }, [trek]);

  const relatedBlogs = relatedGuides;

  const relatedStays = useMemo(() => {
    if (!trek) return [];
    return relatedStaysForTrek(trek, 2);
  }, [trek]);

  useEffect(() => {
    const ids = TABS.map((t) => `section-${t.id}`);
    const onScroll = () => {
      const offset = 140;
      let current = TABS[0].id;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - offset <= 0) {
          current = id.replace("section-", "");
        }
      }
      setActiveTab(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(`section-${id}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (!trek) {
    return (
      <div className="lux-container py-24 text-center">
        <h1 className="font-display text-2xl font-bold mb-3">Trek not found</h1>
        <Link href="/treks" className="text-[#1A73E8] font-semibold text-sm">
          Browse all treks
        </Link>
      </div>
    );
  }

  const packingSections =
    trek.packing && trek.packing.length > 0 ? trek.packing : PACKING_SECTIONS;
  const faqs = trek.faqs && trek.faqs.length > 0 ? trek.faqs : FAQS;
  const howToReachSections = trek.howToReach ?? [];

  const infoRows: InfoRow[] = [
    {
      id: "itinerary",
      title: "Quick itinerary overview",
      icon: <Clock size={14} />,
      content: (
        <ol className="space-y-2 list-decimal list-inside">
          {trek.itinerary.map((d) => (
            <li key={d.day}>
              Day {d.day}: {d.title}
              {Number(d.distanceKm) > 0 ? ` (${d.distanceKm} km)` : ""}
            </li>
          ))}
        </ol>
      ),
    },
    {
      id: "how-to-reach",
      title: `How to reach ${trek.startPoint}`,
      icon: <Car size={14} />,
      content:
        howToReachSections.length > 0 ? (
          <div className="space-y-4">
            {howToReachSections.map((section) => (
              <div key={section.title}>
                <p className="font-semibold text-[#1A1A1A] mb-1">{section.title}</p>
                <ol className="list-decimal list-inside space-y-1">
                  {section.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p>
              <strong>By Air:</strong> Jolly Grant Airport, Dehradun (DED) is the
              nearest airport. From there, hire a taxi or take GMOU bus service
              to the trek base.
            </p>
            <p>
              <strong>By Train:</strong> Dehradun Railway Station and Haridwar
              Junction are the nearest railheads. Overnight trains available
              from Delhi (NDLS).
            </p>
            <p>
              <strong>By Road:</strong> Regular GMOU/private buses and shared
              taxis operate from Dehradun, Haridwar, and Rishikesh to{" "}
              {trek.startPoint}.
            </p>
          </div>
        ),
    },
    {
      id: "packing",
      title: "What to carry — packing list",
      icon: <Backpack size={14} />,
      content: (
        <div className="grid sm:grid-cols-2 gap-4">
          {packingSections.map((sec) => (
            <div key={sec.label}>
              <p className="font-semibold text-[#1A1A1A] mb-1">{sec.label}</p>
              <ul className="space-y-1">
                {sec.items.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "fitness",
      title: "Fitness & medical readiness",
      icon: <Activity size={14} />,
      content: (
        <div className="space-y-3">
          {(trek.fitnessTips?.length
            ? trek.fitnessTips
            : [
                "Be able to cover 5 km in about 40 minutes on flat ground.",
                "Start cardio and stair practice 4–6 weeks before departure.",
              ]
          ).map((tip) => (
            <p key={tip}>· {tip}</p>
          ))}
          {trek.medicalNotes?.map((note) => (
            <p key={note}>· {note}</p>
          ))}
        </div>
      ),
    },
    {
      id: "weather",
      title: "Month-by-month weather",
      icon: <Mountain size={14} />,
      content: (
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body text-[12px]">
            <thead>
              <tr className="border-b" style={{ borderColor: "#E8E8E8" }}>
                <th className="py-2 pr-3 font-semibold">Month</th>
                <th className="py-2 pr-3 font-semibold">Temp</th>
                <th className="py-2 pr-3 font-semibold">Condition</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {WEATHER_TABLE.map((row) => (
                <tr
                  key={row.month}
                  className="border-b"
                  style={{ borderColor: "#F0F0F0" }}
                >
                  <td className="py-1.5 pr-3">{row.month}</td>
                  <td className="py-1.5 pr-3">{row.temp}</td>
                  <td className="py-1.5 pr-3">{row.condition}</td>
                  <td className="py-1.5 capitalize">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      id: "faqs-quick",
      title: "Frequently asked questions",
      icon: <HelpCircle size={14} />,
      content: (
        <div className="space-y-3">
          {faqs.slice(0, 4).map((f) => (
            <div key={f.q}>
              <p className="font-semibold text-[#1A1A1A] mb-0.5">{f.q}</p>
              <p>{f.a}</p>
            </div>
          ))}
        </div>
      ),
    },
  ];

  if (trek.policies && trek.policies.length > 0) {
    infoRows.push({
      id: "policies",
      title: "Booking terms & policies",
      icon: <HelpCircle size={14} />,
      content: (
        <div className="grid sm:grid-cols-2 gap-4">
          {trek.policies.map((policy) => (
            <div key={policy.title}>
              <p className="font-semibold text-[#1A1A1A] mb-1">{policy.title}</p>
              <ul className="space-y-1">
                {policy.items.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ),
    });
  }

  return (
    <div className="bg-white min-h-screen pb-28 lg:pb-0">
      <div className="lux-container pt-3 pb-2">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Treks", path: "/treks" },
            {
              name: trek.region,
              path: `/treks?state=${encodeURIComponent(trek.state)}`,
            },
            { name: trek.name, path: `/treks/${trek.slug}` },
          ]}
        />
      </div>
      <DetailHero
        images={heroImages}
        title={trek.name}
        tagline={trek.tagline ?? trek.description.slice(0, 140)}
        primaryHref={`/booking/${trek.id}`}
        primaryLabel="View Trek Dates"
        primaryOcid="trek.hero_book"
        secondaryLabel="See Itinerary"
        secondaryOcid="trek.hero_itinerary"
        onSecondary={() => scrollTo("itinerary")}
      />

      <DetailFactsGrid facts={getTrekFacts(trek)} icons={TREK_FACT_ICONS} ocid="trek.facts" />

      <AeoFactsBlock
        title={`Key facts — ${trek.name}`}
        ocid="trek.aeo_facts"
        facts={trekAeoFacts({
          durationDays: trek.durationDays,
          durationNights: trek.durationNights,
          maxAltitudeM: trek.maxAltitudeM,
          maxAltitudeFt: trek.maxAltitudeFt,
          difficulty: trek.difficulty,
          bestSeason: trek.bestSeason,
          startPoint: trek.startPoint,
          minINR: Number(trek.priceRange.minINR) || 0,
        })}
      />

      <DetailSectionNav
        tabs={TABS}
        activeId={activeTab}
        onSelect={(id) => {
          setActiveTab(id);
          scrollTo(id);
        }}
        ocidPrefix="trek"
      />

      {/* Indiahikes-style advisor strip */}
      <div
        className="border-b"
        style={{ backgroundColor: "#FFF8E1", borderColor: "#F0E0A0" }}
        data-ocid="trek.advisor_strip"
      >
        <div className="lux-container py-3.5 md:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="font-display text-sm md:text-base font-bold text-[#1A1A1A]">
              Need help planning this trek?
            </p>
            <p className="font-body text-[12.5px] text-[#555555] mt-0.5">
              Talk to a trek advisor — we&apos;ll help you pick the right batch
              and prep for the trail.
            </p>
          </div>
          <a
            href={whatsappLink(
              `Hi TrekRoots, I need help planning the ${trek.name}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="no-retro inline-flex items-center justify-center px-5 py-2.5 font-body text-xs font-bold uppercase tracking-wide text-[#1A1A1A] shrink-0"
            style={{ backgroundColor: "#FFC107" }}
            data-ocid="trek.advisor_whatsapp"
          >
            Talk to a trek advisor
          </a>
        </div>
      </div>

      <div className="lux-container py-8 md:py-10">
        <div className="flex gap-8 lg:gap-10 items-start">
          <div className="flex-1 min-w-0 space-y-14 md:space-y-16">
            {/* Overview + Highlights */}
            <section id="section-overview" className="scroll-mt-36">
              <h2 className="font-serif italic text-2xl md:text-[30px] text-[#1A1A1A] mb-2">
                Highlights
              </h2>
              <p className="font-body text-[13px] text-[#666666] mb-6 max-w-2xl">
                What makes this trail special — the moments you&apos;ll remember
                long after the summit.
              </p>

              {trek.highlights.length > 0 ? (
                <div
                  className="grid sm:grid-cols-2 gap-3 md:gap-4 mb-10"
                  data-ocid="trek.highlight_cards"
                >
                  {trek.highlights.slice(0, 4).map((h, i) => {
                    const img =
                      heroImages[i % Math.max(heroImages.length, 1)] ||
                      trek.imageUrl;
                    return (
                      <div
                        key={h}
                        className="relative overflow-hidden min-h-[160px] md:min-h-[190px] group"
                      >
                        {img ? (
                          <CloudinaryImage
                            src={img}
                            alt={h}
                            width={640}
                            height={400}
                            sizes="(max-width: 640px) 100vw, 40vw"
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            transform={{
                              width: 640,
                              height: 400,
                              crop: "fill",
                              gravity: "auto",
                              quality: "auto:eco",
                              format: "auto",
                            }}
                          />
                        ) : (
                          <div
                            className="absolute inset-0"
                            style={{ backgroundColor: "#E8E8E8" }}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                        <p className="absolute bottom-0 left-0 right-0 p-4 font-body text-[13px] md:text-sm font-semibold text-white leading-snug">
                          {h}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <h3 className="font-display text-xl md:text-2xl font-bold text-[#1A1A1A] mb-1">
                Why choose the {trek.name}
              </h3>
              <p className="font-body text-[12.5px] text-[#888888] mb-4">
                {trek.region} · {trek.difficulty} ·{" "}
                {Number(trek.maxAltitudeFt).toLocaleString("en-IN")} ft
              </p>
              <OverviewExpand text={trek.description} />

              <div
                className="relative overflow-hidden mt-8 mb-8"
                data-ocid="trek.why_we_love"
              >
                {heroImages[0] ? (
                  <CloudinaryImage
                    src={heroImages[Math.min(1, heroImages.length - 1)]}
                    alt={`${trek.name} landscape in ${trek.region}`}
                    width={1200}
                    height={560}
                    sizes="(max-width: 1024px) 100vw, 70vw"
                    className="w-full h-[240px] md:h-[320px] object-cover"
                    transform={{
                      width: 1200,
                      height: 560,
                      crop: "fill",
                      gravity: "auto",
                      quality: "auto:eco",
                      format: "auto",
                    }}
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <p className="absolute bottom-5 left-5 right-5 font-display text-base md:text-lg font-bold uppercase tracking-[0.1em] text-white">
                  Why we love {trek.name.replace(/ trek$/i, "")}
                </p>
              </div>

              {trek.highlights.length > 0 ? (
                <div className="mb-8" data-ocid="trek.things_we_love">
                  <h3 className="font-display text-lg md:text-xl font-bold text-[#1A1A1A] mb-4">
                    {Math.min(trek.highlights.length, 5)} things we love about
                    this trek
                  </h3>
                  <ol className="space-y-4">
                    {trek.highlights.slice(0, 5).map((h, i) => (
                      <li key={h} className="flex gap-3.5">
                        <span
                          className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold text-[#1A1A1A]"
                          style={{ backgroundColor: "#FFE082" }}
                        >
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-body text-[14px] font-semibold text-[#1A1A1A] leading-snug">
                            {h}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              <div
                className="grid grid-cols-1 sm:grid-cols-3 gap-px border"
                style={{
                  backgroundColor: "#E8E8E8",
                  borderColor: "#E8E8E8",
                }}
                data-ocid="trek.quick_facts_bar"
              >
                {[
                  { label: "Best season", value: trek.bestSeason },
                  {
                    label: "Max altitude",
                    value: `${Number(trek.maxAltitudeFt).toLocaleString("en-IN")} ft`,
                  },
                  { label: "Difficulty", value: trek.difficulty },
                ].map((fact) => (
                  <div
                    key={fact.label}
                    className="bg-[#FDF8E7] px-4 py-3.5"
                  >
                    <p className="font-body text-[10px] font-bold uppercase tracking-[0.1em] text-[#888888]">
                      {fact.label}
                    </p>
                    <p className="font-body text-[13px] font-semibold text-[#1A1A1A] mt-0.5">
                      {fact.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Itinerary */}
            <section id="section-itinerary" className="scroll-mt-36">
              <h2 className="font-serif italic text-2xl md:text-[30px] text-[#1A1A1A] mb-2">
                Day-by-day itinerary
              </h2>
              <p className="font-body text-[13px] text-[#666666] mb-6 max-w-2xl">
                A clear plan for travel, trails, campsites, and the summit day —
                so you know exactly what each day feels like.
              </p>
              <div className="space-y-2.5">
                {trek.itinerary.map((day, idx) => (
                  <DayBlock
                    key={day.day}
                    day={day}
                    defaultOpen={idx === 0}
                  />
                ))}
              </div>
            </section>

            {/* Inclusions */}
            <section id="section-inclusions" className="scroll-mt-36">
              <h2 className="font-serif italic text-2xl md:text-[30px] text-[#1A1A1A] mb-2">
                Inclusions &amp; exclusions
              </h2>
              <p className="font-body text-[13px] text-[#666666] mb-5 max-w-2xl">
                Know clearly what is covered in your trek fee — and what you
                arrange on your own.
              </p>
              <div className="flex gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setShowInclusions(true)}
                  data-ocid="trek.inclusions_tab"
                  className={`no-retro px-4 py-2 text-xs font-bold font-body uppercase tracking-wide ${
                    showInclusions
                      ? "text-[#1A1A1A]"
                      : "bg-[#F5F5F5] text-muted-foreground"
                  }`}
                  style={
                    showInclusions ? { backgroundColor: "#FFC107" } : undefined
                  }
                >
                  Inclusions
                </button>
                <button
                  type="button"
                  onClick={() => setShowInclusions(false)}
                  data-ocid="trek.exclusions_tab"
                  className={`no-retro px-4 py-2 text-xs font-bold font-body uppercase tracking-wide ${
                    !showInclusions
                      ? "bg-[#1A1A1A] text-white"
                      : "bg-[#F5F5F5] text-muted-foreground"
                  }`}
                >
                  Exclusions
                </button>
              </div>
              <ul className="space-y-2">
                {(showInclusions ? trek.inclusions : trek.exclusions).map(
                  (item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 font-body text-[13px] text-[#1A1A1A]"
                    >
                      <span
                        className="mt-0.5 shrink-0 font-bold"
                        style={{
                          color: showInclusions ? "#16A34A" : "#DC2626",
                        }}
                      >
                        {showInclusions ? "✓" : "✗"}
                      </span>
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </section>

            {/* Complete info accordion */}
            <div id="section-info" className="scroll-mt-36">
              <DetailInfoList
                title={`${trek.name} — Complete Trek Information`}
                rows={infoRows}
                ocidPrefix="trek"
              />
            </div>

            <DetailGallery
              images={heroImages}
              alt={`${trek.name} trek photos, ${trek.region}`}
              ocidPrefix="trek"
            />

            <DetailReviews tripName={trek.name} ocidPrefix="trek" />

            {/* FAQs */}
            <section id="section-faqs" className="scroll-mt-36">
              <h2 className="font-serif italic text-2xl md:text-[30px] text-[#1A1A1A] mb-2">
                Frequently asked questions
              </h2>
              <p className="font-body text-[13px] text-[#666666] mb-5 max-w-2xl">
                Common questions about fitness, weather, gear, and how this trek
                works day to day.
              </p>
              <div className="space-y-2.5">
                {faqs.map((faq, i) => (
                  <FaqRow key={faq.q} faq={faq} index={i} />
                ))}
              </div>
            </section>

            {related.length > 0 ? (
              <section data-ocid="trek.related">
                <h2 className="font-serif italic text-2xl md:text-[28px] text-[#1A1A1A] mb-5">
                  Similar Treks
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {related.map((t) => (
                    <TrekCard key={t.slug} trek={t} />
                  ))}
                </div>
              </section>
            ) : null}

            {relatedBlogs.length > 0 ? (
              <section data-ocid="trek.related_guides">
                <h2 className="font-serif italic text-2xl md:text-[28px] text-[#1A1A1A] mb-5">
                  Related Guides
                </h2>
                <ul className="space-y-3">
                  {relatedBlogs.map((post) => (
                    <li key={post.slug}>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-body text-[14px] font-medium text-[#1A1A1A] underline underline-offset-2 hover:text-[#555555]"
                      >
                        {post.title}
                      </Link>
                      <p className="font-body text-[12px] text-[#666666] mt-0.5 line-clamp-2">
                        {post.excerpt}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {relatedStays.length > 0 ? (
              <section data-ocid="trek.related_stays">
                <h2 className="font-serif italic text-2xl md:text-[28px] text-[#1A1A1A] mb-5">
                  Stays Near This Trail
                </h2>
                <ul className="space-y-3">
                  {relatedStays.map((stay) => (
                    <li key={stay.slug}>
                      <Link
                        href={`/stays/${stay.slug}`}
                        className="font-body text-[14px] font-medium text-[#1A1A1A] underline underline-offset-2 hover:text-[#555555]"
                      >
                        {stay.name}
                      </Link>
                      <p className="font-body text-[12px] text-[#666666] mt-0.5">
                        {stay.location}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {/* Fee sidebar */}
          <div className="hidden lg:block w-[320px] shrink-0">
            <DetailFeePanel
              name={trek.name}
              priceRange={trek.priceRange}
              bookHref={`/booking/${trek.id}`}
              bookLabel="Register for this trek"
              bookOcid="trek.book_button"
              routeLine={`${trek.startPoint} to ${trek.endPoint}`}
              facts={[
                {
                  label: "Duration",
                  value: `${trek.durationDays} Days / ${trek.durationNights} Nights`,
                },
                { label: "Difficulty", value: trek.difficulty },
                {
                  label: "Highest Altitude",
                  value: `${Number(trek.maxAltitudeFt).toLocaleString("en-IN")} ft`,
                },
                { label: "Best Season", value: trek.bestSeason },
                { label: "Region", value: `${trek.region}, ${trek.state}` },
              ]}
              enquiryMessage={`Hi! I'm interested in the ${trek.name}. Please share dates and the itinerary.`}
              kind="trek"
            />
          </div>
        </div>
      </div>

      {/* Brand values + categories — full width like the reference */}
      <AdvantageGrid />
      <TreksByCategory />

      <DetailMobileBar
        bookHref={`/booking/${trek.id}`}
        bookOcid="trek.mobile_book"
        priceINR={Number(trek.priceRange.minINR) || 0}
        enquiryMessage={`Hi! I'm interested in ${trek.name}. Can you help me plan?`}
        waOcid="trek.mobile_whatsapp"
        label="Book This Trek"
      />
    </div>
  );
}

function FaqRow({
  faq,
  index,
}: {
  faq: { q: string; a: string };
  index: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ backgroundColor: "#F5F5F5" }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        data-ocid={`trek.faq.${index + 1}`}
        className="no-retro w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left"
      >
        <span className="font-body text-[13px] font-medium text-[#1A1A1A]">
          {faq.q}
        </span>
        <span className="shrink-0 text-muted-foreground">{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <p className="font-body text-[12.5px] text-[#555555] leading-relaxed px-4 pb-3.5">
          {faq.a}
        </p>
      ) : null}
    </div>
  );
}
