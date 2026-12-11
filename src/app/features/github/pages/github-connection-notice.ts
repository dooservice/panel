import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, type ParamMap, Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { Translations } from '@core/i18n/translations';
import { CONNECTED_PARAM, FAILED_PARAM } from '../domain/constants';

/** Toasts how connecting GitHub went and removes its parameters from the address. */
@Component({
  selector: 'ds-github-connection-notice',
  template: '',
})
export class GitHubConnectionNotice {
  private readonly router = inject(Router);
  private readonly translations = inject(Translations);

  constructor() {
    inject(ActivatedRoute).queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe(params => this.announce(params));
  }

  private announce(params: ParamMap): void {
    const connected = params.get(CONNECTED_PARAM) === '1';
    if (!connected && !params.has(FAILED_PARAM)) {
      return;
    }
    if (connected) {
      toast(this.translations.translate('auth:github.connected'), {
        description: this.translations.translate('auth:github.connectedDesc'),
      });
    } else {
      toast.error(this.translations.translate('auth:github.failed'));
    }
    void this.router.navigate([], {
      queryParams: { [CONNECTED_PARAM]: null, [FAILED_PARAM]: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
