import { Service, computed, inject } from '@angular/core';
import { QueryClient, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '../http/api-client';
import { Translations } from '../i18n/translations';
import { SESSION_KEY } from './session.constants';
import type { AccountUser, AuthUser } from './session.model';

@Service()
export class Session {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly translations = inject(Translations);

  readonly query = injectQuery(() => this.options());

  readonly user = computed(() => this.query.data() ?? null);
  readonly isPending = computed(() => this.query.isPending());
  readonly isAuthenticated = computed(() => this.user()?.second_factor === 'done');
  readonly needsSecondFactor = computed(() => {
    const user = this.user();
    return user !== null && user.second_factor !== 'done';
  });

  async load(): Promise<AuthUser | null> {
    try {
      return await this.queryClient.query({ ...this.options(), staleTime: 'static' });
    } catch {
      return null;
    }
  }

  /** Saves the panel's language on the account, so emails come in it too; not while a code is owed. */
  async rememberLanguage(user: AuthUser): Promise<AuthUser> {
    const language = this.translations.language().slice(0, 2);
    if (user.language === language || user.second_factor === 'pending') {
      return user;
    }
    const updated = await this.api.put<AccountUser>('/users/me/language', { language });
    return { ...updated, second_factor: user.second_factor };
  }

  /** Keeps the account the API sent back, with the second factor the session already has. */
  store(account: AccountUser): void {
    this.queryClient.setQueryData<AuthUser | null>(SESSION_KEY, user => user ? { ...user, ...account } : user);
  }

  private options() {
    return {
      queryKey: SESSION_KEY,
      queryFn: async () => this.rememberLanguage(await this.api.get<AuthUser>('/auth/session')),
      staleTime: Infinity,
      retry: false,
      refetchOnWindowFocus: false,
    };
  }
}
