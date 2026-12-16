# UML Class Diagrams

The system is documented as one diagram per module. All modules share the interfaces in `src/core/interfaces.ts`.

## 1. Core and Projects

```mermaid
classDiagram
    direction TB

    class IProject {
        <<interface>>
        +string id
        +string title
        +UserRole currentUserRole
        +ProjectStatus status
        +string[] reviewComments
        +IMediaAsset[] assets
        +ICompositionNode[] rootTimeline
    }
    class IMediaAsset {
        <<interface>>
        +string id
        +string name
        +MediaType type
        +number duration
        +number sizeMB
        +Record metadata
    }
    class ICompositionNode {
        <<interface>>
        +string id
        +string name
        +boolean isScene
        +boolean visible
        +IMediaAsset asset
        +transforms
        +ICompositionNode[] children
        +clone() ICompositionNode
    }
    class ICommand {
        <<interface>>
        +string name
        +execute() void
        +undo() void
    }
    class ProjectManager {
        -IProject[] projects
        -string currentId
        -Set listeners
        +getProject() IProject
        +getProjects() IProject[]
        +getRole() UserRole
        +setRole(role) void
        +can(action) boolean
        +createProject(title) IProject
        +switchProject(id) void
        +update(patch) void
        +subscribe(listener) function
    }
    class ProjectsBar {
        <<component>>
        ProjectSwitcher
        RoleSwitcher
        NewProjectButton
        useProject()
    }

    IProject o-- IMediaAsset : assets
    IProject o-- ICompositionNode : rootTimeline
    ICompositionNode o-- ICompositionNode : children
    ICompositionNode --> IMediaAsset : asset
    ProjectManager o-- IProject : projects
    ProjectsBar ..> ProjectManager : reads and updates
```

## 2. Editor (Decorator and Command)

```mermaid
classDiagram
    direction TB

    class ICommand {
        <<interface>>
        +string name
        +execute() void
        +undo() void
    }
    class ICompositionNode {
        <<interface>>
    }
    class IEditableClip {
        <<interface>>
        +getId() string
        +getName() string
        +getTransforms() ClipTransforms
        +getAppliedLayers() string[]
    }
    class BaseClipComponent {
        -ICompositionNode node
    }
    class ClipDecorator {
        <<abstract>>
        #IEditableClip wrappedClip
    }
    class CropDecorator {
        -string aspectRatio
    }
    class RotateDecorator {
        -number rotationAngle
    }
    class VolumeDecorator {
        -number volumeLevel
    }
    class TextOverlayDecorator {
        -string overlayText
    }
    class EditTransformCommand {
        -string clipId
        -ClipTransforms previousTransforms
        -ClipTransforms nextTransforms
        -function applyStateCallback
        +execute() void
        +undo() void
    }
    class HistoryManager {
        -ICommand[] undoStack
        -ICommand[] redoStack
        +executeCommand(command) void
        +undo() void
        +redo() void
        +canUndo() boolean
        +canRedo() boolean
        +getUndoHistory() ICommand[]
    }
    class EditorInspector {
        <<component>>
        -HistoryManager historyManager
    }

    IEditableClip <|.. BaseClipComponent
    IEditableClip <|.. ClipDecorator
    ClipDecorator <|-- CropDecorator
    ClipDecorator <|-- RotateDecorator
    ClipDecorator <|-- VolumeDecorator
    ClipDecorator <|-- TextOverlayDecorator
    ClipDecorator o-- IEditableClip : wraps
    BaseClipComponent --> ICompositionNode : node

    ICommand <|.. EditTransformCommand
    HistoryManager o-- ICommand : undo and redo stacks
    EditTransformCommand ..> IEditableClip : reads new transforms

    EditorInspector --> HistoryManager : owns
    EditorInspector ..> EditTransformCommand : creates
    EditorInspector ..> ClipDecorator : builds
```

## 3. Review: State

