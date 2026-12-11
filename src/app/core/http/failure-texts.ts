import { Service, inject } from '@angular/core';
import { FAILURE_WORDING } from '@app/extensions';
import { Translations } from '../i18n/translations';
import { ApiError } from './api-error';
import type { Failure, FailureText, JobFailureFields } from './failure.model';

@Service()
export class FailureTexts {
  private readonly translations = inject(Translations);

  worded(failure: Failure): string | null {
    const extended = FAILURE_WORDING?.worded(failure, this.translations);
    if (extended) {
      return extended;
    }
    const { code, params, fields } = failure;
    const values = params ?? {};
    if (code === 'validation_error' && fields?.length) {
      return this.fieldText(fields[0].code);
    }
    return code && this.translations.exists(`errors:${code}`) ? this.translations.translate(`errors:${code}`, values) : null;
  }

  fieldText(code: string): string {
    return this.translations.translate(`errors:fields.${code}`, {
      defaultValue: this.translations.translate('errors:fields.invalid'),
    });
  }

  text(failure: Failure, fallback?: string): FailureText {
    const detail = failure.detail?.trim() || null;
    const message = this.worded(failure) ?? fallback ?? this.translations.translate('errors:server_failure');
    return { message, detail: detail === message ? null : detail };
  }

  /** An error that is not the API's keeps its own message. */
  ofError(error: unknown, fallback?: string): FailureText {
    const apiError = ApiError.from(error);
    if (apiError) {
      return this.text(apiError.problem, fallback);
    }
    return this.text({ detail: error instanceof Error ? error.message : null }, fallback);
  }

  messageOf(error: unknown, fallback: string): string {
    return ApiError.from(error)?.message || fallback;
  }

  ofJob(job: JobFailureFields): FailureText {
    return this.text({ code: job.error_code, params: job.error_params, detail: job.error });
  }
}
