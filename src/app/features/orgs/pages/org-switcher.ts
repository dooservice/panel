import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, computed, inject, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBellRing, lucideBuilding2, lucideCheck, lucideChevronsUpDown, lucideCloud, lucideDatabaseBackup,
  lucideListChecks, lucideSettings, lucideTriangleAlert,
} from '@ng-icons/lucide';
import { ORG_MENU_ITEMS } from '@app/extensions';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { DropdownMenu } from '@shared/ui/dropdown-menu';
import { DropdownMenuItem } from '@shared/ui/dropdown-menu-item';
import { DropdownMenuLabel } from '@shared/ui/dropdown-menu-label';
import { DropdownMenuSeparator } from '@shared/ui/dropdown-menu-separator';
import { DropdownMenuTrigger } from '@shared/ui/dropdown-menu-trigger';
import { LazyOutlet } from '@shared/ui/lazy-outlet';
import { OrgTabs } from '../domain/org-tabs';
import { CreateOrgEntry } from './create-org-entry';

@Component({
  selector: 'ds-org-switcher',
  imports: [
    RouterLink, NgIcon, TranslatePipe, DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
    DropdownMenuTrigger, CreateOrgEntry, LazyOutlet,
  ],
  viewProviders: [provideIcons({
    lucideBellRing, lucideBuilding2, lucideCheck, lucideChevronsUpDown, lucideCloud, lucideDatabaseBackup,
    lucideListChecks, lucideSettings, lucideTriangleAlert,
  })],
  template: `
    @if (organization.current(); as org) {
      <button
        type="button"
        data-tour="org"
        [attr.aria-label]="'orgs:switcher.label' | translate"
        [dsDropdownMenuTrigger]="menu"
        align="end"
        class="flex h-8 max-w-[10rem] items-center gap-1.5 rounded-sm border border-border px-2.5 text-sm font-medium transition-colors hover:bg-accent dark:border-zinc-600"
      >
        <ng-icon name="lucideBuilding2" size="0.875rem" class="shrink-0 text-muted-foreground" />
        <span class="min-w-0 truncate">{{ org.name }}</span>
        <ng-icon name="lucideChevronsUpDown" size="0.875rem" class="shrink-0 text-muted-foreground" />
      </button>

      <ng-template #menu>
        <ds-dropdown-menu class="w-64">
          <div dsDropdownMenuLabel class="text-xs font-normal text-muted-foreground">{{ 'orgs:switcher.label' | translate }}</div>
          @for (candidate of organization.all(); track candidate.id) {
            <button
              dsDropdownMenuItem
              type="button"
              [class]="candidate.id === org.id ? 'bg-muted font-medium dark:bg-zinc-800' : ''"
              (triggered)="switchTo(candidate.id)"
            >
              <ng-icon name="lucideBuilding2" size="1rem" class="mr-2 shrink-0" />
              <span class="min-w-0 flex-1 truncate text-left">{{ candidate.name }}</span>
              @if (candidate.id === org.id) {
                <ng-icon name="lucideCheck" size="0.875rem" class="ml-2 shrink-0" />
              }
            </button>
          }

          <div dsDropdownMenuSeparator></div>

          <button dsDropdownMenuItem type="button" [routerLink]="settingsPath()">
            <ng-icon name="lucideSettings" size="1rem" class="mr-2 shrink-0" />
            {{ 'orgs:layout.title' | translate }}
          </button>
          <button dsDropdownMenuItem type="button" routerLink="/organization/clouds">
            <ng-icon name="lucideCloud" size="1rem" class="mr-2 shrink-0" />
            {{ 'agents:clouds.title' | translate }}
          </button>
          <button dsDropdownMenuItem type="button" routerLink="/alerts">
            <ng-icon name="lucideTriangleAlert" size="1rem" class="mr-2 shrink-0" />
            {{ 'orgs:alerts.title' | translate }}
          </button>
          <button dsDropdownMenuItem type="button" routerLink="/jobs">
            <ng-icon name="lucideListChecks" size="1rem" class="mr-2 shrink-0" />
            {{ 'common:jobs.title' | translate }}
          </button>
          @if (canManage()) {
            @for (item of extraItems; track item.link) {
              <button dsDropdownMenuItem type="button" [routerLink]="item.link">
                <ds-lazy-outlet [load]="item.icon" />
                {{ item.label | translate }}
              </button>
            }
            <button dsDropdownMenuItem type="button" routerLink="/organization/alerts">
              <ng-icon name="lucideBellRing" size="1rem" class="mr-2 shrink-0" />
              {{ 'alerts:audience.title' | translate }}
            </button>
            <button dsDropdownMenuItem type="button" routerLink="/organization/storage">
              <ng-icon name="lucideDatabaseBackup" size="1rem" class="mr-2 shrink-0" />
              {{ 'orgs:backupStorage.title' | translate }}
            </button>
          }

          <div dsDropdownMenuSeparator></div>

          <ds-create-org-entry (created)="created($event)" />
        </ds-dropdown-menu>
      </ng-template>
    }
  `,
})
export class OrgSwitcher {
  protected readonly organization = inject(ActiveOrganization);
  private readonly router = inject(Router);
  private readonly trigger = viewChild(DropdownMenuTrigger, { read: CdkMenuTrigger });

  protected readonly canManage = this.organization.canManage;
  protected readonly extraItems = ORG_MENU_ITEMS;
  protected readonly settingsPath = computed(() => {
    const org = this.organization.current();
    return org ? OrgTabs.of(org)[0].path : '';
  });

  /** Back to the start: the page open now may belong to the organization left behind. */
  protected switchTo(orgId: string): void {
    if (orgId === this.organization.id()) {
      return;
    }
    this.organization.choose(orgId);
    void this.router.navigateByUrl('/');
  }

  protected created(orgId: string): void {
    this.trigger()?.close();
    this.switchTo(orgId);
  }
}
