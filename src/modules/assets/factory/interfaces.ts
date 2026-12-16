import type { IMediaAsset } from "../../../core/interfaces";
import type { NormalizedAssetData } from "../adapter/interfaces";

/**
 * Factory Method pattern, Creator contract.
 * (The Product contract is IMediaAsset from core/interfaces.ts.)
 * create() returns the asset, or throws AssetCreationError if the data is invalid.
 */
export interface IAssetCreator {
  create(data: NormalizedAssetData): IMediaAsset;
}
