import React, { useState } from 'react';
import { CompositionGroup } from '../CompositionGroup';
import { TimelineComponent } from '../TimelineComponent';
import { ClipLeaf } from '../ClipLeaf';
import type { UserRole } from '../../../core/interfaces';

interface TimelineCanvasProps {
  root: CompositionGroup;
  selectedId: string | null;
  playheadTime: number;
  isPlaying?: boolean;
  pixelsPerSecond?: number;
  readOnly?: boolean;
  userRole?: UserRole;
  onTogglePlay?: () => void;
  onSelect: (id: string) => void;
  onSeek: (time: number) => void;
  onMoveClip: (id: string, newStartTime: number) => boolean;
  onTrimClip: (id: string, newTrimStart: number, newTrimEnd: number) => boolean;
}

export const TimelineCanvas: React.FC<TimelineCanvasProps> = ({
  root,
  selectedId,
  playheadTime,
  isPlaying = false,
  readOnly = false,
  userRole,
  pixelsPerSecond = 45,
  onTogglePlay,
  onSelect,
  onSeek,
  onMoveClip,
  onTrimClip,
}) => {
  const [dragState, setDragState] = useState<{
    id: string;
    initialStartTime: number;
    previewStartTime: number;
  } | null>(null);
  const [rejectedId, setRejectedId] = useState<string | null>(null);

  const previewDuration = dragState
    ? Math.max(
        root.getDuration(),
        dragState.previewStartTime + (root.findById(dragState.id)?.getDuration() ?? 0)
      )
    : root.getDuration();

  const totalDuration = Math.max(15, Math.ceil(previewDuration + 3));
  const selectedNode = selectedId ? root.findById(selectedId) : null;

  // Flatten tracks & nested scenes into visual lanes
  const collectLanes = (group: CompositionGroup, parentVisible = true): CompositionGroup[] => {
    const lanes: CompositionGroup[] = [];
    for (const child of group.getChildren()) {
      if (child instanceof CompositionGroup) {
        const effectiveVisible = child.isEffectivelyVisible(parentVisible);
        if (child.type === 'track') {
          if (effectiveVisible) lanes.push(child);
        } else {
          lanes.push(...collectLanes(child, effectiveVisible));
        }
      }
    }
    return lanes;
  };

  const tracks = collectLanes(root);

  const handleRulerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();

    const updateTimeFromX = (clientX: number) => {
      const rawTime = (clientX - rect.left) / pixelsPerSecond;
      const clamped = Math.max(0, Math.min(totalDuration, Number(rawTime.toFixed(2))));
      onSeek(clamped);
    };

    updateTimeFromX(e.clientX);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      updateTimeFromX(moveEvent.clientX);
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handleItemPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: TimelineComponent
  ) => {
    if ((e.target as HTMLElement).closest('input, button')) return;
    e.stopPropagation();
    onSelect(item.id);
    if (readOnly) return;

    const startX = e.clientX;
    const initialStartTime = item.startTime;
    let latestStartTime = initialStartTime;

    setDragState({
      id: item.id,
      initialStartTime,
      previewStartTime: initialStartTime,
    });

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaSeconds = (moveEvent.clientX - startX) / pixelsPerSecond;
      const rawNext = Math.max(0, initialStartTime + deltaSeconds);
      const snapStep = moveEvent.shiftKey ? 0.5 : 0.1;
      latestStartTime = Number((Math.round(rawNext / snapStep) * snapStep).toFixed(2));

      setDragState((prev) =>
        prev ? { ...prev, previewStartTime: latestStartTime } : null
      );
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      setDragState(null);
      if (latestStartTime !== initialStartTime) {
        if (!onMoveClip(item.id, latestStartTime)) {
          setRejectedId(item.id);
          window.setTimeout(() => setRejectedId((current) => current === item.id ? null : current), 900);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const renderTimelineItem = (item: TimelineComponent) => {
    const isSelected = item.id === selectedId;
    const effectiveStartTime =
      dragState?.id === item.id ? dragState.previewStartTime : item.startTime;
    const duration = item.getDuration();
    const widthPx = Math.max(24, duration * pixelsPerSecond);
    const leftPx = effectiveStartTime * pixelsPerSecond;

    const bgStyle =
      item.type === 'scene'
        ? 'bg-purple-600/40 border-purple-400'
        : item instanceof ClipLeaf && item.mediaType === 'audio'
        ? 'bg-amber-600/40 border-amber-400'
        : item instanceof ClipLeaf && item.mediaType === 'text'
        ? 'bg-pink-600/40 border-pink-400'
        : 'bg-emerald-600/40 border-emerald-400';

    return (
      <div
        key={item.id}
        onPointerDown={(e) => handleItemPointerDown(e, item)}
        style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
        className={`absolute top-1.5 bottom-1.5 rounded border px-2 flex flex-col justify-center ${
          readOnly ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        } overflow-hidden transition-shadow select-none ${bgStyle} ${
          rejectedId === item.id
            ? 'ring-2 ring-red-500 z-20'
            : isSelected
              ? 'ring-2 ring-white z-10'
              : 'opacity-90 hover:opacity-100'
        } ${!item.isEffectivelyVisible() ? 'opacity-30 grayscale' : ''}`}
      >
        <div className="text-[11px] font-medium text-white truncate">{item.name}</div>
        <div className="text-[9px] text-zinc-200/80 truncate">
          {effectiveStartTime}s – {(effectiveStartTime + duration).toFixed(1)}s
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 overflow-hidden">
      {/* Contextual Trim & Position Toolbar for Selected Node */}
      <div className="h-10 px-4 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          {onTogglePlay && (
            <button
              type="button"
              disabled={readOnly}
              onClick={onTogglePlay}
              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:pointer-events-none text-white font-medium cursor-pointer"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          )}
          {readOnly && (
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px]">
              View Only ({userRole ?? 'Read-Only'})
            </span>
          )}
          <span className="text-zinc-400">
            Playhead: <strong className="text-indigo-400">{playheadTime.toFixed(2)}s</strong>
          </span>

          {selectedNode && (
            <div className="flex items-center gap-3 border-l border-zinc-700 pl-4">
              <span className="text-zinc-300 font-medium">{selectedNode.name}</span>
              <label className="flex items-center gap-1 text-zinc-400">
                Start (s):
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={selectedNode.startTime}
                  onChange={(e) => onMoveClip(selectedNode.id, parseFloat(e.target.value) || 0)}
                  disabled={readOnly}
                  className="w-16 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-white disabled:opacity-40 disabled:pointer-events-none"
                />
              </label>

              {selectedNode instanceof ClipLeaf && (
                <>
                  <label className="flex items-center gap-1 text-zinc-400">
                    Trim In:
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max={selectedNode.trimEnd - 0.1}
                      value={selectedNode.trimStart}
                      onChange={(e) =>
                        onTrimClip(
                          selectedNode.id,
                          parseFloat(e.target.value) || 0,
                          selectedNode.trimEnd
                        )
                      }
                      disabled={readOnly}
                      className="w-16 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-white disabled:opacity-40 disabled:pointer-events-none"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-zinc-400">
                    Trim Out:
                    <input
                      type="number"
                      step="0.5"
                      min={selectedNode.trimStart + 0.1}
                      max={selectedNode.sourceDuration}
                      value={selectedNode.trimEnd}
                      onChange={(e) =>
                        onTrimClip(
                          selectedNode.id,
                          selectedNode.trimStart,
                          parseFloat(e.target.value) || selectedNode.sourceDuration
                        )
                      }
                      disabled={readOnly}
                      className="w-16 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-white disabled:opacity-40 disabled:pointer-events-none"
                    />
                  </label>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Multi-Track Canvas */}
      <div className="flex-1 overflow-auto relative">
        <div style={{ width: `${totalDuration * pixelsPerSecond}px` }} className="min-h-full relative">
          {/* Time Ruler */}
          <div
            onPointerDown={handleRulerPointerDown}
            className="h-7 border-b border-zinc-800 bg-zinc-900 flex items-end cursor-pointer relative select-none"
          >
            {Array.from({ length: totalDuration + 1 }).map((_, sec) => (
              <div
                key={sec}
                style={{ left: `${sec * pixelsPerSecond}px` }}
                className="absolute bottom-0 border-l border-zinc-700 h-3 pl-1 text-[10px] text-zinc-500 pointer-events-none"
              >
                {sec}s
              </div>
            ))}
          </div>

          {/* Playhead Indicator Line */}
          <div
            style={{ left: `${playheadTime * pixelsPerSecond}px` }}
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20 pointer-events-none"
          >
            <div className="w-2.5 h-2.5 bg-red-500 -ml-1 rotate-45" />
          </div>

          {/* Track Lanes */}
          <div className="divide-y divide-zinc-800/80">
            {tracks.map((track) => (
              <div
                key={track.id}
                className={`h-14 relative bg-zinc-950/60 ${!track.isEffectivelyVisible() ? 'opacity-40' : ''}`}
              >
                <span className="absolute left-2 top-1 text-[10px] text-zinc-600 pointer-events-none">
                  {track.name}
                </span>
                {track.getChildren().map((child) => renderTimelineItem(child))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};