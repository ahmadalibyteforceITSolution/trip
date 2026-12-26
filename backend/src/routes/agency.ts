import { Router } from "express";
import { prisma } from "../lib/db";
import { asyncHandler } from "../lib/asyncHandler";
import { requireStaff, type StaffRequest } from "../lib/auth";
import { escapeCsvCell, generateBookingReference } from "../lib/references";
import {
  bookingCreateSchema,
  creatorCreateSchema,
  creatorUpdateSchema,
  enquiryStatusSchema,
  packageInputSchema,
  packageUpdateSchema,
} from "../lib/validation";

export const agencyRouter = Router();

agencyRouter.use(requireStaff);

const SLOT_ORDER: Record<string, number> = {
  FEATURED: 0,
  ALTERNATIVE_1: 1,
  ALTERNATIVE_2: 2,
};

// ---------------- PACKAGES ----------------

agencyRouter.get(
  "/packages",
  asyncHandler(async (_req: StaffRequest, res) => {
    const packages = await prisma.package.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { picks: true, enquiries: true, bookings: true },
        },
      },
    });
    res.json({ packages });
  })
);

agencyRouter.post(
  "/packages",
  asyncHandler(async (req: StaffRequest, res) => {
    const parsed = packageInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid package details.", issues: parsed.error.flatten() });
      return;
    }

    const d = parsed.data;
    const pkg = await prisma.package.create({
      data: {
        slug: d.slug,
        title: d.title,
        destination: d.destination,
        durationDays: d.durationDays,
        pricePerPerson: d.pricePerPerson,
        currency: d.currency.toUpperCase(),
        availableDates: d.availableDates,
        videoUrl: d.videoUrl,
        heroImageUrl: d.heroImageUrl,
        summary: d.summary,
        itineraryJson: JSON.stringify(d.itinerary),
        inclusionsJson: JSON.stringify(d.inclusions),
        extrasJson: JSON.stringify(d.extras),
        isPublished: d.isPublished,
      },
    });

    res.status(201).json({ package: pkg });
  })
);

agencyRouter.patch(
  "/packages/:id",
  asyncHandler(async (req: StaffRequest, res) => {
    const { id } = req.params;
    const parsed = packageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid package update.", issues: parsed.error.flatten() });
      return;
    }

    const d = parsed.data;
    const pkg = await prisma.package.update({
      where: { id },
      data: {
        ...(d.slug !== undefined && { slug: d.slug }),
        ...(d.title !== undefined && { title: d.title }),
        ...(d.destination !== undefined && { destination: d.destination }),
        ...(d.durationDays !== undefined && { durationDays: d.durationDays }),
        ...(d.pricePerPerson !== undefined && { pricePerPerson: d.pricePerPerson }),
        ...(d.currency !== undefined && { currency: d.currency.toUpperCase() }),
        ...(d.availableDates !== undefined && { availableDates: d.availableDates }),
        ...(d.videoUrl !== undefined && { videoUrl: d.videoUrl }),
        ...(d.heroImageUrl !== undefined && { heroImageUrl: d.heroImageUrl }),
        ...(d.summary !== undefined && { summary: d.summary }),
        ...(d.itinerary !== undefined && { itineraryJson: JSON.stringify(d.itinerary) }),
        ...(d.inclusions !== undefined && { inclusionsJson: JSON.stringify(d.inclusions) }),
        ...(d.extras !== undefined && { extrasJson: JSON.stringify(d.extras) }),
        ...(d.isPublished !== undefined && { isPublished: d.isPublished }),
      },
    });

    res.json({ package: pkg });
  })
);

agencyRouter.delete(
  "/packages/:id",
  asyncHandler(async (req: StaffRequest, res) => {
    const { id } = req.params;
    const usage = await prisma.package.findUnique({
      where: { id },
      include: { _count: { select: { enquiries: true, bookings: true } } },
    });
    if (!usage) {
      res.status(404).json({ error: "Package not found." });
      return;
    }
    if (usage._count.enquiries > 0 || usage._count.bookings > 0) {
      res.status(409).json({
        error: "This package has linked enquiries or bookings. Unpublish it instead of deleting.",
      });
      return;
    }
    await prisma.package.delete({ where: { id } });
    res.json({ deleted: true });
  })
);

// ---------------- CREATORS & PICKS ----------------

