import { TimelineComponent } from './TimelineComponent';
import type { ITimelineNodeData } from './types';

export class CompositionGroup extends TimelineComponent {
  private children: TimelineComponent[] = [];

  constructor(
    id: string,
    name: string,
    type: 'scene' | 'track',
    enabled = true,
    startTime = 0,
    children: TimelineComponent[] = []
  ) {
    super(id, name, type, enabled, startTime);
    this.children = children;
  }

  public override add(component: TimelineComponent): void {
    this.children.push(component);
  }

  public override remove(id: string): boolean {
    const initialLen = this.children.length;
    this.children = this.children.filter((c) => c.id !== id);
    if (this.children.length < initialLen) return true;

    for (const child of this.children) {
      if (child.remove(id)) return true;
    }
    return false;
  }

  public reorderChild(fromIndex: number, toIndex: number): void {
    if (
      fromIndex < 0 ||
      fromIndex >= this.children.length ||
      toIndex < 0 ||
      toIndex >= this.children.length
    ) {
      return;
    }
    const [moved] = this.children.splice(fromIndex, 1);
    this.children.splice(toIndex, 0, moved);
  }

  public override getChildren(): TimelineComponent[] {
    return [...this.children];
  }

  public override isEffectivelyVisible(parentVisible = true): boolean {
    return parentVisible && this.enabled;
  }

  public override findById(id: string): TimelineComponent | null {
    if (this.id === id) return this;
    for (const child of this.children) {
      const found = child.findById(id);
      if (found) return found;
    }
    return null;
  }

  /**
   * Composite Pattern: Calculates total duration based on child start times + durations.
   */
  public getDuration(): number {
    if (!this.enabled || this.children.length === 0) return 0;
    const maxEnd = this.children.reduce((max, child) => {
      if (!child.enabled) return max;
      return Math.max(max, child.startTime + child.getDuration());
    }, 0);
    return Number(maxEnd.toFixed(2));
  }

  /**
   * Prototype Pattern: Recursively deep-clones the entire Scene or Track hierarchy.
   */
  public clone(newName?: string): CompositionGroup {
    const clonedChildren = this.children.map((child) => child.clone());
    return new CompositionGroup(
      `${this.type}_${crypto.randomUUID().slice(0, 8)}`,
      newName ?? `${this.name} (Copy)`,
      this.type as 'scene' | 'track',
      this.enabled,
      this.startTime,
      clonedChildren
    );
  }

  public toJSON(): ITimelineNodeData {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      enabled: this.enabled,
      startTime: this.startTime,
      duration: this.getDuration(),
      children: this.children.map((c) => c.toJSON()),
    };
  }
}