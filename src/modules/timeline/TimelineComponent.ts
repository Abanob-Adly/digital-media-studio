import type { ITimelineNodeData, NodeType } from './types';

export interface IPrototype<T> {
  clone(newName?: string): T;
}

export abstract class TimelineComponent implements IPrototype<TimelineComponent> {
  public readonly id: string;
  public name: string;
  public readonly type: NodeType;
  public enabled: boolean;
  public startTime: number;

  constructor(id: string, name: string, type: NodeType, enabled = true, startTime = 0) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.enabled = enabled;
    this.startTime = startTime;
  }

  // Common operations
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEffectivelyVisible(parentVisible = true): boolean {
    return parentVisible && this.enabled;
  }

  public move(newStartTime: number): void {
    this.startTime = Math.max(0, Number(newStartTime.toFixed(2)));
  }

  // Abstract methods implemented differently by Leaf vs. Composite
  public abstract getDuration(): number;
  public abstract clone(newName?: string): TimelineComponent;
  public abstract toJSON(): ITimelineNodeData;

  // Composite management methods (default throws for Leaf nodes)
  public add(_component: TimelineComponent): void {
    throw new Error(`Cannot add child to leaf node: ${this.name}`);
  }

  public remove(_id: string): boolean {
    return false;
  }

  public getChildren(): TimelineComponent[] {
    return [];
  }

  public findById(id: string): TimelineComponent | null {
    return this.id === id ? this : null;
  }
  
}