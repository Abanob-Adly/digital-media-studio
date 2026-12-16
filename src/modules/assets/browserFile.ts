import type { ImportFile } from "./adapter/interfaces";
import { typeOf } from "./formats";

function probe(url: string, type: "image" | "audio" | "video"): Promise<Partial<ImportFile>> {
  return new Promise((resolve, reject) => {
    if (type === "image") {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = url;
      return;
    }
    const media = document.createElement(type);
    media.preload = "metadata";
    media.onloadedmetadata = () =>
      resolve({ durationSec: media.duration, width: (media as HTMLVideoElement).videoWidth, height: (media as HTMLVideoElement).videoHeight });
    media.onerror = reject;
    media.src = url;
  });
}

/** Reads real size, duration and text. Unreadable files come back without them, so the factory rejects them. */
export async function readBrowserFile(file: File): Promise<ImportFile> {
  const info: ImportFile = { name: file.name, sizeBytes: file.size };
  const type = typeOf(file.name);
  if (!type) return info;
  if (type === "text") return { ...info, textContent: await file.text() };

  const url = URL.createObjectURL(file);
  try {
    return { ...info, previewUrl: url, ...(await probe(url, type)) };
  } catch {
    URL.revokeObjectURL(url);
    return info;
  }
}
