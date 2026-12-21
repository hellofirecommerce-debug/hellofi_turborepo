"use client";
// Frame of every /profile page: login check, menu, page content.
import { useState } from "react";
import { Lock } from "lucide-react";
import { useAuthCheck } from "../../../auth/hooks/useAuthCheck";
import { AuthModal } from "../../../auth/AuthModal";
import { ProfileContext } from "../hooks/useProfile";
import { ProfileSidebar } from "./ProfileSidebar";
import { ProfileMobileNav } from "./ProfileMobileNav";
import { ListSkeleton } from "./ListSkeleton";

export function ProfileShell({ children }: { children: React.ReactNode }) {
  const [authOpen, setAuthOpen] = useState(false);
  const { user, loading, refetch } = useAuthCheck();

  if (user) {
    return (
      <ProfileContext.Provider value={{ user, refetchUser: refetch }}>
        <div className="min-h-dvh bg-[#F9F9FF] lg:flex">
          <ProfileSidebar />
          <ProfileMobileNav />
          <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            {children}
          </div>
        </div>
      </ProfileContext.Provider>
    );
  }

  return (
    <div className="min-h-[70dvh] bg-[#F9F9FF] px-4 py-10">
      {loading ? (
        <div className="mx-auto max-w-4xl">
          <ListSkeleton />
        </div>
      ) : (
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-card-border bg-white p-8 text-center">
          <Lock size={26} className="text-sell-blue" />
          <h1 className="mt-4 text-lg font-bold text-hf-title">
            Log in to view your account
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            See your orders, sell requests and saved addresses.
          </p>
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="mt-5 cursor-pointer rounded-xl bg-sell-blue px-8 py-3 text-sm font-bold text-white"
          >
            Login / Sign up
          </button>
        </div>
      )}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
