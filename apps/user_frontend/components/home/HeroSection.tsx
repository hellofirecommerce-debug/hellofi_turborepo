"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@repo/ui";
import { HeroImages } from "./HeroImages";
import { TrustBadges } from "./TrustBadges";

/** h1: written in the admin panel (SEO) */
export function HeroSection({ h1 }: { h1?: string }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 lg:pt-16 lg:pb-10">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
        {/* Right — Hero images */}
        <motion.div
          className="order-1 lg:order-2"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroImages />
        </motion.div>

        {/* Left — Text content */}
        <motion.div
          className="order-2 lg:order-1 flex-1 max-w-lg flex flex-col lg:items-start lg:text-left"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Tagline pill = the H1 of the page */}
          <motion.h1
            className="w-fit max-w-full self-start mb-5 rounded-full border border-hero-pill-border bg-hero-pill-bg px-4 py-1.5 sm:px-5 sm:py-2 lg:px-4 xl:px-5 text-center text-[13px] sm:text-sm lg:text-[13px] xl:text-base font-semibold leading-snug text-hero-pill-text shadow-[0_4px_14px_rgba(91,63,214,0.12)]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            {h1 ?? "#1 Platform to Buy & Sell Preowned Gadgets"}
          </motion.h1>

          <motion.p
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1a1a2e] leading-tight mb-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            Buy. Sell.
            <br />
            Exchange.
          </motion.p>

          <motion.p
            className="text-sm sm:text-base text-gray-500 leading-relaxed mb-8"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            India's Most Trusted Platform for Buying & Selling Pre-Owned
            Electronics. Get the Best Value for Your Old Devices and Shop
            Premium Pre-Owned Gadgets at Unbeatable Prices Tested, Warranty
            Assured, and Available with Easy EMI Options.
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 mb-6 w-full"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <Button
              asChild
              variant="default"
              size="lg"
              className="h-12 w-full rounded-full bg-primary-light px-6 text-[15px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(39,126,255,0.65)] transition-all hover:-translate-y-0.5 hover:bg-primary-light-hover hover:shadow-[0_14px_28px_-8px_rgba(39,126,255,0.75)] active:translate-y-0"
            >
              <Link href="/buy">Buy Preowned Gadgets</Link>
            </Button>
            <Button
              asChild
              variant="default"
              size="lg"
              className="h-12 w-full rounded-full bg-primary px-6 text-[15px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(27,112,205,0.65)] transition-all hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_14px_28px_-8px_rgba(27,112,205,0.75)] active:translate-y-0"
            >
              <Link href="/sell">Sell Old Gadgets</Link>
            </Button>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
          >
            <TrustBadges />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
