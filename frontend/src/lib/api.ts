import {
  SESSION_COOKIE_NAME,
  getAgencyDashboardLocal,
  getCreatorStorefrontLocal,
  getPackagePageLocal,
  getStorefrontsHubLocal,
  readCookieFromHeader,
  verifyStaffToken,
} from "./fallbackStore";
import type {
  BookingDTO,
  CreatorSummaryDTO,
  EnquiryDTO,
  PackageDTO,
  PackagePageResponse,
  StorefrontResponse,
} from "./types";

export const BACKEND_URL = process.env.BACKEND_URL?.trim() || "";

async function backendFetch<T>(
  path: string,
  options?: { cookieHeader?: string; allowNotFound?: boolean }
): Promise<T | null> {
  const headers: HeadersInit = {};
  if (options?.cookieHeader) {
    headers.cookie = options.cookieHeader;
  }

  const res = await fetch(`${BACKEND_URL.replace(/\/$/, "")}${path}`, {
    headers,
    cache: "no-store",
  });

  if (options?.allowNotFound && res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Backend request failed (${res.status}) for ${path}`);
  }
  return (await res.json()) as T;
}

export async function fetchStorefrontsHub(): Promise<{
  creators: CreatorSummaryDTO[];
  packages: PackageDTO[];
}> {
  if (!BACKEND_URL) return getStorefrontsHubLocal();
  const data = await backendFetch<{
    creators: CreatorSummaryDTO[];
    packages: PackageDTO[];
  }>("/api/storefronts");
  return data ?? { creators: [], packages: [] };
}

export async function fetchCreatorStorefront(
  creatorSlug: string
): Promise<StorefrontResponse | null> {
  if (!BACKEND_URL) return getCreatorStorefrontLocal(creatorSlug);
  return backendFetch<StorefrontResponse>(
    `/api/storefronts/${encodeURIComponent(creatorSlug)}`,
    { allowNotFound: true }
  );
}

export async function fetchPackagePage(
  creatorSlug: string,
  tripSlug: string
): Promise<PackagePageResponse | null> {
  if (!BACKEND_URL) return getPackagePageLocal(creatorSlug, tripSlug);
  return backendFetch<PackagePageResponse>(
    `/api/storefronts/${encodeURIComponent(creatorSlug)}/${encodeURIComponent(tripSlug)}`,
    { allowNotFound: true }
  );
}

export async function fetchStaffSession(
  cookieHeader: string
): Promise<{ authenticated: boolean; email: string | null }> {
  if (!BACKEND_URL) {
    const token = readCookieFromHeader(cookieHeader, SESSION_COOKIE_NAME);
    const session = verifyStaffToken(token);
    return { authenticated: Boolean(session), email: session?.email ?? null };
  }
  const data = await backendFetch<{ authenticated: boolean; email: string | null }>(
    "/api/auth/me",
    { cookieHeader }
  );
  return data ?? { authenticated: false, email: null };
}

export async function fetchAgencyDashboardData(cookieHeader: string): Promise<{
  packages: PackageDTO[];
  creators: CreatorSummaryDTO[];
  enquiries: EnquiryDTO[];
  bookings: BookingDTO[];
}> {
  if (!BACKEND_URL) return getAgencyDashboardLocal();
  const [pkgRes, creatorRes, enqRes, bkgRes] = await Promise.all([
    backendFetch<{ packages: PackageDTO[] }>("/api/agency/packages", { cookieHeader }),
    backendFetch<{ creators: CreatorSummaryDTO[] }>("/api/agency/creators", { cookieHeader }),
    backendFetch<{ enquiries: EnquiryDTO[] }>("/api/agency/enquiries", { cookieHeader }),
    backendFetch<{ bookings: BookingDTO[] }>("/api/agency/bookings", { cookieHeader }),
  ]);

  return {
    packages: pkgRes?.packages ?? [],
    creators: creatorRes?.creators ?? [],
    enquiries: enqRes?.enquiries ?? [],
    bookings: bkgRes?.bookings ?? [],
  };
}
