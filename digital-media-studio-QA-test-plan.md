# Digital Media Editing & Publishing Studio - QA Test Plan

## Scope

This plan is based on the inspected implementation and does not modify the repository.

Modules in scope:

1. User Accounts and Project Workspaces
2. Asset Import and Format Handling
3. Timeline, Layers, and Composition
4. Editing Tools and History
5. Review and Publishing Workflow
6. Export Presets and Job Tracking

Rubric areas covered:

- Accounts/Projects/Asset Import: 10
- Timeline/Layers/Composition: 10
- Editing Tools/Undo-Redo: 10
- Review/Publication Flow: 10
- Export Presets/Job Tracking: 10
- GoF Patterns: 35
- Pattern Docs/UML Evidence: 5
- GUI Design/Usability: 10

Demo assumptions:

- Initial project: `proj-101`, `Product Launch Promo 2026`
- Initial role: Creator
- Initial status: Draft
- Initial video: `Intro_Scene.mp4`, 15 seconds, 24.5 MB

## 1. System Test Cases

### 1.1 Accounts, Projects, and Roles

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| PJ-01 | Projects / ProjectManager | Unit/Integration | Initial project loaded | Use the project switcher to select `proj-101` | Title is `Product Launch Promo 2026` and it becomes active | Accounts/Projects 10 |
| PJ-02 | Projects / ProjectManager | Negative | Creator role active | Leave title empty and create a project | Project is created as `Untitled Project` in Draft status | Accounts/Projects 10 |
| PJ-03 | Projects / ProjectManager | Boundary/Negative | Creator role active | Enter whitespace-only title and create project | Title trims to `Untitled Project` | Accounts/Projects 10 |
| PJ-04 | Projects / ProjectManager | Unit/Integration | Existing project available | Enter `Campaign Q1` and create project | Project receives a unique ID, starts Draft, and has empty assets, timeline, and comments | Accounts/Projects 10 |
| PJ-05 | Projects / Role permissions | Negative | New project active | Switch to Reviewer, then Publisher | Only status-appropriate actions are available; unauthorized controls are blocked or absent | Accounts/Projects 10 |
| PJ-06 | Projects / ProjectManager | Integration | Two projects exist | Switch to project B and back to project A | Each project's state remains separate and role selection carries over | Accounts/Projects 10 |
| PJ-07 | Projects / Visibility | Negative | Project is Published | Switch all three roles | Editing remains locked; export remains status-appropriate | Accounts/Projects 10 |
| PJ-08 | Projects / State interaction | Integration | Project is Approved | Switch Publisher to Creator | Publish/Reopen actions disappear and editing remains locked | Accounts/Projects 10 |

