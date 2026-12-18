import { useState, useEffect, useRef } from "react";
import type { ICompositionNode, IMediaAsset } from "./core/interfaces";
import { ReviewControls } from "./modules/review";
import { ExportModal } from "./modules/export/ExportModal";
import { EditorInspector } from "./modules/editor/EditorInspector";
import type { ClipTransforms } from "./modules/editor/decorators";
import { HistoryManager } from "./modules/editor/commands";
import {
  RoleSwitcher,
  NewProjectButton,
  ProjectSwitcher,
  useProject,
} from "./modules/projects/ProjectsBar";
import { projectManager } from "./modules/projects/ProjectManager";
import { MediaPool } from "./modules/assets/MediaPool";
import { TimelinePanel } from "./modules/timeline/UI/TimelinePanel";
import type { ITimelineNodeData, IMediaSelection } from "./modules/timeline/types";



const DEFAULT_TRANSFORMS: ClipTransforms = {
  crop: "16:9",
  rotate: 0,
  volume: 100,
  overlayText: "",
};


function mapTimelineTreeToProjectNodes(
  node: ITimelineNodeData,
  transformsById: Record<string, ClipTransforms>,
): ICompositionNode {
  return {
    id: node.id,  
    name: node.name,
    isScene: node.type === "scene",
    visible: node.enabled,
    duration: node.duration,
    assetId: node.assetId,
    mediaType: node.mediaType,
    trimStart: node.trimStart,
    trimEnd: node.trimEnd,
    transforms: transformsById[node.id] ?? { ...DEFAULT_TRANSFORMS },
    children: (node.children ?? []).map((child) =>
      mapTimelineTreeToProjectNodes(child, transformsById),
    ),
  };
}

function mapProjectNodesToTimelineData(
  node: ICompositionNode,
): ITimelineNodeData {
  const assetDuration = node.asset?.duration;
  const duration = node.duration ?? assetDuration ?? 5;
  const type = node.isScene
    ? "scene"
    : (node.children ? "track" : "clip");
  return {
    id: node.id,
    name: node.name,
    type,
    enabled: node.visible,
    startTime: 0,
    duration,
    assetId: node.assetId ?? node.asset?.id,
    mediaType: node.mediaType ?? node.asset?.type,
    trimStart: node.trimStart,
    trimEnd: node.trimEnd,
    children: node.children?.map(mapProjectNodesToTimelineData),
  };
}

function createInitialTimelineData(projectNodes: ICompositionNode[]): ITimelineNodeData {
  return {
    id: "project_root",
    name: "Main Composition",
    type: "scene",
    enabled: true,
    startTime: 0,
    duration: 0,
    children: projectNodes.map(mapProjectNodesToTimelineData),
  };
}

