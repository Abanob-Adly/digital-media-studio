import type { IMediaAsset } from "../../core/interfaces";
import { adapters } from "./adapter/adapter";
import type { ImportFile } from "./adapter/interfaces";
import { AssetCreationError, creators } from "./factory/factory";
import { MAX_FILE_MB, SUPPORTED_EXTENSIONS_LABEL, toMB, typeOf } from "./formats";

export type ImportResult = { asset: IMediaAsset } | { errors: string[] };

/** Check the file, adapt its metadata (Adapter), then build the asset (Factory Method). */
export function importAsset(file: ImportFile, existing: IMediaAsset[]): ImportResult {
  const type = typeOf(file.name);
  if (!type) {
    return { errors: [`"${file.name}" isn't a supported format. Use ${SUPPORTED_EXTENSIONS_LABEL}.`] };
  }

  const errors: string[] = [];
  if (file.sizeBytes <= 0) errors.push(`"${file.name}" is empty.`);
  if (toMB(file.sizeBytes) > MAX_FILE_MB) errors.push(`"${file.name}" is larger than ${MAX_FILE_MB} MB.`);
  if (existing.some((a) => a.name.toLowerCase() === file.name.toLowerCase())) {
    errors.push(`"${file.name}" is already in the Media Pool. Rename the file to import it again.`);
  }
  if (errors.length > 0) return { errors };

  try {
    return { asset: creators[type].create(adapters[type].toNormalized(file)) };
  } catch (error) {
    if (error instanceof AssetCreationError) return { errors: error.errors };
    throw error;
  }
}
