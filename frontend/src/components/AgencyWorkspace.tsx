"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  MessageCircle,
  Package as PackageIcon,
  Plus,
  Receipt,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  BookingDTO,
  CreatorSummaryDTO,
  EnquiryDTO,
  PackageDTO,
} from "@/lib/types";
import {
  formatCurrency,
  formatEnquiryTypeLabel,
  parseExtras,
  parseInclusions,
  parseItinerary,
} from "@/lib/format";

type WorkspaceTab = "packages" | "creators" | "enquiries" | "bookings";

interface AgencyWorkspaceProps {
  staffEmail: string;
  initialPackages: PackageDTO[];
  initialCreators: CreatorSummaryDTO[];
  initialEnquiries: EnquiryDTO[];
  initialBookings: BookingDTO[];
}

export function AgencyWorkspace({
  staffEmail,
  initialPackages,
  initialCreators,
  initialEnquiries,
  initialBookings,
}: AgencyWorkspaceProps) {
  const router = useRouter();
  const [tab, setTab] = useState<WorkspaceTab>("packages");

  const [packages, setPackages] = useState<PackageDTO[]>(initialPackages);
  const [creators, setCreators] = useState<CreatorSummaryDTO[]>(initialCreators);
  const [enquiries, setEnquiries] = useState<EnquiryDTO[]>(initialEnquiries);
  const [bookings, setBookings] = useState<BookingDTO[]>(initialBookings);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ---------- PACKAGE FORM STATE ----------
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgForm, setPkgForm] = useState({
    slug: "",
    title: "",
    destination: "",
    durationDays: 7,
    pricePerPerson: 1490,
    currency: "GBP",
    availableDates: "May – Oct 2027",
    videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    heroImageUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
    summary: "",
    inclusionsText: "Boutique accommodation\nPrivate airport transfers\nAgency WhatsApp concierge",
    extrasText: "Suite upgrade | 250\nPrivate chef evening | 140",
    itineraryText: "1 | Arrival | Private transfer and welcome dinner.\n2 | Explore | Guided cultural walk.",
    isPublished: true,
  });

  // ---------- CREATOR PICKS & CREATE STATE ----------
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>(
    initialCreators[0]?.id ?? ""
  );
  const activeCreator = creators.find((c) => c.id === selectedCreatorId) ?? creators[0];
  const [creatorDraft, setCreatorDraft] = useState(() => buildCreatorDraft(initialCreators[0]));
  const [showNewCreator, setShowNewCreator] = useState(false);
  const [newCreatorForm, setNewCreatorForm] = useState({
    name: "",
    slug: "",
    handle: "@",
    location: "",
    referralCode: "REF-",
    commissionRate: 0.08,
    bio: "",
    personalNote: "",
  });

  // ---------- BOOKING FORM STATE ----------
  const [bookingForm, setBookingForm] = useState({
    enquiryId: "",
    creatorId: initialCreators[0]?.id ?? "",
    packageId: initialPackages[0]?.id ?? "",
    travellerName: "",
    totalAmount: initialPackages[0]?.pricePerPerson ? initialPackages[0].pricePerPerson * 2 : 2500,
    currency: "GBP",
    status: "CONFIRMED",
    notes: "",
  });

  function buildCreatorDraft(creator?: CreatorSummaryDTO) {
    const featured = creator?.picks?.find((p) => p.slot === "FEATURED");
    const alt1 = creator?.picks?.find((p) => p.slot === "ALTERNATIVE_1");
    const alt2 = creator?.picks?.find((p) => p.slot === "ALTERNATIVE_2");
    return {
      name: creator?.name ?? "",
      handle: creator?.handle ?? "",
      location: creator?.location ?? "",
      bio: creator?.bio ?? "",
      referralCode: creator?.referralCode ?? "",
      personalNote: creator?.personalNote ?? "",
      commissionRate: creator?.commissionRate ?? 0.08,
      isActive: creator?.isActive ?? true,
      featuredPackageId: featured?.packageId ?? "",
      featuredNote: featured?.creatorNote ?? "",
      alternative1PackageId: alt1?.packageId ?? "",
      alternative1Note: alt1?.creatorNote ?? "",
      alternative2PackageId: alt2?.packageId ?? "",
      alternative2Note: alt2?.creatorNote ?? "",
    };
  }

  function showSuccess(msg: string) {
    setError(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  }

  function startEditPackage(pkg: PackageDTO) {
    const inc = parseInclusions(pkg.inclusionsJson).join("\n");
    const ext = parseExtras(pkg.extrasJson)
      .map((e) => `${e.name} | ${e.price}`)
      .join("\n");
    const itin = parseItinerary(pkg.itineraryJson)
      .map((d) => `${d.day} | ${d.title} | ${d.description}`)
      .join("\n");

    setEditingPkgId(pkg.id);
    setPkgForm({
      slug: pkg.slug,
      title: pkg.title,
      destination: pkg.destination,
      durationDays: pkg.durationDays,
      pricePerPerson: pkg.pricePerPerson,
      currency: pkg.currency,
      availableDates: pkg.availableDates,
      videoUrl: pkg.videoUrl,
      heroImageUrl: pkg.heroImageUrl,
      summary: pkg.summary,
      inclusionsText: inc,
      extrasText: ext,
      itineraryText: itin,
      isPublished: pkg.isPublished,
    });
  }

  function resetPackageForm() {
    setEditingPkgId(null);
    setPkgForm({
      slug: "",
      title: "",
      destination: "",
      durationDays: 7,
      pricePerPerson: 1490,
      currency: "GBP",
      availableDates: "May – Oct 2027",
      videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      heroImageUrl:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
      summary: "",
      inclusionsText: "Boutique accommodation\nPrivate airport transfers\nAgency WhatsApp concierge",
      extrasText: "Suite upgrade | 250",
      itineraryText: "1 | Arrival | Private transfer and welcome dinner.",
      isPublished: true,
    });
  }

  async function handleSavePackage(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const inclusions = pkgForm.inclusionsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const extras = pkgForm.extrasText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, priceStr] = line.split("|").map((s) => s.trim());
        return { name, price: Number(priceStr || 0) };
      })
      .filter((x) => x.name && !Number.isNaN(x.price));
    const itinerary = pkgForm.itineraryText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split("|").map((s) => s.trim());
        if (parts.length >= 3) {
          return {
            day: Number(parts[0]) || idx + 1,
            title: parts[1],
            description: parts.slice(2).join(" | "),
          };
        }
        return { day: idx + 1, title: `Day ${idx + 1}`, description: line };
      });

    const payload = {
      slug: pkgForm.slug,
      title: pkgForm.title,
      destination: pkgForm.destination,
      durationDays: Number(pkgForm.durationDays),
      pricePerPerson: Number(pkgForm.pricePerPerson),
      currency: pkgForm.currency,
      availableDates: pkgForm.availableDates,
      videoUrl: pkgForm.videoUrl,
      heroImageUrl: pkgForm.heroImageUrl,
      summary: pkgForm.summary,
      inclusions,
      extras,
      itinerary,
      isPublished: pkgForm.isPublished,
    };

    try {
      const url = editingPkgId
        ? `/api/agency/packages/${editingPkgId}`
        : "/api/agency/packages";
      const res = await fetch(url, {
        method: editingPkgId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not save package.");
        return;
      }

      if (editingPkgId) {
        setPackages((prev) =>
          prev.map((p) => (p.id === editingPkgId ? { ...p, ...data.package } : p))
        );
        showSuccess(`Updated package "${data.package.title}".`);
      } else {
        setPackages((prev) => [data.package, ...prev]);
        showSuccess(`Created package "${data.package.title}".`);
      }
      resetPackageForm();
    } catch {
      setError("Network error saving package.");
    }
  }

  async function handleTogglePublish(pkg: PackageDTO) {
    setError(null);
    try {
      const res = await fetch(`/api/agency/packages/${pkg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !pkg.isPublished }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not update publish state.");
        return;
      }
      setPackages((prev) =>
        prev.map((p) => (p.id === pkg.id ? { ...p, isPublished: data.package.isPublished } : p))
      );
      showSuccess(
        `"${pkg.title}" is now ${data.package.isPublished ? "published" : "unpublished (draft)"}.`
      );
    } catch {
      setError("Network error updating publish state.");
    }
  }

  async function handleDeletePackage(pkg: PackageDTO) {
    setError(null);
    try {
      const res = await fetch(`/api/agency/packages/${pkg.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not delete package.");
        return;
      }
      setPackages((prev) => prev.filter((p) => p.id !== pkg.id));
      if (editingPkgId === pkg.id) resetPackageForm();
      showSuccess(`Deleted package "${pkg.title}".`);
    } catch {
      setError("Network error deleting package.");
    }
  }

  async function handleSaveCreator(e: FormEvent) {
    e.preventDefault();
    if (!activeCreator) return;
    setError(null);

    try {
      const res = await fetch(`/api/agency/creators/${activeCreator.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: creatorDraft.name,
          handle: creatorDraft.handle,
          location: creatorDraft.location,
          bio: creatorDraft.bio,
          referralCode: creatorDraft.referralCode,
          personalNote: creatorDraft.personalNote,
          commissionRate: Number(creatorDraft.commissionRate),
          isActive: creatorDraft.isActive,
          featuredPackageId: creatorDraft.featuredPackageId || null,
          featuredNote: creatorDraft.featuredNote,
          alternative1PackageId: creatorDraft.alternative1PackageId || null,
          alternative1Note: creatorDraft.alternative1Note,
          alternative2PackageId: creatorDraft.alternative2PackageId || null,
          alternative2Note: creatorDraft.alternative2Note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not update creator picks.");
        return;
      }
      setCreators((prev) =>
        prev.map((c) => (c.id === activeCreator.id ? data.creator : c))
      );
      showSuccess(`Saved storefront & picks for ${data.creator.name}.`);
    } catch {
      setError("Network error saving creator.");
    }
  }

  async function handleCreateCreator(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch("/api/agency/creators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newCreatorForm,
          commissionRate: Number(newCreatorForm.commissionRate),
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not create creator.");
        return;
      }
      setCreators((prev) => [...prev, data.creator]);
      setSelectedCreatorId(data.creator.id);
      setCreatorDraft(buildCreatorDraft(data.creator));
      setShowNewCreator(false);
      setNewCreatorForm({
        name: "",
        slug: "",
        handle: "@",
        location: "",
        referralCode: "REF-",
        commissionRate: 0.08,
        bio: "",
        personalNote: "",
      });
      showSuccess(`Added creator "${data.creator.name}" (/c/${data.creator.slug}).`);
    } catch {
      setError("Network error creating creator.");
    }
  }

  function handleSharePicksWhatsApp(creator: CreatorSummaryDTO) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/c/${creator.slug}`;
    const picksLines = (creator.picks ?? []).map(
      (p, i) => `${i + 1}. ${p.slot === "FEATURED" ? "[Featured]" : "[Alt]"} ${p.package.title}`
    );
    const text = encodeURIComponent(
      `Hi ${creator.name}, your TripJodo storefront is ready!\nStore link: ${url}\nReferral ID: ${creator.referralCode}\n\nAssigned picks:\n${picksLines.join("\n")}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  }

  function buildStaffWhatsAppUrl(enq: EnquiryDTO): string {
    const digits = enq.travellerPhone.replace(/\D/g, "");
    const text = encodeURIComponent(
      `Hi ${enq.travellerName}, following up from TripJodo on your enquiry reference ${enq.referenceCode} (${enq.package?.title ?? "Custom trip suggestion"}) from ${enq.creator.name}'s storefront.`
    );
    return `https://wa.me/${digits}?text=${text}`;
  }

  async function handleEnquiryStatus(id: string, status: string) {
    setError(null);
    try {
      const res = await fetch(`/api/agency/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not update lead status.");
        return;
      }
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      showSuccess(`Lead ${data.enquiry.referenceCode} updated to ${status}.`);
    } catch {
      setError("Network error updating enquiry status.");
    }
  }

  function prefillBookingFromEnquiry(enq: EnquiryDTO) {
    const pkg = enq.package ?? packages[0];
    setBookingForm({
      enquiryId: enq.id,
      creatorId: enq.creatorId,
      packageId: pkg?.id ?? "",
      travellerName: enq.travellerName,
      totalAmount: pkg ? pkg.pricePerPerson * enq.partySize : 2000,
      currency: pkg?.currency ?? "GBP",
      status: "CONFIRMED",
      notes: `Logged from enquiry ${enq.referenceCode} (${enq.referralId})`,
    });
    setTab("bookings");
  }

  async function handleCreateBooking(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch("/api/agency/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...bookingForm,
          enquiryId: bookingForm.enquiryId || null,
          totalAmount: Number(bookingForm.totalAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not log booking.");
        return;
      }

      setBookings((prev) => [data.booking, ...prev]);
      if (bookingForm.enquiryId) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === bookingForm.enquiryId ? { ...item, status: "BOOKED" } : item
          )
        );
      }
      setBookingForm((prev) => ({
        ...prev,
        enquiryId: "",
        travellerName: "",
        notes: "",
      }));
      showSuccess(`Logged booking ${data.booking.bookingReference}.`);
    } catch {
      setError("Network error logging booking.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/agency/login");
    router.refresh();
  }

  function handleExportCsv() {
    window.location.assign("/api/agency/export");
  }

  const totalSales = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalCommission = bookings.reduce((sum, b) => sum + b.commissionAmount, 0);

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7FC]/75 border border-[#C9DDF0] text-sm text-[#0A1D37] focus:outline-none focus:border-[#1E74C6]";
  const labelCls =
    "block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4E6785] mb-1";

  return (
    <div className="min-h-screen bg-[#F2F7FC]">
      <section className="bg-[#0A1D37] text-[#F2F7FC] border-b border-[#C9DDF0]/18">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="tecture-tag text-[#8FD3FE]">
              Staff Workspace &middot; Signed in as {staffEmail}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal mt-2">
              Agency <span className="text-gradient-gold">Operations Desk</span>
            </h1>
            <p className="text-sm text-[#9BB5D1] mt-2 max-w-2xl">
              Edit holiday packages and external video links, assign creator storefront picks, review leads, log booking references, and export sales for commission settlement.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="tecture-btn-gold px-5 py-3 inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Sales as CSV
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="tecture-btn-outline-light px-5 py-3 inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Catalogue Packages", value: packages.length },
            { label: "Active Storefronts", value: creators.filter((c) => c.isActive).length },
            {
              label: "Open Enquiries",
              value: enquiries.filter((e) => e.status !== "BOOKED" && e.status !== "CLOSED").length,
            },
            {
              label: "Logged Sales (GBP)",
              value: formatCurrency(totalSales, "GBP"),
              sub: `Commission due: ${formatCurrency(totalCommission, "GBP")}`,
            },
          ].map((stat) => (
            <div key={stat.label} className="tecture-card p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4E6785]">
                {stat.label}
              </p>
              <p className="font-display text-2xl sm:text-3xl text-[#0A1D37] mt-1">
                {stat.value}
              </p>
              {stat.sub && <p className="text-xs text-[#155A9C] mt-1">{stat.sub}</p>}
            </div>
          ))}
        </div>

        {notice && (
          <div className="rounded-xl bg-[#E4EFFA] border border-[#5EB8F5] px-4 py-3 text-sm text-[#0A1D37] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#155A9C] shrink-0" />
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-[#C9DDF0] pb-4">
          {(
            [
              { id: "packages", label: "Packages & Videos", icon: PackageIcon },
              { id: "creators", label: "Creators & Picks", icon: Sparkles },
              { id: "enquiries", label: "Leads & Enquiries", icon: Users },
              { id: "bookings", label: "Bookings & Sales", icon: Receipt },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 border transition-all cursor-pointer ${
                  active
                    ? "bg-[#0A1D37] text-[#8FD3FE] border-[#0A1D37]"
                    : "bg-white text-[#4E6785] border-[#C9DDF0] hover:border-[#1E74C6] hover:text-[#0A1D37]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* PACKAGES TAB */}
        {tab === "packages" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 space-y-4">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="tecture-card p-5 flex flex-col sm:flex-row gap-5 items-start"
                >
                  <img
                    src={pkg.heroImageUrl}
                    alt={pkg.title}
                    className="w-full sm:w-40 h-28 object-cover rounded-xl border border-[#C9DDF0] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(pkg)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] border cursor-pointer transition-colors ${
                          pkg.isPublished
                            ? "bg-[#8FD3FE]/55 border-[#5EB8F5] text-[#0A1D37]"
                            : "bg-[#E4EFFA] border-[#C9DDF0] text-[#4E6785]"
                        }`}
                      >
                        {pkg.isPublished ? "Published (Click to unpublish)" : "Draft (Click to publish)"}
                      </button>
                      <span className="font-semibold text-sm text-[#0A1D37]">
                        {formatCurrency(pkg.pricePerPerson, pkg.currency)} pp &middot;{" "}
                        {pkg.durationDays} nights
                      </span>
                    </div>
                    <h3 className="font-display text-xl text-[#0A1D37]">{pkg.title}</h3>
                    <p className="text-xs text-[#4E6785]">
                      {pkg.destination} &middot; <code>/{pkg.slug}</code>
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditPackage(pkg)}
                        className="tecture-btn-outline px-4 py-1.5 cursor-pointer"
                      >
                        Edit Package
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePackage(pkg)}
                        className="px-3 py-1.5 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                      <a
                        href={pkg.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#155A9C] hover:text-[#0A1D37] inline-flex items-center gap-1 px-2"
                      >
                        Video Link <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSavePackage}
              className="xl:col-span-5 tecture-card p-6 space-y-4 self-start"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="tecture-tag text-[#155A9C]">
                    {editingPkgId ? "Edit Catalogue Item" : "Add Catalogue Item"}
                  </p>
                  <h2 className="font-display text-2xl text-[#0A1D37]">
                    {editingPkgId ? "Update Package" : "New Holiday Package"}
                  </h2>
                </div>
                {editingPkgId && (
                  <button
                    type="button"
                    onClick={resetPackageForm}
                    className="text-xs underline text-[#4E6785] cursor-pointer"
                  >
                    New
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Title *</label>
                  <input
                    required
                    className={inputCls}
                    value={pkgForm.title}
                    onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Slug *</label>
                  <input
                    required
                    placeholder="amalfi-coast-escape"
                    className={inputCls}
                    value={pkgForm.slug}
                    onChange={(e) => setPkgForm({ ...pkgForm, slug: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Destination *</label>
                  <input
                    required
                    className={inputCls}
                    value={pkgForm.destination}
                    onChange={(e) => setPkgForm({ ...pkgForm, destination: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Price *</label>
                    <input
                      type="number"
                      required
                      className={inputCls}
                      value={pkgForm.pricePerPerson}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, pricePerPerson: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Days *</label>
                    <input
                      type="number"
                      required
                      className={inputCls}
                      value={pkgForm.durationDays}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, durationDays: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={labelCls}>Available Dates *</label>
                <input
                  required
                  className={inputCls}
                  value={pkgForm.availableDates}
                  onChange={(e) => setPkgForm({ ...pkgForm, availableDates: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>External Video URL (YouTube / Vimeo) *</label>
                <input
                  type="url"
                  required
                  className={inputCls}
                  value={pkgForm.videoUrl}
                  onChange={(e) => setPkgForm({ ...pkgForm, videoUrl: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>Hero Image URL *</label>
                <input
                  type="url"
                  required
                  className={inputCls}
                  value={pkgForm.heroImageUrl}
                  onChange={(e) => setPkgForm({ ...pkgForm, heroImageUrl: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>Summary *</label>
                <textarea
                  rows={2}
                  required
                  className={inputCls}
                  value={pkgForm.summary}
                  onChange={(e) => setPkgForm({ ...pkgForm, summary: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>Itinerary (one per line: day | title | description)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={pkgForm.itineraryText}
                  onChange={(e) => setPkgForm({ ...pkgForm, itineraryText: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Inclusions (one per line)</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={pkgForm.inclusionsText}
                    onChange={(e) => setPkgForm({ ...pkgForm, inclusionsText: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Extras (name | price)</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={pkgForm.extrasText}
                    onChange={(e) => setPkgForm({ ...pkgForm, extrasText: e.target.value })}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#0A1D37] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pkgForm.isPublished}
                  onChange={(e) => setPkgForm({ ...pkgForm, isPublished: e.target.checked })}
                  className="accent-[#155A9C]"
                />
                Published on creator storefronts
              </label>

              <button
                type="submit"
                className="tecture-btn-gold w-full py-3 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {editingPkgId ? "Save Package Changes" : "Create Package"}
              </button>
            </form>
          </div>
        )}

        {/* CREATORS & PICKS TAB */}
        {tab === "creators" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-3">
              <button
                type="button"
                onClick={() => setShowNewCreator((prev) => !prev)}
                className="tecture-btn-dark w-full py-3 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                {showNewCreator ? "Cancel New Creator" : "Add New Creator"}
              </button>

              {showNewCreator && (
                <form onSubmit={handleCreateCreator} className="tecture-card p-5 space-y-3">
                  <p className="tecture-tag text-[#155A9C]">New Creator Storefront</p>
                  <input
                    required
                    placeholder="Display Name"
                    className={inputCls}
                    value={newCreatorForm.name}
                    onChange={(e) => setNewCreatorForm({ ...newCreatorForm, name: e.target.value })}
                  />
                  <input
                    required
                    placeholder="URL slug (e.g. aisha-khan)"
                    className={inputCls}
                    value={newCreatorForm.slug}
                    onChange={(e) => setNewCreatorForm({ ...newCreatorForm, slug: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="@handle"
                      className={inputCls}
                      value={newCreatorForm.handle}
                      onChange={(e) =>
                        setNewCreatorForm({ ...newCreatorForm, handle: e.target.value })
                      }
                    />
                    <input
                      required
                      placeholder="REF-CODE"
                      className={inputCls}
                      value={newCreatorForm.referralCode}
                      onChange={(e) =>
                        setNewCreatorForm({ ...newCreatorForm, referralCode: e.target.value })
                      }
                    />
                  </div>
                  <input
                    required
                    placeholder="Location (e.g. Dubai & Europe)"
                    className={inputCls}
                    value={newCreatorForm.location}
                    onChange={(e) =>
                      setNewCreatorForm({ ...newCreatorForm, location: e.target.value })
                    }
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Short bio"
                    className={inputCls}
                    value={newCreatorForm.bio}
                    onChange={(e) => setNewCreatorForm({ ...newCreatorForm, bio: e.target.value })}
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Storefront personal note"
                    className={inputCls}
                    value={newCreatorForm.personalNote}
                    onChange={(e) =>
                      setNewCreatorForm({ ...newCreatorForm, personalNote: e.target.value })
                    }
                  />
                  <button type="submit" className="tecture-btn-gold w-full py-2.5 cursor-pointer">
                    Create Storefront
                  </button>
                </form>
              )}

              {creators.map((c) => {
                const selected = c.id === activeCreator?.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCreatorId(c.id);
                      setCreatorDraft(buildCreatorDraft(c));
                    }}
                    className={`w-full text-left rounded-2xl border p-5 transition-all cursor-pointer ${
                      selected
                        ? "bg-[#0A1D37] text-[#F2F7FC] border-[#0A1D37] shadow-lg"
                        : "bg-white text-[#0A1D37] border-[#C9DDF0] hover:border-[#1E74C6]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xl">{c.name}</span>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full ${
                          selected
                            ? "bg-[#8FD3FE] text-[#0A1D37]"
                            : "bg-[#E4EFFA] text-[#155A9C]"
                        }`}
                      >
                        {c.referralCode}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${selected ? "text-[#9BB5D1]" : "text-[#4E6785]"}`}>
                      {c.handle} &middot; /c/{c.slug} {!c.isActive && "(Inactive)"}
                    </p>
                  </button>
                );
              })}
            </div>

            {activeCreator && (
              <form
                onSubmit={handleSaveCreator}
                className="lg:col-span-8 tecture-card p-6 sm:p-8 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="tecture-tag text-[#155A9C]">
                      Assign Picks &middot; /c/{activeCreator.slug}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl text-[#0A1D37]">
                      {activeCreator.name}&rsquo;s Storefront
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSharePicksWhatsApp(activeCreator)}
                      className="tecture-btn-dark px-4 py-2 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Share Picks via WhatsApp
                    </button>
                    <Link
                      href={`/c/${activeCreator.slug}`}
                      target="_blank"
                      className="tecture-btn-outline px-4 py-2 inline-flex items-center gap-1.5"
                    >
                      View Live Page <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Display Name</label>
                    <input
                      className={inputCls}
                      value={creatorDraft.name}
                      onChange={(e) => setCreatorDraft({ ...creatorDraft, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Handle</label>
                    <input
                      className={inputCls}
                      value={creatorDraft.handle}
                      onChange={(e) => setCreatorDraft({ ...creatorDraft, handle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Location</label>
                    <input
                      className={inputCls}
                      value={creatorDraft.location}
                      onChange={(e) =>
                        setCreatorDraft({ ...creatorDraft, location: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Referral Code</label>
                    <input
                      className={inputCls}
                      value={creatorDraft.referralCode}
                      onChange={(e) =>
                        setCreatorDraft({ ...creatorDraft, referralCode: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Commission Rate (e.g. 0.08)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="0.5"
                      className={inputCls}
                      value={creatorDraft.commissionRate}
                      onChange={(e) =>
                        setCreatorDraft({
                          ...creatorDraft,
                          commissionRate: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1D37] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={creatorDraft.isActive}
                        onChange={(e) =>
                          setCreatorDraft({ ...creatorDraft, isActive: e.target.checked })
                        }
                        className="accent-[#155A9C]"
                      />
                      Active storefront link
                    </label>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Creator Bio</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={creatorDraft.bio}
                    onChange={(e) => setCreatorDraft({ ...creatorDraft, bio: e.target.value })}
                  />
                </div>

                <div>
                  <label className={labelCls}>Storefront Personal Note</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={creatorDraft.personalNote}
                    onChange={(e) =>
                      setCreatorDraft({ ...creatorDraft, personalNote: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-4 pt-2 border-t border-[#C9DDF0]">
                  {(
                    [
                      {
                        label: "Featured Trip (Slot 1)",
                        pkgKey: "featuredPackageId",
                        noteKey: "featuredNote",
                      },
                      {
                        label: "Alternative Trip 1 (Slot 2)",
                        pkgKey: "alternative1PackageId",
                        noteKey: "alternative1Note",
                      },
                      {
                        label: "Alternative Trip 2 (Slot 3)",
                        pkgKey: "alternative2PackageId",
                        noteKey: "alternative2Note",
                      },
                    ] as const
                  ).map((slot) => (
                    <div
                      key={slot.pkgKey}
                      className="rounded-xl bg-[#E4EFFA]/55 border border-[#C9DDF0] p-4 grid grid-cols-1 md:grid-cols-2 gap-3"
                    >
                      <div>
                        <label className={labelCls}>{slot.label}</label>
                        <select
                          className={inputCls}
                          value={creatorDraft[slot.pkgKey]}
                          onChange={(e) =>
                            setCreatorDraft({ ...creatorDraft, [slot.pkgKey]: e.target.value })
                          }
                        >
                          <option value="">— Unassigned —</option>
                          {packages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} ({formatCurrency(p.pricePerPerson, p.currency)})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Creator Note for This Pick</label>
                        <input
                          className={inputCls}
                          placeholder="Why the creator recommends this trip..."
                          value={creatorDraft[slot.noteKey]}
                          onChange={(e) =>
                            setCreatorDraft({ ...creatorDraft, [slot.noteKey]: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button type="submit" className="tecture-btn-gold px-7 py-3 cursor-pointer">
                  Save Storefront &amp; Picks
                </button>
              </form>
            )}
          </div>
        )}

        {/* ENQUIRIES / LEADS TAB */}
        {tab === "enquiries" && (
          <div className="tecture-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#E4EFFA]/80 border-b border-[#C9DDF0] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4E6785]">
                  <tr>
                    <th className="px-5 py-3.5">Reference</th>
                    <th className="px-5 py-3.5">Traveller</th>
                    <th className="px-5 py-3.5">Type, Trip &amp; Dates</th>
                    <th className="px-5 py-3.5">Creator / Ref ID</th>
                    <th className="px-5 py-3.5">Consent</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9DDF0]/70">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-[#F2F7FC]/70">
                      <td className="px-5 py-4 font-semibold text-[#0A1D37] whitespace-nowrap">
                        {enq.referenceCode}
                        <div className="text-[11px] font-normal text-[#4E6785]">
                          {new Date(enq.createdAt).toLocaleDateString("en-GB")}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-[#0A1D37]">{enq.travellerName}</div>
                        <div className="text-xs text-[#4E6785]">{enq.travellerEmail}</div>
                        <div className="text-xs text-[#4E6785]">{enq.travellerPhone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-[#E4EFFA] text-[#0A1D37] text-[10px] font-semibold uppercase tracking-[0.1em]">
                          {formatEnquiryTypeLabel(enq.type)}
                        </span>
                        <div className="text-xs text-[#0A1D37] mt-1">
                          {enq.package?.title ?? "Open suggestion request"} ({enq.partySize} pax)
                        </div>
                        {enq.preferredDates && (
                          <div className="text-[11px] text-[#155A9C] mt-0.5">
                            Dates: {enq.preferredDates}
                          </div>
                        )}
                        {enq.message && (
                          <div className="text-xs text-[#4E6785] mt-1 max-w-xs">
                            &ldquo;{enq.message}&rdquo;
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="text-[#0A1D37]">{enq.creator.name}</div>
                        <code className="text-xs text-[#155A9C]">{enq.referralId}</code>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#0A1D37]">
                          {enq.consentGiven ? "Verified" : "Missing"}
                        </span>
                        {enq.consentAt && (
                          <div className="text-[10px] text-[#4E6785]">
                            {new Date(enq.consentAt).toLocaleDateString("en-GB")}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          className="px-2.5 py-1.5 rounded-lg border border-[#C9DDF0] bg-white text-xs font-semibold text-[#0A1D37]"
                          value={enq.status}
                          onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                        >
                          {["NEW", "CONTACTED", "QUOTED", "BOOKED", "CLOSED"].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex flex-col sm:flex-row gap-2 justify-end">
                          <a
                            href={buildStaffWhatsAppUrl(enq)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tecture-btn-dark px-3 py-1.5 inline-flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" /> WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => prefillBookingFromEnquiry(enq)}
                            className="tecture-btn-outline px-3.5 py-1.5 cursor-pointer"
                          >
                            Log Booking
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {enquiries.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center text-sm text-[#4E6785]">
                        No enquiries yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BOOKINGS & SALES TAB */}
        {tab === "bookings" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 tecture-card overflow-hidden">
              <div className="px-6 py-4 bg-[#E4EFFA]/60 border-b border-[#C9DDF0] flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-[#0A1D37]">Logged Booking References</h2>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="tecture-btn-dark px-4 py-2 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F2F7FC] border-b border-[#C9DDF0] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4E6785]">
                    <tr>
                      <th className="px-5 py-3">Booking Ref</th>
                      <th className="px-5 py-3">Traveller &amp; Trip</th>
                      <th className="px-5 py-3">Creator / Ref</th>
                      <th className="px-5 py-3">Sale</th>
                      <th className="px-5 py-3">Commission</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C9DDF0]/70">
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-5 py-3.5 font-semibold text-[#0A1D37] whitespace-nowrap">
                          {b.bookingReference}
                          <div className="text-[11px] font-normal text-[#4E6785]">
                            {new Date(b.bookedAt).toLocaleDateString("en-GB")}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-[#0A1D37]">{b.travellerName}</div>
                          <div className="text-xs text-[#4E6785]">{b.package.title}</div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="text-[#0A1D37]">{b.creator.name}</div>
                          <code className="text-xs text-[#155A9C]">{b.referralId}</code>
                        </td>
                        <td className="px-5 py-3.5 font-semibold whitespace-nowrap">
                          {formatCurrency(b.totalAmount, b.currency)}
                        </td>
                        <td className="px-5 py-3.5 text-[#155A9C] font-semibold whitespace-nowrap">
                          {formatCurrency(b.commissionAmount, b.currency)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#8FD3FE]/55 border border-[#5EB8F5] text-[10px] font-semibold uppercase tracking-[0.12em]">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={handleCreateBooking}
              className="xl:col-span-4 tecture-card p-6 space-y-4 self-start"
            >
              <div>
                <p className="tecture-tag text-[#155A9C]">Sales Ledger</p>
                <h3 className="font-display text-2xl text-[#0A1D37]">Log a New Booking</h3>
              </div>

              <div>
                <label className={labelCls}>Creator *</label>
                <select
                  className={inputCls}
                  value={bookingForm.creatorId}
                  onChange={(e) => setBookingForm({ ...bookingForm, creatorId: e.target.value })}
                >
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.referralCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Package *</label>
                <select
                  className={inputCls}
                  value={bookingForm.packageId}
                  onChange={(e) => setBookingForm({ ...bookingForm, packageId: e.target.value })}
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Traveller Name *</label>
                <input
                  required
                  className={inputCls}
                  value={bookingForm.travellerName}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, travellerName: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Total Sale *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    className={inputCls}
                    value={bookingForm.totalAmount}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, totalAmount: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select
                    className={inputCls}
                    value={bookingForm.status}
                    onChange={(e) => setBookingForm({ ...bookingForm, status: e.target.value })}
                  >
                    {["CONFIRMED", "PAID", "FULFILLED", "CANCELLED"].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Notes</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                />
              </div>

              <button type="submit" className="tecture-btn-gold w-full py-3 cursor-pointer">
                Save Booking Reference
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