### 1.2 Asset Import and Format Handling

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| AS-01 | Assets / Factory | Integration | Creator role | Import valid 1920x1080 `poster.png` | Asset is added once as image with preview and resolution metadata | Asset Import 10 |
| AS-02 | Assets / Adapter | Integration | Creator role | Import valid 10-second `voiceover.mp3` | Asset is added as audio with duration and bitrate metadata | Asset Import 10 |
| AS-03 | Assets / Adapter | Integration | Creator role | Import valid `clip.mp4` | Asset is added as video with resolution, fps, codec, preview, and duration | Asset Import 10 |
| AS-04 | Assets / Factory | Integration | Creator role | Import `caption.txt` containing `Launch now today` | Text asset has 5-second duration, words, characters, encoding, and excerpt | Asset Import 10 |
| AS-05 | Assets / Format validation | Negative | Creator role | Import `document.pdf` | Rejection lists supported formats and asset count is unchanged | Asset Import 10 |
| AS-06 | Assets / Empty-file guard | Negative | Creator role | Import 0-byte `empty.png` | Empty-file error appears and asset is not added | Asset Import 10 |
| AS-07 | Assets / Size boundary | Boundary | Creator role | Import exactly 500 MB | Check result is consistent and no browser or application exception occurs | Asset Import 10 |
| AS-08 | Assets / Size boundary | Negative | Creator role | Import file larger than 500 MB | Reject with clear size-limit error | Asset Import 10 |
| AS-09 | Assets / Duplicate guard | Negative | `poster.png` imported | Import `POSTER.PNG` | Duplicate is rejected case-insensitively | Asset Import 10 |
| AS-10 | Assets / Batch import | Integration/Negative | Creator role | Import valid JPG, duplicate JPG, and unsupported PDF together | Valid asset is added once; duplicate and unsupported files have separate dismissible alerts | Asset Import 10 |
| AS-11 | Assets / Role permission | Negative | Reviewer role | Attempt file import or drop files | Import is disabled and no asset is added | Asset Import 10 |
| AS-12 | Assets / Filters | Integration | Mixed assets exist | Select All, Video, Audio, Image, and Text | Counts match and only matching assets appear | Asset Import 10 |
| AS-13 | Assets / Image preview | Integration | Valid image imported | Select image card | Thumbnail and preview load; resolution, size, and format are shown | Asset Import 10 |
| AS-14 | Assets / Text preview | Integration | Valid text imported | Select text card | Excerpt is visible and long text is scrollable | Asset Import 10 |
| AS-15 | Assets / Audio/video preview | Integration | Valid audio and video imported | Select cards and use native controls | Correct preview control and metadata are displayed | Asset Import 10 |
| AS-16 | Assets / Corruption guard | Negative | Creator role | Import a valid extension with unreadable metadata or 0x0 dimensions | Relevant factory validation rejects the asset with corruption/readability message | Asset Import 10 |
| AS-17 | Assets / Text boundary | Negative | Creator role | Import blank `.txt` | Text factory rejects it because character count is zero | Asset Import 10 |

### 1.3 Timeline, Layers, and Composition

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| TL-01 | Timeline / Composite | Unit/Integration | Blank project | Add track to main scene | Track is shown in tree and as an empty lane | Timeline/Layers 10 |
| TL-02 | Timeline / Composite | Integration | Main scene exists | Add nested scene and child track | Tree hierarchy renders and duration follows enabled descendants | Timeline/Layers 10 |
| TL-03 | Timeline / Asset-to-timeline | E2E | Asset and track exist | Drag or click asset to add it | Clip appears in matching track at track end and becomes selected | Timeline/Layers 10 |
| TL-04 | Timeline / Move | Unit/Integration | Clip at 0 seconds | Drag to 4.5 seconds | Start time and visual position update with normal 0.1-second or Shift 0.5-second snapping | Timeline/Layers 10 |
| TL-05 | Timeline / Move boundary | Boundary/Negative | Clip selected | Enter negative Start or drag before ruler | Start clamps to 0 | Timeline/Layers 10 |
| TL-06 | Timeline / Trim | Boundary | 15-second clip selected | Set In to 14.9 and Out to 15 | Clip duration remains at least 0.1 seconds and values remain in source bounds | Timeline/Layers 10 |
| TL-07 | Timeline / Trim boundary | Negative | 15-second clip selected | Set Trim In greater than or equal to Trim Out | Invalid range is clamped or blocked consistently with a 0.1-second minimum | Timeline/Layers 10 |
| TL-08 | Timeline / Enable-disable | Integration | Group and child clip exist | Disable and re-enable scene/track/clip | Descendants are dimmed/disabled and excluded when the group is disabled | Timeline/Layers 10 |
| TL-09 | Timeline / Composite | Unit | Deep nested hierarchy exists | Select a deeply nested clip | `findById()` resolves it and inspector receives it | Timeline/Layers 10 |
| TL-10 | Timeline / Reorder | Integration | Track has siblings | Move layer Up and Down | Only valid sibling indices change and tree/canvas remain synchronized | Timeline/Layers 10 |
| TL-11 | Timeline / Prototype | Unit/Integration | Clip and nested scene exist | Duplicate both nodes | Fresh IDs are generated; nested children are deep-cloned independently | Timeline/Layers 10 |
| TL-12 | Timeline / Delete | Integration/Negative | Selected child exists | Delete child, then test root removal | Child is removed safely and root removal cannot leave unexpected invalid state | Timeline/Layers 10 |
| TL-13 | Timeline / Role permission | Negative | Reviewer or Publisher role | Try track, scene, duplicate, delete, move, trim, and enable actions | Mutations are disabled or blocked and state remains unchanged | Timeline/Layers 10 |
| TL-14 | Timeline / Playback | Integration | 15-second composition | Play, pass composition end, and Pause | Playhead advances, stops at maximum duration, and resumes/restarts correctly | Timeline/Layers 10 |
| TL-15 | Timeline / Ruler seeking | Boundary | Timeline visible | Click ruler at 0 and at maximum duration | Playhead remains clamped between 0 and maximum duration | Timeline/Layers 10 |

