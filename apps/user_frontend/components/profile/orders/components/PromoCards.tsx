import Link from "next/link";
import { Leaf, Smartphone } from "lucide-react";

export function PromoCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="relative overflow-hidden rounded-xl bg-[#DAE2FF] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-sell-blue">
          Recommended
        </p>
        <p className="mt-1 max-w-[13rem] text-lg font-medium leading-snug text-hf-title">
          Upgrade to a certified pre-owned phone
        </p>
        <Link
          href="/buy-used-mobile-phones"
          className="mt-4 inline-block rounded-full bg-[#0B1C30] px-5 py-2 text-xs font-semibold text-white"
        >
          Explore Phones
        </Link>
        <Smartphone
          aria-hidden
          size={84}
          className="absolute -right-2 bottom-2 text-[#B2C5FF]"
        />
      </div>
      <div className="relative overflow-hidden rounded-xl bg-[#6FFBBE] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#00714D]">
          Recycle &amp; earn
        </p>
        <p className="mt-1 max-w-[13rem] text-lg font-medium leading-snug text-[#005236]">
          Get a price for your old laptop
        </p>
        <Link
          href="/sell-old-laptop"
          className="mt-4 inline-block rounded-full bg-[#006C49] px-5 py-2 text-xs font-semibold text-white"
        >
          Get Estimate
        </Link>
        <Leaf
          aria-hidden
          size={84}
          className="absolute -right-2 bottom-2 text-[#4EDEA3]"
        />
      </div>
    </div>
  );
}
