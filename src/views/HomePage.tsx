"use client";

import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Snowflake,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CloudinaryImage } from "@/components/CloudinaryImage";
import { AdvantageGrid } from "@/components/home/AdvantageGrid";
import { ExpertBand } from "@/components/home/ExpertBand";
import { GoogleRating } from "@/components/home/GoogleRating";
import { HomeFaq } from "@/components/home/HomeFaq";
import { HomeJournal } from "@/components/home/HomeJournal";
import { IntroVideoOverlay } from "@/components/home/IntroVideoOverlay";
import { PromoBanner } from "@/components/home/PromoBanner";
import { Snowfall } from "@/components/home/Snowfall";

/** Flip to true when the fullscreen entry film should show again. */
const SHOW_INTRO_VIDEO = false;
import { Reasons } from "@/components/home/Reasons";
import { SacredYatras } from "@/components/home/SacredYatras";
import { SafetyFeature } from "@/components/home/SafetyFeature";
import { SeasonalTreks } from "@/components/home/SeasonalTreks";
import { TreksByCategory } from "@/components/home/TreksByCategory";
import { TrekkerStories } from "@/components/home/TrekkerStories";
import { TrustedBy } from "@/components/home/TrustedBy";
import { getTrekCoverImage, getYatraCoverImage } from "@/data";
import { r2VideoUrl } from "@/lib/r2-media";
import type { HomeJournalData } from "@/lib/sanity/fetch";

// ─── Hero Slides ──────────────────────────────────────────────────────────────

type CarouselItem = {
  id: number;
  slug: string;
  name: string;
  category: "TREK" | "YATRA";
  duration: string;
  altitude: string;
  tagline: string;
  /** Cloudinary still — image slides only (never used as video poster on home). */
  image?: string;
  /** Cloudflare R2 MP4 — used instead of image when set. */
  video?: string;
};

/**
 * Live home carousel — Uttarakhand winter treks only.
 * Flip HOME_WINTER_ONLY off (and merge ARCHIVE) when you want the full mix again.
 */
const HOME_WINTER_ONLY = true;

const CAROUSEL_WINTER_UTTARAKHAND: CarouselItem[] = [
  {
    id: 1,
    slug: "/treks/kedarkantha",
    name: "Kedarkantha Trek",
    category: "TREK",
    duration: "5 Days",
    altitude: "12,500 ft",
    tagline:
      "India's finest winter trek — a snow-clad summit at sunrise above the clouds.",
    video: r2VideoUrl("kedarkantha"),
  },
  {
    id: 2,
    slug: "/treks/brahmatal",
    name: "Brahmatal Trek",
    category: "TREK",
    duration: "6 Days",
    altitude: "12,250 ft",
    tagline:
      "Frozen alpine lake, oak forests, and Mt. Trishul views — a classic winter Himalayan trek.",
    image: getTrekCoverImage("brahmatal"),
  },
  {
    id: 3,
    slug: "/treks/dayara-bugyal",
    name: "Dayara Bugyal Trek",
    category: "TREK",
    duration: "6 Days",
    altitude: "12,100 ft",
    tagline:
      "Wide winter meadows under a snow-dusted skyline — perfect for first snow treks.",
    image: getTrekCoverImage("dayara-bugyal"),
  },
  {
    id: 4,
    slug: "/treks/nag-tibba",
    name: "Nag Tibba Trek",
    category: "TREK",
    duration: "2 Days",
    altitude: "9,915 ft",
    tagline:
      "A short Uttarakhand winter summit near Mussoorie — snow trails without a long expedition.",
    image: getTrekCoverImage("nag-tibba"),
  },
  {
    id: 5,
    slug: "/treks/chopta-tungnath",
    name: "Chopta Tungnath Trek",
    category: "TREK",
    duration: "3 Days",
    altitude: "12,073 ft",
    tagline:
      "Snow walk to Tungnath — the highest Shiva temple, with Chandrashila views above the clouds.",
    image: getTrekCoverImage("chopta-tungnath"),
  },
  {
    id: 6,
    slug: "/treks/kuari-pass",
    name: "Kuari Pass Trek",
    category: "TREK",
    duration: "6 Days",
    altitude: "12,763 ft",
    tagline:
      "Lord Curzon’s winter balcony — ridge walks facing Nanda Devi and the Garhwal giants.",
    image: getTrekCoverImage("kuari-pass"),
  },
];

