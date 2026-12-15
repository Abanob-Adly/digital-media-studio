import { useState, useSyncExternalStore } from "react";
import type { UserRole } from "../../core/interfaces";
import { ALL_ROLES, projectManager } from "./ProjectManager";

export function useProject() {
  return useSyncExternalStore(
    (cb) => projectManager.subscribe(cb),
    () => projectManager.getProject()
  );
}

export function RoleSwitcher() {
  const project = useProject();
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <span>Role:</span>
      {ALL_ROLES.map((role: UserRole) => (
        <button
          key={role}
          onClick={() => projectManager.setRole(role)}
          style={{
            fontWeight: project.currentUserRole === role ? "bold" : "normal",
            outline: project.currentUserRole === role ? "2px solid #4f8cff" : "none",
          }}
        >
          {role}
        </button>
      ))}
    </div>
  );
}

export function NewProjectButton() {
  const [title, setTitle] = useState("");
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Project title"
      />
      <button
        onClick={() => {
          projectManager.createProject(title);
          setTitle("");
        }}
      >
        New Project
      </button>
    </div>
  );
}

export default function ProjectsBar() {
  const project = useProject();
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      <strong>{project.title}</strong>
      <span>({project.status})</span>
      <RoleSwitcher />
      <NewProjectButton />
    </div>
  );
}
