# UML Class Diagram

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

    IProject o-- IMediaAsset : assets
    IProject o-- ICompositionNode : rootTimeline
    ICompositionNode o-- ICompositionNode : children
    ICompositionNode --> IMediaAsset : asset

    class ProjectManager {
        -IProject project
        -Set listeners
        +getProject() IProject
        +getRole() UserRole
        +setRole(role) void
        +can(action) boolean
        +createProject(title) IProject
        +update(patch) void
        +subscribe(listener) function
    }
    ProjectManager --> IProject : manages

    class AssetFactory {
        <<abstract>>
        +createAsset(file) IMediaAsset
    }
    class VideoAssetFactory
    class AudioAssetFactory
    class ImageAssetFactory
    class FormatAdapter {
        +normalize(external) IMediaAsset
    }
    AssetFactory <|-- VideoAssetFactory
    AssetFactory <|-- AudioAssetFactory
    AssetFactory <|-- ImageAssetFactory
    AssetFactory ..> IMediaAsset : creates
    FormatAdapter ..> IMediaAsset : adapts

    class Clip {
        +clone() ICompositionNode
    }
    class Scene {
        +add(node) void
        +remove(node) void
        +clone() ICompositionNode
    }
    ICompositionNode <|.. Clip
    ICompositionNode <|.. Scene
    Scene o-- ICompositionNode

    class EditDecorator {
        <<abstract>>
        #ICompositionNode wrapped
    }
    class CropDecorator
    class RotateDecorator
    class VolumeDecorator
    class TextDecorator
    class CommandHistory {
        -ICommand[] undoStack
        -ICommand[] redoStack
        +run(cmd) void
        +undo() void
        +redo() void
    }
    EditDecorator <|-- CropDecorator
    EditDecorator <|-- RotateDecorator
    EditDecorator <|-- VolumeDecorator
    EditDecorator <|-- TextDecorator
    EditDecorator o-- ICompositionNode : wraps
    CommandHistory o-- ICommand

    class ReviewState {
        <<interface>>
        +submit() void
        +approve() void
        +reject() void
        +publish() void
    }
    class DraftState
    class InReviewState
    class ApprovedState
    class RejectedState
    class PublishedState
    class ReviewWorkflow {
        -ReviewState state
        +setState(s) void
    }
    class Observer {
        <<interface>>
        +update(event) void
    }
    class NotificationCenter {
        +attach(o) void
        +notify(event) void
    }
    class PublishCheckHandler {
        <<abstract>>
        -PublishCheckHandler next
        +handle(project) void
    }
    ReviewState <|.. DraftState
    ReviewState <|.. InReviewState
    ReviewState <|.. ApprovedState
    ReviewState <|.. RejectedState
    ReviewState <|.. PublishedState
    ReviewWorkflow o-- ReviewState
    ReviewWorkflow --> IProject
    NotificationCenter o-- Observer
    PublishCheckHandler o-- PublishCheckHandler : next

    class ExportPresetBuilder {
        +setResolution() ExportPresetBuilder
        +setQuality() ExportPresetBuilder
        +build() ExportPreset
    }
    class ExportPreset
    class PackagingStrategy {
        <<interface>>
        +pack(project, preset) void
    }
    class ZipStrategy
    class FolderStrategy
    class ExportJob {
        -PackagingStrategy strategy
        +start() void
    }
    ExportPresetBuilder ..> ExportPreset : builds
    PackagingStrategy <|.. ZipStrategy
    PackagingStrategy <|.. FolderStrategy
    ExportJob o-- PackagingStrategy
    ExportJob --> IProject
```
