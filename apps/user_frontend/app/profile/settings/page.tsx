import type { Metadata } from "next";
import { ProfileSettingsPage } from "../../../components/profile/settings/pages/ProfileSettingsPage";

export const metadata: Metadata = { title: "Profile Settings | HelloFi" };

export default function Page() {
  return <ProfileSettingsPage />;
}