export default function App() {
  const project = useProject();
  const [selectedMedia, setSelectedMedia] = useState<IMediaSelection | null>(null);
  const [selectedTimelineNode, setSelectedTimelineNode] =
    useState<ITimelineNodeData | null>(null);
  const [transformsMap, setTransformsMap] = useState<
    Record<string, ClipTransforms>
  >(() => {
    const initial: Record<string, ClipTransforms> = {};
    for (const n of project.rootTimeline) {
      initial[n.id] = n.transforms;
    }
    return initial;
  });
  const selectedMediaByProjectRef = useRef<Record<string, IMediaSelection | null>>({});
  const selectedNodeByProjectRef = useRef<Record<string, ITimelineNodeData | null>>({});
  const transformsByProjectRef = useRef<Record<string, Record<string, ClipTransforms>>>({});
  const [historyByProject, setHistoryByProject] = useState<Record<string, HistoryManager>>({});
  
  const handleAddAssetToTimeline = (asset: IMediaAsset) => {
    const selection = {
      id: asset.id,
      name: asset.name,
      mediaType: asset.type,
      duration: asset.duration,
      assetId: asset.id,
    };
    selectedMediaByProjectRef.current[project.id] = selection;
    setSelectedMedia(selection);
  };
  const activeProjectIdRef = useRef(project.id);

  useEffect(() => {
    activeProjectIdRef.current = project.id;
    setSelectedTimelineNode(selectedNodeByProjectRef.current[project.id] ?? null);
    setSelectedMedia(selectedMediaByProjectRef.current[project.id] ?? null);
    const nextTransforms = transformsByProjectRef.current[project.id] ?? {};
    if (!transformsByProjectRef.current[project.id]) {
    for (const n of project.rootTimeline) {
      nextTransforms[n.id] = n.transforms;
    }
    }
    setTransformsMap(nextTransforms);
    setHistoryByProject((current) =>
      current[project.id]
        ? current
        : { ...current, [project.id]: new HistoryManager() }
    );
  }, [project.id, project.rootTimeline]);

  const handleMediaPoolClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = (e.target as HTMLElement).closest('button[draggable="true"]');
    if (!card) return;

    const clickedAsset = project.assets.find((asset) =>
      card.textContent?.includes(asset.name),
    );
    if (clickedAsset) {
      handleAddAssetToTimeline(clickedAsset);
    }
  };
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  const canExport =
    project.status === "Approved" || project.status === "Published";

  const handleUpdateNodeTransforms = (
    clipId: string,
    transforms: ClipTransforms,
  ) => {
    const nextMap = { ...transformsMap, [clipId]: transforms };
    transformsByProjectRef.current[project.id] = nextMap;
    setTransformsMap(nextMap);

    const current = projectManager.getProject();
    const existsInRoot = current.rootTimeline.some((n) => n.id === clipId);
    if (existsInRoot) {
      projectManager.update({
        rootTimeline: current.rootTimeline.map((node) =>
          node.id === clipId ? { ...node, transforms } : node,
        ),
      });
    }
  };

  const handleImportAsset = (asset: IMediaAsset) => {
    const current = projectManager.getProject();
    projectManager.update({
      assets: [...current.assets, asset],
    });
  };

  const handleCompositionChange = (updatedTree: ITimelineNodeData) => {
    if (activeProjectIdRef.current !== project.id) return;
    const mappedRoot = mapTimelineTreeToProjectNodes(
      updatedTree,
      transformsMap,
    );
    projectManager.update({
      rootTimeline: mappedRoot.children ?? [mappedRoot],
    });
  };

  const handleTimelineSelect = (node: ITimelineNodeData | null) => {
    selectedNodeByProjectRef.current[project.id] = node;
    setSelectedTimelineNode(node);
  };

  const selectedNode: ICompositionNode | undefined = selectedTimelineNode
    ? {
        id: selectedTimelineNode.id,
        name: selectedTimelineNode.name,
        isScene: selectedTimelineNode.type !== "clip",
        visible: selectedTimelineNode.enabled,
        transforms: transformsMap[selectedTimelineNode.id] ?? {
          ...DEFAULT_TRANSFORMS,
        },
      }
    : project.rootTimeline[0];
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
          <ProjectSwitcher />
          <RoleSwitcher />
          <NewProjectButton />
        </div>

        <div className="flex items-center gap-3">
          {/* DONE [Tony]: Mount ReviewWorkflowControls here */}
          <ReviewControls
            project={project}
            onProjectChange={(p) => projectManager.update(p)}
          />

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
        {/* Left Pane: Jannah (Asset Import) */}
        <section className="col-span-3 flex flex-col bg-[#18181B] overflow-hidden">
          <div className="h-9 px-4 border-b border-[#2E2E32] flex items-center justify-between bg-[#1F1F23] shrink-0">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              01 / Media Pool
            </span>
            <span className="font-mono text-[11px] text-[#71717A]">
              [{project.assets.length}]
            </span>
          </div>

          <div onClick={handleMediaPoolClick} className="p-4 flex-1 overflow-y-auto space-y-1.5">
            {/* DONE [Jannah]: Mount AssetImportPanel here */}
            <MediaPool
              assets={project.assets}
              role={project.currentUserRole}
              onImport={handleImportAsset}
            />
          </div>
        </section>

        {/* Center Pane: Fayrouz (Timeline & Layers) */}
        <section className="col-span-6 flex flex-col bg-[#141416] overflow-hidden">
          <div className="h-9 px-4 border-b border-[#2E2E32] flex items-center justify-between bg-[#1F1F23] shrink-0">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              02 / Composition Timeline
            </span>
            <span className="font-mono text-[11px] text-[#71717A]">
              00:00:15:00
            </span>
          </div>

          <div className="flex-1 overflow-hidden">
            {/* DONE [Fayrouz]: Mount CompositionTree & TimelinePanel here */}
          <TimelinePanel
            key={project.id}
            projectKey={project.id}
            initialData={createInitialTimelineData(project.rootTimeline)}
            selectedNodeId={selectedTimelineNode?.id ?? null}
            selectedMedia={selectedMedia}
            userRole={project.currentUserRole}
            onSelectNode={handleTimelineSelect}
            onCompositionChange={handleCompositionChange}
          />
          </div>
        </section>

        {/* Right Pane: Abanob (Editing Tools & Undo/Redo) */}
        <section className="col-span-3 flex flex-col bg-[#18181B] overflow-hidden">
          <div className="h-9 px-4 border-b border-[#2E2E32] flex items-center justify-between bg-[#1F1F23] shrink-0">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              03 / Inspector
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto">
            {/* DONE [Abanob]: Decorator & Command History */}
            <EditorInspector
              selectedNode={selectedNode}
              historyManager={historyByProject[project.id]}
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
