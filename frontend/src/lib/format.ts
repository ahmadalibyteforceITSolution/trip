import type { ItineraryDay, PackageExtra } from "./types";

export function formatCurrency(amount: number, currency = "GBP"): string {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function parseItinerary(json: string): ItineraryDay[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ItineraryDay =>
        typeof item === "object" &&
        item !== null &&
        typeof item.title === "string" &&
        typeof item.description === "string"
    );
  } catch {
    return [];
  }
}

export function parseInclusions(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function parseExtras(json: string): PackageExtra[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PackageExtra =>
        typeof item === "object" &&
        item !== null &&
        typeof item.name === "string" &&
        typeof item.price === "number"
    );
  } catch {
    return [];
  }
}

export function formatEnquiryTypeLabel(type: string): string {
  switch (type) {
    case "QUOTE":
      return "Request a quote";
    case "CHANGE_ONE_THING":
      return "Change one thing";
    case "SUGGEST_TRIP":
      return "Suggest a trip for me";
    default:
      return type;
  }
}