agencyRouter.get(
  "/creators",
  asyncHandler(async (_req: StaffRequest, res) => {
    const creators = await prisma.creator.findMany({
      orderBy: { name: "asc" },
      include: {
        picks: {
          include: { package: { select: { id: true, title: true, slug: true, isPublished: true } } },
        },
        _count: {
          select: { enquiries: true, bookings: true },
        },
      },
    });

    const formatted = creators.map((c) => ({
      ...c,
      picks: [...c.picks].sort((a, b) => (SLOT_ORDER[a.slot] ?? 9) - (SLOT_ORDER[b.slot] ?? 9)),
    }));

    res.json({ creators: formatted });
  })
);

agencyRouter.post(
  "/creators",
  asyncHandler(async (req: StaffRequest, res) => {
    const parsed = creatorCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid creator details.", issues: parsed.error.flatten() });
      return;
    }

    const creator = await prisma.creator.create({
      data: parsed.data,
      include: { picks: { include: { package: true } } },
    });

    res.status(201).json({ creator });
  })
);

agencyRouter.patch(
  "/creators/:id",
  asyncHandler(async (req: StaffRequest, res) => {
    const { id } = req.params;
    const parsed = creatorUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid creator update.", issues: parsed.error.flatten() });
      return;
    }

    const d = parsed.data;
    const hasPickUpdates =
      d.featuredPackageId !== undefined ||
      d.alternative1PackageId !== undefined ||
      d.alternative2PackageId !== undefined;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.creator.update({
        where: { id },
        data: {
          ...(d.name !== undefined && { name: d.name }),
          ...(d.handle !== undefined && { handle: d.handle }),
          ...(d.location !== undefined && { location: d.location }),
          ...(d.bio !== undefined && { bio: d.bio }),
          ...(d.personalNote !== undefined && { personalNote: d.personalNote }),
          ...(d.referralCode !== undefined && { referralCode: d.referralCode }),
          ...(d.commissionRate !== undefined && { commissionRate: d.commissionRate }),
          ...(d.isActive !== undefined && { isActive: d.isActive }),
        },
      });

      if (hasPickUpdates) {
        const slots: Array<{
          slot: "FEATURED" | "ALTERNATIVE_1" | "ALTERNATIVE_2";
          packageId: string | null | undefined;
          creatorNote: string | undefined;
        }> = [
          { slot: "FEATURED", packageId: d.featuredPackageId, creatorNote: d.featuredNote },
          {
            slot: "ALTERNATIVE_1",
            packageId: d.alternative1PackageId,
            creatorNote: d.alternative1Note,
          },
          {
            slot: "ALTERNATIVE_2",
            packageId: d.alternative2PackageId,
            creatorNote: d.alternative2Note,
          },
        ];

        // Clear all existing picks first to avoid unique (creatorId, packageId) swap collisions
        const existingPicks = await tx.creatorPick.findMany({ where: { creatorId: id } });
        const bySlot = new Map(existingPicks.map((p) => [p.slot, p]));

        await tx.creatorPick.deleteMany({ where: { creatorId: id } });

        for (const s of slots) {
          const prev = bySlot.get(s.slot);
          const nextPkgId = s.packageId === undefined ? prev?.packageId : s.packageId;
          const nextNote = s.creatorNote === undefined ? prev?.creatorNote ?? "" : s.creatorNote;
          if (nextPkgId) {
            await tx.creatorPick.create({
              data: {
                creatorId: id,
                packageId: nextPkgId,
                slot: s.slot,
                creatorNote: nextNote,
              },
            });
          }
        }
      }

      return tx.creator.findUniqueOrThrow({
        where: { id },
        include: {
          picks: {
            include: { package: { select: { id: true, title: true, slug: true, isPublished: true } } },
          },
          _count: {
            select: { enquiries: true, bookings: true },
          },
        },
      });
    });

    res.json({
      creator: {
        ...updated,
        picks: [...updated.picks].sort((a, b) => (SLOT_ORDER[a.slot] ?? 9) - (SLOT_ORDER[b.slot] ?? 9)),
      },
    });
  })
);

// ---------------- ENQUIRIES / LEADS ----------------

