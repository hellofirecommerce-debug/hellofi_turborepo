import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Navbar } from "../components/layout/Navbar";
import { BottomNav } from "../components/layout/BottomNav";
import { Footer } from "../components/layout/Footer";
import { SnapmintLoader } from "../components/layout/SnapmintLoader";
import Providers from "./providers";
import { IS_LIVE_SITE, SITE_URL } from "../lib/seo/site";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // the test site stays hidden from Google
  robots: IS_LIVE_SITE ? undefined : { index: false, follow: false },
  title: "HelloFi — Buy. Sell. Exchange.",
  description:
    "India's Most Trusted Platform for Buying & Selling Pre-Owned Electronics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <body className="font-[family-name:var(--font-poppins)] bg-white text-[#1a1a2e] antialiased">
        {/* Providers wrap the whole page so the header (cart badge) can use Apollo too */}
        <Providers>
          <Navbar />
          <main className="pt-20">{children}</main>
          <BottomNav />
          <Footer />
          <SnapmintLoader />
        </Providers>
      </body>
    </html>
  );
}
