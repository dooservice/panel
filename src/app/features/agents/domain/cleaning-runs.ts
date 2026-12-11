import type { CollectorRun, LeftoverCount, LeftoverKind } from './cleaning.model';

/** Quiet runs in a row are told as one. */
export class CleaningRuns {
  static isQuiet(run: CollectorRun): boolean {
    return !run.removed.length && !run.halted;
  }

  static grouped(runs: CollectorRun[]): CollectorRun[][] {
    const groups: CollectorRun[][] = [];
    for (const run of runs) {
      const last = groups.at(-1);
      if (CleaningRuns.isQuiet(run) && last && CleaningRuns.isQuiet(last[0])) {
        last.push(run);
      } else {
        groups.push([run]);
      }
    }
    return groups;
  }

  static counts(run: CollectorRun): LeftoverCount[] {
    const counts = new Map<LeftoverKind, number>();
    for (const item of run.removed) {
      counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
    }
    return [...counts].map(([kind, count]) => ({ kind, count }));
  }

  static when(date: string, language: string): string {
    return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
      .format(new Date(date));
  }
}
