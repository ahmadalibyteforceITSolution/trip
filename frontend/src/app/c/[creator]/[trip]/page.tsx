import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Check, MapPin, PlusCircle } from "lucide-react";
import { fetchPackagePage } from "@/lib/api";
import { formatCurrency, parseExtras, parseInclusions, parseItinerary } from "@/lib/format";
import { ExternalVideoPlayer } from "@/components/ExternalVideoPlayer";
import { ShareFamilyBar } from "@/components/ShareFamilyBar";
import { EnquiryForm } from "@/components/EnquiryForm";

export const dynamic = "force-dynamic";

export default async function HolidayPackagePage({
  params,
}: {
  params: Promise<{ creator: string; trip: string }>;
}) {
  const { creator: creatorSlug, trip: tripSlug } = await params;
  const data = await fetchPackagePage(creatorSlug, tripSlug);
  if (!data) notFound();

  const { creator, creatorNote, package: pkg } = data;
  const itinerary = parseItinerary(pkg.itineraryJson);
  const inclusions = parseInclusions(pkg.inclusionsJson);
  const extras = parseExtras(pkg.extrasJson);

  return (
    <div className="w-full">
      <section className="bg-[#0A1D37] text-[#F2F7FC] border-b border-[#C9DDF0]/18">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <Link
            href={`/c/${creator.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9BB5D1] hover:text-[#8FD3FE] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {creator.name}&rsquo;s Storefront
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[#8FD3FE] text-[#0A1D37] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                  {creator.referralCode}
                </span>
                <span className="rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {pkg.durationDays} Nights
                </span>
              </div>
              <h1 className="font-display font-normal text-3xl sm:text-5xl tracking-tight leading-[1.14]">
                {pkg.title}
              </h1>
              <div className="flex flex-wrap gap-5 text-sm text-[#9BB5D1]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#8FD3FE]" />
                  {pkg.destination}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#8FD3FE]" />
                  {pkg.availableDates}
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 lg:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8FD3FE]">
                Guide Price From
              </p>
              <p className="font-display text-4xl sm:text-5xl text-[#F2F7FC] mt-1">
                {formatCurrency(pkg.pricePerPerson, pkg.currency)}
              </p>
              <p className="text-xs text-[#9BB5D1]">per person &middot; agency confirms exact quote</p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <ExternalVideoPlayer
              videoUrl={pkg.videoUrl}
              title={pkg.title}
              posterUrl={pkg.heroImageUrl}
            />
            <ShareFamilyBar title={pkg.title} creatorName={creator.name} />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="tecture-card p-7 space-y-4">
              <p className="tecture-tag text-[#155A9C]">Trip Overview</p>
              <p className="text-sm sm:text-base text-[#0A1D37] leading-relaxed">{pkg.summary}</p>
              {creatorNote && (
                <div className="rounded-xl bg-[#E4EFFA]/70 border border-[#C9DDF0] p-4 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#155A9C]">
                    {creator.name}&rsquo;s Note
                  </p>
                  <p className="text-sm italic text-[#0A1D37]">&ldquo;{creatorNote}&rdquo;</p>
                </div>
              )}
              <a
                href="#package-enquiry"
                className="tecture-btn-gold w-full py-3.5 inline-flex items-center justify-center"
              >
                Request a Quote or Tweak This Trip
              </a>
            </div>

            <div className="tecture-card p-7 space-y-4">
              <p className="tecture-tag text-[#155A9C]">What&rsquo;s Included</p>
              <ul className="space-y-2.5">
                {inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#0A1D37]">
                    <Check className="w-4 h-4 text-[#1E74C6] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {extras.length > 0 && (
              <div className="tecture-card p-7 space-y-4 bg-[#E4EFFA]/45">
                <p className="tecture-tag text-[#155A9C]">Optional Extras</p>
                <ul className="space-y-2.5">
                  {extras.map((extra) => (
                    <li
                      key={extra.name}
                      className="flex items-center justify-between gap-3 text-sm text-[#0A1D37]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <PlusCircle className="w-4 h-4 text-[#1E74C6] shrink-0" />
                        {extra.name}
                      </span>
                      <span className="font-semibold shrink-0">
                        +{formatCurrency(extra.price, pkg.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {itinerary.length > 0 && (
          <section className="space-y-6">
            <div>
              <p className="tecture-tag text-[#155A9C]">Structured Route</p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#0A1D37] mt-1">
                Day-by-Day Itinerary
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {itinerary.map((day) => (
                <div key={day.day} className="tecture-card p-6 flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#0A1D37] text-[#8FD3FE] flex items-center justify-center font-display text-lg shrink-0">
                    {day.day}
                  </div>
                  <div>
                    <h3 className="font-display text-xl text-[#0A1D37]">{day.title}</h3>
                    <p className="text-sm text-[#4E6785] mt-1 leading-relaxed">
                      {day.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="package-enquiry" className="max-w-4xl mx-auto pt-4">
          <EnquiryForm
            creatorSlug={creator.slug}
            creatorName={creator.name}
            referralCode={creator.referralCode}
            packageSlug={pkg.slug}
            packageTitle={pkg.title}
            defaultType="QUOTE"
          />
        </section>
      </div>
    </div>
  );
}
