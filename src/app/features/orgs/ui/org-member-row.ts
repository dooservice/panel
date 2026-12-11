import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFolderCog, lucideTrash2 } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { RoleBadge } from '@shared/ui/role-badge';
import { MemberProjectReach } from '@features/projects';
import { OrgRules } from '../domain/org-rules';
import type { OrgMember, OrgRole } from '../domain/orgs.model';
import { OrgRoleSelect } from './org-role-select';

/** Only a manager can change the role. */
@Component({
  selector: 'ds-org-member-row',
  imports: [NgIcon, TranslatePipe, MemberProjectReach, RoleBadge, OrgRoleSelect],
  viewProviders: [provideIcons({ lucideFolderCog, lucideTrash2 })],
  template: `
    @if (member().avatar_url; as avatar) {
      <img [src]="avatar" alt="" class="h-8 w-8 rounded-full object-cover" />
    } @else {
      <span class="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">{{ initial() }}</span>
    }

    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-foreground">
        {{ name() }}@if (isSelf()) {<span class="ml-1.5 text-xs font-normal text-muted-foreground">{{ 'orgs:members.you' | translate }}</span>}
      </p>
      <p class="truncate text-xs text-muted-foreground">
        {{ member().email }}<span class="ml-1.5">· {{ seen() }}</span>
      </p>
    </div>

    @defer {
      <ds-member-project-reach [member]="member()" />
    }

    @if (editable()) {
      <ds-org-role-select compact [role]="member().role" [disabled]="busy()" (roleChange)="roleChange.emit($event)" />
    } @else {
      <ds-role-badge [role]="member().role" />
    }

    @if (canManage() && scoped()) {
      <button
        type="button"
        [attr.aria-label]="'orgs:members.chooseProjects' | translate"
        [title]="'orgs:members.chooseProjects' | translate"
        [attr.aria-expanded]="editingProjects()"
        class="rounded-md p-1.5 transition-colors"
        [class]="editingProjects() ? 'bg-brand-teal-light text-brand-teal' : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
        (click)="projectsToggle.emit()"
      >
        <ng-icon name="lucideFolderCog" size="1rem" />
      </button>
    }

    @if (editable()) {
      <button
        type="button"
        [disabled]="busy()"
        [attr.aria-label]="'orgs:members.remove' | translate"
        [title]="'orgs:members.remove' | translate"
        class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-900/20"
        (click)="removed.emit()"
      >
        <ng-icon name="lucideTrash2" size="1rem" />
      </button>
    }
  `,
  host: { class: 'flex items-center gap-3 px-6 py-3' },
})
export class OrgMemberRow {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly member = input.required<OrgMember>();
  readonly isSelf = input(false, { transform: booleanAttribute });
  readonly canManage = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });
  readonly editingProjects = input(false, { transform: booleanAttribute });
  readonly roleChange = output<OrgRole>();
  readonly removed = output();
  readonly projectsToggle = output();

  protected readonly name = computed(() => this.member().display_name || this.member().email);
  protected readonly initial = computed(() => this.name().charAt(0).toUpperCase());
  protected readonly editable = computed(() => this.canManage() && !this.isSelf());
  protected readonly scoped = computed(() => OrgRules.isScoped(this.member().role));
  protected readonly seen = computed(() => {
    const lastSeen = this.member().last_seen_at;
    return lastSeen
      ? this.translations.translate('orgs:members.lastSeen', { when: this.dates.relative(lastSeen) })
      : this.translations.translate('orgs:members.neverSeen');
  });
}
