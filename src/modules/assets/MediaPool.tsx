import { useRef, useState, type DragEvent } from "react";
import type { IMediaAsset, UserRole } from "../../core/interfaces";
import { readBrowserFile } from "./browserFile";
import { ACCEPTED_EXTENSIONS } from "./formats";
import { importAsset } from "./importAsset";

/** The timeline can read the dragged asset's id with `dataTransfer.getData(ASSET_DRAG_MIME)`. */
export const ASSET_DRAG_MIME = "application/x-studio-asset";

const FILTERS = ["all", "video", "audio", "image", "text"] as const;
type Filter = (typeof FILTERS)[number];

const HIDDEN_METADATA = ["preview", "excerpt"];

interface MediaPoolProps {
  assets: IMediaAsset[];
  role: UserRole;
  onImport: (asset: IMediaAsset) => void;
}

function Preview({ asset }: { asset: IMediaAsset }) {
  const url = asset.metadata.preview;
  if (asset.type === "image" && url) return <img src={url} alt={asset.name} className="w-full max-h-44 object-contain bg-black" />;
  if (asset.type === "video" && url) return <video src={url} controls className="w-full max-h-44 bg-black" />;
  if (asset.type === "audio" && url) return <audio src={url} controls className="w-full" />;
  if (asset.type === "text" && asset.metadata.excerpt) {
    return <p className="text-xs text-[#A1A1AA] bg-[#18181B] border border-[#27272A] p-2.5 max-h-28 overflow-auto">{asset.metadata.excerpt}</p>;
  }
  return (
    <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] bg-[#18181B] border border-[#27272A] p-3">
      No preview for this sample asset
    </div>
  );
}

