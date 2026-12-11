import { Service, type TemplateRef, computed, signal } from '@angular/core';

export interface Crumb {
  label: string;
  href?: string;
  content?: TemplateRef<unknown>;
}

interface Frame {
  crumbs: Crumb[];
  wide: boolean;
  fill: boolean;
}

@Service()
export class DashboardFrame {
  private readonly frame = signal<Frame>({ crumbs: [], wide: false, fill: false });

  readonly crumbs = computed(() => this.frame().crumbs);
  readonly wide = computed(() => this.frame().wide);
  readonly fill = computed(() => this.frame().fill);
  readonly usesWideNavbar = computed(() => this.wide() || this.fill());

  show(frame: Frame): void {
    this.frame.set(frame);
  }
}
