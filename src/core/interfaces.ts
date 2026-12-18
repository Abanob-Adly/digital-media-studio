export type UserRole = "Creator" | "Reviewer" | "Publisher";
export type ProjectStatus =
  | "Draft"
  | "InReview"
  | "Approved"
  | "Rejected"
  | "Published";
export type MediaType = "image" | "audio" | "video" | "text";

export interface IMediaAsset {
  id: string;
  name: string;
  type: MediaType;
  duration: number;
  sizeMB: number;
  metadata: Record<string, string>;
}

export interface ICompositionNode {
  id: string;
  name: string;
  isScene: boolean;
  visible: boolean;
  duration?: number;
  assetId?: string;
  mediaType?: MediaType;
  trimStart?: number;
  trimEnd?: number;
  asset?: IMediaAsset;
  transforms: {
    crop: string;
    rotate: number;
    volume: number;
    overlayText: string;
  };
  children?: ICompositionNode[];
  clone?(): ICompositionNode;
}

export interface ICommand {
  name: string;
  execute(): void;
  undo(): void;
}

export interface IProject {
  id: string;
  title: string;
  currentUserRole: UserRole;
  status: ProjectStatus;
  reviewComments: string[];
  assets: IMediaAsset[];
  rootTimeline: ICompositionNode[];
}
