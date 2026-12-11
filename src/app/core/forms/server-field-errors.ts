import { Service, inject } from '@angular/core';
import type { FieldTree, ValidationError } from '@angular/forms/signals';
import { ApiError } from '../http/api-error';
import { FailureTexts } from '../http/failure-texts';

/**
 * Puts the fields the API refused on the form's own fields, for `submit()` to show. A field the
 * API names differently from the form is mapped with `renamed`.
 */
@Service()
export class ServerFieldErrors {
  private readonly failures = inject(FailureTexts);

  of<T>(error: unknown, form: FieldTree<T>, renamed: Record<string, string> = {}): ValidationError.WithFieldTree[] {
    const problems = ApiError.from(error)?.problem.fields ?? [];
    const fields = form as unknown as Record<string, FieldTree<unknown> | undefined>;
    const errors: ValidationError.WithFieldTree[] = [];
    for (const problem of problems) {
      const field = fields[renamed[problem.field] ?? problem.field];
      if (field !== undefined) {
        errors.push({ fieldTree: field, kind: 'server', message: this.failures.fieldText(problem.code) });
      }
    }
    return errors;
  }
}
