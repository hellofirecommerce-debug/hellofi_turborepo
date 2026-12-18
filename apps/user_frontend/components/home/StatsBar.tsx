"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useInView,
} from "motion/react";
import {
  Globe,
  IndianRupee,
  Repeat,
  Smartphone,
  Star,
  type LucideIcon,
} from "lucide-react";

interface Stat {
  count: number;
  prefix?: string;
  suffix: string;
  label: string;
  note: string;
  icon: LucideIcon;
  iconClass: string;
}

const STATS: Stat[] = [
  {
    count: 20,
    suffix: "K+",
    label: "Devices Sold",
    note: "Successfully",
    icon: Smartphone,
    iconClass: "bg-blue-100 text-blue-600",
  },
  {
    count: 10,
    prefix: "₹",
    suffix: "Cr+",
    label: "Paid to Customers",
    note: "Total payments",
    icon: IndianRupee,
    iconClass: "bg-green-100 text-green-600",
  },
  {
    count: 30,
    suffix: "K+",
    label: "Website Visitors",
    note: "Every month",
    icon: Globe,
    iconClass: "bg-purple-100 text-purple-600",
  },
  {
    count: 50,
    suffix: "%+",
    label: "Customers Choose Us Again",
    note: "Repeat customers",
    icon: Repeat,
    iconClass: "bg-orange-100 text-orange-600",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

function CountUp({
  count,
  prefix = "",
  suffix,
}: Pick<Stat, "count" | "prefix" | "suffix">) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const value = useMotionValue(0);
  const text = useTransform(
    value,
    (latest) => `${prefix}${Math.round(latest)}${suffix}`,
  );

  useEffect(() => {
    if (!inView) return;
    const controls = animate(value, count, { duration: 1.6, ease: EASE });
    return () => controls.stop();
  }, [inView, count, value]);

  return (
    <>
      <motion.span ref={ref} aria-hidden="true">
        {text}
      </motion.span>
      <span className="sr-only">{`${prefix}${count}${suffix}`}</span>
    </>
  );
}

export function StatsBar() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <motion.div
        className="rounded-3xl border border-blue-100 bg-linear-to-b from-primary-surface to-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wide text-primary">
              <Star size={13} className="fill-current" aria-hidden="true" />
              Trusted by thousands
            </span>
            <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-section-title leading-tight">
              One Promise: <span className="text-primary">Trust</span>
            </h2>
            <p className="mt-2 max-w-md text-sm sm:text-base text-gray-500">
              Numbers tell our story, but your trust defines our success.
            </p>
          </div>

          {/* Google rating */}
          <div className="rounded-2xl border border-card-border bg-white px-5 py-4 shadow-[0_2px_8px_rgba(27,112,205,0.08)] lg:min-w-72">
            <p className="flex items-center gap-2 text-2xl font-bold text-section-title">
              <Star
                size={22}
                className="fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              4.9/5
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              Based on 760+ Google Reviews
              <GoogleIcon />
            </p>
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 lg:mt-7 lg:grid-cols-4 lg:gap-4">
          {STATS.map(({ icon: Icon, ...stat }, i) => (
            <motion.li
              key={stat.label}
              className="flex flex-col items-center rounded-2xl border border-card-border bg-white px-3 py-5 text-center shadow-[0_2px_8px_rgba(27,112,205,0.08)]"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: EASE }}
            >
              <span
                className={`grid size-12 place-items-center rounded-full ${stat.iconClass}`}
              >
                <Icon size={22} aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl sm:text-3xl font-bold tabular-nums text-section-title">
                <CountUp
                  count={stat.count}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-section-title">
                {stat.label}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">{stat.note}</p>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
