import type { IProject, UserRole } from "../../core/interfaces";
import { initialProject } from "../../core/mockData";

export const ALL_ROLES: UserRole[] = ["Creator", "Reviewer", "Publisher"];

/** Actions that can be performed on a project. Other modules use these to check permissions. */
export type ProjectAction =
  | "edit"
  | "submitForReview"
  | "approveOrReject"
  | "publish";

const ROLE_PERMISSIONS: Record<UserRole, ProjectAction[]> = {
  Creator: ["edit", "submitForReview"],
  Reviewer: ["approveOrReject"],
  Publisher: ["publish"],
};

type Listener = () => void;

/**
 * ProjectManager keeps every project created in this session and tracks which one is current.
 * State is replaced immutably on every change so React can detect updates.
 * It is a plain management class, not one of the 11 GoF patterns.
 */
export class ProjectManager {
  private projects: IProject[];
  private currentId: string;
  private listeners = new Set<Listener>();

  constructor(initial: IProject = initialProject) {
    const first = this.cloneProject(initial);
    this.projects = [first];
    this.currentId = first.id;
  }

  private cloneProject(project: IProject): IProject {
    return {
      ...project,
      reviewComments: [...project.reviewComments],
      assets: project.assets.map((asset) => ({ ...asset, metadata: { ...asset.metadata } })),
      rootTimeline: project.rootTimeline.map((node) => this.cloneCompositionNode(node)),
    };
  }

  private cloneCompositionNode(node: IProject["rootTimeline"][number]): IProject["rootTimeline"][number] {
    return {
      ...node,
      transforms: { ...node.transforms },
      asset: node.asset ? { ...node.asset, metadata: { ...node.asset.metadata } } : undefined,
      children: node.children?.map((child) => this.cloneCompositionNode(child)),
    };
  }

  /** The project currently being worked on. */
  getProject(): IProject {
    return (
      this.projects.find((p) => p.id === this.currentId) ?? this.projects[0]
    );
  }

  /** All projects created so far (history). */
  getProjects(): IProject[] {
    return this.projects;
  }

  getRole(): UserRole {
    return this.getProject().currentUserRole;
  }

  setRole(role: UserRole): void {
    this.update({ currentUserRole: role });
  }

  can(action: ProjectAction): boolean {
    return ROLE_PERMISSIONS[this.getRole()].includes(action);
  }

  /** Creates an empty Draft project, keeps the old ones, and makes the new one current. */
  createProject(title: string): IProject {
    const id = `proj-${crypto.randomUUID().slice(0, 8)}`;
    const newProject: IProject = {
      id,
      title: title.trim() || "Untitled Project",
      currentUserRole: this.getRole(),
      status: "Draft",
      reviewComments: [],
      assets: [],
      rootTimeline: [],
    };
    this.projects = [...this.projects, newProject];
    this.currentId = newProject.id;
    this.emit();
    return newProject;
  }

  /** Makes an existing project current. The selected role carries over. */
  switchProject(id: string): void {
    if (id === this.currentId) return;
    if (!this.projects.some((p) => p.id === id)) return;
    this.currentId = id;
    this.emit();
  }

  /** For other modules: update part of the current project (e.g. status or assets). */
  update(patch: Partial<IProject>): void {
    this.projects = this.projects.map((p) => {
      if (p.id !== this.currentId) return p;
      const updated = { ...p, ...patch };
      if (patch.assets) updated.assets = patch.assets.map((asset) => ({ ...asset, metadata: { ...asset.metadata } }));
      if (patch.rootTimeline) {
        updated.rootTimeline = patch.rootTimeline.map((node) => this.cloneCompositionNode(node));
      }
      return updated;
    });
    this.emit();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((l) => l());
  }
}

/** Single shared instance for the whole app. */
export const projectManager = new ProjectManager();
