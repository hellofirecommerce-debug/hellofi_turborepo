"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Search,
  FileText,
  CheckCircle,
  IndianRupee,
  Clock,
  Zap,
  MapPin,
  Wallet,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

interface Step {
  title: string;
  description: string;
  tag: string;
  icon: LucideIcon;
  tagIcon: LucideIcon;
}

const STEPS: Step[] = [
  {
    title: "Select Your Device",
    description: "Pick your device, model and condition in just a few taps.",
    tag: "Takes ~30 seconds",
    icon: Search,
    tagIcon: Clock,
  },
  {
    title: "Get Quote",
    description: "See a fair price for your device instantly, with no bargaining.",
    tag: "Instant price",
    icon: FileText,
    tagIcon: Zap,
  },
  {
    title: "Quick Check",
    description: "Our expert checks your device at your doorstep, the same day.",
    tag: "At your doorstep",
    icon: CheckCircle,
    tagIcon: MapPin,
  },
  {
    title: "Get Paid",
    description: "Get your money right after the check. No waiting, no hassle.",
    tag: "Instant payment",
    icon: IndianRupee,
    tagIcon: Wallet,
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function StepsToSell() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <motion.div
        className="rounded-3xl border border-blue-100 bg-linear-to-b from-primary-surface to-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {/* Top row — label + GET QUOTE */}
        <div className="flex items-center justify-between gap-4 mb-6 lg:mb-8">
          <p className="text-xs sm:text-sm font-bold tracking-widest uppercase text-primary">
            STEPS TO SELL
          </p>
          <Link
            href="/sell"
            className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(27,112,205,0.7)] transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
          >
            GET QUOTE
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Steps: vertical timeline on phones/tablets, 4 in a row on desktop */}
        <ol className="relative grid gap-3 lg:grid-cols-4 lg:gap-6">
          {/* connecting line — horizontal (desktop) */}
          <span
            aria-hidden="true"
            className="hidden lg:block absolute top-5 left-[12.5%] right-[12.5%] h-0.5 -translate-y-1/2 rounded-full bg-linear-to-r from-primary/40 via-primary/20 to-primary/40"
          />

          {STEPS.map(
            ({ title, description, tag, icon: Icon, tagIcon: TagIcon }, i) => (
              <motion.li
                key={title}
                className="relative flex gap-3 sm:gap-4 lg:flex-col lg:items-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.12, ease: EASE }}
              >
                {/* connecting line to the next step — vertical (mobile) */}
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="lg:hidden absolute left-5 top-10 -bottom-3 w-0.5 -translate-x-1/2 bg-primary/25"
                  />
                )}

                {/* step number */}
                <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow-[0_6px_14px_-4px_rgba(27,112,205,0.6)] ring-4 ring-white">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* card */}
                <motion.div
                  className="relative flex w-full flex-1 items-start gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.12)] transition-shadow hover:shadow-[0_12px_28px_-10px_rgba(27,112,205,0.35)] lg:block"
                  whileHover={{ y: -4 }}
                >
                  {/* corner badge (desktop) */}
                  <span
                    aria-hidden="true"
                    className="hidden lg:flex absolute -right-1.5 -top-1.5 size-7 items-center justify-center rounded-lg bg-primary text-white shadow-md"
                  >
                    <Icon size={14} strokeWidth={2.5} />
                  </span>

                  {/* compact icon tile (phones/tablets) */}
                  <span
                    aria-hidden="true"
                    className="lg:hidden flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-50 to-blue-100 text-primary"
                  >
                    <Icon className="size-6" strokeWidth={2} />
                  </span>

                  <div className="min-w-0 flex-1">
                  {/* illustration panel (desktop) */}
                  <div className="relative hidden lg:flex h-28 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-blue-50 via-primary-surface to-blue-100">
                    {/* soft decorative circles */}
                    <span className="absolute -left-6 -bottom-8 size-24 rounded-full bg-primary/10" />
                    <span className="absolute -right-4 -top-6 size-16 rounded-full bg-primary-light/10" />
                    <span className="relative flex size-14 sm:size-16 items-center justify-center rounded-2xl bg-white text-primary shadow-[0_8px_20px_-8px_rgba(27,112,205,0.5)]">
                      <Icon className="size-7 sm:size-8" strokeWidth={1.9} />
                    </span>
                    <span className="absolute bottom-2 left-3 text-[11px] font-bold text-primary/50">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="lg:mt-3 text-[15px] sm:text-base lg:text-lg font-semibold text-section-title leading-snug">
                    {title}
                  </h3>
                  <p className="mt-0.5 lg:mt-1 text-[13px] sm:text-sm leading-snug lg:leading-relaxed text-gray-500">
                    {description}
                  </p>
                  <p className="mt-1.5 lg:mt-2.5 inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wide text-primary">
                    <TagIcon size={12} strokeWidth={2.5} aria-hidden="true" />
                    {tag}
                  </p>
                  </div>
                </motion.div>
              </motion.li>
            ),
          )}
        </ol>
      </motion.div>
    </section>
  );
}