### 1.4 Editing Tools and Undo/Redo

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| ED-01 | Editor / Decorator | Unit/Integration | Default clip selected | Apply Crop `9:16` | Crop updates and active decorator stack includes it | Editing/Undo-Redo 10 |
| ED-02 | Editor / Decorator | Boundary | Clip selected | Rotate repeatedly | Rotation wraps only through 0, 90, 180, and 270 degrees | Editing/Undo-Redo 10 |
| ED-03 | Editor / Decorator | Boundary | Clip selected | Set volume to 0, 50, and 100 | Volume remains in 0-100 and UI/state agree | Editing/Undo-Redo 10 |
| ED-04 | Editor / Decorator | Unit/Integration | Clip selected | Set text `Launch 2026` | Overlay and active decorator stack include the text | Editing/Undo-Redo 10 |
| ED-05 | Editor / Decorator | Boundary | Text input contains spaces | Set overlay | Text is trimmed and an empty overlay is stored | Editing/Undo-Redo 10 |
| ED-06 | Editor / Read-only | Negative | Project is In Review or Published | Attempt crop, rotate, volume, or text | Controls are disabled and transforms do not change | Editing/Undo-Redo 10 |
| ED-07 | Editor / Command/History | Integration | No prior edits | Apply crop, rotate, and volume edits | One undo entry is displayed for each command | Editing/Undo-Redo 10 |
| ED-08 | Editor / Undo | Unit/Integration | Three edits exist | Undo three times | Each edit reverses in most-recent-first order | Editing/Undo-Redo 10 |
| ED-09 | Editor / Redo | Unit/Integration | Three undos exist | Redo twice, then once | Commands reapply in LIFO order and controls disable appropriately | Editing/Undo-Redo 10 |
| ED-10 | Editor / History branching | Integration | One edit undone | Apply a new edit | Redo stack clears and old branch cannot be redone | Editing/Undo-Redo 10 |
| ED-11 | Editor / Decorator stack | Unit | Base clip plus all decorators | Inspect transform/layer state | Base and stacked transforms remain cumulative and consistent | Editing/Undo-Redo 10 |
| ED-12 | Editor / Selection state | Negative/Integration | Edits exist for Clip A | Select Clip B | History must not undo Clip A accidentally; cross-selection behavior is unambiguous | Editing/Undo-Redo 10 |

