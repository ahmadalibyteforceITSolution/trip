import crypto from "node:crypto";
import type {
  BookingDTO,
  CreatorPickDTO,
  CreatorSummaryDTO,
  EnquiryDTO,
  PackageDTO,
} from "./types";

export const SESSION_COOKIE_NAME = "tripjodo_staff_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const AUTH_SECRET = process.env.AUTH_SECRET || "dev-tripjodo-secret-change-in-production";
const STAFF_EMAIL = process.env.AGENCY_STAFF_EMAIL || "staff@tripjodo.com";
const STAFF_PASSWORD = process.env.AGENCY_STAFF_PASSWORD || "tripjodo-staff-2026";
const WHATSAPP_NUMBER = (process.env.AGENCY_WHATSAPP_NUMBER || "447700900123").replace(/\D/g, "");

interface InternalPick {
  id: string;
  creatorId: string;
  packageId: string;
  slot: "FEATURED" | "ALTERNATIVE_1" | "ALTERNATIVE_2";
  creatorNote: string;
}

interface InternalCreator {
  id: string;
  slug: string;
  name: string;
  handle: string;
  location: string;
  bio: string;
  personalNote: string;
  referralCode: string;
  commissionRate: number;
  isActive: boolean;
}

interface InternalEnquiry {
  id: string;
  referenceCode: string;
  type: "QUOTE" | "CHANGE_ONE_THING" | "SUGGEST_TRIP";
  creatorId: string;
  packageId: string | null;
  referralId: string;
  travellerName: string;
  travellerEmail: string;
  travellerPhone: string;
  partySize: number;
  preferredDates: string;
  message: string;
  consentGiven: boolean;
  consentAt: string;
  status: "NEW" | "CONTACTED" | "QUOTED" | "BOOKED" | "CLOSED";
  createdAt: string;
}

interface InternalBooking {
  id: string;
  bookingReference: string;
  enquiryId: string | null;
  creatorId: string;
  packageId: string;
  referralId: string;
  travellerName: string;
  totalAmount: number;
  currency: string;
  commissionAmount: number;
  status: "CONFIRMED" | "PAID" | "FULFILLED" | "CANCELLED";
  notes: string;
  bookedAt: string;
}

interface StoreState {
  packages: PackageDTO[];
  creators: InternalCreator[];
  picks: InternalPick[];
  enquiries: InternalEnquiry[];
  bookings: InternalBooking[];
}

