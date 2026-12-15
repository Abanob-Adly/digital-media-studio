import { useState, useSyncExternalStore } from "react";
import type { UserRole } from "../../core/interfaces";
import { ALL_ROLES, projectManager } from "./ProjectManager";

/** Shared hook: any module can read the current project and re-render on changes. */
export function useProject() {
  return useSyncExternalStore(
    (cb) => projectManager.subscribe(cb),
    () => projectManager.getProject()
  );
}

/** Hook for the list of all projects (history). */
export function useProjects() {
  return useSyncExternalStore(
    (cb) => projectManager.subscribe(cb),
    () => projectManager.getProjects()
  );
}

export function ProjectSwitcher() {
  const project = useProject();
  const projects = useProjects();
  return (
    <select
      value={project.id}
      onChange={(e) => projectManager.switchProject(e.target.value)}
      className="max-w-48 bg-[#141416] border border-[#2E2E32] px-2.5 py-1 text-xs text-[#F4F4F5] focus:outline-none focus:border-[#3B82F6] cursor-pointer shrink-0"
    >
      {projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.title}
        </option>
      ))}
    </select>
  );
}

export function RoleSwitcher() {
  const project = useProject();
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
        Role
      </span>
      {ALL_ROLES.map((role: UserRole) => {
        const active = project.currentUserRole === role;
        return (
          <button
            key={role}
            onClick={() => projectManager.setRole(role)}
            className={`font-mono text-xs px-2.5 py-1 border whitespace-nowrap transition cursor-pointer ${
              active
                ? "border-[#3B82F6] bg-[#1E3A8A]/40 text-white"
                : "border-[#2E2E32] bg-[#202023] text-[#A1A1AA] hover:border-[#3F3F46]"
            }`}
          >
            {role}
          </button>
        );
      })}
    </div>
  );
}

export function NewProjectButton() {
  const [title, setTitle] = useState("");
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Project title"
        className="w-36 bg-[#141416] border border-[#2E2E32] px-2.5 py-1 text-xs text-[#F4F4F5] focus:outline-none focus:border-[#3B82F6]"
      />
      <button
        onClick={() => {
          projectManager.createProject(title);
          setTitle("");
        }}
        className="font-mono text-xs px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white whitespace-nowrap transition cursor-pointer"
      >
        New Project
      </button>
    </div>
  );
}

/** Convenience wrapper that renders everything the projects module offers. */
export default function ProjectsBar() {
  return (
    <div className="flex items-center gap-4">
      <ProjectSwitcher />
      <RoleSwitcher />
      <NewProjectButton />
    </div>
  );
}