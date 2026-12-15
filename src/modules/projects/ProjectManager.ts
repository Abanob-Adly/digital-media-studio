import type { IProject, UserRole } from "../../core/interfaces";
import { initialProject } from "../../core/mockData";

export const ALL_ROLES: UserRole[] = ["Creator", "Reviewer", "Publisher"];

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

type Listener = (project: IProject) => void;

export class ProjectManager {
  private project: IProject;
  private listeners = new Set<Listener>();

  constructor(initial: IProject = initialProject) {
    this.project = { ...initial };
  }

  getProject(): IProject {
    return this.project;
  }

  getRole(): UserRole {
    return this.project.currentUserRole;
  }

  setRole(role: UserRole): void {
    this.update({ currentUserRole: role });
  }

  can(action: ProjectAction): boolean {
    return ROLE_PERMISSIONS[this.project.currentUserRole].includes(action);
  }

  createProject(title: string): IProject {
    const cleanTitle = title.trim() || "Untitled Project";
    this.project = {
      id: `proj-${Date.now()}`,
      title: cleanTitle,
      currentUserRole: this.project.currentUserRole,
      status: "Draft",
      reviewComments: [],
      assets: [],
      rootTimeline: [],
    };
    this.emit();
    return this.project;
  }

  update(patch: Partial<IProject>): void {
    this.project = { ...this.project, ...patch };
    this.emit();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((l) => l(this.project));
  }
}

export const projectManager = new ProjectManager();
