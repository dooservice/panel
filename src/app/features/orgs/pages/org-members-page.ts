import { Component, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUserPlus } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { Session } from '@core/session/session';
import { MemberScopePanel } from '@features/projects';
import { Button } from '@shared/ui/button';
import { ConfirmDialog } from '@shared/ui/confirm-dialog';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { LoadFailure } from '@shared/ui/load-failure';
import { OrgMembers } from '../data/org-members';
import type { OrgMember, OrgRole } from '../domain/orgs.model';
import { OrgMemberRow } from '../ui/org-member-row';
import { InviteMemberDialog } from './invite-member-dialog';
import { OrgLayout } from './org-layout';
import { PendingInvitations } from './pending-invitations';

@Component({
  selector: 'ds-org-members-page',
  imports: [
    NgIcon, TranslatePipe, Button, ConfirmDialog, ContentSkeleton, LoadFailure,
    OrgMemberRow, InviteMemberDialog, OrgLayout, PendingInvitations, MemberScopePanel,
  ],
  viewProviders: [provideIcons({ lucideUserPlus })],
  template: `
    <ds-org-layout tab="members">
      <div class="card">
        <div class="card-header flex-row items-center justify-between gap-4">
          <div class="min-w-0">
            <h3 class="card-title text-base">{{ 'orgs:members.title' | translate }}</h3>
            <p class="card-description mt-1">{{ 'orgs:members.description' | translate }}</p>
          </div>
          @if (canInvite()) {
            <button dsButton type="button" (click)="inviting.set(true)">
              <ng-icon name="lucideUserPlus" size="0.875rem" />
              {{ 'orgs:members.inviteAction' | translate }}
            </button>
          }
        </div>

        @if (members.isPending()) {
          <ds-content-skeleton />
        } @else if (members.isError()) {
          <ds-load-failure [error]="members.error()" (retry)="members.refetch()" />
        } @else {
          <ul class="divide-y divide-zinc-600/20">
            @for (member of members.data(); track member.user_id) {
              <li>
                <ds-org-member-row
                  [member]="member"
                  [isSelf]="member.user_id === userId()"
                  [canManage]="canManage()"
                  [busy]="busy()"
                  [editingProjects]="editing() === member.user_id"
                  (roleChange)="changeRole(member, $event)"
                  (removed)="ask(member)"
                  (projectsToggle)="toggleProjects(member)"
                />
                @if (editing() === member.user_id) {
                  @defer {
                    <ds-member-scope-panel [member]="member" (closed)="editing.set(null)" />
                  } @placeholder {
                    <ds-content-skeleton [rows]="2" />
                  }
                }
              </li>
            }
          </ul>
        }

        @if (canInvite()) {
          <ds-pending-invitations />
        }
      </div>

      <ds-invite-member-dialog [(open)]="inviting" />
      <ds-confirm-dialog
        [(open)]="confirming"
        [title]="'orgs:members.remove' | translate"
        [description]="removingWho()"
        [action]="'orgs:members.remove' | translate"
        [busy]="removal.isPending()"
        (confirmed)="remove()"
      />
    </ds-org-layout>
  `,
})
export class OrgMembersPage {
  private readonly organization = inject(ActiveOrganization);
  private readonly translations = inject(Translations);
  private readonly session = inject(Session);
  private readonly orgMembers = inject(OrgMembers);

  protected readonly members = this.orgMembers.list();
  private readonly setRole = this.orgMembers.setRole();
  protected readonly removal = this.orgMembers.remove();

  protected readonly inviting = signal(false);
  protected readonly editing = signal<string | null>(null);
  protected readonly removing = signal<OrgMember | null>(null);
  protected readonly confirming = signal(false);
  protected readonly removingWho = computed(() => {
    const member = this.removing();
    return member ? [member.display_name, member.email].filter(Boolean).join(' · ') : '';
  });
  protected readonly userId = computed(() => this.session.user()?.id);
  protected readonly canManage = this.organization.canManage;
  protected readonly canInvite = computed(() => this.canManage() && !this.organization.current()?.personal);
  protected readonly busy = computed(() => this.setRole.isPending() || this.removal.isPending());

  protected changeRole(member: OrgMember, role: OrgRole): void {
    this.setRole.mutate({ userId: member.user_id, role }, {
      onError: error => toast.error(this.translations.translate('orgs:members.changeFailed'), { description: error.message }),
    });
  }

  protected ask(member: OrgMember): void {
    this.removing.set(member);
    this.confirming.set(true);
  }

  protected remove(): void {
    const member = this.removing();
    if (!member) {
      return;
    }
    this.removal.mutate(member.user_id, {
      onSuccess: () => this.confirming.set(false),
      onError: error => toast.error(this.translations.translate('orgs:members.removeFailed'), { description: error.message }),
    });
  }

  protected toggleProjects(member: OrgMember): void {
    this.editing.update(current => (current === member.user_id ? null : member.user_id));
  }

}