function AssetCard({ asset, selected, onClick }: { asset: IMediaAsset; selected: boolean; onClick: () => void }) {
  function startDrag(e: DragEvent) {
    e.dataTransfer.setData(ASSET_DRAG_MIME, asset.id);
    e.dataTransfer.setData("text/plain", asset.name);
    e.dataTransfer.effectAllowed = "copy";
  }

  return (
    <button
      type="button"
      draggable
      onDragStart={startDrag}
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full p-2.5 border flex items-center justify-between gap-3 text-left transition cursor-grab ${
        selected ? "border-[#3B82F6] bg-[#1E293B]/40" : "border-[#2E2E32] bg-[#202023] hover:bg-[#27272A]"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {asset.type === "image" && asset.metadata.preview && (
          <img src={asset.metadata.preview} alt="" className="w-9 h-9 object-cover border border-[#2E2E32] shrink-0" />
        )}
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#F4F4F5] truncate">{asset.name}</div>
          <div className="font-mono text-[10px] text-[#71717A] mt-0.5">
            {asset.duration}s • {asset.sizeMB}MB
          </div>
        </div>
      </div>
      <span className="font-mono text-[10px] uppercase text-[#60A5FA] bg-[#1E3A8A]/30 border border-[#1E40AF]/50 px-1.5 py-0.5 shrink-0">
        {asset.type}
      </span>
    </button>
  );
}

export function MediaPool({ assets, role, onImport }: MediaPoolProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const canImport = role === "Creator";
  const visibleAssets = filter === "all" ? assets : assets.filter((a) => a.type === filter);
  const selected = assets.find((a) => a.id === selectedId);
  const countOf = (f: Filter) => (f === "all" ? assets.length : assets.filter((a) => a.type === f).length);

  async function importFiles(files: FileList) {
    if (!canImport) return;
    setIsImporting(true);
    const known = [...assets]; // so files in the same batch are checked against each other
    const newErrors: string[] = [];

    for (const file of Array.from(files)) {
      const result = importAsset(await readBrowserFile(file), known);
      if ("asset" in result) {
        known.push(result.asset);
        onImport(result.asset);
      } else {
        newErrors.push(...result.errors);
      }
    }

    setErrors((prev) => [...newErrors, ...prev]);
    setIsImporting(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    void importFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-3">
      {/* Import button + drop zone */}
      <div
        onDragOver={(e) => {
          if (canImport && e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setIsDragOver(true);
          }
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`p-3.5 border border-dashed flex flex-col items-center gap-2 text-center transition ${
          isDragOver ? "border-[#3B82F6] bg-[#1E293B]/40" : "border-[#3F3F46] bg-[#1C1C1F]"
        }`}
      >
        <button
          type="button"
          disabled={!canImport || isImporting}
          onClick={() => fileInput.current?.click()}
          className="font-mono text-xs uppercase tracking-wider bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:bg-[#27272A] disabled:text-[#52525B] disabled:border-[#3F3F46] border border-[#2563EB] px-4 py-1 transition cursor-pointer disabled:cursor-not-allowed"
        >
          {isImporting ? "Importing…" : "Import media"}
        </button>
        <p className="font-mono text-[10px] text-[#71717A]">
          {canImport ? "or drop files here" : `Only Creators can import media. Current role: ${role}.`}
        </p>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          hidden
          onChange={(e) => {
            if (e.target.files) void importFiles(e.target.files);
            e.target.value = ""; // lets the same file be picked again
          }}
        />
      </div>

      {/* Import errors */}
      {errors.length > 0 && (
        <ul role="alert" className="space-y-1.5">
          {errors.map((message, i) => (
            <li key={`${message}-${i}`} className="flex items-start justify-between gap-2 p-2.5 border border-[#7F1D1D] bg-[#450A0A]/40 text-xs text-[#FCA5A5]">
              <p>{message}</p>
              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setErrors(errors.filter((_, index) => index !== i))}
                className="font-mono text-sm leading-none hover:text-white cursor-pointer"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Type filters */}
      <div role="group" aria-label="Filter by media type" className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`font-mono text-[10px] uppercase tracking-wider px-2 py-1 border transition cursor-pointer ${
              filter === f
                ? "border-[#3B82F6] bg-[#1E293B]/40 text-[#F4F4F5]"
                : "border-[#2E2E32] bg-[#202023] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46]"
            }`}
          >
            {f} [{countOf(f)}]
          </button>
        ))}
      </div>

      {/* Asset list */}
      <div className="space-y-1.5">
        {visibleAssets.length === 0 && (
          <p className="text-xs text-[#71717A] py-1">
            {assets.length === 0 ? "No media yet. Import a video, audio clip, image or text file to start." : "No assets of this type yet."}
          </p>
        )}
        {visibleAssets.map((asset) => (
          <AssetCard
            key={asset.id}
            asset={asset}
            selected={asset.id === selectedId}
            onClick={() => setSelectedId(asset.id === selectedId ? null : asset.id)}
          />
        ))}
      </div>

      {/* Selected asset details */}
      {selected && (
        <aside className="p-3 border border-[#2E2E32] bg-[#1C1C1F] space-y-2.5">
          <h3 className="text-xs font-medium text-[#F4F4F5] break-all">{selected.name}</h3>
          <Preview asset={selected} />
          <dl className="font-mono text-[11px] grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 pt-2 border-t border-[#27272A]">
            <dt className="text-[#71717A]">TYPE</dt>
            <dd className="text-[#A1A1AA]">{selected.type}</dd>
            {(selected.type === "audio" || selected.type === "video") && (
              <>
                <dt className="text-[#71717A]">DURATION</dt>
                <dd className="text-[#A1A1AA]">{selected.duration}s</dd>
              </>
            )}
            <dt className="text-[#71717A]">SIZE</dt>
            <dd className="text-[#A1A1AA]">{selected.sizeMB}MB</dd>
            {Object.entries(selected.metadata)
              .filter(([key]) => !HIDDEN_METADATA.includes(key))
              .map(([key, value]) => (
                <div key={key} className="contents">
                  <dt className="text-[#71717A] uppercase">{key}</dt>
                  <dd className="text-[#A1A1AA] break-all">{value}</dd>
                </div>
              ))}
          </dl>
        </aside>
      )}
    </div>
  );
}
