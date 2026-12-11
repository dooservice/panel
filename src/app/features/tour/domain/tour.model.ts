export type TourName = 'platform' | 'servers' | 'server' | 'projects' | 'project';

export type TourSide = 'top' | 'right' | 'bottom' | 'left';

export type TourAlign = 'start' | 'center' | 'end';

export interface TourStep {
  id: string;
  anchor?: string;
  side?: TourSide;
  align?: TourAlign;
  /** A control pressed before moving to the step, such as the menu the step points into. */
  open?: string;
  /** A control pressed when the step is highlighted, such as the tab it explains. */
  click?: string;
}

export interface TourDefinition {
  id: TourName;
  /** The route the tour belongs to, with `:name` for any segment. */
  match: string;
  /** What must be on the page before the walk starts. */
  ready: string;
  steps: TourStep[];
}

export interface TourWalkOptions {
  steps: TourStep[];
  namespace: string;
  onFinish: () => void;
  onDismiss: () => void;
}