### 1.5 Review and Publishing Workflow

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| RW-01 | Review / State | Integration | Draft project, Creator | Submit for Review | Status becomes InReview and audit/notification record Creator action | Review/Publication 10 |
| RW-02 | Review / State permission | Negative | Draft project | Reviewer/Publisher attempts Submit | Action is unavailable or blocked by role validation | Review/Publication 10 |
| RW-03 | Review / State | Integration | In Review, Reviewer | Approve with `Looks ready` | Status becomes Approved and comment/event are recorded | Review/Publication 10 |
| RW-04 | Review / Reject boundary | Negative | In Review, Reviewer | Reject without comment | Rejection is blocked with comment-required message | Review/Publication 10 |
| RW-05 | Review / State | Integration | In Review, Reviewer | Reject with `Replace the opening clip` | Status becomes Rejected and Creator can reopen/resubmit | Review/Publication 10 |
| RW-06 | Review / Correction loop | Integration | Rejected project | Reopen Draft, edit, resubmit | Rejected → Draft → InReview transitions retain audit history | Review/Publication 10 |
| RW-07 | Review / Chain | Integration | Approved, Publisher, complete project | Publish | All validation checks pass and status becomes Published | Review/Publication 10 |
| RW-08 | Review / Chain | Negative | Approved project with empty timeline | Publish | Timeline check fails and Published status is blocked | Review/Publication 10 |
| RW-09 | Review / Chain | Negative | Approved project with no assets | Publish | Asset integrity check fails and Published status is blocked | Review/Publication 10 |
| RW-10 | Review / Chain | Negative | Approved project with missing title | Publish | Metadata check fails and Published status is blocked | Review/Publication 10 |
| RW-11 | Review / Chain order | Unit | Valid/invalid projects | Run validation | Results execute Approval, Timeline, Assets, Metadata order | Review/Publication 10 |
| RW-12 | Review / Observer | Integration | No review events | Submit, approve, and publish | Audit and notifications update once per transition | Review/Publication 10 |
| RW-13 | Review / Notifications | Unit/Integration | Notifications exist | Open Bell and Mark all read | Badge clears and notifications remain readable | Review/Publication 10 |
| RW-14 | Review / Locking | Integration | Project in multiple statuses | Move through Draft, InReview, Approved, Published | Editing is enabled only in Draft/Rejected and locked otherwise | Review/Publication 10 |
| RW-15 | Review / Published state | Negative | Published project | Non-Publisher attempts reopen/publish | Unauthorized transition is blocked | Review/Publication 10 |
| RW-16 | Review / Approved state | Integration | Approved project, Publisher | Reopen Draft | Status becomes Draft and editing unlocks | Review/Publication 10 |

### 1.6 Export Presets and Job Tracking

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| EX-01 | Export / Permission | Negative | Draft or In Review | Attempt Export | Export button is disabled | Export/Jobs 10 |
| EX-02 | Export / Permission | Integration | Approved or Published | Click Export | Modal opens and title is displayed | Export/Jobs 10 |
| EX-03 | Export / Builder | Unit/Integration | Project titled `Campaign Q1` | Build Web export with defaults | 1080p, metadata retained, `campaign_q1_web.webm` | Export/Jobs 10 |
| EX-04 | Export / Strategy | Unit/Integration | Valid project | Select Social | 1080p, MP4/H.264, 75% estimated size factor | Export/Jobs 10 |
| EX-05 | Export / Strategy | Unit/Integration | Valid project | Select Web | 1080p, WebM/MP4, 85% estimated size factor | Export/Jobs 10 |
| EX-06 | Export / Strategy | Unit/Integration | Valid project | Select Archive | 4K, MOV/lossless-simulated, metadata forced, 140% size factor | Export/Jobs 10 |
| EX-07 | Export / Job state | Integration | Approved project | Start export | Progress advances 0→20→40→60→80→100 in the running job | Export/Jobs 10 |
| EX-08 | Export / Job boundary | Integration | Export is running | Change preset/options | Controls remain disabled until completion/reset | Export/Jobs 10 |
| EX-09 | Export / Job summary | Integration | Export completed | Inspect summary | Filename, format, resolution, estimated size, counts, and packaging notes appear | Export/Jobs 10 |
| EX-10 | Export / Readiness | Negative | Missing title and no content | Start export | Clear validation error appears and progress remains 0 | Export/Jobs 10 |
| EX-11 | Export / Reset | Integration | Running/completed/error job | Reset | Idle status, 0%, ready message, stale summary/error cleared | Export/Jobs 10 |
| EX-12 | Export / Close | Integration | Modal open | Close during idle/completed/running | Modal closes and timer/job state is verified for cleanup | Export/Jobs 10 |
| EX-13 | Export / Watermark | Unit/Integration | Valid project | Toggle watermark | Packaging notes and summary reflect watermark state | Export/Jobs 10 |
| EX-14 | Export / Metadata | Unit/Boundary | Social/Web project | Toggle metadata | Notes reflect state; Archive remains metadata-preserving | Export/Jobs 10 |
| EX-15 | Export / Resolution | Boundary | Valid project | Select 720p, 1080p, 4K | Output summary uses selected resolution; preset change resets only its configured default | Export/Jobs 10 |