```mermaid
classDiagram
    direction TB

    class IReviewState {
        <<interface>>
        +ProjectStatus name
        +canEdit() boolean
        +getAllowedActions(role) ReviewAction[]
        +submitForReview(ctx) void
        +approve(ctx, comment) void
        +reject(ctx, comment) void
        +publish(ctx) void
        +reopenAsDraft(ctx) void
    }
    class BaseReviewState {
        <<abstract>>
    }
    class DraftState
    class InReviewState
    class ApprovedState
    class RejectedState
    class PublishedState
    class ReviewContext {
        -IReviewState currentState
        -IProject project
        -UserRole currentRole
        -PublishValidator validationChain
        +getState() IReviewState
        +getAllowedActions() ReviewAction[]
        +assertRole(expected, action) void
        +transitionTo(nextState, comment) void
        +runValidation() ValidationResult[]
        +submitForReview() void
        +approve(comment) void
        +reject(comment) void
        +publish() void
        +reopenAsDraft() void
    }
    class ValidationFailedError

    IReviewState <|.. BaseReviewState
    BaseReviewState <|-- DraftState
    BaseReviewState <|-- InReviewState
    BaseReviewState <|-- ApprovedState
    BaseReviewState <|-- RejectedState
    BaseReviewState <|-- PublishedState
    ReviewContext o-- IReviewState : currentState
    IReviewState ..> ReviewContext : receives as parameter

    DraftState ..> InReviewState : submit
    InReviewState ..> ApprovedState : approve
    InReviewState ..> RejectedState : reject
    RejectedState ..> InReviewState : resubmit
    RejectedState ..> DraftState : reopen
    ApprovedState ..> PublishedState : publish
    ApprovedState ..> DraftState : reopen
    PublishedState ..> DraftState : reopen
    ApprovedState ..> ValidationFailedError : throws
```

## 4. Review: Observer

```mermaid
classDiagram
    direction TB

    class IReviewObserver {
        <<interface>>
        +update(event) void
    }
    class ReviewEvent {
        +string projectId
        +UserRole actorRole
        +ProjectStatus fromStatus
        +ProjectStatus toStatus
        +string comment
        +string timestamp
    }
    class ReviewSubject {
        -IReviewObserver[] observers
        +subscribe(observer) void
        +unsubscribe(observer) void
        +notify(event) void
    }
    class ReviewContext {
        +transitionTo(nextState, comment) void
    }
    class AuditLogObserver {
        -ReviewEvent[] history
        +getHistory() ReviewEvent[]
    }
    class NotificationObserver {
        -ReviewNotification[] notifications
        +getNotifications() ReviewNotification[]
        +getUnreadCount() number
        +markAllAsRead() void
    }
    class ReviewControls {
        <<component>>
    }

    ReviewSubject o-- IReviewObserver : observers
    ReviewSubject <|-- ReviewContext
    IReviewObserver <|.. AuditLogObserver
    IReviewObserver <|.. NotificationObserver
    ReviewSubject ..> ReviewEvent : notifies with
    IReviewObserver ..> ReviewEvent : receives
    ReviewControls --> ReviewContext : drives
    ReviewControls ..> AuditLogObserver : subscribes
    ReviewControls ..> NotificationObserver : subscribes
```

## 5. Review: Chain of Responsibility

```mermaid
classDiagram
    direction TB

    class PublishValidator {
        <<abstract>>
        #PublishValidator nextValidator
        +setNext(validator) PublishValidator
        +validate(project) ValidationResult[]
        #check(project) ValidationResult
    }
    class ApprovalStatusValidator
    class TimelineNotEmptyValidator
    class AssetIntegrityValidator
    class MetadataCompletenessValidator
    class ValidationResult {
        +string name
        +boolean passed
        +string message
    }
    class ReviewContext {
        -PublishValidator validationChain
        +runValidation() ValidationResult[]
    }
    class ApprovedState {
        +publish(ctx) void
    }

    PublishValidator <|-- ApprovalStatusValidator
    PublishValidator <|-- TimelineNotEmptyValidator
    PublishValidator <|-- AssetIntegrityValidator
    PublishValidator <|-- MetadataCompletenessValidator
    PublishValidator o-- PublishValidator : next
    PublishValidator ..> ValidationResult : produces
    ReviewContext o-- PublishValidator : chain head
    ApprovedState ..> ReviewContext : runValidation
```

