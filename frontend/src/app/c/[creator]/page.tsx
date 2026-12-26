import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Compass, MapPin, Sparkles } from "lucide-react";
import { fetchCreatorStorefront } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ShareFamilyBar } from "@/components/ShareFamilyBar";

export const dynamic = "force-dynamic";

export default async function CreatorStorefrontPage({
  params,
}: {
  params: Promise<{ creator: string }>;
}) {
  const { creator: creatorSlug } = await params;
  const data = await fetchCreatorStorefront(creatorSlug);
  if (!data) notFound();

  const { creator, featuredPick, alternativePicks } = data;

  return (
    <div className="w-full">
      {/* Deep Navy Creator Hero */}
      <section className="relative bg-[#0A1D37] text-[#F2F7FC] border-b border-[#C9DDF0]/18">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9BB5D1] hover:text-[#8FD3FE] mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Storefronts
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8FD3FE]/15 border border-[#8FD3FE]/35 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8FD3FE]">
                  <Sparkles className="w-3 h-3" /> Local Creator Storefront
                </span>
                <span className="rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2F7FC]">
                  {creator.referralCode}
                </span>
              </div>

              <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.12]">
                <span>{creator.name}</span>{" "}
                <span className="block text-gradient-gold text-3xl sm:text-4xl mt-1">
                  {creator.handle} &middot; {creator.location}
                </span>
              </h1>
              <p className="text-base text-[#F2F7FC]/85 max-w-2xl leading-relaxed">
                {creator.bio}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#122B4D] border border-[#C9DDF0]/22 p-6 sm:p-7 space-y-2.5">
                <p className="tecture-tag text-[#8FD3FE]">Personal Note</p>
                <p className="font-display text-lg text-[#F2F7FC] leading-relaxed italic">
                  &ldquo;{creator.personalNote}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Storefront Sharing Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <ShareFamilyBar
          title={`${creator.name}'s Curated Holiday Picks`}
          creatorName={creator.name}
          description="Forward this storefront link to family or friends — every enquiry keeps this creator's referral ID attached."
        />
      </div>

      {/* Featured Trip */}
      {featuredPick && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="mb-8">
            <p className="tecture-tag text-[#155A9C]">Signature Selection &middot; Pick 1 of 3</p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#0A1D37] mt-1">
              Featured Trip
            </h2>
          </div>

          <div className="tecture-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 relative min-h-[320px] bg-[#0A1D37]">
              <img
                src={featuredPick.package.heroImageUrl}
                alt={featuredPick.package.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-[#8FD3FE] text-[#0A1D37] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                  Featured Recommendation
                </span>
                <h3 className="font-display text-3xl text-[#0A1D37] leading-tight">
                  {featuredPick.package.title}
                </h3>
                <div className="flex flex-wrap gap-4 text-xs text-[#4E6785]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1E74C6]" />
                    {featuredPick.package.destination}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1E74C6]" />
                    {featuredPick.package.durationDays} nights
                  </span>
                </div>
                <p className="text-sm text-[#4E6785] leading-relaxed">
                  {featuredPick.package.summary}
                </p>
                {featuredPick.creatorNote && (
                  <blockquote className="border-l-2 border-[#1E74C6] pl-4 text-sm italic text-[#0A1D37]/85">
                    &ldquo;{featuredPick.creatorNote}&rdquo;
                  </blockquote>
                )}
              </div>

              <div className="pt-5 border-t border-[#C9DDF0] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4E6785]">
                    Guide Price From
                  </p>
                  <p className="font-display text-3xl text-[#0A1D37]">
                    {formatCurrency(
                      featuredPick.package.pricePerPerson,
                      featuredPick.package.currency
                    )}{" "}
                    <span className="font-sans text-xs text-[#4E6785]">/ person</span>
                  </p>
                </div>
                <Link
                  href={`/c/${creator.slug}/${featuredPick.package.slug}`}
                  className="tecture-btn-gold px-6 py-3.5 inline-flex items-center gap-2"
                >
                  View Package <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Two Alternative Picks */}
      {alternativePicks.length > 0 && (
        <section className="w-full bg-[#E4EFFA]/75 border-y border-[#C9DDF0] py-16">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="tecture-tag text-[#155A9C]">Curated Options &middot; Picks 2 &amp; 3</p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#0A1D37] mt-1">
                Two Thoughtful Alternatives
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {alternativePicks.map((pick, idx) => (
                <div key={pick.id} className="tecture-card overflow-hidden flex flex-col">
                  <div className="relative h-60 bg-[#0A1D37]">
                    <img
                      src={pick.package.heroImageUrl}
                      alt={pick.package.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-[#0A1D37]/85 text-[#8FD3FE] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                      Alternative {idx + 1}
                    </span>
                  </div>
                  <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#155A9C]">
                        {pick.package.destination} &middot; {pick.package.durationDays} nights
                      </p>
                      <h3 className="font-display text-2xl text-[#0A1D37]">
                        {pick.package.title}
                      </h3>
                      <p className="text-sm text-[#4E6785]">{pick.package.summary}</p>
                      {pick.creatorNote && (
                        <blockquote className="border-l-2 border-[#1E74C6] pl-3.5 text-sm italic text-[#0A1D37]/85">
                          &ldquo;{pick.creatorNote}&rdquo;
                        </blockquote>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#C9DDF0] flex items-center justify-between gap-3">
                      <span className="font-display text-2xl text-[#0A1D37]">
                        {formatCurrency(pick.package.pricePerPerson, pick.package.currency)}{" "}
                        <span className="font-sans text-xs text-[#4E6785]">pp</span>
                      </span>
                      <Link
                        href={`/c/${creator.slug}/${pick.package.slug}`}
                        className="tecture-btn-outline px-5 py-2.5 inline-flex items-center gap-2"
                      >
                        Explore Trip <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Personal Notes & Trip Suggestions Callout */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="rounded-2xl bg-[#123962] text-[#F2F7FC] p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 border border-[#C9DDF0]/20">
          <div className="w-12 h-12 rounded-full bg-[#8FD3FE] text-[#0A1D37] flex items-center justify-center shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="tecture-tag text-[#8FD3FE]">Personal Notes &amp; Trip Suggestions</p>
            <h3 className="font-display text-2xl font-normal">
              Want something tailored beyond these three picks?
            </h3>
            <p className="text-sm text-[#F2F7FC]/80">
              Use the shared enquiry form below to request a quote, change one thing on any itinerary, or ask {creator.name}&rsquo;s partner agency to suggest a custom trip for your family.
            </p>
          </div>
        </div>
      </section>

      {/* Shared Enquiry Form */}
      <section id="enquiry" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-16">
        <EnquiryForm
          creatorSlug={creator.slug}
          creatorName={creator.name}
          referralCode={creator.referralCode}
          defaultType="SUGGEST_TRIP"
        />
      </section>
    </div>
  );
}
