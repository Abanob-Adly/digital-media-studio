import React from 'react';
import { TimelineComponent } from '../TimelineComponent';
import { CompositionGroup } from '../CompositionGroup';

interface CompositionTreeProps {
  root: CompositionGroup;
  selectedId: string | null;
  readOnly?: boolean;
  onSelect: (id: string) => void;
  onToggleEnable: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveOrder: (parentId: string, fromIdx: number, toIdx: number) => void;
  onAddNestedScene: (parentId: string) => void;
  onAddTrack: (parentId: string) => void;
}

export const CompositionTree: React.FC<CompositionTreeProps> = ({
  root,
  selectedId,
  readOnly = false,
  onSelect,
  onToggleEnable,
  onDuplicate,
  onDelete,
  onMoveOrder,
  onAddNestedScene,
  onAddTrack,
}) => {
  const renderNode = (
    node: TimelineComponent,
    depth = 0,
    parentId?: string,
    index = 0,
    siblingCount = 1,
    parentVisible = true
  ) => {
    const isSelected = node.id === selectedId;
    const isGroup = node instanceof CompositionGroup;
    const effectiveVisible = node.isEffectivelyVisible(parentVisible);

    const badgeColor =
      node.type === 'scene'
        ? 'bg-purple-900/60 text-purple-300 border-purple-700'
        : node.type === 'track'
        ? 'bg-blue-900/60 text-blue-300 border-blue-700'
        : 'bg-emerald-900/60 text-emerald-300 border-emerald-700';

    return (
      <div key={node.id} className="select-none">
        <div
          onClick={() => onSelect(node.id)}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          className={`group flex items-center justify-between py-1.5 pr-2 text-xs border-b border-zinc-800/70 cursor-pointer transition-colors ${
            isSelected ? 'bg-indigo-600/25 text-white' : 'text-zinc-300 hover:bg-zinc-800/60'
          } ${!effectiveVisible ? 'opacity-45' : ''}`}
        >
          <div className="flex items-center gap-1.5 truncate">
            <button
              type="button"
              disabled={readOnly}
              title={effectiveVisible ? 'Disable Layer' : 'Enable Layer'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleEnable(node.id);
              }}
              className="w-4 h-4 flex items-center justify-center rounded hover:bg-zinc-700 text-[10px] disabled:opacity-40 disabled:pointer-events-none"
            >
              {effectiveVisible ? '👁' : '🚫'}
            </button>

            <span className={`px-1.5 py-0.2 rounded border text-[10px] uppercase ${badgeColor}`}>
              {node.type}
            </span>

            <span className="truncate font-medium">{node.name}</span>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {node.type === 'scene' && (
              <>
                <button
                  type="button"
                  disabled={readOnly}
                  title="Add Track"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddTrack(node.id);
                  }}
                  className="px-1 bg-zinc-700 hover:bg-zinc-600 rounded text-[10px] disabled:opacity-40 disabled:pointer-events-none"
                >
                  +Trk
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  title="Nest Sub-Scene"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddNestedScene(node.id);
                  }}
                  className="px-1 bg-purple-800 hover:bg-purple-700 rounded text-[10px] disabled:opacity-40 disabled:pointer-events-none"
                >
                  +Scn
                </button>
              </>
            )}

            {parentId && (
              <>
                <button
                  type="button"
                  disabled={readOnly || index === 0}
                  title="Move Layer Up"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveOrder(parentId, index, index - 1);
                  }}
                  className="px-1 hover:bg-zinc-700 rounded disabled:opacity-30 disabled:pointer-events-none"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={readOnly || index === siblingCount - 1}
                  title="Move Layer Down"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveOrder(parentId, index, index + 1);
                  }}
                  className="px-1 hover:bg-zinc-700 rounded disabled:opacity-30 disabled:pointer-events-none"
                >
                  ↓
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  title="Clone (Prototype)"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(node.id);
                  }}
                  className="px-1 hover:bg-zinc-700 rounded text-amber-300 disabled:opacity-40 disabled:pointer-events-none"
                >
                  ⧉
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  title="Remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(node.id);
                  }}
                  className="px-1 hover:bg-red-900/70 rounded text-red-400 disabled:opacity-40 disabled:pointer-events-none"
                >
                  ✕
                </button>
              </>
            )}
          </div>
        </div>

        {isGroup &&
          node
            .getChildren()
            .map((child, idx, arr) => renderNode(child, depth + 1, node.id, idx, arr.length, effectiveVisible))}
      </div>
    );
  };

  return (
    <div className="w-72 border-r border-zinc-800 bg-zinc-900/90 flex flex-col h-full">
      <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Composition Tree
        </span>
        <span className="text-[11px] text-zinc-500">{root.getDuration()}s total</span>
      </div>
      <div className="flex-1 overflow-y-auto">{renderNode(root)}</div>
    </div>
  );
};