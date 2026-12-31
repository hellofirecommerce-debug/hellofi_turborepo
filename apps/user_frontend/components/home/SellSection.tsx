"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Smartphone,
  Laptop,
  Monitor,
  Tablet,
  Watch,
  Headphones,
  Grid3X3,
  ChevronRight,
} from "lucide-react";
import { Button } from "@repo/ui";
import { QuoteRequestModal } from "./QuoteRequestModal";

// Each card has its own soft gradient + matching icon tile and arrow
// (full class strings so Tailwind can see them)
const CATEGORIES = [
  {
    label: "Mobiles",
    icon: Smartphone,
    href: "/sell-old-mobile-phone",
    card: "from-emerald-50 to-white border-emerald-100 hover:border-emerald-300",
    tile: "bg-emerald-100 text-emerald-600",
    arrow: "bg-emerald-600",
  },
  {
    label: "Laptops",
    icon: Laptop,
    href: "/sell-old-laptop",
    card: "from-blue-50 to-white border-blue-100 hover:border-blue-300",
    tile: "bg-blue-100 text-blue-600",
    arrow: "bg-blue-600",
  },
  {
    label: "MacBook",
    icon: Monitor,
    href: "/sell-old-laptop/apple",
    card: "from-violet-50 to-white border-violet-100 hover:border-violet-300",
    tile: "bg-violet-100 text-violet-600",
    arrow: "bg-violet-600",
  },
  {
    label: "Tablets",
    icon: Tablet,
    href: "/sell-old-tablet",
    card: "from-amber-50 to-white border-amber-100 hover:border-amber-300",
    tile: "bg-amber-100 text-amber-600",
    arrow: "bg-amber-500",
  },
  {
    label: "Smartwatches",
    icon: Watch,
    href: "/sell-old-smart-watch",
    card: "from-rose-50 to-white border-rose-100 hover:border-rose-300",
    tile: "bg-rose-100 text-rose-600",
    arrow: "bg-rose-500",
  },
  {
    label: "Other Gadgets",
    icon: Headphones,
    href: null, // no price list for these: opens the quote form
    card: "from-cyan-50 to-white border-cyan-100 hover:border-cyan-300",
    tile: "bg-cyan-100 text-cyan-700",
    arrow: "bg-cyan-600",
  },
];

export function SellSection() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const closeQuote = useCallback(() => setQuoteOpen(false), []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div className="flex-1">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-section-title leading-tight mb-3">
            What Are You Selling Today?
          </h2>
          <p className="text-[15px] sm:text-base lg:text-lg font-medium leading-relaxed text-gray-600 max-w-3xl">
            Get the Best Price for Your Old & Used Electronics with Same-Day
            Free Doorstep Pickup. No Hidden Charges, No Hassle, No Last Minute
            Negotiations and No Third Party Pickup Executives Just a Smooth,
            Transparent, and Trusted Experience.
          </p>
        </div>
        <div className="hidden lg:block flex-shrink-0">
          <Button
            asChild
            variant="default"
            size="lg"
            style={{ color: "#ffffff" }}
            className="rounded-full bg-primary hover:bg-primary-hover w-full"
          >
            <Link href="/sell-old-mobile-phone">START SELLING</Link>
          </Button>
        </div>
      </div>

      {/* 50-50 split */}
      <div className="flex flex-col lg:flex-row gap-6 lg:items-stretch">
        {/* Left — 50% */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase mb-4 flex items-center gap-2">
            <Grid3X3 size={16} className="text-primary" />
            Sell by Product
          </p>
          {/* 2 cols on mobile, 3 cols on sm+ */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 flex-1">
            {CATEGORIES.map(
              ({ label, icon: Icon, href, card, tile, arrow }, i) => {
                const className = `group relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border bg-linear-to-br px-3 py-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.15)] ${card}`;
                const content = (
                  <>
                    {/* small arrow, like the reference cards */}
                    <span
                      aria-hidden="true"
                      className={`absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full text-white shadow-sm transition-transform group-hover:translate-x-0.5 ${arrow}`}
                    >
                      <ChevronRight size={14} strokeWidth={2.75} />
                    </span>
                    <div
                      className={`flex size-12 items-center justify-center rounded-xl ${tile}`}
                    >
                      <Icon size={22} strokeWidth={2} />
                    </div>
                    <span className="text-[13px] sm:text-sm font-semibold text-section-title text-center leading-tight">
                      {label}
                    </span>
                  </>
                );
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      duration: 0.5,
                      delay: i * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -4 }}
                  >
                    {href ? (
                      <Link href={href} className={className}>
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setQuoteOpen(true)}
                        className={className}
                      >
                        {content}
                      </button>
                    )}
                  </motion.div>
                );
              },
            )}
          </div>
        </div>

        {/* Right — 50%, desktop only, matches left height */}
        <div className="hidden lg:flex gap-3 w-full lg:w-1/2">
          <motion.div
            className="flex-1 rounded-2xl overflow-hidden relative"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{
              duration: 0.6,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ scale: 1.02 }}
          >
            <Image
              src="/images/sell/sell-smartwatch.jpg"
              alt="Smartwatch"
              fill
              className="object-cover object-center"
            />
          </motion.div>
          <motion.div
            className="flex-1 rounded-2xl overflow-hidden relative"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{
              duration: 0.6,
              delay: 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ scale: 1.02 }}
          >
            <Image
              src="/images/sell/sell-earbuds.jpg"
              alt="Earbuds"
              fill
              className="object-cover object-center"
            />
          </motion.div>
        </div>
      </div>

      {/* Mobile start selling button */}
      <div className="lg:hidden mt-6">
        <Button
          asChild
          variant="default"
          size="lg"
          style={{ color: "#ffffff" }}
          className="rounded-full bg-primary hover:bg-primary-hover w-full"
        >
          <Link href="/sell-old-mobile-phone">Start Selling</Link>
        </Button>
      </div>

      <QuoteRequestModal isOpen={quoteOpen} onClose={closeQuote} />
    </section>
  );
}
