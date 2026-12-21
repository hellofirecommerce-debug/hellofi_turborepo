"use client";

import Link from "next/link";
import { Button } from "@repo/ui";
import { useState, useEffect } from "react";
import { CircleUser, Menu, X } from "lucide-react";
import { DesktopNav } from "./DesktopNav";
import { MobileNav } from "./MobileNav";
import { CartLink } from "./CartLink";
import { AuthModal } from "../auth/AuthModal";
import { useAuthCheck } from "../auth/hooks/useAuthCheck";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const { isLoggedIn, user, refetch } = useAuthCheck();

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-9 h-9 bg-[#4F46E5] rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">H</span>
            </div>
            <span className="font-extrabold text-[#1a1a2e] text-xl tracking-tight">
              HELLOFI
            </span>
          </Link>

          <DesktopNav />

          <div className="flex items-center gap-2">
            <CartLink />

            <div className="hidden lg:block">
              {isLoggedIn ? (
                <Link
                  href="/profile/orders"
                  className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-[#1a1a2e] transition hover:bg-gray-100"
                >
                  <CircleUser size={20} />
                  <span className="max-w-28 truncate">{user.fName}</span>
                </Link>
              ) : (
                <Button
                  variant="default"
                  size="md"
                  className="rounded-full bg-black text-white hover:bg-primary-light-hover w-full cursor-pointer"
                  onClick={() => setAuthOpen(true)}
                >
                  LOGIN / SIGNUP
                </Button>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <MobileNav
          isLoggedIn={isLoggedIn}
          onLogin={() => {
            setMobileOpen(false);
            setAuthOpen(true);
          }}
          onClose={() => setMobileOpen(false)}
        />
      )}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => refetch()}
      />
    </header>
  );
}
