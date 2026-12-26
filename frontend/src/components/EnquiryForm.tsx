"use client";

import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

type EnquiryType = "QUOTE" | "CHANGE_ONE_THING" | "SUGGEST_TRIP";

interface EnquiryFormProps {
  creatorSlug: string;
  creatorName: string;
  referralCode: string;
  packageSlug?: string | null;
  packageTitle?: string | null;
  defaultType?: EnquiryType;
  variant?: "light" | "dark";
}

interface SavedConfirmation {
  referenceCode: string;
  referralId: string;
  whatsappUrl: string;
}

const MODE_OPTIONS: Array<{ value: EnquiryType; label: string; hint: string }> = [
  {
    value: "QUOTE",
    label: "Request a quote",
    hint: "Exact availability & pricing for your dates and group size.",
  },
  {
    value: "CHANGE_ONE_THING",
    label: "Change one thing",
    hint: "Swap a hotel, add nights, adjust flights, or upgrade a room.",
  },
  {
    value: "SUGGEST_TRIP",
    label: "Suggest a trip for me",
    hint: "Share your budget and style — our agency will curate a route.",
  },
];

export function EnquiryForm({
  creatorSlug,
  creatorName,
  referralCode,
  packageSlug = null,
  packageTitle = null,
  defaultType = "QUOTE",
  variant = "light",
}: EnquiryFormProps) {
  const isDark = variant === "dark";

  const [type, setType] = useState<EnquiryType>(defaultType);
  const [travellerName, setTravellerName] = useState("");
  const [travellerEmail, setTravellerEmail] = useState("");
  const [travellerPhone, setTravellerPhone] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [preferredDates, setPreferredDates] = useState("");
  const [message, setMessage] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<SavedConfirmation | null>(null);

  const activeMode = MODE_OPTIONS.find((m) => m.value === type) ?? MODE_OPTIONS[0];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!consentGiven) {
      setError("Please tick the consent box before sending your enquiry.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          creatorSlug,
          packageSlug,
          travellerName,
          travellerEmail,
          travellerPhone,
          partySize: Number(partySize),
          preferredDates,
          message,
          consentGiven,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not save your enquiry. Please check the fields.");
        return;
      }

      setConfirmation({
        referenceCode: data.referenceCode,
        referralId: data.referralId,
        whatsappUrl: data.whatsappUrl,
      });
    } catch {
      setError("Network error while reaching the TripJodo server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div
        className={`rounded-2xl border p-7 sm:p-8 ${
          isDark
            ? "bg-[#122B4D] border-[#C9DDF0]/22 text-[#F2F7FC]"
            : "bg-white border-[#C9DDF0] text-[#0A1D37] shadow-[0_20px_45px_-32px_rgba(10,29,55,0.24)]"
        }`}
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-[#8FD3FE] text-[#0A1D37] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-3 flex-1">
            <p className={`tecture-tag ${isDark ? "text-[#8FD3FE]" : "text-[#155A9C]"}`}>
              Enquiry Saved Successfully
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-normal">
              Reference{" "}
              <span className="font-sans font-bold tracking-wider px-2.5 py-0.5 rounded-lg bg-[#8FD3FE] text-[#0A1D37] text-xl">
                {confirmation.referenceCode}
              </span>
            </h3>
            <p className={`text-sm ${isDark ? "text-[#F2F7FC]/80" : "text-[#4E6785]"}`}>
              Attribution saved to <strong>{creatorName}</strong> ({confirmation.referralId}).
              {packageTitle ? ` Linked to ${packageTitle}.` : ""}
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={confirmation.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tecture-btn-gold px-6 py-3 inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Send reference via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setConfirmation(null);
                  setMessage("");
                  setConsentGiven(false);
                }}
                className={`${
                  isDark ? "tecture-btn-outline-light" : "tecture-btn-outline"
                } px-5 py-3 cursor-pointer`}
              >
                Submit another enquiry
              </button>
            </div>

            <div
              className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
                isDark
                  ? "bg-[#0A1D37]/60 border-[#C9DDF0]/18 text-[#9BB5D1]"
                  : "bg-[#E4EFFA]/70 border-[#C9DDF0] text-[#4E6785]"
              }`}
            >
              WhatsApp is completely optional — our travel agency staff can still review your saved reference and follow up by email or phone even if you skip this step.
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputClass = isDark
    ? "w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-[#F2F7FC] placeholder:text-[#9BB5D1] text-sm focus:outline-none focus:border-[#8FD3FE] focus:ring-1 focus:ring-[#8FD3FE]"
    : "w-full px-4 py-3 rounded-xl bg-[#F2F7FC]/70 border border-[#C9DDF0] text-[#0A1D37] placeholder:text-[#4E6785]/70 text-sm focus:outline-none focus:border-[#1E74C6] focus:ring-1 focus:ring-[#8FD3FE]";

  const labelClass = `block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5 ${
    isDark ? "text-[#8FD3FE]" : "text-[#4E6785]"
  }`;

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${
        isDark
          ? "bg-[#0A1D37]/92 backdrop-blur-xl border-[#C9DDF0]/25 text-[#F2F7FC]"
          : "bg-white border-[#C9DDF0] text-[#0A1D37] shadow-[0_20px_45px_-32px_rgba(10,29,55,0.24)]"
      }`}
    >
      <div className="space-y-1.5">
        <p className={`tecture-tag ${isDark ? "text-[#8FD3FE]" : "text-[#155A9C]"}`}>
          Shared Enquiry Form &middot; {referralCode}
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-normal">
          Plan with {creatorName}&rsquo;s Agency Desk
        </h3>
        {packageTitle && (
          <p className={`text-sm ${isDark ? "text-[#9BB5D1]" : "text-[#4E6785]"}`}>
            Selected package:{" "}
            <strong className={isDark ? "text-[#F2F7FC]" : "text-[#0A1D37]"}>
              {packageTitle}
            </strong>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {MODE_OPTIONS.map((opt) => {
          const active = type === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setType(opt.value)}
              className={`px-3.5 py-2.5 rounded-full text-xs font-semibold tracking-[0.06em] border transition-all cursor-pointer ${
                active
                  ? "bg-[#8FD3FE] text-[#0A1D37] border-[#5EB8F5] shadow-sm"
                  : isDark
                    ? "bg-white/5 text-[#F2F7FC]/85 border-white/20 hover:border-[#8FD3FE]"
                    : "bg-[#F2F7FC]/80 text-[#4E6785] border-[#C9DDF0] hover:border-[#1E74C6] hover:text-[#0A1D37]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <p className={`text-xs -mt-3 ${isDark ? "text-[#9BB5D1]" : "text-[#4E6785]"}`}>
        {activeMode.hint}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Full Name *</label>
          <input
            type="text"
            required
            value={travellerName}
            onChange={(e) => setTravellerName(e.target.value)}
            placeholder="e.g. Claire Henderson"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Email Address *</label>
          <input
            type="email"
            required
            value={travellerEmail}
            onChange={(e) => setTravellerEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Phone / WhatsApp *</label>
          <input
            type="tel"
            required
            value={travellerPhone}
            onChange={(e) => setTravellerPhone(e.target.value)}
            placeholder="+44 7700 900123"
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Travellers *</label>
            <input
              type="number"
              min={1}
              max={30}
              required
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Preferred Dates</label>
            <input
              type="text"
              value={preferredDates}
              onChange={(e) => setPreferredDates(e.target.value)}
              placeholder="e.g. July 2027"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>
          {type === "CHANGE_ONE_THING"
            ? "What would you like to change?"
            : type === "SUGGEST_TRIP"
              ? "Tell us your budget, pace & family needs"
              : "Notes for the travel agency"}
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Rooms, dietary needs, school holiday dates, or any special requests..."
          className={inputClass}
        />
      </div>

      <label
        className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer ${
          isDark
            ? "bg-white/5 border-white/15"
            : "bg-[#E4EFFA]/55 border-[#C9DDF0]"
        }`}
      >
        <input
          type="checkbox"
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#155A9C] rounded cursor-pointer"
        />
        <span className={`text-xs leading-relaxed ${isDark ? "text-[#F2F7FC]/85" : "text-[#0A1D37]/85"}`}>
          I consent to TripJodo saving my enquiry details and referral ID ({referralCode}) so the partner travel agency can contact me to confirm availability and provide a tailored quote.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="tecture-btn-gold px-8 py-3.5 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5" />
          {submitting ? "Saving enquiry..." : "Save Enquiry & Get Reference"}
        </button>
        <span className={`text-xs ${isDark ? "text-[#9BB5D1]" : "text-[#4E6785]"}`}>
          No payment taken on this website.
        </span>
      </div>
    </form>
  );
}
