import type { FilterOption } from '@shared/ui/filter-combobox';
import type { ProjectRow, ProjectsView } from './workspace.model';

export class ProjectsViewRules {
  /** The first candidate that is allowed, or the first allowed value. */
  static oneOf<T extends string>(allowed: T[], ...candidates: (string | null | undefined)[]): T {
    const chosen = candidates.find(candidate => allowed.includes(candidate as T));
    return (chosen as T | undefined) ?? allowed[0];
  }

  static isFiltered(view: ProjectsView): boolean {
    return view.search !== '' || view.version !== '' || view.server !== '';
  }

  static unfiltered(view: ProjectsView): ProjectsView {
    return { ...view, search: '', version: '', server: '' };
  }

  static show(rows: ProjectRow[], view: ProjectsView): ProjectRow[] {
    const needle = view.search.trim().toLowerCase();
    const shown = rows.filter(row =>
      (needle === '' || row.project.name.toLowerCase().includes(needle) || (row.project.repo_full_name ?? '').toLowerCase().includes(needle))
      && (view.version === '' || row.project.odoo_version === view.version)
      && (view.server === '' || row.project.agent_pk === view.server));
    const byName = (a: ProjectRow, b: ProjectRow) => a.project.name.localeCompare(b.project.name);
    const order = {
      recent: (a: ProjectRow, b: ProjectRow) => b.project.created_at.localeCompare(a.project.created_at),
      name: byName,
      problems: (a: ProjectRow, b: ProjectRow) => b.alerts - a.alerts || byName(a, b),
    }[view.sort];
    return [...shown].sort(order);
  }

  /** One option per distinct value, with how many rows have it, ordered by label. */
  static options(pairs: [value: string, label: string][]): FilterOption[] {
    const seen = new Map<string, FilterOption>();
    for (const [value, label] of pairs) {
      seen.set(value, { value, label, count: (seen.get(value)?.count ?? 0) + 1 });
    }
    return [...seen.values()].sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  }
}
