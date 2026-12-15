# Design Patterns Matrix

| # | Pattern | Type | Owner | Module | Participating Classes | Problem Solved in the Project |
|---|---------|------|-------|--------|-----------------------|-------------------------------|
| 1 | Decorator | Core | Abanob | editor | `EditDecorator`, `CropDecorator`, `RotateDecorator`, `VolumeDecorator`, `TextDecorator` | Adds edits (Crop, Rotate, Volume, Text) to a clip without modifying the original, keeping edits non-destructive and stackable. |
| 2 | Command | Core | Abanob | editor | `ICommand`, `ConcreteCommands`, `CommandHistory` | Turns every edit into an object so Undo / Redo can be supported. |
| 3 | Factory Method | Core | Jannah | assets | `AssetFactory`, `VideoAssetFactory`, `AudioAssetFactory`, `ImageAssetFactory` | Creates the right asset type for each uploaded file without scattered if/else checks. |
| 4 | Composite | Core | Fayrouz | timeline | `ICompositionNode`, `Clip` (Leaf), `Scene` (Composite) | Treats a single clip and a scene containing nested clips and scenes through the same interface (show / hide). |
| 5 | State | Core | Tony | review | `ReviewState`, `DraftState`, `InReviewState`, `ApprovedState`, `RejectedState`, `PublishedState`, `ReviewWorkflow` | Changes project behavior according to its status (Draft -> InReview -> Approved/Rejected -> Published). |
| 6 | Observer | Core | Tony | review | `Observer`, `NotificationCenter` | Notifies interested roles as soon as the project status changes. |
| 7 | Builder | Core | Marly | export | `ExportPresetBuilder`, `ExportPreset` | Builds export settings (quality, resolution, etc.) step by step. |
| 8 | Adapter | Bonus | Jannah | assets | `FormatAdapter` | Normalizes external file data into the `IMediaAsset` shape. |
| 9 | Prototype | Bonus | Fayrouz | timeline | `clone()` in `Clip` and `Scene` | Powers the Duplicate button: copies a clip or an entire scene. |
| 10 | Chain of Responsibility | Bonus | Tony | review | `PublishCheckHandler` and its chained handlers | Runs publish validation checks in sequence; each check decides to continue or stop. |
| 11 | Strategy | Bonus | Marly | export | `PackagingStrategy`, `ZipStrategy`, `FolderStrategy`, `ExportJob` | Switches the export packaging method without changing `ExportJob`. |

## Note: Projects Module (Basmala)
`ProjectManager` does not implement any of the 11 patterns. It is a simple management class for the workspace and user roles.
