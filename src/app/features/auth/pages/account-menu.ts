import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerLogout, tablerMoon, tablerSettings, tablerSun } from '@ng-icons/tabler-icons';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Session } from '@core/session/session';
import { Theme } from '@core/theme/theme';
import { DropdownMenu } from '@shared/ui/dropdown-menu';
import { DropdownMenuItem } from '@shared/ui/dropdown-menu-item';
import { DropdownMenuLabel } from '@shared/ui/dropdown-menu-label';
import { DropdownMenuSeparator } from '@shared/ui/dropdown-menu-separator';
import { DropdownMenuTrigger } from '@shared/ui/dropdown-menu-trigger';
import { Account } from '../data/account';

@Component({
  selector: 'ds-account-menu',
  imports: [
    RouterLink, NgIcon, TranslatePipe, DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
    DropdownMenuTrigger,
  ],
  viewProviders: [provideIcons({ tablerLogout, tablerMoon, tablerSettings, tablerSun })],
  template: `
    <button
      type="button"
      data-tour="account"
      [attr.aria-label]="'common:aria.accountMenu' | translate"
      [title]="user()?.display_name ?? ''"
      [dsDropdownMenuTrigger]="menu"
      align="end"
      class="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
    >{{ initial() }}</button>
    <ng-template #menu>
      <ds-dropdown-menu class="w-56">
        <div dsDropdownMenuLabel class="flex flex-col gap-1">
          <span class="text-sm font-semibold text-foreground truncate">{{ user()?.display_name }}</span>
          <span class="text-xs font-normal text-muted-foreground truncate">{{ user()?.email }}</span>
        </div>
        <div dsDropdownMenuSeparator></div>
        <button dsDropdownMenuItem type="button" routerLink="/settings/account">
          <ng-icon name="tablerSettings" size="1rem" class="mr-2" />
          {{ 'common:settings' | translate }}
        </button>
        <button dsDropdownMenuItem type="button" (triggered)="toggleTheme()">
          <ng-icon [name]="theme.isDark() ? 'tablerSun' : 'tablerMoon'" size="1rem" class="mr-2" />
          {{ (theme.isDark() ? 'common:lightMode' : 'common:darkMode') | translate }}
        </button>
        <div dsDropdownMenuSeparator></div>
        <button dsDropdownMenuItem type="button" class="text-red-600 focus:text-red-700" (triggered)="logout.mutate()">
          <ng-icon name="tablerLogout" size="1rem" class="mr-2" />
          {{ 'common:signOut' | translate }}
        </button>
      </ds-dropdown-menu>
    </ng-template>
  `,
})
export class AccountMenu {
  protected readonly theme = inject(Theme);

  protected readonly user = inject(Session).user;
  protected readonly logout = inject(Account).logout();

  protected readonly initial = computed(() => this.user()?.display_name.charAt(0).toUpperCase() ?? '?');


  protected toggleTheme(): void {
    this.theme.choose(this.theme.isDark() ? 'light' : 'dark');
  }
}
