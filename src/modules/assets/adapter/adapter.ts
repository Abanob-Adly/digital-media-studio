/**
 * Adapter pattern.
 *   Target:   IAssetAdapter            (interfaces.ts)
 *   Adapters: Image/Audio/Video/Text   (this file)
 *   Adaptees: the four reader classes below, each with its own incompatible output
 */
import type { MediaType } from "../../../core/interfaces";
import { STILL_DURATION_SEC, toMB, typeOf } from "../formats";
import type { IAssetAdapter, ImportFile, NormalizedAssetData } from "./interfaces";

// ---------- Adaptees: simulated third-party readers ----------
// (fps, sample rate and colour space are fixed values because browsers can't read them.)

class ExifToolLib {
  readExif(f: ImportFile) {
    const extension = typeOf(f.name) ? f.name.split(".").pop()!.toUpperCase() : "";
    return { ImageWidth: f.width ?? 0, ImageHeight: f.height ?? 0, FileType: extension };
  }
}

class Id3TagReader {
  parseTags(f: ImportFile) {
    const seconds = f.durationSec ?? 0;
    return {
      lengthMs: Math.round(seconds * 1000),
      bitrateKbps: seconds > 0 ? Math.round((f.sizeBytes * 8) / seconds / 1000) : 0,
    };
  }
}

class FfprobeRunner {
  probe(f: ImportFile) {
    return {
      format: { duration: (f.durationSec ?? 0).toFixed(3), size: String(f.sizeBytes) },
      streams: [{ width: f.width ?? 0, height: f.height ?? 0, r_frame_rate: "30/1", codec_name: "h264" }],
    };
  }
}

class PlainTextReader {
  readAll(f: ImportFile) {
    return { text: f.textContent ?? "", encoding: "UTF-8" };
  }
}

// ---------- Adapters ----------

const previewOf = (f: ImportFile): Record<string, string> => (f.previewUrl ? { preview: f.previewUrl } : {});

export class ImageExifAdapter implements IAssetAdapter {
  private exif = new ExifToolLib();

  toNormalized(file: ImportFile): NormalizedAssetData {
    const info = this.exif.readExif(file);
    return {
      name: file.name,
      type: "image",
      durationSec: STILL_DURATION_SEC,
      sizeMB: toMB(file.sizeBytes),
      metadata: { resolution: `${info.ImageWidth}x${info.ImageHeight}`, format: info.FileType, ...previewOf(file) },
    };
  }
}

export class AudioId3Adapter implements IAssetAdapter {
  private id3 = new Id3TagReader();

  toNormalized(file: ImportFile): NormalizedAssetData {
    const tags = this.id3.parseTags(file);
    const metadata = previewOf(file);
    if (tags.bitrateKbps > 0) metadata.bitrate = `${tags.bitrateKbps}kbps`;
    return {
      name: file.name,
      type: "audio",
      durationSec: tags.lengthMs / 1000,
      sizeMB: toMB(file.sizeBytes),
      metadata,
    };
  }
}

export class VideoFfprobeAdapter implements IAssetAdapter {
  private ffprobe = new FfprobeRunner();

  toNormalized(file: ImportFile): NormalizedAssetData {
    const info = this.ffprobe.probe(file);
    const stream = info.streams[0];
    const [num, den] = stream.r_frame_rate.split("/").map(Number);
    return {
      name: file.name,
      type: "video",
      durationSec: Math.round(parseFloat(info.format.duration) * 10) / 10,
      sizeMB: toMB(Number(info.format.size)),
      metadata: {
        resolution: `${stream.width}x${stream.height}`,
        fps: `${Math.round(num / den)}fps`,
        codec: stream.codec_name,
        ...previewOf(file),
      },
    };
  }
}

export class TextFileAdapter implements IAssetAdapter {
  private reader = new PlainTextReader();

  toNormalized(file: ImportFile): NormalizedAssetData {
    const { text, encoding } = this.reader.readAll(file);
    const content = text.replace(/\r\n/g, "\n");
    const words = content.trim() === "" ? 0 : content.trim().split(/\s+/).length;
    return {
      name: file.name,
      type: "text",
      durationSec: STILL_DURATION_SEC,
      sizeMB: toMB(file.sizeBytes),
      metadata: {
        words: String(words),
        characters: String(content.length),
        encoding,
        excerpt: content.slice(0, 160),
      },
    };
  }
}

/** One adapter per media type; the importer picks by type. */
export const adapters: Record<MediaType, IAssetAdapter> = {
  image: new ImageExifAdapter(),
  audio: new AudioId3Adapter(),
  video: new VideoFfprobeAdapter(),
  text: new TextFileAdapter(),
};
