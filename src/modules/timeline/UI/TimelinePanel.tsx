import React, { useState, useCallback, useEffect, useRef } from 'react';
import { CompositionGroup } from '../CompositionGroup';
import { ClipLeaf } from '../ClipLeaf';
import { TimelineService } from '../TimelineService';
import type { ITimelineNodeData, IMediaSelection } from '../types';
import type { UserRole } from '../../../core/interfaces';
import { CompositionTree } from './CompositionTree';
import { TimelineCanvas } from './TimelineCanvas';

export interface TimelinePanelProps {
  projectKey?: string;
  initialData?: ITimelineNodeData;
  selectedNodeId?: string | null;
  selectedMedia?: IMediaSelection | null;
  userRole?: UserRole;
  onSelectNode?: (nodeData: ITimelineNodeData | null) => void;
  onCompositionChange?: (updatedTree: ITimelineNodeData) => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  projectKey,
  initialData,
  selectedNodeId: externalSelectedId,
  selectedMedia,
  userRole,
  onSelectNode,
  onCompositionChange,
}) => {
  const [rootScene, setRootScene] = useState<CompositionGroup>(() => {
    if (initialData) {
      const hydrated = TimelineService.hydrate(initialData);
      if (hydrated instanceof CompositionGroup) return hydrated;
    }
    return TimelineService.createBlankScene();
  });

  const [, setVersion] = useState(0);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [playheadTime, setPlayheadTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const isReadOnly = userRole !== undefined && userRole !== 'Creator';
  const lastAddedMediaKeyRef = useRef<string | null>(null);
  const lastAddedTrackIdRef = useRef<string | null>(null);
  const onSelectNodeRef = useRef(onSelectNode);
  onSelectNodeRef.current = onSelectNode;
  const initialDataRef = useRef(initialData);

  useEffect(() => {
    const hydrated = initialDataRef.current ? TimelineService.hydrate(initialDataRef.current) : null;
    const freshScene =
      hydrated instanceof CompositionGroup
        ? hydrated
        : TimelineService.createBlankScene();

    setRootScene(freshScene);
    setInternalSelectedId(null);
    setPlayheadTime(0);
    setIsPlaying(false);
    lastAddedMediaKeyRef.current = null;
    lastAddedTrackIdRef.current = null;
    setVersion((v) => v + 1);
    onSelectNodeRef.current?.(null);
  }, [projectKey]);

  const selectedId = externalSelectedId !== undefined ? externalSelectedId : internalSelectedId;
  const maxDuration = Math.max(15, Math.ceil(rootScene.getDuration() + 3));

  const commitChange = useCallback(() => {
    setVersion((v) => v + 1);
    onCompositionChange?.(rootScene.toJSON());
  }, [rootScene, onCompositionChange]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && playheadTime >= maxDuration) {
        setPlayheadTime(0);
      }
      return !prev;
    });
  }, [playheadTime, maxDuration]);

  const handleSeek = useCallback(
    (time: number) => {
      setIsPlaying(false);
      const clamped = Math.max(0, Math.min(maxDuration, Number(time.toFixed(2))));
      setPlayheadTime(clamped);
    },
    [maxDuration]
  );

  useEffect(() => {
    if (isReadOnly) {
      setIsPlaying(false);
    }
  }, [isReadOnly]);

  useEffect(() => {
    if (!isPlaying) return;

    let frameId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      setPlayheadTime((prev) => {
        const next = prev + dt;
        if (next >= maxDuration) {
          setIsPlaying(false);
          return maxDuration;
        }
        return Number(next.toFixed(2));
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, maxDuration]);

  const handleSelect = useCallback(
    (id: string) => {
      setInternalSelectedId(id);
      const node = rootScene.findById(id);
      onSelectNode?.(node ? node.toJSON() : null);
    },
    [rootScene, onSelectNode]
  );

  const handleToggleEnable = (id: string) => {
    if (isReadOnly) return;
    const node = rootScene.findById(id);
    if (node) {
      node.setEnabled(!node.enabled);
      commitChange();
    }
  };

  const handleDuplicate = (id: string) => {
    if (isReadOnly) return;
    const cloned = TimelineService.duplicateNode(rootScene, id);
    if (cloned) {
      commitChange();
      handleSelect(cloned.id);
    }
  };

  const handleDelete = (id: string) => {
    if (isReadOnly) return;
    if (rootScene.remove(id)) {
      if (selectedId === id) {
        setInternalSelectedId(null);
        onSelectNode?.(null);
      }
      commitChange();
    }
  };

  const handleMoveOrder = (parentId: string, fromIdx: number, toIdx: number) => {
    if (isReadOnly) return;
    const parent = rootScene.findById(parentId);
    if (parent instanceof CompositionGroup) {
      parent.reorderChild(fromIdx, toIdx);
      commitChange();
    }
  };

  const handleAddTrack = (sceneId: string) => {
    if (isReadOnly) return;
    const scene = rootScene.findById(sceneId);
    if (scene instanceof CompositionGroup && scene.type === 'scene') {
      const trackNum = scene.getChildren().length + 1;
      const newTrack = new CompositionGroup(
        `track_${crypto.randomUUID().slice(0, 6)}`,
        `Track ${trackNum}`,
        'track'
      );
      lastAddedTrackIdRef.current = newTrack.id;
      scene.add(newTrack);
      commitChange();
    }
  };

  const handleAddNestedScene = (parentSceneId: string) => {
    if (isReadOnly) return;
    const parentScene = rootScene.findById(parentSceneId);
    if (parentScene instanceof CompositionGroup && parentScene.type === 'scene') {
      const subScene = new CompositionGroup(
        `scene_${crypto.randomUUID().slice(0, 6)}`,
        'Sub-Composition',
        'scene'
      );
      const subTrack = new CompositionGroup(
        `track_${crypto.randomUUID().slice(0, 6)}`,
        'Sub_Track1',
        'track'
      );

      subScene.add(subTrack);
      parentScene.add(subScene);
      lastAddedTrackIdRef.current = subTrack.id;
      commitChange();
      handleSelect(subScene.id);
    }
  };

  const handleMoveClip = (id: string, newStartTime: number) => {
    if (isReadOnly) return false;
    const node = rootScene.findById(id);
    if (!(node instanceof ClipLeaf)) return false;
    const parent = TimelineService.findParent(rootScene, id);
    if (!parent) return false;
    const duration = node.getDuration();
    const candidateStart = Math.max(0, Number(newStartTime.toFixed(2)));
    const candidateEnd = candidateStart + duration;
    const overlaps = parent.getChildren().some((sibling) => {
      if (!(sibling instanceof ClipLeaf) || sibling.id === id || !sibling.isEffectivelyVisible()) return false;
      const siblingEnd = sibling.startTime + sibling.getDuration();
      return candidateStart < siblingEnd && candidateEnd > sibling.startTime;
    });
    if (overlaps) return false;
    node.move(candidateStart);
    commitChange();
    return true;
  };

  const handleTrimClip = (id: string, newTrimStart: number, newTrimEnd: number) => {
    if (isReadOnly) return false;
    const node = rootScene.findById(id);
    if (node instanceof ClipLeaf) {
      const parent = TimelineService.findParent(rootScene, id);
      const nextTrimStart = Math.max(0, Math.min(newTrimStart, node.sourceDuration - 0.1));
      const nextTrimEnd = Math.max(nextTrimStart + 0.1, Math.min(newTrimEnd, node.sourceDuration));
      const nextDuration = nextTrimEnd - nextTrimStart;
      const overlaps = parent?.getChildren().some((sibling) => {
        if (!(sibling instanceof ClipLeaf) || sibling.id === id || !sibling.isEffectivelyVisible()) return false;
        const siblingEnd = sibling.startTime + sibling.getDuration();
        return node.startTime < siblingEnd && node.startTime + nextDuration > sibling.startTime;
      });
      if (overlaps) return false;
      node.trim(newTrimStart, newTrimEnd);
      commitChange();
      return true;
    }
    return false;
  };

  const findTargetTrack = useCallback(
  (
    group: CompositionGroup,
    mediaType: string,
    preferredNodeId?: string | null
  ): CompositionGroup | null => {
    const matchesMediaType = (trackName: string) => {
      const lowerName = trackName.toLowerCase();
      const isAudioTrack = lowerName.includes('audio') || lowerName.startsWith('a');
      return mediaType === 'audio' ? isAudioTrack : !isAudioTrack;
    };

    const findInSubtree = (root: CompositionGroup): CompositionGroup | null => {
      let firstTrack: CompositionGroup | null = null;
      let preferredTrack: CompositionGroup | null = null;
      let newestMatchingTrack: CompositionGroup | null = null;

      const walk = (node: CompositionGroup) => {
        for (const child of node.getChildren()) {
          if (child instanceof CompositionGroup) {
            if (child.type === 'track') {
              if (!firstTrack) firstTrack = child;
              if (matchesMediaType(child.name)) {
                preferredTrack = preferredTrack ?? child;
                if (child.id === lastAddedTrackIdRef.current) {
                  newestMatchingTrack = child;
                }
              }
            } else {
              walk(child);
            }
          }
        }
      };

      walk(root);
      return newestMatchingTrack ?? preferredTrack ?? firstTrack;
    };

    if (preferredNodeId) {
      const selectedNode = group.findById(preferredNodeId);
      if (selectedNode instanceof CompositionGroup) {
        if (selectedNode.type === 'track') {
          if (matchesMediaType(selectedNode.name) || selectedNode.getChildren().length === 0) {
            return selectedNode;
          }
        }
        if (selectedNode.type === 'scene') {
          const trackInScene = findInSubtree(selectedNode);
          if (trackInScene) return trackInScene;
        }
      }
    }

    return findInSubtree(group);
  },
  []
);

  useEffect(() => {
    if (!selectedMedia || isReadOnly) return;

    const selectionKey = `${selectedMedia.id}:${selectedMedia.name}:${selectedMedia.mediaType}:${selectedMedia.duration}`;
    if (lastAddedMediaKeyRef.current === selectionKey) return;
    lastAddedMediaKeyRef.current = selectionKey;

    const track = findTargetTrack(rootScene, selectedMedia.mediaType, selectedId);
    if (!track) return;

    const endOfTrack = track.getChildren().reduce((maxEnd, child) => {
      if (!child.enabled) return maxEnd;
      return Math.max(maxEnd, child.startTime + child.getDuration());
    }, 0);

    const clipDuration = Math.max(0.5, Number(selectedMedia.duration) || 5);
    const newClip = new ClipLeaf({
      id: `clip_${crypto.randomUUID().slice(0, 8)}`,
      name: selectedMedia.name,
      assetId: selectedMedia.assetId ?? selectedMedia.id,
      mediaType: selectedMedia.mediaType,
      sourceDuration: clipDuration,
      startTime: Number(endOfTrack.toFixed(2)),
      trimStart: 0,
      trimEnd: clipDuration,
      enabled: true,
    });

    track.add(newClip);
    commitChange();
    handleSelect(newClip.id);
  }, [selectedMedia, isReadOnly, findTargetTrack, rootScene, commitChange, handleSelect]);

  return (
    <section className="flex h-full w-full bg-zinc-950 text-zinc-100 border border-zinc-800 rounded-md overflow-hidden">
      <CompositionTree
        root={rootScene}
        selectedId={selectedId}
        readOnly={isReadOnly}
        onSelect={handleSelect}
        onToggleEnable={handleToggleEnable}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onMoveOrder={handleMoveOrder}
        onAddNestedScene={handleAddNestedScene}
        onAddTrack={handleAddTrack}
      />
      <TimelineCanvas
        root={rootScene}
        selectedId={selectedId}
        playheadTime={playheadTime}
        isPlaying={isPlaying}
        readOnly={isReadOnly}
        userRole={userRole}
        onTogglePlay={handleTogglePlay}
        onSelect={handleSelect}
        onSeek={handleSeek}
        onMoveClip={handleMoveClip}
        onTrimClip={handleTrimClip}
        />
    </section>
  );
};