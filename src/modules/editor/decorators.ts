import type { ICompositionNode } from "../../core/interfaces";

export type ClipTransforms = ICompositionNode["transforms"];

export interface IEditableClip {
  getId(): string;
  getName(): string;
  getTransforms(): ClipTransforms;
  getAppliedLayers(): string[];
}

export class BaseClipComponent implements IEditableClip {
  private readonly node: ICompositionNode;

  constructor(node: ICompositionNode) {
    this.node = node;
  }

  getId(): string {
    return this.node.id;
  }

  getName(): string {
    return this.node.name;
  }

  getTransforms(): ClipTransforms {
    return { ...this.node.transforms }; // Return a copy of the transforms to prevent external mutation
  }

  getAppliedLayers(): string[] {
    return ["Original Source"]; // Placeholder for applied layers logic
  }
}

export abstract class ClipDecorator implements IEditableClip {
  protected wrappedClip: IEditableClip;

  constructor(clip: IEditableClip) {
    this.wrappedClip = clip;
  }

  getId(): string {
    return this.wrappedClip.getId();
  }

  getName(): string {
    return this.wrappedClip.getName();
  }

  getTransforms(): ClipTransforms {
    return this.wrappedClip.getTransforms();
  }

  getAppliedLayers(): string[] {
    return this.wrappedClip.getAppliedLayers();
  }
}

export class CropDecorator extends ClipDecorator {
  private readonly aspectRatio: string;

  constructor(clip: IEditableClip, aspectRatio: string) {
    super(clip);
    this.aspectRatio = aspectRatio;
  }
  public override getTransforms(): ClipTransforms {
    return { ...super.getTransforms(), crop: this.aspectRatio };
  }
  public override getAppliedLayers(): string[] {
    return [...super.getAppliedLayers(), `Crop: ${this.aspectRatio}`];
  }
}

export class RotateDecorator extends ClipDecorator {
  private readonly rotationAngle: number;

  constructor(clip: IEditableClip, rotationAngle: number) {
    super(clip);
    this.rotationAngle = rotationAngle;
  }
  public override getTransforms(): ClipTransforms {
    return { ...super.getTransforms(), rotate: this.rotationAngle };
  }
  public override getAppliedLayers(): string[] {
    return [
      ...super.getAppliedLayers(),
      `Rotate: ${this.rotationAngle} degrees`,
    ];
  }
}

export class VolumeDecorator extends ClipDecorator {
  private readonly volumeLevel: number;

  constructor(clip: IEditableClip, volumeLevel: number) {
    super(clip);
    this.volumeLevel = Math.max(0, Math.min(volumeLevel, 100)); // Ensure volume is between 0 and 100
  }

  public override getTransforms(): ClipTransforms {
    return { ...super.getTransforms(), volume: this.volumeLevel };
  }

  public override getAppliedLayers(): string[] {
    return [...super.getAppliedLayers(), `Volume: ${this.volumeLevel}`];
  }
}

export class TextOverlayDecorator extends ClipDecorator {
  private readonly overlayText: string;

  constructor(clip: IEditableClip, overlayText: string) {
    super(clip);
    this.overlayText = overlayText;
  }
  public override getTransforms(): ClipTransforms {
    return { ...super.getTransforms(), overlayText: this.overlayText };
  }
  public override getAppliedLayers(): string[] {
    return this.overlayText
      ? [...super.getAppliedLayers(), `Text Overlay: ${this.overlayText}`]
      : super.getAppliedLayers();
  }
}
