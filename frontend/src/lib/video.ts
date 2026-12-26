export interface ParsedExternalVideo {
  provider: "youtube" | "vimeo" | "external";
  embedUrl: string | null;
  originalUrl: string;
}

export function parseExternalVideoUrl(rawUrl: string): ParsedExternalVideo {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) {
    return { provider: "external", embedUrl: null, originalUrl: "" };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v) {
        return {
          provider: "youtube",
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(v)}?rel=0`,
          originalUrl: trimmed,
        };
      }
      const shortsMatch = parsed.pathname.match(/^\/shorts\/([A-Za-z0-9_-]+)/);
      if (shortsMatch?.[1]) {
        return {
          provider: "youtube",
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(shortsMatch[1])}?rel=0`,
          originalUrl: trimmed,
        };
      }
      const embedMatch = parsed.pathname.match(/^\/embed\/([A-Za-z0-9_-]+)/);
      if (embedMatch?.[1]) {
        return {
          provider: "youtube",
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(embedMatch[1])}?rel=0`,
          originalUrl: trimmed,
        };
      }
    }

    if (host === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      if (id) {
        return {
          provider: "youtube",
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0`,
          originalUrl: trimmed,
        };
      }
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
      if (match?.[1]) {
        return {
          provider: "vimeo",
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
          originalUrl: trimmed,
        };
      }
    }
  } catch {
    // Fall through to external link
  }

  return { provider: "external", embedUrl: null, originalUrl: trimmed };
}
