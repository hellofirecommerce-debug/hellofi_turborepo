import { MapPin, Package, Settings, Truck } from "lucide-react";

// `short` is used in the phone tabs
export const PROFILE_NAV = [
  { label: "My Orders", short: "Orders", href: "/profile/orders", icon: Package },
  {
    label: "My Sell Requests",
    short: "Sell Requests",
    href: "/profile/sell-requests",
    icon: Truck,
  },
  {
    label: "Saved Addresses",
    short: "Addresses",
    href: "/profile/addresses",
    icon: MapPin,
  },
  {
    label: "Account Settings",
    short: "Settings",
    href: "/profile/settings",
    icon: Settings,
  },
];
