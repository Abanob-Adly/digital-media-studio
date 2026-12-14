import type { ICommand } from "../../core/interfaces";
import type { ClipTransforms, IEditableClip } from "./decorators";

export class EditTransformCommand implements ICommand {
  public readonly name: string;
  private readonly previousTransforms: ClipTransforms;
  private readonly nextTransforms: ClipTransforms;
  private readonly clipId: string;
  private readonly applyStateCallback: (
    clipId: string,
    transforms: ClipTransforms,
  ) => void;

  constructor(
    name: string,
    clipId: string,
    previousTransforms: ClipTransforms,
    decoratedClip: IEditableClip,
    applyStateCallback: (clipId: string, transforms: ClipTransforms) => void,
  ) {
    this.name = name;
    this.clipId = clipId;
    this.previousTransforms = { ...previousTransforms };
    this.nextTransforms = decoratedClip.getTransforms();
    this.applyStateCallback = applyStateCallback;
  }

  public execute(): void {
    this.applyStateCallback(this.clipId, this.nextTransforms);
  }

  public undo(): void {
    this.applyStateCallback(this.clipId, this.previousTransforms);
  }
}

export class HistoryManager {
  private undoStack: ICommand[] = [];
  private redoStack: ICommand[] = [];

  public executeCommand(command: ICommand): void {
    command.execute();
    this.undoStack.push(command);
    this.redoStack = []; // Clear redo stack on new command execution
  }

  public undo(): void {
    if (this.undoStack.length > 0) {
      const command = this.undoStack.pop();
      if (command) {
        command.undo();
        this.redoStack.push(command);
      }
    }
  }

  public redo(): void {
    if (this.redoStack.length > 0) {
      const command = this.redoStack.pop();
      if (command) {
        command.execute();
        this.undoStack.push(command);
      }
    }
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public getUndoHistory(): ICommand[] {
    return [...this.undoStack];
  }
}