function makeSeedState(): StoreState {
  const now = new Date().toISOString();
  const packages: PackageDTO[] = [
    {
      id: "pkg_amalfi",
      slug: "amalfi-coast-family-escape",
      title: "Amalfi Coast Family Escape",
      destination: "Sorrento, Positano & Capri, Italy",
      durationDays: 7,
      pricePerPerson: 1680,
      currency: "GBP",
      availableDates: "May – Oct 2027 (Flexible weekly departures)",
      videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      heroImageUrl:
        "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1600&q=80",
      summary:
        "A refined seven-night coastal itinerary built for families and multi-generational groups — balancing cliffside villa comfort, private boat days around Capri, and slow lemon-grove lunches.",
      itineraryJson: JSON.stringify([
        {
          day: 1,
          title: "Arrival in Naples & Private Coastal Transfer",
          description:
            "Chauffeur pickup to your sea-view boutique hotel in Sorrento. Sunset aperitivo and welcome dinner overlooking Mount Vesuvius.",
        },
        {
          day: 2,
          title: "Sorrento Old Town & Lemon Farm Lunch",
          description:
            "Morning guided stroll through artisan marquetry lanes followed by a family pizza-making workshop inside a historic lemon grove.",
        },
        {
          day: 3,
          title: "Private Wooden Gozzo Boat to Capri",
          description:
            "Full-day private charter skirting the Faraglioni stacks, swimming stops in hidden coves, and leisure time in Capri's Piazzetta.",
        },
        {
          day: 4,
          title: "Positano & Ravello Terrace Gardens",
          description:
            "Scenic drive along the Amalfi ribbon road with reserved beach-club loungers in Positano and late afternoon views from Villa Cimbrone.",
        },
        {
          day: 5,
          title: "Leisure Day at the Terrace Pool",
          description:
            "Unstructured day to relax by the pool, arrange a spa treatment, or enjoy a family gelateria tasting walk.",
        },
        {
          day: 6,
          title: "Pompeii Private Historian Tour",
          description:
            "Skip-the-line private family archaeologist bringing Roman history to life, paired with a Mount Vesuvius vineyard lunch.",
        },
        {
          day: 7,
          title: "Departure Transfer",
          description:
            "Unhurried breakfast on the terrace followed by private transfer back to Naples airport.",
        },
      ]),
      inclusionsJson: JSON.stringify([
        "6 nights in handpicked 4-star boutique sea-view suites",
        "Daily artisan breakfast & 2 curated family dinners",
        "Private chauffeur airport transfers (Naples return)",
        "Full-day private wooden boat charter to Capri",
        "Skip-the-line Pompeii tour with private family guide",
        "Dedicated TripJodo agency concierge on WhatsApp",
      ]),
      extrasJson: JSON.stringify([
        { name: "Interconnecting sea-view family suite upgrade", price: 320 },
        { name: "Private sunset chef tasting on terrace", price: 145 },
        { name: "Path of the Gods private hiking guide", price: 95 },
      ]),
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "pkg_crete",
      slug: "crete-sun-and-villas",
      title: "Crete Sun & Private Villas",
      destination: "Chania & Elounda, Greece",
      durationDays: 6,
      pricePerPerson: 1290,
      currency: "GBP",
      availableDates: "Apr – Oct 2027 (Direct regional departures)",
      videoUrl: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
      heroImageUrl:
        "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1600&q=80",
      summary:
        "Whitewashed stone villas with heated private pools, warm Cretan hospitality, gentle turquoise lagoons for younger swimmers, and effortless mezze evenings by Chania harbour.",
      itineraryJson: JSON.stringify([
        {
          day: 1,
          title: "Chania Arrival & Villa Check-in",
          description:
            "Private transfer to your hillside villa stocked with fresh Cretan olive oil, local honey, and sunset terrace seating.",
        },
        {
          day: 2,
          title: "Elafonissi Pink-Sand Lagoon",
          description:
            "Chauffeured excursion to shallow, crystal-clear lagoons ideal for families, plus a shaded cliffside taverna lunch.",
        },
        {
          day: 3,
          title: "Chania Venetian Harbour & Cooking Class",
          description:
            "Market walk with a local chef and hands-on family cooking session preparing wood-fired pies and seasonal salads.",
        },
        {
          day: 4,
          title: "Private Catamaran Sail",
          description:
            "Half-day catamaran cruise with snorkelling gear, paddleboards, and fresh seafood lunch onboard.",
        },
        {
          day: 5,
          title: "Free Villa Pool & Olive Press Visit",
          description:
            "Slow morning poolside, optional afternoon visit to an organic estate producing single-grove olive oil.",
        },
        {
          day: 6,
          title: "Farewell Morning & Airport Transfer",
          description: "Relaxed departure with private transfer to Chania airport.",
        },
      ]),
      inclusionsJson: JSON.stringify([
        "5 nights in a private architectural pool villa",
        "Welcome hamper with artisan Cretan produce",
        "Private return airport transfers in Mercedes Vito",
        "Half-day private catamaran charter with lunch",
        "Family olive-grove & cooking workshop",
        "24/7 local agency support desk",
      ]),
      extrasJson: JSON.stringify([
        { name: "Heated infinity pool package", price: 180 },
        { name: "Private villa BBQ chef evening", price: 120 },
        { name: "Car hire upgrade with full insurance", price: 240 },
      ]),
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "pkg_kyoto",
      slug: "kyoto-heritage-adventure",
      title: "Kyoto Heritage & Ryokan Retreat",
      destination: "Kyoto, Uji & Nara, Japan",
      durationDays: 8,
      pricePerPerson: 2450,
      currency: "GBP",
      availableDates: "Mar – May & Oct – Nov 2027",
      videoUrl: "https://vimeo.com/76979871",
      heroImageUrl:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80",
      summary:
        "An unhurried architectural journey through Kyoto's cedar machiya townhouses, private tea houses, bamboo groves at dawn, and serene ryokan hot-spring hospitality.",
      itineraryJson: JSON.stringify([
        {
          day: 1,
          title: "Arrival in Kyoto & Machiya Check-in",
          description:
            "Private transfer from Kansai airport to a restored timber townhouse steps from Gion's quiet lantern alleys.",
        },
        {
          day: 2,
          title: "Arashiyama Bamboo & River Boat",
          description:
            "Early-morning bamboo grove walk ahead of the crowds followed by a scenic wooden boat drift down the Hozugawa River.",
        },
        {
          day: 3,
          title: "Private Tea Ceremony & Higashiyama",
          description:
            "Hosted matcha ritual in a private wooden pavilion, ceramic studio visit, and evening stroll through Ninenzaka.",
        },
        {
          day: 4,
          title: "Nara Ancient Deer Park & Todai-ji",
          description:
            "Guided day trip to Nara's colossal cedar temples and serene lantern-lined parkland.",
        },
        {
          day: 5,
          title: "Uji Matcha Estate & Shokado Bento",
          description:
            "Visit a family-run tea farm in Uji for stone-grinding matcha and riverside dining.",
        },
        {
          day: 6,
          title: "Ryokan Stay & Kaiseki Dinner",
          description:
            "Overnight in a boutique hot-spring ryokan with private cedar bath and multi-course seasonal kaiseki dinner.",
        },
        {
          day: 7,
          title: "Nishiki Market & Free Afternoon",
          description:
            "Morning tasting tour through Kyoto's kitchen followed by curated shopping and dining recommendations.",
        },
        {
          day: 8,
          title: "Departure Transfer",
          description: "Private transfer to Kyoto Station or Kansai International Airport.",
        },
      ]),
      inclusionsJson: JSON.stringify([
        "6 nights in a luxury restored machiya residence",
        "1 night in a traditional hot-spring ryokan with kaiseki dinner",
        "Private airport transfers & luggage forwarding",
        "Guided Arashiyama, Nara & Higashiyama experiences",
        "Private tea ceremony in a historic pavilion",
        "Concierge restaurant reservation assistance",
      ]),
      extrasJson: JSON.stringify([
        { name: "Shinkansen Green Car upgrade to Tokyo", price: 210 },
        { name: "Private kimono & architectural photoshoot", price: 175 },
        { name: "Private chef ramen & gyoza workshop", price: 130 },
      ]),
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "pkg_marrakech",
      slug: "marrakech-atlas-retreat",
      title: "Marrakech Riad & Atlas Retreat",
      destination: "Marrakech & High Atlas Mountains, Morocco",
      durationDays: 5,
      pricePerPerson: 980,
      currency: "GBP",
      availableDates: "Year-round (Peak Oct – Apr 2027)",
      videoUrl: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
      heroImageUrl:
        "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1600&q=80",
      summary:
        "Courtyard riads scented with orange blossom, lantern-lit rooftop dinners, private architectural souk walks, and a serene mountain sanctuary in the High Atlas foothills.",
      itineraryJson: JSON.stringify([
        {
          day: 1,
          title: "Medina Arrival & Courtyard Mint Tea",
          description:
            "VIP fast-track airport pickup and transfer to your private riad retreat with candlelit rooftop welcome dinner.",
        },
        {
          day: 2,
          title: "Architectural Medina & Jardin Majorelle",
          description:
            "Private historian guide through Ben Youssef Madrasa, artisan brass alleys, and early access to Jardin Majorelle.",
        },
        {
          day: 3,
          title: "High Atlas Valley Sanctuary",
          description:
            "Scenic drive into the Atlas foothills for a relaxed Berber terrace lunch, gentle valley walk, and sunset return.",
        },
        {
          day: 4,
          title: "Desert Agafay Sunset & Hammam Ritual",
          description:
            "Morning traditional hammam spa experience, afternoon leisure poolside, and golden-hour dinner under the stars in Agafay.",
        },
        {
          day: 5,
          title: "Departure Transfer",
          description: "Terrace breakfast and private transfer back to Marrakech Menara Airport.",
        },
      ]),
      inclusionsJson: JSON.stringify([
        "4 nights in a boutique courtyard riad (breakfast included)",
        "Private return airport transfers with fast-track greeting",
        "Private Medina architectural & artisan walk",
        "Full-day High Atlas private chauffeur excursion & lunch",
        "Agafay desert sunset dinner experience",
        "Dedicated WhatsApp agency host throughout",
      ]),
      extrasJson: JSON.stringify([
        { name: "Private riad suite plunge-pool upgrade", price: 165 },
        { name: "Sunrise hot-air balloon flight", price: 190 },
        { name: "Private Moroccan pottery masterclass", price: 75 },
      ]),
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const creators: InternalCreator[] = [
    {
      id: "ctr_maya",
      slug: "maya-patel",
      name: "Maya Patel",
      handle: "@maya.curates",
      location: "London & Mediterranean",
      bio: "Architectural travel curator sharing calm, design-led family escapes, boutique villas, and effortless group itineraries across Europe and beyond.",
      personalNote:
        "Every trip here is one I would book for my own family — generous pacing, standout design stays, and a trusted agency desk that handles every detail once you enquire.",
      referralCode: "REF-MAYA",
      commissionRate: 0.09,
      isActive: true,
    },
    {
      id: "ctr_sam",
      slug: "sam-brooks",
      name: "Sam Brooks",
      handle: "@sambrookstravel",
      location: "Manchester & Far East",
      bio: "Slow-travel storyteller focused on heritage stays, standout food experiences, and multi-generational journeys with zero planning stress.",
      personalNote:
        "Skip the twenty open browser tabs. Pick one of my three curated routes below, ask to tweak anything you like, and our partner agency will send a tailored quote.",
      referralCode: "REF-SAM",
      commissionRate: 0.08,
      isActive: true,
    },
  ];

  const picks: InternalPick[] = [
    {
      id: "pick_1",
      creatorId: "ctr_maya",
      packageId: "pkg_amalfi",
      slot: "FEATURED",
      creatorNote:
        "My #1 recommendation for families — that private wooden boat day to Capri alone is worth the entire trip.",
    },
    {
      id: "pick_2",
      creatorId: "ctr_maya",
      packageId: "pkg_crete",
      slot: "ALTERNATIVE_1",
      creatorNote:
        "A calmer, villa-first alternative with shallow lagoons and effortless pool days for younger kids.",
    },
    {
      id: "pick_3",
      creatorId: "ctr_maya",
      packageId: "pkg_marrakech",
      slot: "ALTERNATIVE_2",
      creatorNote:
        "Ideal for a shorter architectural winter-sun escape with unforgettable rooftop dining.",
    },
    {
      id: "pick_4",
      creatorId: "ctr_sam",
      packageId: "pkg_kyoto",
      slot: "FEATURED",
      creatorNote:
        "Pure stillness and craftsmanship — staying in a restored machiya townhouse transforms how you experience Kyoto.",
    },
    {
      id: "pick_5",
      creatorId: "ctr_sam",
      packageId: "pkg_amalfi",
      slot: "ALTERNATIVE_1",
      creatorNote:
        "Classic coastal drama without the logistics headache thanks to private transfers throughout.",
    },
    {
      id: "pick_6",
      creatorId: "ctr_sam",
      packageId: "pkg_marrakech",
      slot: "ALTERNATIVE_2",
      creatorNote:
        "Short flight, dramatic architecture, and a great balance between medina energy and mountain quiet.",
    },
  ];

  const enquiries: InternalEnquiry[] = [
    {
      id: "enq_1",
      referenceCode: "TJ-ENQ-MAYA01",
      type: "QUOTE",
      creatorId: "ctr_maya",
      packageId: "pkg_amalfi",
      referralId: "REF-MAYA",
      travellerName: "Claire Henderson",
      travellerEmail: "claire.henderson@example.com",
      travellerPhone: "+447700900456",
      partySize: 4,
      preferredDates: "July 2027 (half-term)",
      message: "Would love interconnecting suites for two adults and two teenagers.",
      consentGiven: true,
      consentAt: "2026-12-20T10:30:00Z",
      status: "BOOKED",
      createdAt: "2026-12-20T10:30:00Z",
    },
    {
      id: "enq_2",
      referenceCode: "TJ-ENQ-SAM002",
      type: "CHANGE_ONE_THING",
      creatorId: "ctr_sam",
      packageId: "pkg_kyoto",
      referralId: "REF-SAM",
      travellerName: "Arjun Mehta",
      travellerEmail: "arjun.mehta@example.com",
      travellerPhone: "+447700900789",
      partySize: 2,
      preferredDates: "October 2027",
      message: "Can we extend by 2 nights and add the Shinkansen Green Car upgrade to Tokyo?",
      consentGiven: true,
      consentAt: "2026-12-22T14:15:00Z",
      status: "NEW",
      createdAt: "2026-12-22T14:15:00Z",
    },
  ];

  const bookings: InternalBooking[] = [
    {
      id: "bkg_1",
      bookingReference: "TJ-BKG-100241",
      enquiryId: "enq_1",
      creatorId: "ctr_maya",
      packageId: "pkg_amalfi",
      referralId: "REF-MAYA",
      travellerName: "Claire Henderson",
      totalAmount: 6720,
      currency: "GBP",
      commissionAmount: 604.8,
      status: "CONFIRMED",
      notes: "Deposit received outside website; interconnecting suite requested with hotel.",
      bookedAt: "2026-12-21T16:00:00Z",
    },
  ];

  return { packages, creators, picks, enquiries, bookings };
}

const g = globalThis as unknown as { __tripjodoStore?: StoreState };
export function getStore(): StoreState {
  if (!g.__tripjodoStore) {
    g.__tripjodoStore = makeSeedState();
  }
  return g.__tripjodoStore;
}

const SLOT_ORDER: Record<string, number> = {
  FEATURED: 0,
  ALTERNATIVE_1: 1,
  ALTERNATIVE_2: 2,
};

function randomRef(prefix: string): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[bytes[i] % alphabet.length];
  return `${prefix}-${code}`;
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function signPayload(encoded: string): string {
  return crypto.createHmac("sha256", AUTH_SECRET).update(encoded).digest("base64url");
}

export function verifyStaffCredentials(email: string, password: string): boolean {
  return (
    safeEqual(email.trim().toLowerCase(), STAFF_EMAIL.trim().toLowerCase()) &&
    safeEqual(password, STAFF_PASSWORD)
  );
}

export function createStaffToken(email: string): string {
  const encoded = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + SESSION_TTL_MS }),
    "utf8"
  ).toString("base64url");
  return `${encoded}.${signPayload(encoded)}`;
}

