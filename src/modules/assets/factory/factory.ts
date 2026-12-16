/**
 * Factory Method pattern.
 *   Creator:           IAssetCreator (interfaces.ts) / AssetCreator (abstract, below)
 *   Concrete creators: Image/Audio/Video/TextAssetCreator
 *   Product:           IMediaAsset (core) / MediaAsset (abstract, below)
 *   Concrete products: ImageAsset / AudioAsset / VideoAsset / TextAsset
 */
import type { IMediaAsset, MediaType } from "../../../core/interfaces";
import type { NormalizedAssetData } from "../adapter/interfaces";
import type { IAssetCreator } from "./interfaces";

// ---------- Products ----------

export abstract class MediaAsset implements IMediaAsset {
  abstract readonly type: MediaType;
  readonly id: string;
  readonly name: string;
  readonly duration: number;
  readonly sizeMB: number;
  readonly metadata: Record<string, string>;

  constructor(id: string, data: NormalizedAssetData) {
    this.id = id;
    this.name = data.name;
    this.duration = data.durationSec;
    this.sizeMB = data.sizeMB;
    this.metadata = data.metadata;
  }
}

export class ImageAsset extends MediaAsset { readonly type = "image" as const; }
export class AudioAsset extends MediaAsset { readonly type = "audio" as const; }
export class VideoAsset extends MediaAsset { readonly type = "video" as const; }
export class TextAsset extends MediaAsset { readonly type = "text" as const; }

// ---------- Creators ----------

export class AssetCreationError extends Error {
  readonly errors: string[];
  constructor(errors: string[]) {
    super(errors.join(" "));
    this.errors = errors;
  }
}

let idCounter = 0;

/**
 * create() is the shared workflow (check, then build).
 * Subclasses implement the factory method createAsset() to choose the product,
 * and may add their own rules in typeSpecificErrors().
 */
export abstract class AssetCreator implements IAssetCreator {
  protected abstract createAsset(id: string, data: NormalizedAssetData): MediaAsset;

  protected typeSpecificErrors(_data: NormalizedAssetData): string[] {
    return [];
  }

  create(data: NormalizedAssetData): MediaAsset {
    const errors = [
      ...(data.sizeMB <= 0 ? ["The file is empty."] : []),
      ...(data.durationSec <= 0 ? ["The duration could not be read."] : []),
      ...this.typeSpecificErrors(data),
    ];
    if (errors.length > 0) throw new AssetCreationError(errors);

    idCounter += 1;
    return this.createAsset(`asset-${Date.now().toString(36)}-${idCounter}`, data);
  }
}

const isUnreadable = (resolution?: string) => !resolution || resolution.startsWith("0x") || resolution.endsWith("x0");

export class ImageAssetCreator extends AssetCreator {
  protected createAsset(id: string, data: NormalizedAssetData) {
    return new ImageAsset(id, data);
  }
  protected override typeSpecificErrors(data: NormalizedAssetData) {
    return isUnreadable(data.metadata.resolution) ? ["The image dimensions could not be read. The file may be corrupted."] : [];
  }
}

export class AudioAssetCreator extends AssetCreator {
  protected createAsset(id: string, data: NormalizedAssetData) {
    return new AudioAsset(id, data);
  }
  protected override typeSpecificErrors(data: NormalizedAssetData) {
    return data.metadata.bitrate ? [] : ["The audio bitrate could not be read."];
  }
}

export class VideoAssetCreator extends AssetCreator {
  protected createAsset(id: string, data: NormalizedAssetData) {
    return new VideoAsset(id, data);
  }
  protected override typeSpecificErrors(data: NormalizedAssetData) {
    return isUnreadable(data.metadata.resolution) ? ["The video resolution could not be read. The file may be corrupted."] : [];
  }
}

export class TextAssetCreator extends AssetCreator {
  protected createAsset(id: string, data: NormalizedAssetData) {
    return new TextAsset(id, data);
  }
  protected override typeSpecificErrors(data: NormalizedAssetData) {
    return data.metadata.characters === "0" ? ["The text file has no content."] : [];
  }
}

/** One creator per media type; the importer picks by type. */
export const creators: Record<MediaType, IAssetCreator> = {
  image: new ImageAssetCreator(),
  audio: new AudioAssetCreator(),
  video: new VideoAssetCreator(),
  text: new TextAssetCreator(),
};
