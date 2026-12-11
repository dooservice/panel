import { Service, computed, inject, signal } from '@angular/core';
import { QueryClient, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '../http/api-client';
import { ACTIVE_ORG_STORAGE_KEY, MANAGING_ROLES, ORGANIZATIONS_KEY, ORGANIZATIONS_STALE_MS } from './session.constants';
import { Session } from './session';
import type { Bootstrap, Organization } from './session.model';

@Service()
export class ActiveOrganization {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly session = inject(Session);
  private readonly chosen = signal(localStorage.getItem(ACTIVE_ORG_STORAGE_KEY));

  /** Also fills the organizations list. */
  readonly bootstrap = injectQuery(() => ({
    queryKey: ['me', 'bootstrap', this.session.user()?.id ?? ''],
    queryFn: () => this.loadBootstrap(),
    enabled: this.session.isAuthenticated(),
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  }));

  private readonly organizations = injectQuery(() => ({
    queryKey: ORGANIZATIONS_KEY,
    queryFn: () => this.api.get<Organization[]>('/orgs'),
    staleTime: ORGANIZATIONS_STALE_MS,
    enabled: this.session.user() !== null && (!this.session.isAuthenticated() || !this.bootstrap.isPending()),
  }));

  readonly all = computed(() => this.organizations.data() ?? []);
  readonly isPending = computed(() => this.organizations.isPending());
  readonly current = computed(() => {
    const orgs = this.all();
    return orgs.find(org => org.id === this.chosen()) ?? orgs.find(org => !org.personal) ?? orgs[0] ?? null;
  });
  readonly id = computed(() => this.current()?.id ?? null);
  readonly canManage = computed(() => {
    const role = this.current()?.role;
    return role !== undefined && MANAGING_ROLES.includes(role);
  });

  choose(orgId: string): void {
    localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, orgId);
    this.chosen.set(orgId);
  }

  private async loadBootstrap(): Promise<Bootstrap> {
    const boot = await this.api.get<Bootstrap>('/me/bootstrap');
    this.queryClient.setQueryData(ORGANIZATIONS_KEY, boot.orgs);
    this.session.store(boot.user);
    return boot;
  }
}