### 1.7 Design-Pattern Verification

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| DP-01 | Factory Method | Unit/Integration | Inspect `AssetCreator` and concrete creators | Create image, audio, video, text assets | Shared create workflow validates then concrete creator produces correct `MediaAsset` subclass | GoF 35 |
| DP-02 | Adapter | Unit/Integration | Call all adapters | Adapt four `ImportFile` types | Each produces the common `NormalizedAssetData` shape | GoF 35 |
| DP-03 | Decorator | Unit/Integration | Base clip exists | Stack crop, rotate, volume, text | Decorators remain cumulative and preserve ID/name/source | GoF 35 |
| DP-04 | Command | Unit | Create `EditTransformCommand` | Execute, undo, redo | Previous/next transforms are restored correctly | GoF 35 |
| DP-05 | Composite | Unit | Build nested groups/leaves | Disable group and leaf | Group duration excludes disabled descendants | GoF 35 |
| DP-06 | Prototype | Unit | Clone leaf and nested group | Mutate clone/original | Fresh IDs and deep independent children are produced | GoF 35 |
| DP-07 | State | Unit/Integration | Construct all review states | Invoke actions by role/status | Only valid role/status transitions succeed | GoF 35 |
| DP-08 | Observer | Unit/Integration | Subscribe audit and notification observers | Trigger transition | Both receive the event exactly once without UI classes being directly called | GoF 35 |
| DP-09 | Chain of Responsibility | Unit | Build publish chain | Validate good/bad project | Checks execute Approval → Timeline → Assets → Metadata and return all results | GoF 35 |
| DP-10 | Builder | Unit | Instantiate `ExportJobBuilder(project)` | Chain options and build | A complete `ExportJobConfig` is produced with defaults/custom values | GoF 35 |
| DP-11 | Strategy | Unit/Integration | Call all export strategies | Package identical project/config | Social 75%, Web 85%, Archive 140% and distinct formats/notes are returned | GoF 35 |
| DP-12 | Pattern category coverage | Documentation/Code review | Inspect implementation | Classify patterns | At least 7 patterns span creational, structural, and behavioral categories and are genuinely used | GoF 35 |
| DP-13 | Pattern integration | E2E | Perform complete GUI workflow | Trace pattern participation | Pattern behavior is visible through real state changes rather than isolated unused classes | GoF 35 |
| DP-14 | Pattern documentation | Documentation | Compare code, Matrix, and UML | Resolve classes/relationships | Documentation matches implementation; stale or commented-only entries are identified | Pattern Docs/UML 5 |
| DP-15 | Project role guard | Unit | Inspect `ProjectManager.can()` | Check role/action sets | Creator: edit/submit; Reviewer: approve/reject; Publisher: publish | Accounts/Projects 10 |

### 1.8 End-to-End Integration Workflows

| ID | Module / Pattern | Type | Preconditions | Input / Action | Expected Result | Rubric Alignment |
|---|---|---|---|---|---|---|
| E2E-01 | Full production pipeline | E2E | Blank Creator project | Create → import → compose → trim/move → edit → undo/redo → submit → approve → publish → export | State persists through the workflow and export is enabled only after approval | All areas |
| E2E-02 | Rejection correction loop | E2E | Complete project submitted | Reject → reopen Draft → correct → resubmit → approve → export | Comment/audit history persist and project is editable/locked as appropriate | All workflow areas |
| E2E-03 | Publish block | E2E | Approved empty/invalid project | Remove content or missing metadata then Publish | Chain reports failures and blocks Published status; correction permits revalidation | Review/Export 20 |
| E2E-04 | Project isolation | E2E | Two projects have different data | Edit A, switch B, return A | Assets, timeline, status, comments, and transforms remain isolated | Accounts/Projects 10 |
| E2E-05 | Read-only enforcement | E2E | Project enters review/approval/published status | Attempt import/timeline/inspector edits | Mutations remain blocked and role/status transitions remain valid | Timeline/Editing/Review 30 |
| E2E-06 | Export preset consistency | E2E | Approved project | Export Social, Web, and Archive | Each completes at 100% with matching preset summary and no stale state | Export/Jobs 10 |
| E2E-07 | Observer/audit continuity | E2E | Rejection/approval cycle exists | Open notifications and audit log | Events contain accurate actor, status, comment, and timestamp | Review/Publication 10 |

