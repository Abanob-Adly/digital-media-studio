export type MediaType = 'video' | 'audio' | 'image' | 'text';
export type NodeType = 'scene' | 'track' | 'clip';

export interface ITimelineNodeData {
  id: string;
  name: string;
  type: NodeType;
  enabled: boolean;
  startTime: number; // in seconds
  duration: number;  // in seconds
  // Leaf-specific properties
  assetId?: string;
  mediaType?: MediaType;
  trimStart?: number;
  trimEnd?: number;
  // Composite-specific properties
  children?: ITimelineNodeData[];
}

export interface ITimelineSelection {
  selectedId: string | null;
  playheadTime: number;
}

export type UserRole = 'Creator' | 'Reviewer' | 'Publisher';

export interface IMediaSelection {
  id: string;
  name: string;
  mediaType: MediaType;
  duration: number;
  assetId?: string;
}