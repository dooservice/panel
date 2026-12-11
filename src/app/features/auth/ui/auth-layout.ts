import { Component, booleanAttribute, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '@shared/ui/logo';

/** The line under the card is the content marked `action`. */
@Component({
  selector: 'ds-auth-layout',
  imports: [RouterLink, Logo],
  template: `
    <div class="flex min-h-screen flex-1 space-y-6 flex-col justify-center sm:mx-auto sm:w-full" [class]="wide() ? 'sm:max-w-md' : 'sm:max-w-sm'">
      <div class="flex justify-center">
        <a routerLink="/" class="flex items-center space-x-4">
          <svg dsLogo class="h-12 w-12" [width]="48" [height]="48"></svg>
        </a>
      </div>
      <div class="card">
        <div class="card-content">
          <header>
            <h2 class="mt-2 text-center text-3xl italic leading-9 tracking-tight text-neutral-800 dark:text-neutral-200 font-instrument">
              {{ title() }}
            </h2>
          </header>
        </div>
        <div class="card-footer block py-6"><ng-content /></div>
      </div>
      <p class="text-sm text-center font-medium text-neutral-500 dark:text-neutral-400 empty:hidden"><ng-content select="[action]" /></p>
    </div>
  `,
  host: { class: 'contents' },
})
export class AuthLayout {
  readonly title = input.required<string>();
  readonly wide = input(false, { transform: booleanAttribute });
}
