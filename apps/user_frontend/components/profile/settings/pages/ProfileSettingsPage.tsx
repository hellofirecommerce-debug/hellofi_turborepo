"use client";
// /profile/settings
import { LogOut } from "lucide-react";
import { useLogout } from "../../shared/hooks/useLogout";
import { AddressBook } from "../../addresses/components/AddressBook";
import { PersonalInfoCard } from "../components/PersonalInfoCard";

export function ProfileSettingsPage() {
  const { logout, loggingOut } = useLogout();
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-hf-title">Profile Settings</h1>
      <PersonalInfoCard />
      <AddressBook
        heading={
          <h2 className="text-xl font-semibold text-hf-title">Address Book</h2>
        }
      />
      {/* desktop has Logout in the side menu */}
      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-200 bg-white py-3 text-sm font-semibold text-red-600 disabled:opacity-50 lg:hidden"
      >
        <LogOut size={16} /> {loggingOut ? "Logging out…" : "Logout"}
      </button>
    </div>
  );
}
