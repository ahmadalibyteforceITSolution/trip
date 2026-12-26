import crypto from "node:crypto";
import { env } from "../config/env";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

export function generateEnquiryReference(): string {
  return `TJ-ENQ-${randomCode(6)}`;
}

export function generateBookingReference(): string {
  return `TJ-BKG-${randomCode(6)}`;
}

export function buildWhatsAppFollowUpUrl(params: {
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
    `Hi TripJodo team,`,
    `My enquiry reference is *${params.referenceCode}* (${typeLabel}).`,
    `Name: ${params.travellerName}`,
    `Creator storefront: ${params.creatorName} (${params.referralId})`,
  ];
  if (params.packageTitle) {
    lines.push(`Package: ${params.packageTitle}`);
  }
  lines.push(`Please confirm availability and next steps.`);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${env.whatsappNumber}?text=${text}`;
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}
