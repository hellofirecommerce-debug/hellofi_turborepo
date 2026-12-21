"use client";
// The logged-in customer, provided by ProfileShell to every /profile page.
import { createContext, useContext } from "react";
import type { ProfileUser } from "../../../../lib/types/profile.types";

interface ProfileContextValue {
  user: ProfileUser;
  refetchUser: () => Promise<unknown>;
}

export const ProfileContext = createContext<ProfileContextValue | null>(null);

export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error("useProfile must be used inside ProfileShell");
  return value;
}
