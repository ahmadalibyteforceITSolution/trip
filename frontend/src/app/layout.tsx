import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Libre_Caslon_Text } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo",
});

const libreCaslon = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre-caslon",
});

export const metadata: Metadata = {
  title: "TripJodo — Curated Creator Travel Storefronts",
  description:
    "Coastal-blue curated family & group holiday storefronts powered by local travel creators and dedicated agency follow-up.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${libreCaslon.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen flex flex-col bg-[#F2F7FC] text-[#0A1D37] antialiased selection:bg-[#8FD3FE] selection:text-[#0A1D37]"
        suppressHydrationWarning
      >
        <SiteHeader />
        <main className="flex-1 w-full pt-20">{children}</main>

        {/* Agency Follow-Up notice bar */}
        <section className="w-full bg-[#E4EFFA]/80 border-t border-[#C9DDF0]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <p className="tecture-tag text-[#155A9C]">
                Agency Follow-Up &middot; Outside the Website
              </p>
              <p className="text-sm text-[#0A1D37] mt-1">
                After saving your enquiry, you can share your reference via WhatsApp — or simply close the page. Our agency team confirms availability, takes payment, and fulfils every booking directly.
              </p>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E6785] shrink-0">
              Storefronts &middot; V3.0
            </p>
          </div>
        </section>

        <footer className="relative overflow-hidden bg-[#F2F7FC] border-t border-[#C9DDF0] text-[#4E6785]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="font-display text-2xl text-[#0A1D37] tracking-tight">
                Trip<span className="text-[#1E74C6]">Jodo</span>
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#4E6785] mt-1">
                Curated Creator Storefronts &amp; Agency Desk
              </p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.14em]">
              <Link href="/" className="hover:text-[#0A1D37] transition-colors">
                Storefronts
              </Link>
              <Link href="/c/maya-patel" className="hover:text-[#0A1D37] transition-colors">
                Maya Patel
              </Link>
              <Link href="/c/sam-brooks" className="hover:text-[#0A1D37] transition-colors">
                Sam Brooks
              </Link>
              <Link href="/agency" className="hover:text-[#0A1D37] transition-colors">
                Agency Workspace
              </Link>
            </div>
          </div>
          <div className="border-t border-[#C9DDF0]/70">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4E6785]">
              <span>&copy; {new Date().getFullYear()} TripJodo Platform Architecture.</span>
              <span>One Responsive Website &middot; Shared Catalogue &amp; Referral Tracking</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
