"use client";

import { useRequireAuth } from "../../lib/hooks/useAdminAuth";
import { useTrackPath } from "../../lib/hooks/useListState";
import AppHeader from "../../components/header/AppHeader";
import AppSidebar from "../../components/layout/AppSidebar";
import Backdrop from "../../components/ui/Backdrop";
import { useSidebar } from "../../context/SidebarContext";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { canAccessPath } from "../../lib/access";

function NoAccess() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-20 text-center">
      <ShieldAlert size={40} className="text-gray-300" />
      <h1 className="mt-4 text-lg font-semibold text-gray-900">
        You don&apos;t have access to this page
      </h1>
      <p className="mt-1 max-w-md text-sm text-gray-500">
        Ask a super admin to give you access if you need it.
      </p>
      <Link
        href="/home"
        className="mt-6 inline-flex h-9 items-center rounded-md bg-[rgb(33,76,123)] px-4 text-sm text-white hover:bg-[rgb(28,64,104)]"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}

function DashboardContent({
  children,
  admin,
}: {
  children: React.ReactNode;
  admin?: {
    fName: string;
    lName?: string | null;
    email?: string | null;
    username?: string | null;
  } | null;
}) {
  const { isExpanded, isHovered } = useSidebar();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const isVisible = isExpanded || isHovered;

  return (
    <motion.div
      className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden bg-gray-50"
      animate={{ marginLeft: isMobile ? 0 : isVisible ? 290 : 90 }}
      initial={false}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      <AppHeader admin={admin} />
      <main className="flex-1 p-3 lg:p-6 bg-gray-50">
        <div className="mx-auto w-full max-w-[1600px]">{children}</div>
      </main>
    </motion.div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { admin } = useRequireAuth(); // ← get admin here
  const pathname = usePathname();
  useTrackPath();
  // until the admin is loaded nothing is shown (layout redirects if logged out)
  const allowed = !!admin && canAccessPath(admin, pathname);

  return (
    <div className="flex h-screen ">
      <AppSidebar />
      <Backdrop />
      <DashboardContent admin={admin}>
        {!admin ? null : allowed ? children : <NoAccess />}
      </DashboardContent>
    </div>
  );
}
