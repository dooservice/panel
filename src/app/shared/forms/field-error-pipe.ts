import { Pipe, PipeTransform } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';

/** Only once the person has left the field or submitted. */
@Pipe({ name: 'fieldError', pure: false })
export class FieldErrorPipe implements PipeTransform {
  transform(field: FieldTree<string>): string | undefined {
    const state = field();
    return state.touched() ? state.errors()[0]?.message : undefined;
  }
}
