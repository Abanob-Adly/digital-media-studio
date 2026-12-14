import type { IProject, IMediaAsset, ICompositionNode } from "./interfaces";

export const mockAssets: IMediaAsset[] = [
  {
    id: "asset-1",
    name: "Intro_Scene.mp4",
    type: "video",
    duration: 15,
    sizeMB: 24.5,
    metadata: { resolution: "1920x1080", fps: "60fps" },
  },
  {
    id: "asset-2",
    name: "Background_Beat.mp3",
    type: "audio",
    duration: 30,
    sizeMB: 4.2,
    metadata: { bitrate: "320kbps" },
  },
  {
    id: "asset-3",
    name: "Brand_Logo.png",
    type: "image",
    duration: 5,
    sizeMB: 1.1,
    metadata: { resolution: "500x500", format: "PNG" },
  },
];

const initialClip: ICompositionNode = {
  id: "clip-1",
  name: "Intro_Scene.mp4",
  isScene: false,
  visible: true,
  asset: mockAssets[0],
  transforms: { crop: "16:9", rotate: 0, volume: 100, overlayText: "" },
  clone(): ICompositionNode {
    return {
      ...initialClip,
      id: `clip-${Date.now()}`,
      transforms: { ...initialClip.transforms },
    };
  },
};

export const initialProject: IProject = {
  id: "proj-101",
  title: "Product Launch Promo 2026",
  currentUserRole: "Creator",
  status: "Draft",
  reviewComments: [],
  assets: mockAssets,
  rootTimeline: [initialClip],
};
