import { useState, useMemo } from "react";
import type { ICompositionNode } from "../../core/interfaces";
import {
  BaseClipComponent,
  CropDecorator,
  RotateDecorator,
  VolumeDecorator,
  TextOverlayDecorator,
  type ClipTransforms,
  type IEditableClip,
} from "./decorators";
import { EditTransformCommand, HistoryManager } from "./commands";

interface EditorInspectorProps {
  selectedNode: ICompositionNode | undefined;
  isReadOnly: boolean;
  onUpdateNodeTransforms: (clipId: string, transforms: ClipTransforms) => void;
  historyManager?: HistoryManager;
}

export function EditorInspector({
  selectedNode,
  isReadOnly,
  onUpdateNodeTransforms,
  historyManager: providedHistoryManager,
}: EditorInspectorProps) {
  const historyManager = useMemo(
    () => providedHistoryManager ?? new HistoryManager(),
    [providedHistoryManager],
  );
  const [, setTick] = useState(0);
  const [textInput, setTextInput] = useState("");

  const refreshUI = () => setTick((t) => t + 1);

  if (!selectedNode) {
    return (
      <div className="p-3 border border-[#2E2E32] bg-[#202023] font-mono text-xs text-[#71717A]">
        NO CLIP SELECTED
      </div>
    );
  }

  // Wrap clip with active decorators to compute current layer stack
  let currentDecorated: IEditableClip = new BaseClipComponent(selectedNode);
  if (selectedNode.transforms.crop !== "16:9") {
    currentDecorated = new CropDecorator(
      currentDecorated,
      selectedNode.transforms.crop,
    );
  }
  if (selectedNode.transforms.rotate !== 0) {
    currentDecorated = new RotateDecorator(
      currentDecorated,
      selectedNode.transforms.rotate,
    );
  }
  if (selectedNode.transforms.volume !== 100) {
    currentDecorated = new VolumeDecorator(
      currentDecorated,
      selectedNode.transforms.volume,
    );
  }
  if (selectedNode.transforms.overlayText) {
    currentDecorated = new TextOverlayDecorator(
      currentDecorated,
      selectedNode.transforms.overlayText,
    );
  }

  // Encapsulate transform edit into a Command and execute via HistoryManager
  const applyEdit = (actionName: string, nextDecorated: IEditableClip) => {
    if (isReadOnly) return;
    const command = new EditTransformCommand(
      `[${selectedNode.name}] ${actionName}`,
      selectedNode.id,
      selectedNode.transforms,
      nextDecorated,
      onUpdateNodeTransforms,
    );
    historyManager.executeCommand(command);
    refreshUI();
  };

  const handleCrop = (ratio: string) => {
    const wrapped = new CropDecorator(
      new BaseClipComponent(selectedNode),
      ratio,
    );
    applyEdit(`Crop -> ${ratio}`, wrapped);
  };

  const handleRotate = () => {
    const nextAngle = (selectedNode.transforms.rotate + 90) % 360;
    const wrapped = new RotateDecorator(
      new BaseClipComponent(selectedNode),
      nextAngle,
    );
    applyEdit(`Rotate -> ${nextAngle}deg`, wrapped);
  };

  const handleVolume = (vol: number) => {
    const wrapped = new VolumeDecorator(
      new BaseClipComponent(selectedNode),
      vol,
    );
    applyEdit(`Volume -> ${vol}%`, wrapped);
  };

  const handleText = () => {
    const cleanText = textInput.trim();
    const wrapped = new TextOverlayDecorator(
      new BaseClipComponent(selectedNode),
      cleanText,
    );
    applyEdit(`Text -> "${cleanText || "Cleared"}"`, wrapped);
  };

  return (
    <div className="space-y-4">
      {/* Selected Clip Header */}
      <div className="p-2.5 border border-[#2E2E32] bg-[#202023] flex items-center justify-between font-mono text-xs">
        <span className="text-[#A1A1AA]">TARGET</span>
        <span className="text-[#60A5FA] font-semibold truncate max-w-140px">
          {selectedNode.name}
        </span>
      </div>

      {/* Undo / Redo Controls */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            historyManager.undo();
            refreshUI();
          }}
          disabled={!historyManager.canUndo() || isReadOnly}
          className="font-mono text-xs py-1.5 border border-[#3F3F46] bg-[#27272A] hover:bg-[#323236] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          UNDO
        </button>
        <button
          onClick={() => {
            historyManager.redo();
            refreshUI();
          }}
          disabled={!historyManager.canRedo() || isReadOnly}
          className="font-mono text-xs py-1.5 border border-[#3F3F46] bg-[#27272A] hover:bg-[#323236] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          REDO
        </button>
      </div>

      {/* Aspect Ratio (CropDecorator) */}
      <div className="space-y-1.5">
        <label className="block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
          Aspect Ratio
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {["16:9", "9:16", "1:1"].map((ratio) => (
            <button
              key={ratio}
              disabled={isReadOnly}
              onClick={() => handleCrop(ratio)}
              className={`font-mono text-xs py-1 border transition cursor-pointer disabled:opacity-40 ${
                selectedNode.transforms.crop === ratio
                  ? "border-[#3B82F6] bg-[#1E3A8A]/40 text-white"
                  : "border-[#2E2E32] bg-[#202023] text-[#A1A1AA] hover:border-[#3F3F46]"
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Orientation (RotateDecorator) */}
      <div className="flex items-center justify-between pt-1">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
          Orientation ({selectedNode.transforms.rotate}deg)
        </span>
        <button
          disabled={isReadOnly}
          onClick={handleRotate}
          className="font-mono text-xs px-3 py-1 border border-[#3F3F46] bg-[#202023] hover:bg-[#27272A] disabled:opacity-40 transition cursor-pointer"
        >
          Rotate +90deg
        </button>
      </div>

      {/* Audio Gain (VolumeDecorator) */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
          <span>Audio Gain</span>
          <span>{selectedNode.transforms.volume}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={10}
          disabled={isReadOnly}
          value={selectedNode.transforms.volume}
          onChange={(e) => handleVolume(Number(e.target.value))}
          className="w-full accent-[#2563EB] cursor-pointer disabled:opacity-40"
        />
      </div>

      {/* Text Overlay (TextOverlayDecorator) */}
      <div className="space-y-1.5 pt-1">
        <label className="block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
          Text Overlay
        </label>
        <div className="flex gap-1.5">
          <input
            type="text"
            disabled={isReadOnly}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter caption..."
            className="flex-1 bg-[#141416] border border-[#2E2E32] px-2.5 py-1 text-xs text-[#F4F4F5] focus:outline-none focus:border-[#3B82F6]"
          />
          <button
            disabled={isReadOnly}
            onClick={handleText}
            className="font-mono text-xs px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white disabled:opacity-40 transition cursor-pointer"
          >
            Set
          </button>
        </div>
      </div>

      {/* Active Decorator Chain */}
      <div className="pt-2 border-t border-[#2E2E32]">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] mb-1.5">
          Active Decorator Stack
        </div>
        <div className="p-2 bg-[#141416] border border-[#2E2E32] font-mono text-[10px] text-[#A1A1AA] space-y-1">
          {currentDecorated.getAppliedLayers().map((layer, idx) => (
            <div key={idx} className="truncate">
              {idx === 0 ? "- " : "-> "}
              {layer}
            </div>
          ))}
        </div>
      </div>

      {/* Command History Stack */}
      <div className="pt-2 border-t border-[#2E2E32]">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] mb-1.5">
          Command History [{historyManager.getUndoHistory().length}]
        </div>
        <div className="max-h-28 overflow-y-auto space-y-1">
          {historyManager.getUndoHistory().length === 0 ? (
            <div className="font-mono text-[10px] text-[#52525B]">
              No edits recorded
            </div>
          ) : (
            historyManager
              .getUndoHistory()
              .slice()
              .reverse()
              .map((cmd, idx) => (
                <div
                  key={idx}
                  className="px-2 py-1 bg-[#202023] border border-[#2E2E32] font-mono text-[10px] text-[#D4D4D8]"
                >
                  {cmd.name}
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
