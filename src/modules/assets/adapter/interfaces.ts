import type { MediaType } from "../../../core/interfaces";

/** A file as read from the browser. */
export interface ImportFile {
  name: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
  textContent?: string;
  previewUrl?: string;
}

/** The one shape every format is converted into (this is what the factory receives). */
export interface NormalizedAssetData {
  name: string;
  type: MediaType;
  durationSec: number;
  sizeMB: number;
  metadata: Record<string, string>;
}

/** Adapter pattern, Target: what the importer expects from every adapter. */
export interface IAssetAdapter {
  toNormalized(file: ImportFile): NormalizedAssetData;
}
