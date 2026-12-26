"use client";

import { ExternalLink, Play } from "lucide-react";
import { parseExternalVideoUrl } from "@/lib/video";

interface ExternalVideoPlayerProps {
  videoUrl: string;
  title: string;
  posterUrl?: string;
}

export function ExternalVideoPlayer({ videoUrl, title, posterUrl }: ExternalVideoPlayerProps) {
  const parsed = parseExternalVideoUrl(videoUrl);

  if (parsed.embedUrl) {
    return (
      <div className="rounded-2xl overflow-hidden border border-[#C9DDF0] bg-[#0A1D37] shadow-[0_20px_45px_-32px_rgba(10,29,55,0.38)]">
        <div className="relative aspect-video w-full">
          <iframe
            src={parsed.embedUrl}
            title={`${title} video preview`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="px-5 py-3 bg-[#0A1D37] border-t border-[#C9DDF0]/18 flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8FD3FE]">
            External Host &middot; {parsed.provider === "youtube" ? "YouTube" : "Vimeo"}
          </span>
          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#F2F7FC]/80 hover:text-[#8FD3FE] transition-colors"
          >
            Open video <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#C9DDF0] bg-[#0A1D37] aspect-video flex items-center justify-center">
      {posterUrl && (
        <img
          src={posterUrl}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
      )}
      <div className="hero-scrim absolute inset-0" />
      <div className="relative z-10 text-center px-6 space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#8FD3FE] text-[#0A1D37] flex items-center justify-center shadow-xl">
          <Play className="w-6 h-6 ml-0.5" />
        </div>
        <p className="font-display text-2xl text-[#F2F7FC]">{title}</p>
        {parsed.originalUrl && (
          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tecture-btn-gold inline-flex items-center gap-2 px-6 py-3"
          >
            Watch on External Host <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
