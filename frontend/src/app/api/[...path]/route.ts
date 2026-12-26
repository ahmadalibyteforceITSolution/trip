import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createEnquiryLocal,
  createStaffToken,
  generateBookingRef,
  generateSalesCsvLocal,
  getAgencyDashboardLocal,
  getCreatorStorefrontLocal,
  getPackagePageLocal,
  getStore,
  getStorefrontsHubLocal,
  hydrateBooking,
  hydrateEnquiry,
  readCookieFromHeader,
  verifyStaffCredentials,
  verifyStaffToken,
} from "@/lib/fallbackStore";

const isProd = process.env.NODE_ENV === "production";

function requireStaff(req: NextRequest) {
  const token = readCookieFromHeader(req.headers.get("cookie") || "", SESSION_COOKIE_NAME);
  return verifyStaffToken(token);
}

async function readJson(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const route = path.join("/");

  if (route === "health") {
    return NextResponse.json({
      status: "ok",
      service: "tripjodo-frontend-fallback",
      version: "3.0",
      timestamp: new Date().toISOString(),
    });
  }

  if (route === "auth/me") {
    const session = requireStaff(req);
    return NextResponse.json({ authenticated: Boolean(session), email: session?.email ?? null });
  }

  if (route === "storefronts") {
    return NextResponse.json(getStorefrontsHubLocal());
  }

  if (path[0] === "storefronts" && path.length === 2) {
    const data = getCreatorStorefrontLocal(path[1]);
    if (!data) return NextResponse.json({ error: "Creator storefront not found." }, { status: 404 });
    return NextResponse.json(data);
  }

  if (path[0] === "storefronts" && path.length === 3) {
    const data = getPackagePageLocal(path[1], path[2]);
    if (!data) return NextResponse.json({ error: "Holiday package not found." }, { status: 404 });
    return NextResponse.json(data);
  }

  if (path[0] === "agency") {
    const session = requireStaff(req);
    if (!session) return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });

    const dashboard = getAgencyDashboardLocal();
    if (route === "agency/packages") return NextResponse.json({ packages: dashboard.packages });
    if (route === "agency/creators") return NextResponse.json({ creators: dashboard.creators });
    if (route === "agency/enquiries") return NextResponse.json({ enquiries: dashboard.enquiries });
    if (route === "agency/bookings") return NextResponse.json({ bookings: dashboard.bookings });
    if (route === "agency/export") {
      return new NextResponse(generateSalesCsvLocal(), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="tripjodo-sales-export.csv"',
        },
      });
    }
  }

  return NextResponse.json({ error: "API route not found." }, { status: 404 });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const route = path.join("/");
  const body = await readJson(req);

  if (route === "auth/login") {
    const email = String(body.email || "");
    const password = String(body.password || "");
    if (!verifyStaffCredentials(email, password)) {
      return NextResponse.json({ error: "Incorrect staff email or password." }, { status: 401 });
    }
    const res = NextResponse.json({ authenticated: true, email: email.toLowerCase() });
    res.cookies.set(SESSION_COOKIE_NAME, createStaffToken(email.toLowerCase()), {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  }

  if (route === "auth/logout") {
    const res = NextResponse.json({ authenticated: false });
    res.cookies.set(SESSION_COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  }

  if (route === "enquiries") {
    const result = createEnquiryLocal(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result.data, { status: 201 });
  }

  const session = requireStaff(req);
  if (!session) return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });

  const state = getStore();

  if (route === "agency/packages") {
    const now = new Date().toISOString();
    const slug = String(body.slug || "").trim();
    if (!slug || state.packages.some((p) => p.slug === slug)) {
      return NextResponse.json({ error: "Slug must be unique and non-empty." }, { status: 409 });
    }
    const pkg = {
      id: `pkg_${crypto.randomBytes(4).toString("hex")}`,
      slug,
      title: String(body.title || "").trim(),
      destination: String(body.destination || "").trim(),
      durationDays: Number(body.durationDays || 7),
      pricePerPerson: Number(body.pricePerPerson || 0),
      currency: String(body.currency || "GBP").toUpperCase(),
      availableDates: String(body.availableDates || ""),
      videoUrl: String(body.videoUrl || ""),
      heroImageUrl: String(body.heroImageUrl || ""),
      summary: String(body.summary || ""),
      itineraryJson: JSON.stringify(Array.isArray(body.itinerary) ? body.itinerary : []),
      inclusionsJson: JSON.stringify(Array.isArray(body.inclusions) ? body.inclusions : []),
      extrasJson: JSON.stringify(Array.isArray(body.extras) ? body.extras : []),
      isPublished: body.isPublished !== false,
      createdAt: now,
      updatedAt: now,
    };
    state.packages.unshift(pkg);
    return NextResponse.json({ package: pkg }, { status: 201 });
  }

  if (route === "agency/creators") {
    const slug = String(body.slug || "").trim();
    const referralCode = String(body.referralCode || "").trim().toUpperCase();
    if (!slug || !referralCode) {
      return NextResponse.json({ error: "Slug and referral code are required." }, { status: 400 });
    }
    if (state.creators.some((c) => c.slug === slug || c.referralCode === referralCode)) {
      return NextResponse.json(
        { error: "Creator slug or referral code already exists." },
        { status: 409 }
      );
    }
    const creator = {
      id: `ctr_${crypto.randomBytes(4).toString("hex")}`,
      slug,
      name: String(body.name || "").trim(),
      handle: String(body.handle || "").trim(),
      location: String(body.location || "").trim(),
      bio: String(body.bio || "").trim(),
      personalNote: String(body.personalNote || "").trim(),
      referralCode,
      commissionRate: Number(body.commissionRate ?? 0.08),
      isActive: body.isActive !== false,
    };
    state.creators.push(creator);
    return NextResponse.json({ creator: { ...creator, picks: [] } }, { status: 201 });
  }

  if (route === "agency/bookings") {
    const creator = state.creators.find((c) => c.id === String(body.creatorId || ""));
    const pkg = state.packages.find((p) => p.id === String(body.packageId || ""));
    if (!creator || !pkg) {
      return NextResponse.json({ error: "Creator or package not found." }, { status: 404 });
    }
    const totalAmount = Number(body.totalAmount || 0);
    if (!(totalAmount > 0)) {
      return NextResponse.json({ error: "Total amount must be positive." }, { status: 400 });
    }
    const booking = {
      id: `bkg_${crypto.randomBytes(4).toString("hex")}`,
      bookingReference: generateBookingRef(),
      enquiryId: body.enquiryId ? String(body.enquiryId) : null,
      creatorId: creator.id,
      packageId: pkg.id,
      referralId: creator.referralCode,
      travellerName: String(body.travellerName || "").trim(),
      totalAmount,
      currency: String(body.currency || "GBP").toUpperCase(),
      commissionAmount: Number((totalAmount * creator.commissionRate).toFixed(2)),
      status: String(body.status || "CONFIRMED") as "CONFIRMED" | "PAID" | "FULFILLED" | "CANCELLED",
      notes: String(body.notes || ""),
      bookedAt: new Date().toISOString(),
    };
    state.bookings.unshift(booking);
    if (booking.enquiryId) {
      const enq = state.enquiries.find((e) => e.id === booking.enquiryId);
      if (enq) enq.status = "BOOKED";
    }
    return NextResponse.json({ booking: hydrateBooking(booking, state) }, { status: 201 });
  }

  return NextResponse.json({ error: "API route not found." }, { status: 404 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const session = requireStaff(req);
  if (!session) return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });

  const body = await readJson(req);
  const state = getStore();

  if (path[0] === "agency" && path[1] === "packages" && path[2]) {
    const pkg = state.packages.find((p) => p.id === path[2]);
    if (!pkg) return NextResponse.json({ error: "Package not found." }, { status: 404 });
    Object.assign(pkg, {
      ...(body.slug !== undefined && { slug: String(body.slug) }),
      ...(body.title !== undefined && { title: String(body.title) }),
      ...(body.destination !== undefined && { destination: String(body.destination) }),
      ...(body.durationDays !== undefined && { durationDays: Number(body.durationDays) }),
      ...(body.pricePerPerson !== undefined && { pricePerPerson: Number(body.pricePerPerson) }),
      ...(body.currency !== undefined && { currency: String(body.currency).toUpperCase() }),
      ...(body.availableDates !== undefined && { availableDates: String(body.availableDates) }),
      ...(body.videoUrl !== undefined && { videoUrl: String(body.videoUrl) }),
      ...(body.heroImageUrl !== undefined && { heroImageUrl: String(body.heroImageUrl) }),
      ...(body.summary !== undefined && { summary: String(body.summary) }),
      ...(body.itinerary !== undefined && { itineraryJson: JSON.stringify(body.itinerary) }),
      ...(body.inclusions !== undefined && { inclusionsJson: JSON.stringify(body.inclusions) }),
      ...(body.extras !== undefined && { extrasJson: JSON.stringify(body.extras) }),
      ...(body.isPublished !== undefined && { isPublished: Boolean(body.isPublished) }),
      updatedAt: new Date().toISOString(),
    });
    return NextResponse.json({ package: pkg });
  }

  if (path[0] === "agency" && path[1] === "creators" && path[2]) {
    const creator = state.creators.find((c) => c.id === path[2]);
    if (!creator) return NextResponse.json({ error: "Creator not found." }, { status: 404 });

    const pickIds = [
      body.featuredPackageId,
      body.alternative1PackageId,
      body.alternative2PackageId,
    ].filter((v): v is string => Boolean(v));
    if (new Set(pickIds).size !== pickIds.length) {
      return NextResponse.json(
        { error: "Each storefront pick slot must use a different package." },
        { status: 400 }
      );
    }

    if (body.name !== undefined) creator.name = String(body.name);
    if (body.handle !== undefined) creator.handle = String(body.handle);
    if (body.location !== undefined) creator.location = String(body.location);
    if (body.bio !== undefined) creator.bio = String(body.bio);
    if (body.personalNote !== undefined) creator.personalNote = String(body.personalNote);
    if (body.referralCode !== undefined) creator.referralCode = String(body.referralCode).toUpperCase();
    if (body.commissionRate !== undefined) creator.commissionRate = Number(body.commissionRate);
    if (body.isActive !== undefined) creator.isActive = Boolean(body.isActive);

    const hasPickUpdates =
      body.featuredPackageId !== undefined ||
      body.alternative1PackageId !== undefined ||
      body.alternative2PackageId !== undefined;

    if (hasPickUpdates) {
      state.picks = state.picks.filter((p) => p.creatorId !== creator.id);
      const slots: Array<["FEATURED" | "ALTERNATIVE_1" | "ALTERNATIVE_2", unknown, unknown]> = [
        ["FEATURED", body.featuredPackageId, body.featuredNote],
        ["ALTERNATIVE_1", body.alternative1PackageId, body.alternative1Note],
        ["ALTERNATIVE_2", body.alternative2PackageId, body.alternative2Note],
      ];
      for (const [slot, pkgId, note] of slots) {
        if (pkgId) {
          state.picks.push({
            id: `pick_${crypto.randomBytes(4).toString("hex")}`,
            creatorId: creator.id,
            packageId: String(pkgId),
            slot,
            creatorNote: String(note || ""),
          });
        }
      }
    }

    const hydrated = getAgencyDashboardLocal().creators.find((c) => c.id === creator.id)!;
    return NextResponse.json({ creator: hydrated });
  }

  if (path[0] === "agency" && path[1] === "enquiries" && path[2]) {
    const enq = state.enquiries.find((e) => e.id === path[2]);
    if (!enq) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    enq.status = String(body.status || enq.status) as typeof enq.status;
    return NextResponse.json({ enquiry: hydrateEnquiry(enq, state) });
  }

  return NextResponse.json({ error: "API route not found." }, { status: 404 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const session = requireStaff(req);
  if (!session) return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });

  const state = getStore();
  if (path[0] === "agency" && path[1] === "packages" && path[2]) {
    const id = path[2];
    const hasLinked =
      state.enquiries.some((e) => e.packageId === id) ||
      state.bookings.some((b) => b.packageId === id);
    if (hasLinked) {
      return NextResponse.json(
        { error: "This package has linked enquiries or bookings. Unpublish it instead of deleting." },
        { status: 409 }
      );
    }
    const idx = state.packages.findIndex((p) => p.id === id);
    if (idx === -1) return NextResponse.json({ error: "Package not found." }, { status: 404 });
    state.packages.splice(idx, 1);
    state.picks = state.picks.filter((p) => p.packageId !== id);
    return NextResponse.json({ deleted: true });
  }

  return NextResponse.json({ error: "API route not found." }, { status: 404 });
}
