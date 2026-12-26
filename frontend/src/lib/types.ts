export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface PackageExtra {
  name: string;
  price: number;
}

export interface PackageDTO {
  id: string;
  slug: string;
  title: string;
  destination: string;
  durationDays: number;
  pricePerPerson: number;
  currency: string;
  availableDates: string;
  videoUrl: string;
  heroImageUrl: string;
  summary: string;
  itineraryJson: string;
  inclusionsJson: string;
  extrasJson: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    picks: number;
    enquiries: number;
    bookings: number;
  };
}

export interface CreatorPickDTO {
  id: string;
  creatorId: string;
  packageId: string;
  slot: "FEATURED" | "ALTERNATIVE_1" | "ALTERNATIVE_2" | string;
  creatorNote: string;
  package: PackageDTO;
}

export interface CreatorSummaryDTO {
  id: string;
  slug: string;
  name: string;
  handle: string;
  location: string;
  bio: string;
  personalNote: string;
  referralCode: string;
  commissionRate?: number;
  isActive?: boolean;
  picks?: CreatorPickDTO[];
  _count?: {
    enquiries: number;
    bookings: number;
  };
}

export interface StorefrontResponse {
  creator: CreatorSummaryDTO;
  featuredPick: CreatorPickDTO | null;
  alternativePicks: CreatorPickDTO[];
}

export interface PackagePageResponse {
  creator: CreatorSummaryDTO;
  pickSlot: string | null;
  creatorNote: string;
  package: PackageDTO;
}

export interface EnquiryDTO {
  id: string;
  referenceCode: string;
  type: "QUOTE" | "CHANGE_ONE_THING" | "SUGGEST_TRIP" | string;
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
  status: "NEW" | "CONTACTED" | "QUOTED" | "BOOKED" | "CLOSED" | string;
  createdAt: string;
  creator: {
    id: string;
    name: string;
    slug: string;
    referralCode: string;
    commissionRate: number;
  };
  package: {
    id: string;
    title: string;
    slug: string;
    pricePerPerson: number;
    currency: string;
  } | null;
  bookings: Array<{
    id: string;
    bookingReference: string;
    status: string;
    totalAmount: number;
  }>;
}

export interface BookingDTO {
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
  status: "CONFIRMED" | "PAID" | "FULFILLED" | "CANCELLED" | string;
  notes: string;
  bookedAt: string;
  creator: {
    id: string;
    name: string;
    slug: string;
    referralCode: string;
    commissionRate: number;
  };
  package: {
    id: string;
    title: string;
    slug: string;
  };
  enquiry: {
    id: string;
    referenceCode: string;
  } | null;
}
