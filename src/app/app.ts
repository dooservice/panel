import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, Router, RouterOutlet } from '@angular/router';
import { filter, first, map } from 'rxjs';
import { StepUp } from '@core/auth/step-up';
import { StepUpDialog } from '@features/auth/pages/step-up-dialog';
import { AppLoadingScreen } from '@shared/ui/app-loading-screen';
import { RouteErrorScreen } from '@shared/ui/route-error-screen';
import { Toaster } from '@shared/ui/toaster';

@Component({
  selector: 'ds-root',
  imports: [RouterOutlet, AppLoadingScreen, RouteErrorScreen, Toaster, StepUpDialog],
  templateUrl: './app.html',
})
export class App {
  protected readonly stepUp = inject(StepUp);

  /** False until the first page has been decided and loaded, while the loading logo shows. */
  protected readonly started = toSignal(
    inject(Router).events.pipe(
      filter(event => event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError),
      first(),
      map(() => true),
    ),
    { initialValue: false },
  );
}
