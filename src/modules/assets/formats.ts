import type { MediaType } from "../../core/interfaces";

/** Which file extensions the Media Pool accepts, and the media type each one maps to. */
const FORMATS: Record<string, MediaType> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  m4a: "audio",
  mp4: "video",
  webm: "video",
  mov: "video",
  txt: "text",
  md: "text",
  srt: "text",
};

export const MAX_FILE_MB = 500;
export const STILL_DURATION_SEC = 5; // images and text have no duration, so give them a default clip length
export const ACCEPTED_EXTENSIONS = Object.keys(FORMATS)
  .map((ext) => `.${ext}`)
  .join(",");
export const SUPPORTED_EXTENSIONS_LABEL = Object.keys(FORMATS)
  .join(", ")
  .toUpperCase();

export function typeOf(fileName: string): MediaType | undefined {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? undefined : FORMATS[fileName.slice(dot + 1).toLowerCase()];
}

export function toMB(bytes: number): number {
  return bytes <= 0
    ? 0
    : Math.max(0.01, Math.round((bytes / 1024 / 1024) * 100) / 100);
}