/** Kept in code for later seasons — not shown while HOME_WINTER_ONLY is on. */
const CAROUSEL_ARCHIVE: CarouselItem[] = [
  {
    id: 101,
    slug: "/treks/valley-of-flowers",
    name: "Valley of Flowers Trek",
    category: "TREK",
    duration: "6 Days",
    altitude: "14,200 ft",
    tagline:
      "A monsoon meadow of 300+ Himalayan wildflower species — UNESCO World Heritage.",
    video: r2VideoUrl("valley-of-flowers"),
  },
  {
    id: 102,
    slug: "/treks/phulara-ridge",
    name: "Phulara Ridge Trek",
    category: "TREK",
    duration: "6 Days",
    altitude: "12,200 ft",
    tagline:
      "High ridge walks above the forests of Uttarkashi — best outside deep winter.",
    image: getTrekCoverImage("phulara-ridge"),
  },
  {
    id: 103,
    slug: "/yatra/char-dham",
    name: "Char Dham Yatra",
    category: "YATRA",
    duration: "10 Days",
    altitude: "11,755 ft",
    tagline:
      "Walk the four sacred shrines of Uttarakhand — a journey of a lifetime.",
    image: getYatraCoverImage("char-dham"),
  },
  {
    id: 104,
    slug: "/yatra/kedarnath",
    name: "Kedarnath Yatra",
    category: "YATRA",
    duration: "4 Days",
    altitude: "11,755 ft",
    tagline:
      "Lord Shiva's high abode — one of the 12 Jyotirlingas in the Himalayas.",
    image: getYatraCoverImage("kedarnath"),
  },
];

const CAROUSEL_ITEMS: CarouselItem[] = HOME_WINTER_ONLY
  ? CAROUSEL_WINTER_UTTARAKHAND
  : [...CAROUSEL_WINTER_UTTARAKHAND, ...CAROUSEL_ARCHIVE];

/** Sacred yatras block stays in code; off while home is winter-trek focused. */
const SHOW_SACRED_YATRAS = !HOME_WINTER_ONLY;

// ─── Hero ─────────────────────────────────────────────────────────────────────

/**
 * Mount the active slide always.
 * Image neighbors stay mounted for crossfade.
 * Video neighbors stay unmounted so phones never download two HD clips at once.
 */
