import { Format } from "@/services/api";

export function deduplicateByHeight(formats: Format[]): Format[] {
  const map = new Map<number, Format>();
  for (const f of formats) {
    if (f.height === null || f.height === undefined) continue;
    const existing = map.get(f.height);
    const score = (fmt: Format) =>
      (fmt.fileSizeBytes ?? 0) + (fmt.ext === "mp4" ? 1_000_000 : 0);
    if (!existing || score(f) > score(existing)) {
      map.set(f.height, f);
    }
  }
  return Array.from(map.values()).sort((a, b) => (b.height ?? 0) - (a.height ?? 0));
}

function findBestAudioId(formats: Format[]): string {
  const audioOnly = formats.filter((f) => !f.hasVideo && f.hasAudio);
  const m4a = audioOnly
    .filter((f) => f.ext === "m4a")
    .sort((a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0));
  if (m4a.length > 0) return m4a[0].formatId;
  const best = audioOnly.sort((a, b) => (b.fileSizeBytes ?? 0) - (a.fileSizeBytes ?? 0));
  return best[0]?.formatId ?? "bestaudio";
}

export function buildVideoFormatId(format: Format, allFormats: Format[]): string {
  if (format.hasAudio) return format.formatId;
  const audioId = findBestAudioId(allFormats);
  return `${format.formatId}+${audioId}`;
}
