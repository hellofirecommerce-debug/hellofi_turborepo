"use client";

import { motion } from "motion/react";
import { MapPin } from "lucide-react";

const CITIES = [
  { name: "Bangalore", stat: "7K+ Active Customer" },
  { name: "Agartala", stat: "2K+ Satisfied Customers" },
  { name: "Hyderabad", stat: "4K+ Pickups Completed" },
  { name: "Mysore", stat: "2+ Devices Sold/hour" },
  { name: "Odisha", stat: "50+ Pickups Every Day" },
  { name: "Mumbai", stat: "3K+ Satisfied Sellers" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function CitiesSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        className="rounded-3xl border border-blue-100 bg-linear-to-b from-primary-surface to-white px-5 py-7 sm:px-8 sm:py-9"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wide text-primary">
          <MapPin size={13} strokeWidth={2.5} aria-hidden="true" />
          Doorstep Pickup
        </span>

        <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-section-title leading-tight">
          We Pickup In <span className="text-primary">These Cities</span>
        </h2>

        <ul className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
          {CITIES.map((city, i) => (
            <motion.li
              key={city.name}
              className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white py-2 pl-3 pr-4 shadow-[0_2px_8px_rgba(27,112,205,0.08)] transition-colors hover:border-primary"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
            >
              <MapPin
                size={15}
                strokeWidth={2.25}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-section-title">
                {city.name}
              </span>
              <span className="text-xs text-gray-500">· {city.stat}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
