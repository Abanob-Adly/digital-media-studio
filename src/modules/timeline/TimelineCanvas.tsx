import React from 'react';
import { CompositionGroup } from './CompositionGroup';
import { TimelineComponent } from './TimelineComponent';
import { ClipLeaf } from './ClipLeaf';

interface TimelineCanvasProps {
  root: CompositionGroup;
  selectedId: string | null;
  playheadTime: number;
  pixelsPerSecond?: number;
  onSelect: (id: string) => void;
  onSeek: (time: number) => void;
  onMoveClip: (id: string, newStartTime: number) => void;
  onTrimClip: (id: string, newTrimStart: number, newTrimEnd: number) => void;
}

export const TimelineCanvas: React.FC<TimelineCanvasProps> = ({
  root,
  selectedId,
  playheadTime,
  pixelsPerSecond = 45,
  onSelect,
  onSeek,
  onMoveClip,
  onTrimClip,
}) => {
  const totalDuration = Math.max(15, Math.ceil(root.getDuration() + 3));
  const selectedNode = selectedId ? root.findById(selectedId) : null;

  // Flatten tracks & nested scenes into visual lanes
  const collectLanes = (group: CompositionGroup, prefix = ''): CompositionGroup[] => {
    const lanes: CompositionGroup[] = [];
    for (const child of group.getChildren()) {
      if (child instanceof CompositionGroup) {
        if (child.type === 'track') {
          lanes.push(child);
        } else {
          lanes.push(...collectLanes(child, `${child.name} / `));
        }
      }
    }
    return lanes;
  };

  const tracks = collectLanes(root);

  const renderTimelineItem = (item: TimelineComponent) => {
    const isSelected = item.id === selectedId;
    const widthPx = Math.max(24, item.getDuration() * pixelsPerSecond);
    const leftPx = item.startTime * pixelsPerSecond;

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
        onClick={(e) => {
          e.stopPropagation();
          onSelect(item.id);
        }}
        style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
        className={`absolute top-1.5 bottom-1.5 rounded border px-2 flex flex-col justify-center cursor-pointer overflow-hidden transition-shadow ${bgStyle} ${
          isSelected ? 'ring-2 ring-white z-10' : 'opacity-90 hover:opacity-100'
        } ${!item.enabled ? 'opacity-30 grayscale' : ''}`}
      >
        <div className="text-[11px] font-medium text-white truncate">{item.name}</div>
        <div className="text-[9px] text-zinc-200/80 truncate">
          {item.startTime}s – {(item.startTime + item.getDuration()).toFixed(1)}s
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 overflow-hidden">
      {/* Contextual Trim & Position Toolbar for Selected Node */}
      <div className="h-10 px-4 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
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
                  className="w-16 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-white"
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
                      className="w-16 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-white"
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
                      className="w-16 bg-zinc-800 border border-zinc-700 rounded px-1.5 py-0.5 text-white"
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
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              onSeek(Number((clickX / pixelsPerSecond).toFixed(2)));
            }}
            className="h-7 border-b border-zinc-800 bg-zinc-900 flex items-end cursor-pointer relative"
          >
            {Array.from({ length: totalDuration + 1 }).map((_, sec) => (
              <div
                key={sec}
                style={{ left: `${sec * pixelsPerSecond}px` }}
                className="absolute bottom-0 border-l border-zinc-700 h-3 pl-1 text-[10px] text-zinc-500"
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
                className={`h-14 relative bg-zinc-950/60 ${!track.enabled ? 'opacity-40' : ''}`}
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