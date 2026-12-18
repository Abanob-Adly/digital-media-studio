import { TimelineComponent } from './TimelineComponent';
import type { ITimelineNodeData} from './types';
import type { MediaType } from '../../core/interfaces';
export class ClipLeaf extends TimelineComponent {
  public assetId: string;
  public mediaType: MediaType;
  public sourceDuration: number;
  public trimStart: number;
  public trimEnd: number;

  constructor(params: {
    id: string;
    name: string;
    assetId: string;
    mediaType: MediaType;
    sourceDuration: number;
    startTime?: number;
    trimStart?: number;
    trimEnd?: number;
    enabled?: boolean;
  }) {
    super(params.id, params.name, 'clip', params.enabled ?? true, params.startTime ?? 0);
    this.assetId = params.assetId;
    this.mediaType = params.mediaType;
    this.sourceDuration = params.sourceDuration;
    this.trimStart = params.trimStart ?? 0;
    this.trimEnd = params.trimEnd ?? params.sourceDuration;
  }

  public getDuration(): number {
    if (!this.enabled) return 0;
    return Math.max(0.1, Number((this.trimEnd - this.trimStart).toFixed(2)));
  }

  public trim(newTrimStart: number, newTrimEnd: number): void {
    const clampedStart = Math.max(0, Math.min(newTrimStart, this.sourceDuration - 0.1));
    const clampedEnd = Math.max(clampedStart + 0.1, Math.min(newTrimEnd, this.sourceDuration));
    this.trimStart = Number(clampedStart.toFixed(2));
    this.trimEnd = Number(clampedEnd.toFixed(2));
  }

  /**
   * Prototype Pattern: Creates an independent deep copy with a fresh ID.
   */
  public clone(newName?: string): ClipLeaf {
    return new ClipLeaf({
      id: `clip_${crypto.randomUUID().slice(0, 8)}`,
      name: newName ?? `${this.name} (Copy)`,
      assetId: this.assetId,
      mediaType: this.mediaType,
      sourceDuration: this.sourceDuration,
      startTime: this.startTime + 0.5, // Offset slightly so user sees duplicated clip
      trimStart: this.trimStart,
      trimEnd: this.trimEnd,
      enabled: this.enabled,
    });
  }

  public toJSON(): ITimelineNodeData {
    return {
      id: this.id,
      name: this.name,
      type: 'clip',
      enabled: this.enabled,
      startTime: this.startTime,
      duration: this.getDuration(),
      assetId: this.assetId,
      mediaType: this.mediaType,
      trimStart: this.trimStart,
      trimEnd: this.trimEnd,
    };
  }
}