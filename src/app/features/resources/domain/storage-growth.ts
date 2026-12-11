import type { GrowthSeries, HistoryPoint } from './resources.model';

/** The history's points as one series per environment, the largest first. */
export class StorageGrowth {
  static group(points: HistoryPoint[]): GrowthSeries[] {
    const byEnvironment = new Map<string, GrowthSeries>();

    for (const point of points) {
      const name = point.environment || point.mode;
      const series = byEnvironment.get(name) ?? { environment: name, points: [] };
      series.points.push({
        day: point.day,
        bytes: point.database_bytes + point.filestore_bytes + point.backup_bytes,
      });
      byEnvironment.set(name, series);
    }

    return [...byEnvironment.values()].sort((first, second) => StorageGrowth.latest(second) - StorageGrowth.latest(first));
  }

  static latest(series: GrowthSeries): number {
    return series.points.at(-1)?.bytes ?? 0;
  }
}