## 6. Export (Builder and Strategy)

```mermaid
classDiagram
    direction TB

    class ExportJobBuilder {
        -string projectId
        -string projectTitle
        -ExportPresetId presetId
        -ExportResolution resolution
        -boolean includeWatermark
        -boolean preserveMetadata
        +forProject(project) ExportJobBuilder
        +withPreset(presetId) ExportJobBuilder
        +withResolution(resolution) ExportJobBuilder
        +withWatermark(enabled) ExportJobBuilder
        +includeMetadata(enabled) ExportJobBuilder
        +withFileName(fileName) ExportJobBuilder
        +reset(project) ExportJobBuilder
        +build() ExportJobConfig
    }
    class ExportJobConfig {
        +string projectId
        +ExportPresetId presetId
        +ExportResolution resolution
        +boolean includeWatermark
        +boolean preserveMetadata
        +string outputFileName
    }
    class IExportPackagingStrategy {
        <<interface>>
        +ExportPresetId presetId
        +string label
        +string containerFormat
        +ExportResolution defaultResolution
        +packageProject(project, config) ExportOutputSummary
    }
    class SocialExportStrategy
    class WebExportStrategy
    class ArchiveExportStrategy
    class ExportOutputSummary {
        +string fileName
        +string format
        +number estimatedSizeMB
        +string[] packagingNotes
    }
    class ExportJobRunner {
        <<module>>
        +validateExportReadiness(project) string
        +runExportPackaging(project, config) ExportOutputSummary
    }
    class ExportStrategies {
        <<module>>
        +getExportStrategy(presetId) IExportPackagingStrategy
    }
    class ExportModal {
        <<component>>
    }

    ExportJobBuilder ..> ExportJobConfig : builds
    ExportJobBuilder ..> ExportStrategies : default resolution
    IExportPackagingStrategy <|.. SocialExportStrategy
    IExportPackagingStrategy <|.. WebExportStrategy
    IExportPackagingStrategy <|.. ArchiveExportStrategy
    ExportStrategies ..> IExportPackagingStrategy : returns
    ExportJobRunner ..> ExportStrategies : selects strategy
    ExportJobRunner ..> ExportOutputSummary : returns
    ExportModal ..> ExportJobBuilder : configures
    ExportModal ..> ExportJobRunner : runs
```

## 7. Assets (Factory Method and Adapter)

