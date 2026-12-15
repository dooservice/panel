import { Service, inject } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type { Api } from '@core/http/api-schemas';
import { FailureToast } from '@core/http/failure-toast';
import { Translations } from '@core/i18n/translations';
import { SESSION_KEY } from '@core/session/session.constants';
import type { AuthUser } from '@core/session/session.model';
import type { AuthSession, ChangePasswordPayload, MfaEnrollment, MfaStatus, RecoveryCodes } from '../domain/auth.model';
import { AuthKeys } from './auth-keys';

/** Each method creates its query or mutation in the calling component's injection context, so it lives as long as that component. */
@Service()
export class Security {
  private readonly api = inject(ApiClient);
  private readonly failureToast = inject(FailureToast);
  private readonly queryClient = inject(QueryClient);
  private readonly translations = inject(Translations);

  mfaStatus() {
    return injectQuery(() => ({
      queryKey: AuthKeys.mfaStatus,
      queryFn: () => this.api.get<MfaStatus>('/auth/mfa'),
    }));
  }

  sessions() {
    return injectQuery(() => ({
      queryKey: AuthKeys.sessions,
      queryFn: () => this.api.get<AuthSession[]>('/auth/sessions'),
    }));
  }

  /** Asked once per screen: each request replaces the pending secret. */
  enrollment() {
    return injectQuery(() => ({
      queryKey: AuthKeys.enrollment,
      queryFn: () => this.api.post<MfaEnrollment>('/auth/mfa/enroll'),
      staleTime: Infinity,
      gcTime: 0,
      retry: false,
      refetchOnWindowFocus: false,
    }));
  }

  confirmEnrollment() {
    return injectMutation(() => ({
      mutationFn: (code: string) => this.api.post<RecoveryCodes>('/auth/mfa/confirm', { code }),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: AuthKeys.mfaStatus }),
    }));
  }

  verifySecondFactor() {
    return injectMutation(() => ({
      mutationFn: (code: string) => this.api.post<AuthUser>('/auth/mfa/verify', { code }),
      onSuccess: (user: AuthUser) => this.queryClient.setQueryData(SESSION_KEY, user),
    }));
  }

  unlock() {
    return injectMutation(() => ({
      mutationFn: (code: string) => this.api.post<Api<'MfaUnlockResponse'>>('/auth/mfa/unlock', { code }),
    }));
  }

  regenerateRecoveryCodes() {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<RecoveryCodes>('/auth/mfa/recovery-codes'),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: AuthKeys.mfaStatus }),
      onError: (error: Error) => this.fail(error),
    }));
  }

  closeSession() {
    return injectMutation(() => ({
      mutationFn: (id: string) => this.api.delete<unknown>(`/auth/sessions/${id}`),
      onSuccess: () => this.queryClient.invalidateQueries({ queryKey: AuthKeys.sessions }),
      onError: (error: Error) => this.fail(error),
    }));
  }

  closeOtherSessions() {
    return injectMutation(() => ({
      mutationFn: () => this.api.post<Api<'RevokedSessionsResponse'>>('/auth/sessions/revoke-others'),
      onSuccess: ({ revoked }: Api<'RevokedSessionsResponse'>) => {
        toast(this.translations.translate('settings:sessions.closedOthers', { count: revoked }));
        return this.queryClient.invalidateQueries({ queryKey: AuthKeys.sessions });
      },
      onError: (error: Error) => this.fail(error),
    }));
  }

  changePassword() {
    return injectMutation(() => ({
      mutationFn: (payload: ChangePasswordPayload) => this.api.post<{ ok: boolean }>('/auth/password/change', payload),
      onSuccess: () => {
        toast(this.translations.translate('settings:password.changed'), {
          description: this.translations.translate('settings:password.changedDesc'),
        });
        return this.queryClient.invalidateQueries({ queryKey: AuthKeys.sessions });
      },
    }));
  }

  private fail(error: Error): void {
    this.failureToast.show('settings:security.failed', error);
  }
}