export function verifyStaffToken(token?: string | null): { email: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig || !safeEqual(sig, signPayload(encoded))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function readCookieFromHeader(cookieHeader: string, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function buildWhatsAppUrl(params: {
  referenceCode: string;
  referralId: string;
  creatorName: string;
  packageTitle?: string | null;
  type: string;
  travellerName: string;
}): string {
  const typeLabel =
    params.type === "CHANGE_ONE_THING"
      ? "Change one thing"
      : params.type === "SUGGEST_TRIP"
        ? "Suggest a trip for me"
        : "Request a quote";
  const lines = [
    "Hi TripJodo team,",
    `My enquiry reference is *${params.referenceCode}* (${typeLabel}).`,
    `Name: ${params.travellerName}`,
    `Creator storefront: ${params.creatorName} (${params.referralId})`,
  ];
  if (params.packageTitle) lines.push(`Package: ${params.packageTitle}`);
  lines.push("Please confirm availability and next steps.");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

function hydrateCreator(creator: InternalCreator, state: StoreState, onlyPublished: boolean): CreatorSummaryDTO {
  const picks: CreatorPickDTO[] = state.picks
    .filter((p) => p.creatorId === creator.id)
    .map((p) => {
      const pkg = state.packages.find((x) => x.id === p.packageId);
      if (!pkg) return null;
      if (onlyPublished && !pkg.isPublished) return null;
      return { ...p, package: pkg };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => (SLOT_ORDER[a.slot] ?? 9) - (SLOT_ORDER[b.slot] ?? 9));

  return {
    ...creator,
    picks,
    _count: {
      enquiries: state.enquiries.filter((e) => e.creatorId === creator.id).length,
      bookings: state.bookings.filter((b) => b.creatorId === creator.id).length,
    },
  };
}

export function getStorefrontsHubLocal() {
  const state = getStore();
  return {
    creators: state.creators
      .filter((c) => c.isActive)
      .map((c) => hydrateCreator(c, state, true)),
    packages: state.packages.filter((p) => p.isPublished),
  };
}

export function getCreatorStorefrontLocal(creatorSlug: string) {
  const state = getStore();
  const creator = state.creators.find((c) => c.slug === creatorSlug && c.isActive);
  if (!creator) return null;
  const hydrated = hydrateCreator(creator, state, true);
  const picks = hydrated.picks ?? [];
  return {
    creator: {
      id: creator.id,
      slug: creator.slug,
      name: creator.name,
      handle: creator.handle,
      location: creator.location,
      bio: creator.bio,
      personalNote: creator.personalNote,
      referralCode: creator.referralCode,
    },
    featuredPick: picks.find((p) => p.slot === "FEATURED") ?? null,
    alternativePicks: picks.filter((p) => p.slot !== "FEATURED").slice(0, 2),
  };
}

export function getPackagePageLocal(creatorSlug: string, tripSlug: string) {
  const state = getStore();
  const creator = state.creators.find((c) => c.slug === creatorSlug && c.isActive);
  const pkg = state.packages.find((p) => p.slug === tripSlug && p.isPublished);
  if (!creator || !pkg) return null;
  const pick = state.picks.find((p) => p.creatorId === creator.id && p.packageId === pkg.id);
  return {
    creator: {
      id: creator.id,
      slug: creator.slug,
      name: creator.name,
      handle: creator.handle,
      location: creator.location,
      bio: creator.bio,
      personalNote: creator.personalNote,
      referralCode: creator.referralCode,
    },
    pickSlot: pick?.slot ?? null,
    creatorNote: pick?.creatorNote ?? "",
    package: pkg,
  };
}

export function hydrateEnquiry(e: InternalEnquiry, state: StoreState): EnquiryDTO {
  const c = state.creators.find((x) => x.id === e.creatorId)!;
  const p = e.packageId ? state.packages.find((x) => x.id === e.packageId) ?? null : null;
  const linked = state.bookings
    .filter((b) => b.enquiryId === e.id)
    .map((b) => ({
      id: b.id,
      bookingReference: b.bookingReference,
      status: b.status,
      totalAmount: b.totalAmount,
    }));

  return {
    ...e,
    creator: {
      id: c.id,
      name: c.name,
      slug: c.slug,
      referralCode: c.referralCode,
      commissionRate: c.commissionRate,
    },
    package: p
      ? { id: p.id, title: p.title, slug: p.slug, pricePerPerson: p.pricePerPerson, currency: p.currency }
      : null,
    bookings: linked,
  };
}

export function hydrateBooking(b: InternalBooking, state: StoreState): BookingDTO {
  const c = state.creators.find((x) => x.id === b.creatorId)!;
  const p = state.packages.find((x) => x.id === b.packageId)!;
  const e = b.enquiryId ? state.enquiries.find((x) => x.id === b.enquiryId) ?? null : null;
  return {
    ...b,
    creator: {
      id: c.id,
      name: c.name,
      slug: c.slug,
      referralCode: c.referralCode,
      commissionRate: c.commissionRate,
    },
    package: { id: p.id, title: p.title, slug: p.slug },
    enquiry: e ? { id: e.id, referenceCode: e.referenceCode } : null,
  };
}

export function getAgencyDashboardLocal() {
  const state = getStore();
  return {
    packages: state.packages.map((p) => ({
      ...p,
      _count: {
        picks: state.picks.filter((x) => x.packageId === p.id).length,
        enquiries: state.enquiries.filter((x) => x.packageId === p.id).length,
        bookings: state.bookings.filter((x) => x.packageId === p.id).length,
      },
    })),
    creators: state.creators.map((c) => hydrateCreator(c, state, false)),
    enquiries: state.enquiries.map((e) => hydrateEnquiry(e, state)),
    bookings: state.bookings.map((b) => hydrateBooking(b, state)),
  };
}

export function createEnquiryLocal(body: Record<string, unknown>) {
  const state = getStore();
  if (body.consentGiven !== true) {
    return { status: 400 as const, error: "You must give consent before submitting your enquiry." };
  }
  const creatorSlug = String(body.creatorSlug || "").trim();
  const creator = state.creators.find((c) => c.slug === creatorSlug && c.isActive);
  if (!creator) {
    return { status: 404 as const, error: "The referenced creator link is no longer active." };
  }
  const packageSlug = body.packageSlug ? String(body.packageSlug).trim() : null;
  const pkg = packageSlug ? state.packages.find((p) => p.slug === packageSlug) ?? null : null;
  if (packageSlug && !pkg) {
    return { status: 404 as const, error: "The selected holiday package was not found." };
  }

  const travellerName = String(body.travellerName || "").trim();
  const travellerEmail = String(body.travellerEmail || "").trim();
  const travellerPhone = String(body.travellerPhone || "").trim();
  if (travellerName.length < 2 || !travellerEmail.includes("@") || travellerPhone.length < 6) {
    return { status: 400 as const, error: "Please check your enquiry details and confirm consent." };
  }

  const typeRaw = String(body.type || "QUOTE");
  const type =
    typeRaw === "CHANGE_ONE_THING" || typeRaw === "SUGGEST_TRIP" ? typeRaw : "QUOTE";
  const now = new Date().toISOString();
  const entry: InternalEnquiry = {
    id: `enq_${crypto.randomBytes(4).toString("hex")}`,
    referenceCode: randomRef("TJ-ENQ"),
    type,
    creatorId: creator.id,
    packageId: pkg?.id ?? null,
    referralId: creator.referralCode,
    travellerName,
    travellerEmail,
    travellerPhone,
    partySize: Math.max(1, Math.min(30, Number(body.partySize) || 2)),
    preferredDates: String(body.preferredDates || "").trim(),
    message: String(body.message || "").trim(),
    consentGiven: true,
    consentAt: now,
    status: "NEW",
    createdAt: now,
  };
  state.enquiries.unshift(entry);
  return {
    status: 201 as const,
    data: {
      referenceCode: entry.referenceCode,
      referralId: entry.referralId,
      whatsappUrl: buildWhatsAppUrl({
        referenceCode: entry.referenceCode,
        referralId: entry.referralId,
        creatorName: creator.name,
        packageTitle: pkg?.title ?? null,
        type: entry.type,
        travellerName: entry.travellerName,
      }),
      enquiry: hydrateEnquiry(entry, state),
    },
  };
}

export function generateBookingRef(): string {
  return randomRef("TJ-BKG");
}

export function generateSalesCsvLocal(): string {
  const state = getStore();
  const headers = [
    "Booking Reference",
    "Enquiry Reference",
    "Booked Date",
    "Creator Name",
    "Referral ID",
    "Package Title",
    "Traveller Name",
    "Total Amount",
    "Currency",
    "Commission Amount",
    "Status",
    "Notes",
  ];
  const rows = state.bookings.map((b) => {
    const c = state.creators.find((x) => x.id === b.creatorId);
    const p = state.packages.find((x) => x.id === b.packageId);
    const e = b.enquiryId ? state.enquiries.find((x) => x.id === b.enquiryId) : null;
    return [
      b.bookingReference,
      e?.referenceCode ?? "",
      b.bookedAt.split("T")[0],
      c?.name ?? "",
      b.referralId,
      p?.title ?? "",
      b.travellerName,
      b.totalAmount.toFixed(2),
      b.currency,
      b.commissionAmount.toFixed(2),
      b.status,
      b.notes,
    ];
  });
  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n");
}
