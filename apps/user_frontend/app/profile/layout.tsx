import type { Metadata } from "next";
import { ProfileShell } from "../../components/profile/shared/components/ProfileShell";

export const metadata: Metadata = {
  title: "My Account | HelloFi",
  robots: { index: false }, // personal pages — keep out of search results
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProfileShell>{children}</ProfileShell>;
}