## 2. Manual Testing Checklist

### Session 1 - Workspace and Project Setup

- [ ] Dark studio shell loads with media pool, timeline, inspector, review, and export areas.
- [ ] Enter `Open House 2026` and click New Project.
  - Observe: switcher changes title, status is Draft, and assets/timeline are empty.
- [ ] Switch among Creator, Reviewer, and Publisher.
  - Observe: active role style and allowed actions update.
- [ ] Create/switch projects, then switch back.
  - Observe: project content does not leak and role carries over.
- [ ] Resize from approximately 1440 px to 1024 px.
  - Observe: controls remain readable and no major overlap occurs.

### Session 2 - Asset Import

- [ ] Import valid `poster.png`.
  - Observe: image card, thumbnail, metadata, and draggable state appear.
- [ ] Import valid MP3, MP4, and TXT files.
  - Observe: type, duration/metadata, preview, and filter counts are correct.
- [ ] Select All, Video, Audio, Image, and Text filters.
  - Observe: count and visible cards match.
- [ ] Import `poster.png` again and an unsupported PDF.
  - Observe: separate dismissible duplicate and format alerts appear.
- [ ] Switch to Reviewer and attempt import.
  - Observe: Import Media is disabled and Creator-only guidance appears.
- [ ] Select imported asset cards.
  - Observe: details and preview are readable.

### Session 3 - Timeline and Composition

- [ ] Click `+Trk` on Main Composition.
  - Observe: tree node and timeline lane appear.
- [ ] Click `+Scn`, then add/select a nested track.
  - Observe: hierarchy indentation and duration are understandable.
- [ ] Drag/click an asset onto the timeline.
  - Observe: clip is added to a matching track and selected.
- [ ] Drag a clip to 4.5 seconds.
  - Observe: clip position and Start field update.
- [ ] Set Trim In `2.0` and Trim Out `6.0`.
  - Observe: clip duration and visual width update within bounds.
- [ ] Toggle eye icons on scene, track, and clip.
  - Observe: disabled state and duration exclude disabled children.
- [ ] Duplicate a nested scene.
  - Observe: copy is independently selected with fresh name/ID and children.
- [ ] Move a layer Up/Down and delete a clip.
  - Observe: tree/canvas update immediately.
- [ ] Start playback and seek with ruler.
  - Observe: playhead, Pause/Play, and ruler behavior agree.

### Session 4 - Editing and History

- [ ] Set crop to `9:16`.
- [ ] Rotate once or twice.
- [ ] Set volume to `60%`.
- [ ] Enter `Summer Launch` and click Set.
  - Observe: target is preserved and active decorator stack/history show changes.
- [ ] Click Undo repeatedly.
  - Observe: edits reverse in reverse order.
- [ ] Click Redo until exhausted.
  - Observe: edits reapply in order.
- [ ] Undo once, then apply a new edit.
  - Observe: old redo branch is cleared.
- [ ] Submit project and switch role.
  - Observe: editing controls become locked.

### Session 5 - Review and Publishing

- [ ] As Creator, submit for review.
  - Observe: In Review badge, audit event, notification, and lock state appear.
- [ ] As Reviewer, approve with `Approved for launch`.
  - Observe: Approved badge, comment, audit event, and notification appear.
- [ ] Reject a project with an empty comment.
  - Observe: rejection is blocked with comment-required feedback.
- [ ] Reject with `Replace opening scene`.
  - Observe: Rejected status, comment, and Creator reopen/resubmit actions appear.
- [ ] As Creator, reopen, correct, and resubmit.
- [ ] As Reviewer, approve.
- [ ] As Publisher, publish a complete project.
  - Observe: four validation rows and final Published status.
- [ ] Open Audit Log and Notifications.
  - Observe: chronological events, actor, comment, timestamp, unread badge, and Mark all read.

### Session 6 - Export and Demo Readiness

