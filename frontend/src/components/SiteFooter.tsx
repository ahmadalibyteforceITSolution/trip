import Link from "next/link";
import { ShieldCheck, Users } from "lucide-react";

export function SiteFooter() {
  return (
    <>
      {/* Agency Follow-Up notice bar */}
      <section className="w-full bg-[#E4EFFA]/85 border-t border-[#C9DDF0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="max-w-3xl">
            <p className="tecture-tag text-[#155A9C]">
              Agency Follow-Up &middot; Outside the Website
            </p>
            <p className="text-sm text-[#0A1D37] mt-1 leading-relaxed">
              After saving your enquiry, you can share your reference via WhatsApp — or simply close the page. Our agency team confirms availability, takes payment, and fulfils every booking directly.
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E6785] shrink-0">
            Storefronts &middot; V3.0
          </p>
        </div>
      </section>

      {/* Multi-column Coastal Editorial Footer */}
      <footer className="relative overflow-hidden bg-[#F2F7FC] border-t border-[#C9DDF0] text-[#4E6785]">
        {/* Subtle oversized watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-8 left-1/2 -translate-x-1/2 font-display text-[110px] sm:text-[170px] lg:text-[220px] leading-none tracking-tight text-[#0A1D37]/[0.03] whitespace-nowrap"
        >
          TripJodo
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Col 1: Brand */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <Link href="/" className="inline-block">
                  <p className="font-display text-3xl text-[#0A1D37] tracking-tight leading-none">
                    Trip<span className="text-[#1E74C6]">Jodo</span>
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#4E6785] mt-1.5">
                    Curated Creator Storefronts &amp; Agency Desk
                  </p>
                </Link>
              </div>
              <p className="text-sm leading-relaxed text-[#4E6785] max-w-sm">
                One responsive travel website connecting local creators, travellers and families, and a dedicated travel agency workspace on one shared database.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#C9DDF0] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#155A9C]">
                  <Users className="w-3 h-3" /> Referral Tracked
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#C9DDF0] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#155A9C]">
                  <ShieldCheck className="w-3 h-3" /> Consent Validated
                </span>
              </div>
            </div>

            {/* Col 2: Storefronts */}
            <div className="lg:col-span-2 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A1D37]">
                Storefronts
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="hover:text-[#155A9C] transition-colors">
                    All Storefronts
                  </Link>
                </li>
                <li>
                  <Link href="/c/maya-patel" className="hover:text-[#155A9C] transition-colors">
                    Maya Patel
                  </Link>
                </li>
                <li>
                  <Link href="/c/sam-brooks" className="hover:text-[#155A9C] transition-colors">
                    Sam Brooks
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Curated Trips */}
            <div className="lg:col-span-3 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A1D37]">
                Curated Trips
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/c/maya-patel/amalfi-coast-family-escape"
                    className="hover:text-[#155A9C] transition-colors"
                  >
                    Amalfi Coast Family Escape
                  </Link>
                </li>
                <li>
                  <Link
                    href="/c/maya-patel/crete-sun-and-villas"
                    className="hover:text-[#155A9C] transition-colors"
                  >
                    Crete Sun &amp; Private Villas
                  </Link>
                </li>
                <li>
                  <Link
                    href="/c/sam-brooks/kyoto-heritage-adventure"
                    className="hover:text-[#155A9C] transition-colors"
                  >
                    Kyoto Heritage &amp; Ryokan Retreat
                  </Link>
                </li>
                <li>
                  <Link
                    href="/c/maya-patel/marrakech-atlas-retreat"
                    className="hover:text-[#155A9C] transition-colors"
                  >
                    Marrakech Riad &amp; Atlas Retreat
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Agency Desk */}
            <div className="lg:col-span-3 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A1D37]">
                Agency Desk
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/agency" className="hover:text-[#155A9C] transition-colors">
                    Agency Workspace
                  </Link>
                </li>
                <li>
                  <Link href="/agency/login" className="hover:text-[#155A9C] transition-colors">
                    Staff Sign-In
                  </Link>
                </li>
                <li className="text-xs text-[#4E6785] pt-1 leading-relaxed">
                  WhatsApp follow-up, availability checks, payments, and creator commission settlement happen outside the website using exported CSV sales logs.
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#C9DDF0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4E6785]">
            <span>&copy; {new Date().getFullYear()} TripJodo Platform Architecture. All rights reserved.</span>
            <span>One Responsive Website &middot; Shared Catalogue &amp; Referral Tracking</span>
          </div>
        </div>
      </footer>
    </>
  );
}
