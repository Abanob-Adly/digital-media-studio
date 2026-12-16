import { useState } from "react";
import { initialProject } from "./core/mockData";
import type { IProject, IMediaAsset } from "./core/interfaces";
import { ExportModal } from "./modules/export/ExportModal";
import { EditorInspector } from "./modules/editor/EditorInspector";
import type { ClipTransforms } from "./modules/editor/decorators";
import { MediaPool } from "./modules/assets/MediaPool";

export default function App() {
  const [project, setProject] = useState<IProject>(initialProject);
  const [selectedClipId, setSelectedClipId] = useState<string>("clip-1");
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  const canExport = project.status === "Approved";

  const handleUpdateNodeTransforms = (
    clipId: string,
    transforms: ClipTransforms,
  ) => {
    setProject((prev) => ({
      ...prev,
      rootTimeline: prev.rootTimeline.map((node) =>
        node.id === clipId ? { ...node, transforms } : node,
      ),
    }));
  };

  const selectedNode = project.rootTimeline.find(
    (n) => n.id === selectedClipId,
  );
  const handleImportAsset = (asset: IMediaAsset) =>
    setProject((prev) => ({ ...prev, assets: [...prev.assets, asset] }));
  return (
    <div className="h-screen bg-[#18181B] text-[#E4E4E7] flex flex-col font-sans selection:bg-[#2563EB] selection:text-white">
      {/* Top Utility Bar: Basmala (Workspace/Role) | Tony (Review) | Marly (Export) */}
      <header className="h-12 border-b border-[#2E2E32] bg-[#202023] px-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs uppercase tracking-widest font-bold text-[#3B82F6]">
            STUDIO // 04
          </span>
          <span className="text-[#3F3F46]">|</span>
          <h1 className="text-sm font-medium text-[#F4F4F5]">
            {project.title}
          </h1>
          {/* TODO [Basmala]: Mount WorkspaceSwitcher & RoleSelector here */}
          <span className="font-mono text-[11px] bg-[#27272A] text-[#A1A1AA] px-2 py-0.5 border border-[#3F3F46]">
            ROLE: {project.currentUserRole.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* TODO [Tony]: Mount ReviewWorkflowControls here */}
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
            <span className="w-2 h-2 rounded-full bg-[#EAB308]" />
            <span>STATE: {project.status.toUpperCase()}</span>
          </div>

          {!canExport && (
            <button
              type="button"
              onClick={() =>
                setProject((prev) => ({ ...prev, status: "Approved" }))
              }
              className="font-mono text-[10px] uppercase tracking-wider bg-[#27272A] text-[#A1A1AA] hover:text-white border border-[#3F3F46] px-2.5 py-1 transition cursor-pointer"
            >
              Approve (Test)
            </button>
          )}

          {/* DONE [Marly]: Mount ExportModalTrigger here */}
          <button
            type="button"
            disabled={!canExport}
            onClick={() => setIsExportOpen(true)}
            className="font-mono text-xs uppercase tracking-wider bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:bg-[#27272A] disabled:text-[#52525B] disabled:border-[#3F3F46] border border-[#2563EB] px-4 py-1 transition cursor-pointer disabled:cursor-not-allowed"
          >
            Export
          </button>
        </div>
      </header>

      {/* Full-Bleed Split Workbench */}
      <main className="flex-1 grid grid-cols-12 divide-x divide-[#2E2E32] overflow-hidden">
        {/* Left Pane: Janna (Asset Import) */}
        <section className="col-span-3 flex flex-col bg-[#18181B]">
          <div className="h-9 px-4 border-b border-[#2E2E32] flex items-center justify-between bg-[#1F1F23]">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              01 / Media Pool
            </span>
            <span className="font-mono text-[11px] text-[#71717A]">
              [{project.assets.length}]
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-1.5">
            {/* TODO [Jannah]: Mount AssetImportPanel here */}
            {/* {project.assets.map((asset) => (
              <div
                key={asset.id}
                className="p-2.5 bg-[#202023] hover:bg-[#27272A] border border-[#2E2E32] flex items-center justify-between transition"
              >
                <div>
                  <div className="text-xs font-medium text-[#F4F4F5]">
                    {asset.name}
                  </div>
                  <div className="font-mono text-[10px] text-[#71717A] mt-0.5">
                    {asset.duration}s • {asset.sizeMB}MB
                  </div>
                </div>
                <span className="font-mono text-[10px] uppercase text-[#60A5FA] bg-[#1E3A8A]/30 border border-[#1E40AF]/50 px-1.5 py-0.5">
                  {asset.type}
                </span>
              </div>
            ))} */}
            <MediaPool
              assets={project.assets}
              role={project.currentUserRole}
              onImport={handleImportAsset}
            />
          </div>
        </section>

        {/* Center Pane: Fayrouz (Timeline & Layers) */}
        <section className="col-span-6 flex flex-col bg-[#141416]">
          <div className="h-9 px-4 border-b border-[#2E2E32] flex items-center justify-between bg-[#1F1F23]">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              02 / Composition Timeline
            </span>
            <span className="font-mono text-[11px] text-[#71717A]">
              00:00:15:00
            </span>
          </div>

          <div className="p-5 flex-1 overflow-y-auto space-y-2.5">
            {/* TODO [Fayrouz]: Mount CompositionTree & TimelinePanel here */}
            {project.rootTimeline.map((node) => {
              const isSelected = selectedClipId === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedClipId(node.id)}
                  className={`p-3.5 border cursor-pointer transition ${
                    isSelected
                      ? "border-[#3B82F6] bg-[#1E293B]/40"
                      : "border-[#2E2E32] bg-[#1C1C1F] hover:border-[#3F3F46]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#F4F4F5]">
                      {node.name}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                      {node.isScene ? "SCENE" : "TRACK CLIP"}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-[#A1A1AA] mt-2 pt-2 border-t border-[#27272A] flex flex-wrap gap-4">
                    <span>CROP {node.transforms.crop}</span>
                    <span>ROT {node.transforms.rotate}°</span>
                    <span>VOL {node.transforms.volume}%</span>
                    {node.transforms.overlayText && (
                      <span className="text-[#60A5FA]">
                        TXT "{node.transforms.overlayText}"
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Pane: Abanob (Editing Tools & Undo/Redo) */}
        <section className="col-span-3 flex flex-col bg-[#18181B]">
          <div className="h-9 px-4 border-b border-[#2E2E32] flex items-center justify-between bg-[#1F1F23]">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              03 / Inspector
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto">
            <EditorInspector
              selectedNode={selectedNode}
              isReadOnly={
                project.status !== "Draft" && project.status !== "Rejected"
              }
              onUpdateNodeTransforms={handleUpdateNodeTransforms}
            />
          </div>
        </section>
      </main>

      <ExportModal
        project={project}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />
    </div>
  );
}
