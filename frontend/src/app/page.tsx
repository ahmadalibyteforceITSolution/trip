import Link from "next/link";
import { ArrowRight, Compass, MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import { fetchStorefrontsHub } from "@/lib/api";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { creators, packages } = await fetchStorefrontsHub();

  return (
    <div className="w-full">
      {/* Deep Coastal Navy Hero */}
      <section className="relative w-full min-h-[580px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#0A1D37] text-[#F2F7FC] border-b border-[#C9DDF0]/20">
        <img
          src="https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1800&q=80"
          alt="Mediterranean coastal blue architecture"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="hero-scrim absolute inset-0" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#8FD3FE]/15 border border-[#8FD3FE]/35 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#8FD3FE]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8FD3FE]">
                TripJodo &middot; Storefronts V3.0 Architecture
              </span>
            </div>

            <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.12] text-[#F2F7FC]">
              <span className="block">Curated Travel</span>
              <span className="block text-gradient-gold">Creator Storefronts</span>
            </h1>

            <p className="text-base sm:text-lg text-[#F2F7FC]/85 max-w-xl leading-relaxed">
              One reusable storefront per local creator featuring one signature trip and two curated alternatives — backed by a dedicated agency desk for quotes, tailored tweaks, and booking follow-up.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#creator-storefronts"
                className="px-8 py-4 rounded-full bg-[#F2F7FC] hover:bg-[#8FD3FE] text-[#0A1D37] text-xs font-semibold uppercase tracking-[0.16em] transition-all shadow-lg inline-flex items-center gap-2"
              >
                Explore Storefronts <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/agency"
                className="tecture-btn-outline-light px-7 py-4 inline-flex items-center gap-2"
              >
                Agency Workspace
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#0A1D37]/88 backdrop-blur-xl border border-[#C9DDF0]/25 p-7 sm:p-8 space-y-5 shadow-2xl">
              <p className="tecture-tag text-[#8FD3FE]">Platform Flow</p>
              <div className="space-y-4">
                {[
                  {
                    step: "01",
                    title: "Creator Storefront",
                    desc: "One reusable /c/{creator} page with personal notes, 1 featured trip, and 2 alternatives.",
                  },
                  {
                    step: "02",
                    title: "Holiday Package Page",
                    desc: "External video showcase, price, dates, itinerary, inclusions, extras & family sharing.",
                  },
                  {
                    step: "03",
                    title: "Shared Enquiry Form",
                    desc: "Request a quote, change one thing, or suggest a trip — consent validated & saved with a reference ID.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-4 pb-4 border-b border-[#C9DDF0]/18 last:border-b-0 last:pb-0"
                  >
                    <span className="font-display text-2xl text-[#8FD3FE] shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-display text-lg text-[#F2F7FC]">{item.title}</h3>
                      <p className="text-xs text-[#9BB5D1] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Crisp White Strip */}
      <section className="w-full bg-white border-b border-[#C9DDF0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-center sm:justify-between gap-x-8 gap-y-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4E6785]">
          <span className="inline-flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#1E74C6]" /> Dedicated Node.js Backend API
          </span>
          <span className="inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1E74C6]" /> Referral ID Attribution
          </span>
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1E74C6]" /> Consent-Validated Enquiries
          </span>
        </div>
      </section>

      {/* Active Creator Storefronts */}
      <section id="creator-storefronts" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="tecture-tag text-[#155A9C]">Public Access &middot; /c/&#123;creator&#125;</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-[#0A1D37] mt-2">
              Local Creator Storefronts
            </h2>
          </div>
          <p className="text-sm text-[#4E6785] max-w-md">
            Each creator shares one clean storefront link across videos and WhatsApp — travellers can open, explore, or forward directly to family.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {creators.map((creator) => {
            const featured = creator.picks?.find((p) => p.slot === "FEATURED") ?? creator.picks?.[0];
            return (
              <div key={creator.id} className="tecture-card overflow-hidden flex flex-col">
                {featured?.package && (
                  <div className="relative h-64 w-full overflow-hidden bg-[#0A1D37]">
                    <img
                      src={featured.package.heroImageUrl}
                      alt={featured.package.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="hero-scrim absolute inset-0" />
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#8FD3FE] text-[#0A1D37] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                        {creator.referralCode}
                      </span>
                      <span className="rounded-full bg-[#0A1D37]/80 text-[#F2F7FC] border border-[#C9DDF0]/25 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
                        /c/{creator.slug}
                      </span>
                    </div>
                    <div className="absolute bottom-5 left-5 right-5 text-[#F2F7FC]">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#8FD3FE]">
                        Featured Pick &middot; {featured.package.destination}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl mt-1">
                        {featured.package.title}
                      </h3>
                    </div>
                  </div>
                )}

                <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-2xl text-[#0A1D37]">{creator.name}</h3>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#155A9C]">
                          {creator.handle} &middot; {creator.location}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#4E6785]">
                        {creator.picks?.length ?? 0} curated picks
                      </span>
                    </div>
                    <p className="text-sm text-[#4E6785] leading-relaxed">{creator.bio}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C9DDF0]">
                    <span className="text-xs text-[#4E6785]">
                      {featured?.package
                        ? `From ${formatCurrency(featured.package.pricePerPerson, featured.package.currency)} pp`
                        : "Personalised routes"}
                    </span>
                    <Link
                      href={`/c/${creator.slug}`}
                      className="tecture-btn-gold px-6 py-3 inline-flex items-center gap-2"
                    >
                      Open Storefront <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Soft Sea-Mist Band: Shared Catalogue */}
      <section className="w-full bg-[#E4EFFA]/75 border-y border-[#C9DDF0] py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <p className="tecture-tag text-[#155A9C]">Shared Database Catalogue</p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#0A1D37] mt-2">
              Published Holiday Packages
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packages.map((pkg) => {
              const targetCreator = creators[0]?.slug ?? "maya-patel";
              return (
                <Link
                  key={pkg.id}
                  href={`/c/${targetCreator}/${pkg.slug}`}
                  className="tecture-card overflow-hidden flex flex-col group"
                >
                  <div className="relative h-48 overflow-hidden bg-[#0A1D37]">
                    <img
                      src={pkg.heroImageUrl}
                      alt={pkg.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#155A9C]">
                        <MapPin className="w-3 h-3" /> {pkg.destination.split(",")[0]}
                      </p>
                      <h3 className="font-display text-xl text-[#0A1D37] mt-1 group-hover:text-[#155A9C] transition-colors">
                        {pkg.title}
                      </h3>
                    </div>
                    <div className="pt-3 border-t border-[#C9DDF0] flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#0A1D37]">
                        {formatCurrency(pkg.pricePerPerson, pkg.currency)} pp
                      </span>
                      <span className="text-[#4E6785]">{pkg.durationDays} nights</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deep Sapphire CTA Banner */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-2xl bg-[#123962] text-[#F2F7FC] p-10 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-2xl border border-[#C9DDF0]/18">
          <div className="space-y-3 max-w-2xl">
            <p className="tecture-tag text-[#8FD3FE]">Travel Agency &middot; Staff Sign-In</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal">
              Manage Packages, Picks &amp; Sales Exports
            </h2>
            <p className="text-sm sm:text-base text-[#F2F7FC]/85">
              Sign in to the protected Agency Workspace to edit packages and video links, assign each creator&rsquo;s featured trip and two alternatives, review enquiries, log bookings, and download CSV commission reports.
            </p>
          </div>
          <Link
            href="/agency"
            className="tecture-btn-gold px-8 py-4 inline-flex items-center justify-center gap-2 shrink-0"
          >
            Enter Agency Workspace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
