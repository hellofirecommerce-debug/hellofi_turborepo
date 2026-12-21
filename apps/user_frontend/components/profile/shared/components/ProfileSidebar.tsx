"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { PROFILE_NAV } from "../nav";
import { useProfile } from "../hooks/useProfile";
import { useLogout } from "../hooks/useLogout";

/** left menu on desktop */
export function ProfileSidebar() {
  const pathname = usePathname();
  const { user } = useProfile();
  const { logout, loggingOut } = useLogout();

  return (
    <aside className="sticky top-20 hidden h-[calc(100dvh-5rem)] w-64 shrink-0 flex-col self-start border-r border-[#E1E8F5] bg-[#F0F4FF] px-4 py-8 lg:flex">
      <div className="flex items-center gap-3 px-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sell-blue text-sm font-bold uppercase text-white">
          {user.fName.charAt(0)}
          {user.lName.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-hf-title">
            {user.fName} {user.lName}
          </p>
          <p className="truncate text-xs text-gray-500">
            {user.email || `+91 ${user.contact}`}
          </p>
        </div>
      </div>

      <nav aria-label="My account" className="mt-8 flex flex-col gap-1.5">
        {PROFILE_NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3.5 rounded-md border-r-4 px-4 py-3 text-sm font-medium transition ${
                active
                  ? "border-sell-blue bg-[#DAE5F7] text-sell-blue"
                  : "border-transparent text-gray-600 hover:bg-[#E4ECFA]"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="mt-auto flex cursor-pointer items-center gap-3.5 border-t border-[#DCE4F2] px-4 pt-5 text-sm font-medium text-gray-600 hover:text-red-600 disabled:opacity-50"
      >
        <LogOut size={18} />
        {loggingOut ? "Logging out…" : "Logout"}
      </button>
    </aside>
  );
}
