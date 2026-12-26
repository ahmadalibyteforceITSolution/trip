"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

interface ShareFamilyBarProps {
  title: string;
  creatorName: string;
  description?: string;
}

export function ShareFamilyBar({
  title,
  creatorName,
  description = "Forward this exact creator link to decide together — referral tracking stays attached.",
}: ShareFamilyBarProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function handleWhatsAppShare() {
    const url = window.location.href;
    const text = encodeURIComponent(
      `Look at this holiday idea from ${creatorName}'s TripJodo storefront: ${title}\n${url}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="tecture-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#E4EFFA]/60">
      <div>
        <p className="tecture-tag text-[#155A9C]">Family Sharing</p>
        <p className="text-sm text-[#0A1D37] mt-0.5">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2.5 shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className="tecture-btn-outline px-4 py-2.5 inline-flex items-center gap-2 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Link Copied" : "Copy Link"}
        </button>
        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="tecture-btn-dark px-4 py-2.5 inline-flex items-center gap-2 cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share on WhatsApp
        </button>
      </div>
    </div>
  );
}
