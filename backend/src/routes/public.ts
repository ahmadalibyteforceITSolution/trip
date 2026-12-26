import { Router } from "express";
import { prisma } from "../lib/db";
import { asyncHandler } from "../lib/asyncHandler";
import { buildWhatsAppFollowUpUrl, generateEnquiryReference } from "../lib/references";
import { enquiryCreateSchema } from "../lib/validation";

export const publicRouter = Router();

const SLOT_ORDER: Record<string, number> = {
  FEATURED: 0,
  ALTERNATIVE_1: 1,
  ALTERNATIVE_2: 2,
};

function sortPicks<T extends { slot: string }>(picks: T[]): T[] {
  return [...picks].sort((a, b) => (SLOT_ORDER[a.slot] ?? 9) - (SLOT_ORDER[b.slot] ?? 9));
}

publicRouter.get(
  "/storefronts",
  asyncHandler(async (_req, res) => {
    const [creators, packages] = await Promise.all([
      prisma.creator.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        include: {
          picks: {
            include: { package: true },
          },
        },
      }),
      prisma.package.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    const formattedCreators = creators.map((creator) => ({
      ...creator,
      picks: sortPicks(creator.picks.filter((p) => p.package.isPublished)),
    }));

    res.json({ creators: formattedCreators, packages });
  })
);

publicRouter.get(
  "/storefronts/:creatorSlug",
  asyncHandler(async (req, res) => {
    const { creatorSlug } = req.params;
    const creator = await prisma.creator.findUnique({
      where: { slug: creatorSlug },
      include: {
        picks: {
          include: { package: true },
        },
      },
    });

    if (!creator || !creator.isActive) {
      res.status(404).json({ error: "Creator storefront not found." });
      return;
    }

    const publishedPicks = sortPicks(creator.picks.filter((p) => p.package.isPublished));
    const featuredPick = publishedPicks.find((p) => p.slot === "FEATURED") ?? null;
    const alternativePicks = publishedPicks
      .filter((p) => p.slot !== "FEATURED")
      .slice(0, 2);

    res.json({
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
      featuredPick,
      alternativePicks,
    });
  })
);

publicRouter.get(
  "/storefronts/:creatorSlug/:tripSlug",
  asyncHandler(async (req, res) => {
    const { creatorSlug, tripSlug } = req.params;

    const [creator, pkg] = await Promise.all([
      prisma.creator.findUnique({
        where: { slug: creatorSlug },
        include: { picks: true },
      }),
      prisma.package.findUnique({
        where: { slug: tripSlug },
      }),
    ]);

    if (!creator || !creator.isActive) {
      res.status(404).json({ error: "Creator storefront not found." });
      return;
    }
    if (!pkg || !pkg.isPublished) {
      res.status(404).json({ error: "Holiday package not found." });
      return;
    }

    const matchedPick = creator.picks.find((p) => p.packageId === pkg.id) ?? null;

    res.json({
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
      pickSlot: matchedPick?.slot ?? null,
      creatorNote: matchedPick?.creatorNote ?? "",
      package: pkg,
    });
  })
);

publicRouter.post(
  "/enquiries",
  asyncHandler(async (req, res) => {
    const parsed = enquiryCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please check your enquiry details and confirm consent.",
        issues: parsed.error.flatten(),
      });
      return;
    }

    const input = parsed.data;
    const creator = await prisma.creator.findUnique({
      where: { slug: input.creatorSlug },
    });

    if (!creator || !creator.isActive) {
      res.status(404).json({ error: "The referenced creator link is no longer active." });
      return;
    }

    let pkg: { id: string; title: string; slug: string } | null = null;
    if (input.packageSlug) {
      pkg = await prisma.package.findUnique({
        where: { slug: input.packageSlug },
        select: { id: true, title: true, slug: true },
      });
      if (!pkg) {
        res.status(404).json({ error: "The selected holiday package was not found." });
        return;
      }
    }

    let referenceCode = generateEnquiryReference();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await prisma.enquiry.findUnique({ where: { referenceCode } });
      if (!existing) break;
      referenceCode = generateEnquiryReference();
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        referenceCode,
        type: input.type,
        creatorId: creator.id,
        packageId: pkg?.id ?? null,
        referralId: creator.referralCode,
        travellerName: input.travellerName,
        travellerEmail: input.travellerEmail,
        travellerPhone: input.travellerPhone,
        partySize: input.partySize,
        preferredDates: input.preferredDates,
        message: input.message,
        consentGiven: true,
        consentAt: new Date(),
        status: "NEW",
      },
      include: {
        creator: { select: { name: true, slug: true, referralCode: true } },
        package: { select: { title: true, slug: true } },
      },
    });

    const whatsappUrl = buildWhatsAppFollowUpUrl({
      referenceCode: enquiry.referenceCode,
      referralId: enquiry.referralId,
      creatorName: creator.name,
      packageTitle: pkg?.title ?? null,
      type: enquiry.type,
      travellerName: enquiry.travellerName,
    });

    res.status(201).json({
      referenceCode: enquiry.referenceCode,
      referralId: enquiry.referralId,
      whatsappUrl,
      enquiry,
    });
  })
);
