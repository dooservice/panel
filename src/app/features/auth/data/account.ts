import { Service, inject } from '@angular/core';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { QueryClient, injectMutation } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { FailureToast } from '@core/http/failure-toast';
import { Translations } from '@core/i18n/translations';
import { Session } from '@core/session/session';
import type { AccountUser } from '@core/session/session.model';

/** Each mutation is created in the calling component's injection context. */
@Service()
export class Account {
  private readonly api = inject(ApiClient);
  private readonly failureToast = inject(FailureToast);
  private readonly queryClient = inject(QueryClient);
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly translations = inject(Translations);

  logout() {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<{ ok: boolean }>('/auth/logout'),
      onSettled: () => {
        this.queryClient.clear();
        return this.router.navigateByUrl('/sign-in', { replaceUrl: true });
      },
      onError: () => toast.error(this.translations.translate('auth:toasts.logoutFailed')),
    }));
  }

  updateProfile() {
    return injectMutation(() => ({
      mutationFn: (payload: { display_name: string }) => this.api.patch<AccountUser>('/users/me', payload),
      onSuccess: (user: AccountUser) => {
        this.session.store(user);
        toast(this.translations.translate('auth:toasts.profileUpdated'));
      },
      onError: (error: Error) =>
        this.failureToast.show('auth:toasts.updateFailed', error),
    }));
  }

  deleteAccount() {
    return injectMutation(() => ({
      mutationFn: () => this.api.delete<{ ok: boolean }>('/users/me'),
      onSuccess: () => {
        this.queryClient.clear();
        return this.router.navigateByUrl('/sign-in', { replaceUrl: true });
      },
      onError: (error: Error) =>
        this.failureToast.show('auth:toasts.deleteFailed', error),
    }));
  }

  /** Switches the panel to `language` and saves it on the account, so emails come in it too. */
  async chooseLanguage(language: string): Promise<void> {
    await this.translations.change(language);
    this.session.store(await this.api.put<AccountUser>('/users/me/language', { language }));
  }
}
