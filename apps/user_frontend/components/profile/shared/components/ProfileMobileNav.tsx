"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PROFILE_NAV } from "../nav";

/** the same menu as a row of tabs on phones and tablets */
export function ProfileMobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="My account"
      className="sticky top-20 z-30 flex border-b border-[#E1E8F5] bg-white lg:hidden"
    >
      {PROFILE_NAV.map(({ label, href, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-1 border-b-2 px-1 py-2.5 text-center text-[11px] font-semibold ${
              active
                ? "border-sell-blue text-sell-blue"
                : "border-transparent text-gray-500"
            }`}
          >
            <Icon size={18} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
