import { METER_FULL_PERCENT, METER_WARN_PERCENT } from './ui.constants';

export class MeterTone {
  static of(percent: number): string {
    if (percent >= METER_FULL_PERCENT) {
      return 'bg-red-500';
    }
    return percent >= METER_WARN_PERCENT ? 'bg-amber-500' : 'bg-emerald-500';
  }
}
