import React, { useState, useCallback } from 'react';
import { CompositionGroup } from './CompositionGroup';
import { ClipLeaf } from './ClipLeaf';
import { TimelineService } from './TimelineService';
import type { ITimelineNodeData } from './types';
import { CompositionTree } from './CompositionTree';
import { TimelineCanvas } from './TimelineCanvas';

export interface TimelinePanelProps {
  initialData?: ITimelineNodeData;
  selectedNodeId?: string | null;
  onSelectNode?: (nodeData: ITimelineNodeData | null) => void;
  onCompositionChange?: (updatedTree: ITimelineNodeData) => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  initialData,
  selectedNodeId: externalSelectedId,
  onSelectNode,
  onCompositionChange,
}) => {
  const [rootScene] = useState<CompositionGroup>(() => {
    if (initialData) {
      const hydrated = TimelineService.hydrate(initialData);
      if (hydrated instanceof CompositionGroup) return hydrated;
    }
    return TimelineService.createDefaultScene();
  });

  const [, setVersion] = useState(0);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [playheadTime, setPlayheadTime] = useState(0);

  const selectedId = externalSelectedId !== undefined ? externalSelectedId : internalSelectedId;

  const commitChange = useCallback(() => {
    setVersion((v) => v + 1);
    onCompositionChange?.(rootScene.toJSON());
  }, [rootScene, onCompositionChange]);

  const handleSelect = (id: string) => {
    setInternalSelectedId(id);
    const node = rootScene.findById(id);
    onSelectNode?.(node ? node.toJSON() : null);
  };

  const handleToggleEnable = (id: string) => {
    const node = rootScene.findById(id);
    if (node) {
      node.setEnabled(!node.enabled);
      commitChange();
    }
  };

  const handleDuplicate = (id: string) => {
    const cloned = TimelineService.duplicateNode(rootScene, id);
    if (cloned) {
      commitChange();
      handleSelect(cloned.id);
    }
  };

  const handleDelete = (id: string) => {
    if (rootScene.remove(id)) {
      if (selectedId === id) {
        setInternalSelectedId(null);
        onSelectNode?.(null);
      }
      commitChange();
    }
  };

  const handleMoveOrder = (parentId: string, fromIdx: number, toIdx: number) => {
    const parent = rootScene.findById(parentId);
    if (parent instanceof CompositionGroup) {
      parent.reorderChild(fromIdx, toIdx);
      commitChange();
    }
  };

  const handleAddTrack = (sceneId: string) => {
    const scene = rootScene.findById(sceneId);
    if (scene instanceof CompositionGroup && scene.type === 'scene') {
      const trackNum = scene.getChildren().length + 1;
      scene.add(
        new CompositionGroup(`track_${crypto.randomUUID().slice(0, 6)}`, `Track ${trackNum}`, 'track')
      );
      commitChange();
    }
  };

  const handleAddNestedScene = (parentSceneId: string) => {
    const parentScene = rootScene.findById(parentSceneId);
    if (parentScene instanceof CompositionGroup && parentScene.type === 'scene') {
      const subScene = new CompositionGroup(
        `scene_${crypto.randomUUID().slice(0, 6)}`,
        'Sub-Composition',
        'scene'
      );
      subScene.add(
        new CompositionGroup(`track_${crypto.randomUUID().slice(0, 6)}`, 'Sub-Track 1', 'track')
      );
      parentScene.add(subScene);
      commitChange();
    }
  };

  const handleMoveClip = (id: string, newStartTime: number) => {
    const node = rootScene.findById(id);
    if (node) {
      node.move(newStartTime);
      commitChange();
    }
  };

  const handleTrimClip = (id: string, newTrimStart: number, newTrimEnd: number) => {
    const node = rootScene.findById(id);
    if (node instanceof ClipLeaf) {
      node.trim(newTrimStart, newTrimEnd);
      commitChange();
    }
  };

  return (
    <section className="flex h-full w-full bg-zinc-950 text-zinc-100 border border-zinc-800 rounded-md overflow-hidden">
      <CompositionTree
        root={rootScene}
        selectedId={selectedId}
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
        onSelect={handleSelect}
        onSeek={setPlayheadTime}
        onMoveClip={handleMoveClip}
        onTrimClip={handleTrimClip}
      />
    </section>
  );
};