function shouldMountHeroSlide(i: number, current: number, total: number) {
  if (i === current) return true;
  if (total <= 2) return !CAROUSEL_ITEMS[i].video || i === current;
  const prev = (current - 1 + total) % total;
  const next = (current + 1) % total;
  if (i !== prev && i !== next) return false;
  return !CAROUSEL_ITEMS[i].video;
}

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const mutedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setVideoReady(false);
      setCurrent(index);
      setTimeout(() => setIsTransitioning(false), 500);
    },
    [isTransitioning],
  );

  const goNext = useCallback(() => {
    goTo((current + 1) % CAROUSEL_ITEMS.length);
  }, [current, goTo]);

  const goPrev = useCallback(() => {
    goTo((current - 1 + CAROUSEL_ITEMS.length) % CAROUSEL_ITEMS.length);
  }, [current, goTo]);

  const toggleMute = useCallback(() => {
    const el = videoRef.current;
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (el) {
      el.muted = next;
      if (!next) {
        el.removeAttribute("muted");
        void el.play().catch(() => {});
      } else {
        el.setAttribute("muted", "");
      }
    }
  }, []);

  useEffect(() => {
    setHasAnimated(true);
  }, []);

  // Single active video — play when ready; no seek-to-0 (that stalls phones).
  useEffect(() => {
    const active = CAROUSEL_ITEMS[current];
    if (!active.video) {
      setVideoReady(false);
      return;
    }

    const el = videoRef.current;
    if (!el) return;

    const isMuted = mutedRef.current;
    el.muted = isMuted;
    el.defaultMuted = true;
    if (isMuted) el.setAttribute("muted", "");
    else el.removeAttribute("muted");
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "true");

    let cancelled = false;

    const tryPlay = () => {
      if (cancelled || !el) return;
      void el.play()
        .then(() => {
          if (!cancelled) setVideoReady(true);
        })
        .catch(() => {
          /* wait for gesture / canplay */
        });
    };

    const onPlaying = () => {
      if (!cancelled) setVideoReady(true);
    };

    el.addEventListener("playing", onPlaying);
    el.addEventListener("canplay", tryPlay);
    tryPlay();

    const onFirstGesture = () => tryPlay();
    document.addEventListener("touchstart", onFirstGesture, {
      once: true,
      passive: true,
    });

    return () => {
      cancelled = true;
      el.removeEventListener("playing", onPlaying);
      el.removeEventListener("canplay", tryPlay);
      document.removeEventListener("touchstart", onFirstGesture);
      el.pause();
    };
  }, [current]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const active = CAROUSEL_ITEMS[current];
    // Images: 6s. Video: advance on ended (cap so a stalled clip cannot freeze the carousel).
    if (active.video) {
      timerRef.current = setTimeout(goNext, 75000);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }
    timerRef.current = setTimeout(goNext, 6000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [goNext, current]);

  const item = CAROUSEL_ITEMS[current];
  const isYatra = item.category === "YATRA";

  return (
    <section
      data-ocid="carousel.section"
      className="relative h-[min(78svh,640px)] min-h-[520px] md:h-[560px] overflow-hidden bg-[#061018]"
    >
      {/* Cool winter wash over hero media */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "linear-gradient(180deg, rgba(120,170,210,0.18) 0%, rgba(8,20,36,0.15) 45%, rgba(4,12,22,0.55) 100%)",
        }}
      />
      <Snowfall density={1.35} opacity={0.95} zIndex={6} />

      {CAROUSEL_ITEMS.map((slide, i) => {
        if (!shouldMountHeroSlide(i, current, CAROUSEL_ITEMS.length)) {
          return null;
        }
        const active = i === current;
        return (
          <div
            key={slide.video ? `video-${slide.id}` : slide.id}
            className={`absolute inset-0 bg-[#0a0a0a] transition-opacity duration-500 ${
              active ? "opacity-100 z-[1]" : "opacity-0 z-0"
            }`}
            aria-hidden={!active}
          >
            {slide.video && active ? (
              <video
                ref={videoRef}
                key={slide.video}
                src={slide.video}
                className={`absolute left-1/2 top-1/2 h-full w-full max-w-none -translate-x-1/2 -translate-y-1/2 object-cover object-center transition-opacity duration-700 will-change-transform ${
                  /* Cinematic MP4s ship with letterbox bars — zoom past them on phone + desktop */
                  videoReady ? "opacity-100 scale-[1.48] sm:scale-[1.32] md:scale-[1.18]" : "opacity-0 scale-[1.48] sm:scale-[1.32] md:scale-[1.18]"
                }`}
                autoPlay
                muted={muted}
                playsInline
                loop={false}
                controls={false}
                disablePictureInPicture
                preload="auto"
                onEnded={goNext}
                onLoadedData={() => setVideoReady(true)}
                onPlaying={() => setVideoReady(true)}
                aria-label={`${slide.name} cinematic film`}
              />
            ) : slide.image ? (
              <CloudinaryImage
                src={slide.image}
                alt={`${slide.name} — Himalayan ${slide.category === "YATRA" ? "yatra" : "trek"}`}
                width={1920}
                height={1080}
                priority={active}
                sizes="100vw"
                lazy={!active}
                className="h-full w-full object-cover object-center"
                transform={{
                  width: 1600,
                  height: 900,
                  crop: "fill",
                  gravity: "auto",
                  quality: "auto:eco",
                  format: "auto",
                }}
              />
            ) : null}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,40,60,0.35) 0%, rgba(8,18,28,0.28) 40%, rgba(4,10,18,0.62) 100%)",
              }}
            />
          </div>
        );
      })}

      <div className="absolute inset-0 z-10 flex items-center justify-center">
        <div className="lux-container w-full">
          <motion.div
            key={current}
            initial={hasAnimated ? { opacity: 0, y: 24 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mx-auto max-w-2xl text-center"
          >
            <p
              className="inline-flex items-center gap-1.5 font-body text-[10px] md:text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B1C2C] px-3 py-1.5 mb-4"
              style={{ backgroundColor: "rgba(255,255,255,0.88)" }}
              data-ocid="carousel.winter_badge"
            >
              <Snowflake size={12} strokeWidth={2.25} aria-hidden />
              Winter season open
            </p>
            <h1 className="font-display text-3xl md:text-4xl lg:text-[44px] leading-tight text-white mb-4 drop-shadow-[0_2px_12px_rgba(0,20,40,0.45)]">
              {item.name}
            </h1>

            <p className="font-body text-[13px] md:text-sm text-white/85 mb-6 mx-auto max-w-md">
              {item.tagline}
            </p>

            <Link
              href={item.slug}
              data-ocid={`carousel.explore.${current + 1}`}
              className="no-retro inline-flex items-center justify-center px-5 py-2.5 font-body text-xs font-bold text-[#1A1A1A]"
              style={{ backgroundColor: "#FFC107" }}
            >
              Explore The {isYatra ? "Yatra" : "Trek"}
            </Link>

            <p className="font-body text-[11.5px] text-white/70 mt-5 mx-auto max-w-md">
              {item.duration} · {item.altitude} · Registered with Uttarakhand
              Tourism. See every departure under{" "}
              <Link
                href={isYatra ? "/yatra" : "/treks"}
                data-ocid="carousel.browse_all"
                className="no-retro font-semibold text-white underline underline-offset-2"
              >
                {isYatra ? "sacred yatras" : "all treks"}
              </Link>
              .
            </p>
          </motion.div>
        </div>
      </div>

      <button
        type="button"
        onClick={goPrev}
        data-ocid="carousel.prev_button"
        className="no-retro absolute left-3 md:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm text-white transition-colors hover:bg-white/30"
        aria-label="Previous slide"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        onClick={goNext}
        data-ocid="carousel.next_button"
        className="no-retro absolute right-3 md:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm text-white transition-colors hover:bg-white/30"
        aria-label="Next slide"
      >
        <ChevronRight size={18} />
      </button>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {CAROUSEL_ITEMS.map((slide, i) => (
          <button
            key={`dot-${slide.id}`}
            type="button"
            onClick={() => goTo(i)}
            data-ocid={`carousel.dot.${i + 1}`}
            className={`no-retro transition-all duration-300 ${
              i === current
                ? "w-6 h-1 bg-[#FFC107]"
                : "w-1.5 h-1.5 rounded-full bg-white/50 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {item.video ? (
        <button
          type="button"
          onClick={toggleMute}
          data-ocid="carousel.volume_button"
          className="no-retro absolute bottom-5 left-3 md:left-5 z-20 w-9 h-9 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm text-white transition-colors hover:bg-white/30"
          aria-label={muted ? "Unmute video" : "Mute video"}
          aria-pressed={!muted}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      ) : null}
    </section>
  );
}

// ─── Notice Strip ─────────────────────────────────────────────────────────────

function NoticeStrip() {
  return (
    <div
      data-ocid="notice.strip"
      className="relative overflow-hidden py-2.5 border-b"
      style={{
        background:
          "linear-gradient(90deg, #E8F2FA 0%, #F4F8FC 45%, #EEF4FA 100%)",
        borderColor: "#C9DCEB",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-24 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 30% 50%, rgba(255,255,255,0.9), transparent 70%)",
        }}
      />
      <div className="lux-container text-center relative">
        <p className="font-body text-[11.5px] text-[#0F2433]">
          <span className="font-semibold">Winter is here.</span> Snow batches
          for{" "}
          <Link
            href="/treks/kedarkantha"
            data-ocid="notice.kedarkantha"
            className="no-retro font-semibold text-[#1A73E8] hover:underline"
          >
            Kedarkantha
          </Link>
          ,{" "}
          <Link
            href="/treks/brahmatal"
            data-ocid="notice.brahmatal"
            className="no-retro font-semibold text-[#1A73E8] hover:underline"
          >
            Brahmatal
          </Link>{" "}
          and more are filling fast — see all{" "}
          <Link
            href="/treks?season=winter"
            data-ocid="notice.winter_treks"
            className="no-retro font-semibold text-[#1A73E8] hover:underline"
          >
            winter treks
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage({
  journal,
}: {
  journal?: HomeJournalData | null;
}) {
  return (
    <div
      className="relative bg-[#F7FAFC]"
      data-ocid="home.winter_theme"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(186,214,236,0.45), transparent 60%)",
      }}
    >
      {/* Soft page-wide snowfall (hero + promo carry denser flakes) */}
      <div className="pointer-events-none fixed inset-0 z-[35]">
        <Snowfall density={0.5} opacity={0.5} zIndex={1} />
      </div>

      {SHOW_INTRO_VIDEO ? <IntroVideoOverlay /> : null}
      <HeroCarousel />
      <NoticeStrip />
      <SafetyFeature />
      <TrekkerStories />
      {journal ? <HomeJournal data={journal} /> : null}
      <SeasonalTreks
        season={HOME_WINTER_ONLY ? "winter" : undefined}
        state={HOME_WINTER_ONLY ? "Uttarakhand" : undefined}
        title={
          HOME_WINTER_ONLY
            ? "Top winter treks in Uttarakhand"
            : undefined
        }
        aside={
          HOME_WINTER_ONLY
            ? "Snow trails, frozen lakes, and summit mornings — the Uttarakhand winter batch our trek leaders book first."
            : undefined
        }
      />
      <HomeFaq />
      <Reasons />
      <PromoBanner />
      <GoogleRating />
      {SHOW_SACRED_YATRAS ? <SacredYatras /> : null}
      <AdvantageGrid />
      <TrustedBy />
      <TreksByCategory />
      <ExpertBand />
    </div>
  );
}
