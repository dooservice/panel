import { Service, inject } from '@angular/core';
import { GIGABYTE, MEGABYTE } from './i18n.constants';
import { Translations } from './translations';

@Service()
export class ByteSizes {
  private readonly translations = inject(Translations);

  /** Megabytes below a gigabyte, gigabytes from there. */
  bytes(bytes: number): string {
    const [unit, size] = bytes < GIGABYTE ? ['megabyte', bytes / MEGABYTE] : ['gigabyte', bytes / GIGABYTE];
    return this.format(size, { style: 'unit', unit, maximumFractionDigits: this.digitsFor(size) });
  }

  /** Always `digits` decimals, so the figures line up in a column. */
  gigabytes(gigabytes: number, digits = 2): string {
    return this.format(gigabytes, { style: 'unit', unit: 'gigabyte', minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  /** The bare number, for texts that write the unit themselves ("3.2 of 8 GB"). */
  amount(value: number): string {
    return this.format(value, { maximumFractionDigits: this.digitsFor(value) });
  }

  private digitsFor(value: number): number {
    return value >= 10 ? 0 : 1;
  }

  private format(value: number, options: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(this.translations.language(), options).format(value);
  }
}
