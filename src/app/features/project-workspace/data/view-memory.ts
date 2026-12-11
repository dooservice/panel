import { Service } from '@angular/core';
import { VIEW_STORAGE_KEY } from '../domain/constants';
import type { ProjectsView, RememberedView } from '../domain/workspace.model';

@Service()
export class ViewMemory {
  read(): RememberedView {
    try {
      return JSON.parse(localStorage.getItem(VIEW_STORAGE_KEY) ?? '{}') as RememberedView;
    } catch {
      return {};
    }
  }

  keep({ sort, layout }: ProjectsView): void {
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, JSON.stringify({ sort, layout }));
    } catch {
      return;
    }
  }
}