```mermaid
classDiagram
    direction TB

    class IMediaAsset {
        <<interface>>
        +string id
        +string name
        +MediaType type
        +number duration
        +number sizeMB
        +Record metadata
    }
    class IAssetCreator {
        <<interface>>
        +create(data) IMediaAsset
    }
    class AssetCreator {
        <<abstract>>
        #createAsset(id, data) MediaAsset
        #typeSpecificErrors(data) string[]
        +create(data) MediaAsset
    }
    class ImageAssetCreator
    class AudioAssetCreator
    class VideoAssetCreator
    class TextAssetCreator
    class MediaAsset {
        <<abstract>>
        +MediaType type
    }
    class ImageAsset
    class AudioAsset
    class VideoAsset
    class TextAsset
    class AssetCreationError {
        +string[] errors
    }
    class IAssetAdapter {
        <<interface>>
        +toNormalized(file) NormalizedAssetData
    }
    class ImageExifAdapter
    class AudioId3Adapter
    class VideoFfprobeAdapter
    class TextFileAdapter
    class ExifToolLib {
        <<adaptee>>
    }
    class Id3TagReader {
        <<adaptee>>
    }
    class FfprobeRunner {
        <<adaptee>>
    }
    class PlainTextReader {
        <<adaptee>>
    }
    class ImportFile {
        +string name
        +number sizeBytes
        +number width
        +number height
        +number durationSec
        +string textContent
    }
    class NormalizedAssetData {
        +string name
        +MediaType type
        +number durationSec
        +number sizeMB
        +Record metadata
    }
    class importAsset {
        <<function>>
        +importAsset(file, existing) ImportResult
    }
    class MediaPool {
        <<component>>
    }

    IAssetCreator <|.. AssetCreator
    AssetCreator <|-- ImageAssetCreator
    AssetCreator <|-- AudioAssetCreator
    AssetCreator <|-- VideoAssetCreator
    AssetCreator <|-- TextAssetCreator
    IMediaAsset <|.. MediaAsset
    MediaAsset <|-- ImageAsset
    MediaAsset <|-- AudioAsset
    MediaAsset <|-- VideoAsset
    MediaAsset <|-- TextAsset
    ImageAssetCreator ..> ImageAsset : creates
    AudioAssetCreator ..> AudioAsset : creates
    VideoAssetCreator ..> VideoAsset : creates
    TextAssetCreator ..> TextAsset : creates
    AssetCreator ..> AssetCreationError : throws
    AssetCreator ..> NormalizedAssetData : receives

    IAssetAdapter <|.. ImageExifAdapter
    IAssetAdapter <|.. AudioId3Adapter
    IAssetAdapter <|.. VideoFfprobeAdapter
    IAssetAdapter <|.. TextFileAdapter
    ImageExifAdapter --> ExifToolLib : adapts
    AudioId3Adapter --> Id3TagReader : adapts
    VideoFfprobeAdapter --> FfprobeRunner : adapts
    TextFileAdapter --> PlainTextReader : adapts
    IAssetAdapter ..> ImportFile : reads
    IAssetAdapter ..> NormalizedAssetData : produces

    importAsset ..> IAssetAdapter : 1 adapt
    importAsset ..> IAssetCreator : 2 create
    MediaPool ..> importAsset : calls
```

## 8. Timeline (Composite and Prototype)

```mermaid
classDiagram
    direction TB

    class IPrototype {
        <<interface>>
        +clone(newName) T
    }
    class TimelineComponent {
        <<abstract>>
        +string id
        +string name
        +NodeType type
        +boolean enabled
        +number startTime
        +setEnabled(enabled) void
        +move(newStartTime) void
        +getDuration() number
        +clone(newName) TimelineComponent
        +toJSON() ITimelineNodeData
        +add(component) void
        +remove(id) boolean
        +getChildren() TimelineComponent[]
        +findById(id) TimelineComponent
    }
    class ClipLeaf {
        +string assetId
        +MediaType mediaType
        +number sourceDuration
        +number trimStart
        +number trimEnd
        +trim(start, end) void
        +getDuration() number
        +clone(newName) ClipLeaf
    }
    class CompositionGroup {
        -TimelineComponent[] children
        +add(component) void
        +remove(id) boolean
        +reorderChild(from, to) void
        +getChildren() TimelineComponent[]
        +findById(id) TimelineComponent
        +getDuration() number
        +clone(newName) CompositionGroup
    }
    class TimelineService {
        <<service>>
        +hydrate(data) TimelineComponent
        +findParent(root, targetId) CompositionGroup
        +duplicateNode(root, targetId) TimelineComponent
        +createDefaultScene() CompositionGroup
    }
    class ITimelineNodeData {
        <<interface>>
        +string id
        +NodeType type
        +boolean enabled
        +number startTime
        +number duration
        +ITimelineNodeData[] children
    }
    class TimelinePanel {
        <<component>>
    }

    IPrototype <|.. TimelineComponent
    TimelineComponent <|-- ClipLeaf : leaf
    TimelineComponent <|-- CompositionGroup : composite
    CompositionGroup o-- TimelineComponent : children
    TimelineService ..> TimelineComponent : builds
    TimelineService ..> ITimelineNodeData : hydrates from
    TimelineService ..> CompositionGroup : duplicates into parent
    TimelineComponent ..> ITimelineNodeData : toJSON
    TimelinePanel ..> TimelineService : uses
```