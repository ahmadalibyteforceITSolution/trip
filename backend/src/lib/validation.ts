import { z } from "zod";

export const ENQUIRY_TYPES = ["QUOTE", "CHANGE_ONE_THING", "SUGGEST_TRIP"] as const;
export const ENQUIRY_STATUSES = ["NEW", "CONTACTED", "QUOTED", "BOOKED", "CLOSED"] as const;
export const BOOKING_STATUSES = ["CONFIRMED", "PAID", "FULFILLED", "CANCELLED"] as const;

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid staff email."),
  password: z.string().min(1, "Password is required."),
});

export const enquiryCreateSchema = z.object({
  type: z.enum(ENQUIRY_TYPES),
  creatorSlug: z.string().trim().min(1, "Creator link is required."),
  packageSlug: z.string().trim().optional().nullable(),
  travellerName: z.string().trim().min(2, "Please enter your name.").max(120),
  travellerEmail: z.string().trim().email("Please enter a valid email address."),
  travellerPhone: z.string().trim().min(6, "Please enter a contact phone or WhatsApp number.").max(40),
  partySize: z.coerce.number().int().min(1).max(30).default(2),
  preferredDates: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  consentGiven: z.literal(true, {
    errorMap: () => ({
      message: "You must give consent before submitting your enquiry.",
    }),
  }),
});

export const itineraryItemSchema = z.object({
  day: z.coerce.number().int().min(1),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1000),
});

export const extraItemSchema = z.object({
  name: z.string().trim().min(1).max(160),
  price: z.coerce.number().min(0),
});

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const packageInputSchema = z.object({
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(3).max(140),
  destination: z.string().trim().min(2).max(140),
  durationDays: z.coerce.number().int().min(1).max(60),
  pricePerPerson: z.coerce.number().positive(),
  currency: z.string().trim().min(3).max(3).default("GBP"),
  availableDates: z.string().trim().min(2).max(180),
  videoUrl: z.string().trim().url("Please provide a valid external video URL."),
  heroImageUrl: z.string().trim().url("Please provide a valid image URL."),
  summary: z.string().trim().min(10).max(1200),
  itinerary: z.array(itineraryItemSchema).default([]),
  inclusions: z.array(z.string().trim().min(1)).default([]),
  extras: z.array(extraItemSchema).default([]),
  isPublished: z.boolean().default(true),
});

export const packageUpdateSchema = packageInputSchema.partial();

export const creatorCreateSchema = z.object({
  slug: z.string().trim().regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2).max(100),
  handle: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  bio: z.string().trim().min(5).max(800),
  personalNote: z.string().trim().min(5).max(800),
  referralCode: z.string().trim().min(3).max(40).transform((v) => v.toUpperCase()),
  commissionRate: z.coerce.number().min(0).max(0.5).default(0.08),
  isActive: z.boolean().default(true),
});

export const creatorUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    handle: z.string().trim().min(2).max(80).optional(),
    location: z.string().trim().min(2).max(120).optional(),
    bio: z.string().trim().min(5).max(800).optional(),
    personalNote: z.string().trim().min(5).max(800).optional(),
    referralCode: z.string().trim().min(3).max(40).transform((v) => v.toUpperCase()).optional(),
    commissionRate: z.coerce.number().min(0).max(0.5).optional(),
    isActive: z.boolean().optional(),
    featuredPackageId: z.string().trim().nullable().optional(),
    featuredNote: z.string().trim().max(500).optional(),
    alternative1PackageId: z.string().trim().nullable().optional(),
    alternative1Note: z.string().trim().max(500).optional(),
    alternative2PackageId: z.string().trim().nullable().optional(),
    alternative2Note: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    const ids = [
      data.featuredPackageId,
      data.alternative1PackageId,
      data.alternative2PackageId,
    ].filter((v): v is string => Boolean(v));
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Each storefront pick slot must use a different package.",
        path: ["featuredPackageId"],
      });
    }
  });

export const enquiryStatusSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
});

export const bookingCreateSchema = z.object({
  enquiryId: z.string().trim().optional().nullable(),
  creatorId: z.string().trim().min(1, "Creator is required."),
  packageId: z.string().trim().min(1, "Package is required."),
  travellerName: z.string().trim().min(2).max(120),
  totalAmount: z.coerce.number().positive("Total amount must be positive."),
  currency: z.string().trim().min(3).max(3).default("GBP"),
  commissionAmount: z.coerce.number().min(0).optional(),
  status: z.enum(BOOKING_STATUSES).default("CONFIRMED"),
  notes: z.string().trim().max(1000).optional().default(""),
  bookedAt: z.string().datetime().optional(),
});