- [ ] Confirm Export is disabled in Draft/In Review.
- [ ] Open Export in Approved/Published status.
- [ ] Select Social, Web, and Archive.
  - Observe: preset, resolution, metadata, format, and filename behavior update.
- [ ] Toggle watermark and metadata.
  - Observe: packaging notes reflect choices.
- [ ] Start each export.
  - Observe: running state, progress, completion summary, and disabled controls.
- [ ] Reset a completed job.
  - Observe: idle state, 0%, ready message, no stale summary/error.
- [ ] Close the modal.
  - Observe: clean close and stable workbench.

### Visual and Usability Checks

- [ ] Status, role, disabled, success, warning, and error states are visually consistent.
- [ ] Buttons and inputs provide hover, focus, selected, and disabled feedback.
- [ ] Long project/asset/filename/text values do not break layout.
- [ ] Review and export dialogs are readable and easy to cancel/close.
- [ ] No clipping or overlap appears at 1440 px and 1024 px widths.
- [ ] Important states include text or icons, not only color.
- [ ] Complete demo sequence works in fewer than 10 minutes.
- [ ] Browser console has no uncaught exception during the workflow.
- [ ] Demo visibly demonstrates patterns from creational, structural, and behavioral categories.

## 3. Read-Only Risk and Coverage Notes

1. **No automated test infrastructure**
   - `package.json` has no test script or test dependency.
   - Unit and E2E findings currently require manual or separate tooling.

2. **Project review-context isolation**
   - `ReviewControls` keeps one `ReviewContext` in a ref.
   - Audit and notification observers may need project-level isolation verification after switching projects.

3. **Nested clip transforms**
   - Top-level-only initialization/update logic may leave nested timeline clip transforms unsynchronized.

4. **History scope**
   - `HistoryManager` is retained across selected nodes and project switches.
   - Cross-selection Undo/Redo isolation is unverified.

5. **Timeline boundary feedback**
   - Invalid trim ranges are clamped in code, but the UI may silently normalize rather than explain invalid input.

6. **Browser-dependent media metadata**
   - Duration and dimensions depend on browser support and readable media data.

7. **Duplicate and batch edge cases**
   - Case-insensitive duplicate checks work in the batch; filename whitespace and unusual Unicode names are untested.

8. **500 MB boundary**
   - Exact-limit and browser memory behavior require real browser files for verification.

9. **Project-switch timeline hydration**
   - `TimelinePanel` creates blank composition state unless explicit initial data is supplied.
   - State preservation across project switching may depend on the composition callback and should be verified.

10. **Root deletion**
    - UI allows nested deletion but root removal behavior is not clearly guarded.

11. **Cycle/deep hierarchy safeguards**
    - No explicit cycle detection or depth limit is present in timeline structures.

12. **Review state synchronization**
    - Direct project patches and role/status changes could leave stale derived UI state if not synchronized carefully.

13. **Published-state reopening**
    - Reopening Published projects as Draft is implemented and should be clearly explained in the demo/rubric.

14. **Chain behavior**
    - Publish validation executes every handler rather than short-circuiting.
    - This is intentional in code but can produce more results than short-circuit validation users may expect.

15. **Asset duration validation**
    - Asset integrity accepts `duration >= 0`, so an asset duration of zero is not always rejected.

16. **Simulated export**
    - Export is progress and summary simulation; it does not encode or download a real media file.

17. **No export queue**
    - The implementation has one modal job state rather than persistent queued jobs or job history.

18. **No authentication or server authorization**
    - Role switching is client-only and not a security boundary.

19. **No project persistence**
    - Reloading restores initial mock data; projects are in-memory only.

20. **Object URL lifecycle**
    - Successful imports create preview URLs, but cleanup behavior for removed projects/assets is not confirmed.

21. **Documentation mismatch**
    - UML mentions `createDefaultScene()`, but the implementation is commented out.

22. **Pattern authenticity**
    - All core patterns and bonus patterns should be demonstrated through GUI state changes, not only class names or comments.

23. **Accessibility**
    - No formal keyboard, screen-reader, focus-trap, or dialog ARIA test coverage is present.

24. **Demo evidence**
    - No captured screenshots or console/error logs are present in the repository.
