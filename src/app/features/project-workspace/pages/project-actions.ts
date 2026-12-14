import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpRight, lucideBlocks, lucideEllipsis, lucideGauge, lucideLock, lucideLockOpen, lucideTrash2 } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { PROJECT_RULE } from '@app/extensions';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Permissions, type Project, Projects } from '@features/projects';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { DropdownMenu } from '@shared/ui/dropdown-menu';
import { DropdownMenuItem } from '@shared/ui/dropdown-menu-item';
import { DropdownMenuTrigger } from '@shared/ui/dropdown-menu-trigger';
import { RichText } from '@shared/ui/rich-text';
import { TypeToConfirm } from '@shared/ui/type-to-confirm';

@Component({
  selector: 'ds-project-actions',
  imports: [
    RouterLink, NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, DropdownMenu, DropdownMenuItem, DropdownMenuTrigger, RichText, TypeToConfirm,
  ],
  viewProviders: [provideIcons({ lucideArrowUpRight, lucideBlocks, lucideEllipsis, lucideGauge, lucideLock, lucideLockOpen, lucideTrash2 })],
  template: `
    @if (hasActions()) {
      <button
        type="button"
        [attr.aria-label]="'common:aria.projectActions' | translate"
        [dsDropdownMenuTrigger]="menu"
        align="end"
        class="flex-none rounded-md p-1 text-muted-foreground hover:bg-muted dark:hover:bg-zinc-800 hover:text-foreground dark:hover:text-zinc-300 transition-colors"
      >
        <ng-icon name="lucideEllipsis" size="1rem" />
      </button>
      <ng-template #menu>
        <ds-dropdown-menu class="w-48">
          @if (domain()) {
            <button dsDropdownMenuItem type="button" (triggered)="openOdoo()">
              <ng-icon name="lucideArrowUpRight" size="1rem" class="mr-2" />{{ 'projects:card.open' | translate }}
            </button>
          }
          <button dsDropdownMenuItem type="button" [routerLink]="[base(), 'resources']">
            <ng-icon name="lucideGauge" size="1rem" class="mr-2" />{{ 'projects:card.resources' | translate }}
          </button>
          @if (canConfigure() && !project().locked && !blocked()) {
            <button dsDropdownMenuItem type="button" [routerLink]="base()" [queryParams]="{ tab: 'addons' }">
              <ng-icon name="lucideBlocks" size="1rem" class="mr-2" />{{ 'projects:card.addons' | translate }}
            </button>
          }
          @if (canLock()) {
            @if (project().locked) {
              <button dsDropdownMenuItem type="button" (triggered)="unlock.mutate(project().id)">
                <ng-icon name="lucideLockOpen" size="1rem" class="mr-2" />{{ 'projects:card.unlock' | translate }}
              </button>
            } @else {
              <button dsDropdownMenuItem type="button" (triggered)="lock.mutate(project().id)">
                <ng-icon name="lucideLock" size="1rem" class="mr-2" />{{ 'projects:card.lock' | translate }}
              </button>
            }
          }
          @if (canDelete() && !project().locked) {
            <button dsDropdownMenuItem type="button" class="text-red-600 focus:text-red-700" (triggered)="confirming.set(true)">
              <ng-icon name="lucideTrash2" size="1rem" class="mr-2" />{{ 'projects:card.delete' | translate }}
            </button>
          }
        </ds-dropdown-menu>
      </ng-template>

      <ds-dialog [(open)]="confirming" (openChange)="typed.set(false)">
        <ds-dialog-content *brnDialogContent>
          <div dsDialogHeader>
            <h2 dsDialogTitle>{{ 'projects:card.deleteTitle' | translate }}</h2>
          </div>
          <div dsDialogBody>
            <p dsDialogDescription dsRichText="projects:card.deleteDescription" [values]="{ name: project().name }"></p>
            <ds-type-to-confirm [name]="project().name" (confirmedChange)="typed.set($event)" />
          </div>
          <div dsDialogFooter>
            <button dsButton variant="destructive" type="button" [loading]="remove.isPending()" [disabled]="!typed()" (click)="deleteProject()">
              {{ 'projects:card.deleteConfirm' | translate }}
            </button>
          </div>
        </ds-dialog-content>
      </ds-dialog>
    }
  `,
})
export class ProjectActions {
  private readonly projects = inject(Projects);

  readonly project = input.required<Project>();
  /** Production's domain, when the menu offers opening it. */
  readonly domain = input('');

  private readonly rule = PROJECT_RULE?.() ?? null;
  protected readonly remove = this.projects.remove();
  protected readonly lock = this.projects.lock();
  protected readonly unlock = this.projects.unlock();
  protected readonly confirming = signal(false);
  protected readonly typed = signal(false);

  protected readonly base = computed(() => `/projects/${this.project().id}`);
  protected readonly canConfigure = computed(() => Permissions.allows(this.project().permissions, 'submodule:manage'));
  protected readonly blocked = computed(() => this.rule?.blocksChanges(this.project()) ?? false);
  protected readonly canLock = computed(() => Permissions.allows(this.project().permissions, 'project:update'));
  protected readonly canDelete = computed(() => Permissions.allows(this.project().permissions, 'project:delete'));
  protected readonly hasActions = computed(() => Boolean(this.domain()) || this.canConfigure() || this.canLock() || this.canDelete());

  protected openOdoo(): void {
    window.open(`https://${this.domain()}`, '_blank', 'noreferrer');
  }

  protected deleteProject(): void {
    this.remove.mutate(this.project().id, { onSuccess: () => this.confirming.set(false) });
  }
}
