import { TimelineComponent } from './TimelineComponent';
import { CompositionGroup } from './CompositionGroup';
import { ClipLeaf } from './ClipLeaf';
import type { ITimelineNodeData } from './types';

export class TimelineService {

  public static hydrate(data: ITimelineNodeData): TimelineComponent {
    if (data.type === 'clip') {
      return new ClipLeaf({
        id: data.id,
        name: data.name,
        assetId: data.assetId ?? 'mock_asset',
        mediaType: data.mediaType ?? 'video',
        sourceDuration: data.duration + (data.trimStart ?? 0),
        startTime: data.startTime,
        trimStart: data.trimStart ?? 0,
        trimEnd: data.trimEnd ?? data.duration,
        enabled: data.enabled,
      });
    }

    const group = new CompositionGroup(
      data.id,
      data.name,
      data.type,
      data.enabled,
      data.startTime
    );

    (data.children ?? []).forEach((childData) => {
      group.add(TimelineService.hydrate(childData));
    });

    return group;
  }

  /**
   * Finds the parent CompositionGroup of a target node ID.
   */
  public static findParent(
    root: CompositionGroup,
    targetId: string
  ): CompositionGroup | null {
    for (const child of root.getChildren()) {
      if (child.id === targetId) return root;
      if (child instanceof CompositionGroup) {
        const found = TimelineService.findParent(child, targetId);
        if (found) return found;
      }
    }
    return null;
  }

  /**
   * Clones any node (Clip, Track, or nested Scene) via Prototype Pattern
   * and inserts it directly into its parent container.
   */
  public static duplicateNode(root: CompositionGroup, targetId: string): TimelineComponent | null {
    const parent = TimelineService.findParent(root, targetId);
    const target = root.findById(targetId);
    if (!parent || !target) return null;

    const cloned = target.clone();
    parent.add(cloned);
    return cloned;
  }

  /**
   * Provides fallback mock composition if upstream mockData is empty.
   */
  // public static createDefaultScene(): CompositionGroup {
  //   const mainScene = new CompositionGroup('scene_main', 'Main Composition', 'scene', true, 0);

  //   const videoTrack = new CompositionGroup('track_v1', 'Video Track 1', 'track', true, 0);
  //   videoTrack.add(
  //     new ClipLeaf({
  //       id: 'clip_intro',
  //       name: 'Intro_B_Roll.mp4',
  //       assetId: 'asset_01',
  //       mediaType: 'video',
  //       sourceDuration: 10,
  //       startTime: 0,
  //       trimStart: 0,
  //       trimEnd: 6,
  //     })
  //   );

  //   const nestedScene = new CompositionGroup('scene_title', 'Nested Title Sequence', 'scene', true, 6);
  //   const overlayTrack = new CompositionGroup('track_t1', 'Text Overlay Track', 'track', true, 0);
  //   overlayTrack.add(
  //     new ClipLeaf({
  //       id: 'clip_title',
  //       name: 'Lower_Third_Title',
  //       assetId: 'asset_02',
  //       mediaType: 'text',
  //       sourceDuration: 5,
  //       startTime: 0,
  //       trimStart: 0,
  //       trimEnd: 4,
  //     })
  //   );
  //   nestedScene.add(overlayTrack);
  //   videoTrack.add(nestedScene);

  //   const audioTrack = new CompositionGroup('track_a1', 'Audio Bed', 'track', true, 0);
  //   audioTrack.add(
  //     new ClipLeaf({
  //       id: 'clip_bgm',
  //       name: 'Ambient_Synth.wav',
  //       assetId: 'asset_03',
  //       mediaType: 'audio',
  //       sourceDuration: 15,
  //       startTime: 0,
  //       trimStart: 1,
  //       trimEnd: 11,
  //     })
  //   );

  //   mainScene.add(videoTrack);
  //   mainScene.add(audioTrack);
  //   return mainScene;
  // }

  public static createBlankScene() : CompositionGroup{
    return new CompositionGroup(
      `scene_${crypto.randomUUID().slice(0, 8)}`,
      'Main Composition',
      'scene',
      true,
      0,
      []
    );
  }

  
}