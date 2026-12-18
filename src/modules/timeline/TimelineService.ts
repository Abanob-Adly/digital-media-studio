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

  public static duplicateNode(root: CompositionGroup, targetId: string): TimelineComponent | null {
    const parent = TimelineService.findParent(root, targetId);
    const target = root.findById(targetId);
    if (!parent || !target) return null;

    const cloned = target.clone();
    parent.add(cloned);
    return cloned;
  }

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