agencyRouter.get(
  "/enquiries",
  asyncHandler(async (_req: StaffRequest, res) => {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        creator: { select: { id: true, name: true, slug: true, referralCode: true, commissionRate: true } },
        package: { select: { id: true, title: true, slug: true, pricePerPerson: true, currency: true } },
        bookings: { select: { id: true, bookingReference: true, status: true, totalAmount: true } },
      },
    });
    res.json({ enquiries });
  })
);

agencyRouter.patch(
  "/enquiries/:id",
  asyncHandler(async (req: StaffRequest, res) => {
    const { id } = req.params;
    const parsed = enquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid enquiry status.", issues: parsed.error.flatten() });
      return;
    }

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: { status: parsed.data.status },
      include: {
        creator: { select: { id: true, name: true, slug: true, referralCode: true, commissionRate: true } },
        package: { select: { id: true, title: true, slug: true, pricePerPerson: true, currency: true } },
        bookings: { select: { id: true, bookingReference: true, status: true, totalAmount: true } },
      },
    });

    res.json({ enquiry });
  })
);

// ---------------- BOOKINGS ----------------

agencyRouter.get(
  "/bookings",
  asyncHandler(async (_req: StaffRequest, res) => {
    const bookings = await prisma.booking.findMany({
      orderBy: { bookedAt: "desc" },
      include: {
        creator: { select: { id: true, name: true, slug: true, referralCode: true, commissionRate: true } },
        package: { select: { id: true, title: true, slug: true } },
        enquiry: { select: { id: true, referenceCode: true } },
      },
    });
    res.json({ bookings });
  })
);

agencyRouter.post(
  "/bookings",
  asyncHandler(async (req: StaffRequest, res) => {
    const parsed = bookingCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid booking details.", issues: parsed.error.flatten() });
      return;
    }

    const d = parsed.data;
    const [creator, pkg] = await Promise.all([
      prisma.creator.findUnique({ where: { id: d.creatorId } }),
      prisma.package.findUnique({ where: { id: d.packageId } }),
    ]);

    if (!creator) {
      res.status(404).json({ error: "Selected creator not found." });
      return;
    }
    if (!pkg) {
      res.status(404).json({ error: "Selected package not found." });
      return;
    }

    let bookingReference = generateBookingReference();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await prisma.booking.findUnique({ where: { bookingReference } });
      if (!existing) break;
      bookingReference = generateBookingReference();
    }

    const commissionAmount =
      d.commissionAmount !== undefined
        ? Number(d.commissionAmount.toFixed(2))
        : Number((d.totalAmount * creator.commissionRate).toFixed(2));

    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          bookingReference,
          enquiryId: d.enquiryId || null,
          creatorId: creator.id,
          packageId: pkg.id,
          referralId: creator.referralCode,
          travellerName: d.travellerName,
          totalAmount: d.totalAmount,
          currency: d.currency.toUpperCase(),
          commissionAmount,
          status: d.status,
          notes: d.notes,
          bookedAt: d.bookedAt ? new Date(d.bookedAt) : new Date(),
        },
        include: {
          creator: { select: { id: true, name: true, slug: true, referralCode: true, commissionRate: true } },
          package: { select: { id: true, title: true, slug: true } },
          enquiry: { select: { id: true, referenceCode: true } },
        },
      });

      if (d.enquiryId) {
        await tx.enquiry.update({
          where: { id: d.enquiryId },
          data: { status: "BOOKED" },
        });
      }

      return created;
    });

    res.status(201).json({ booking });
  })
);

// ---------------- CSV SALES EXPORT ----------------

agencyRouter.get(
  "/export",
  asyncHandler(async (_req: StaffRequest, res) => {
    const bookings = await prisma.booking.findMany({
      orderBy: { bookedAt: "desc" },
      include: {
        creator: { select: { name: true } },
        package: { select: { title: true } },
        enquiry: { select: { referenceCode: true } },
      },
    });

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

    const rows = bookings.map((b) => [
      b.bookingReference,
      b.enquiry?.referenceCode ?? "",
      b.bookedAt.toISOString().split("T")[0],
      b.creator.name,
      b.referralId,
      b.package.title,
      b.travellerName,
      b.totalAmount.toFixed(2),
      b.currency,
      b.commissionAmount.toFixed(2),
      b.status,
      b.notes,
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="tripjodo-sales-export.csv"');
    res.status(200).send(csv);
  })
);
