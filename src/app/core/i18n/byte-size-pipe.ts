import { Pipe, PipeTransform, inject } from '@angular/core';
import { ByteSizes } from './byte-sizes';

/** `{{ bytes | byteSize }}`, or `{{ gb | byteSize: 'gigabytes' : 1 }}` for a size already in gigabytes. */
@Pipe({ name: 'byteSize', pure: false })
export class ByteSizePipe implements PipeTransform {
  private readonly sizes = inject(ByteSizes);

  transform(value: number, from: 'bytes' | 'gigabytes' = 'bytes', digits?: number): string {
    return from === 'bytes' ? this.sizes.bytes(value) : this.sizes.gigabytes(value, digits);
  }
}
