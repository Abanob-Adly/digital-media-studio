# Digital Media Editing & Publishing Studio

A web-based media editing and publishing workbench built with **React** and **TypeScript**. The application simulates a complete non-destructive media production pipeline—from asset ingestion and multi-layer timeline composition to role-based review workflows and preset exports—demonstrating **11 GoF Design Patterns** (7 core + 4 bonus).

---

## Quick Start

1. **Clone & Install Dependencies**
   ```bash
   git clone <repo-url>
   cd digital-media-studio
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Create Your Feature Branch**
   ```bash
   git checkout -b feat/<your-module-name>
   ```

---

## Project Structure

```text
src/
├── core/                  # Shared interfaces & mock data (Do not edit without team agreement)
│   ├── interfaces.ts
│   └── mockData.ts
├── modules/               # Isolated feature modules (OOP Logic + UI Component per member)
│   ├── projects/          # Workspace & user roles (Basmala)
│   ├── assets/            # Asset import & format handling (Janna)
│   ├── timeline/          # Composition tree & layers (Fayrouz)
│   ├── editor/            # Non-destructive edits & Undo/Redo (Abanob)
│   ├── review/            # Review states, checks & notifications (Tony)
│   └── export/            # Export presets & job progress (Marly)
└── App.tsx                # Main studio layout
docs/                      # UML Class Diagram & Pattern Documentation Matrix
```

---

## Team & Design Pattern Ownership

| Member | Module Folder | UI Slot | Core GoF Patterns (7) | Bonus GoF Patterns (4) |
| :--- | :--- | :--- | :--- | :--- |
| **Abanob** *(Lead)* | `src/modules/editor/` | Right Panel (`Inspector`) | **Decorator** (Non-destructive Edits), **Command** (Undo/Redo) | — *(Core Architecture & Integration)* |
| **Jannah** | `src/modules/assets/` | Left Panel (`Media Pool`) | **Factory Method** (Asset Creation) | **Adapter** (External Format Normalization) |
| **Fayrouz** | `src/modules/timeline/` | Center Panel (`Timeline`) | **Composite** (Scenes & Tracks) | **Prototype** (Clip & Scene Cloning) |
| **Tony** | `src/modules/review/` | Top Bar (`Review Controls`) | **State** (Review Workflow), **Observer** (Notifications) | **Chain of Responsibility** (Publish Validation) |
| **Marly** | `src/modules/export/` | Top Bar (`Export Modal`) | **Builder** (Export Presets) | **Strategy** (Export Packaging) |
| **Basmala** | `src/modules/projects/` & `docs/` | Top Bar (`Role Switcher`) | — *(Workspace & Role Management UI)* | **UML Class Diagram** & **Pattern Matrix** |

---

## Team Guidelines

- **Simulated Pipeline:** Real video/audio codecs are not required. All edits, previews, and export progress bars operate on structured state (`IProject`).
- **Parallel Development:** Use `src/core/mockData.ts` to build and test your module immediately without waiting for upstream dependencies.
- **Clean OOP Separation:** Implement all GoF classes and interfaces in pure `.ts` files, and keep React UI components in `.tsx` files inside your assigned folder.
- **Git Workflow:** Push only to your assigned `feat/*` branch and open a Pull Request to merge into `main`.
