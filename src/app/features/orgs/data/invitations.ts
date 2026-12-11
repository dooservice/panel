import { Service, inject, type Signal } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ActiveOrganization } from '@core/session/active-organization';
import { ORGANIZATIONS_KEY } from '@core/session/session.constants';
import type { Invitation, InvitationPreview, NewInvitation } from '../domain/invitation.model';
import type { Organization } from '../domain/orgs.model';
import { OrgKeys } from './org-keys';

/** Each method creates its query or mutation in the calling component's injection context. */
@Service()
export class Invitations {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly organization = inject(ActiveOrganization);

  pending() {
    return injectQuery(() => {
      const orgId = this.organization.id();
      return {
        queryKey: OrgKeys.invitations(orgId ?? ''),
        queryFn: () => this.api.get<Invitation[]>(`/orgs/${orgId}/invitations`),
        enabled: orgId !== null,
      };
    });
  }

  /** Open to anyone holding the link. */
  preview(token: Signal<string>) {
    return injectQuery(() => ({
      queryKey: OrgKeys.invitation(token()),
      queryFn: () => this.api.post<InvitationPreview>('/invitations/preview', { token: token() }),
      retry: false,
    }));
  }

  /** Answers the same whether or not the address has an account, so it never reveals which. */
  invite() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (invitation: NewInvitation) => this.api.post<Invitation>(`/orgs/${orgId}/invitations`, invitation),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  resend() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (invitationId: string) =>
          this.api.post<Invitation>(`/orgs/${orgId}/invitations/${invitationId}/resend`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  revoke() {
    return injectMutation(() => {
      const orgId = this.organization.id() ?? '';
      return {
        mutationFn: (invitationId: string) =>
          this.api.delete<{ ok: boolean }>(`/orgs/${orgId}/invitations/${invitationId}`),
        onSuccess: () => this.refresh(orgId),
      };
    });
  }

  accept() {
    return injectMutation(() => ({
      mutationFn: (token: string) => this.api.post<Organization>('/invitations/accept', { token }),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: ORGANIZATIONS_KEY }),
    }));
  }

  private refresh(orgId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: OrgKeys.invitations(orgId) });
  }
}
