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

    class ImportFile {
        <<type>>
        +string name
        +number sizeBytes
        +number width
        +number height
        +number durationSec
        +string textContent
        +string previewUrl
    }
    class NormalizedAssetData {
        <<type>>
        +string name
        +MediaType type
        +number durationSec
        +number sizeMB
        +Record metadata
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
        +readExif(f)
    }
    class Id3TagReader {
        +parseTags(f)
    }
    class FfprobeRunner {
        +probe(f)
    }
    class PlainTextReader {
        +readAll(f)
    }
    IAssetAdapter <|.. ImageExifAdapter
    IAssetAdapter <|.. AudioId3Adapter
    IAssetAdapter <|.. VideoFfprobeAdapter
    IAssetAdapter <|.. TextFileAdapter
    ImageExifAdapter *-- ExifToolLib : adaptee
    AudioId3Adapter *-- Id3TagReader : adaptee
    VideoFfprobeAdapter *-- FfprobeRunner : adaptee
    TextFileAdapter *-- PlainTextReader : adaptee
    IAssetAdapter ..> ImportFile : reads
    IAssetAdapter ..> NormalizedAssetData : returns

    class IAssetCreator {
        <<interface>>
        +create(data) MediaAsset
    }
    class AssetCreator {
        <<abstract>>
        +create(data) MediaAsset
        #createAsset(id, data) MediaAsset
        #typeSpecificErrors(data) string[]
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
    AssetCreator ..> NormalizedAssetData : consumes
    AssetCreator ..> AssetCreationError : throws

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
