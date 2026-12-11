import { HttpStatusCode } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { QueryClient, injectMutation } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { ApiError } from '@core/http/api-error';
import { Translations } from '@core/i18n/translations';
import { Session } from '@core/session/session';
import { SESSION_KEY } from '@core/session/session.constants';
import type { AuthUser } from '@core/session/session.model';
import type {
  ForgotPasswordPayload, LoginPayload, RegisterPayload, RegisterResponse, ResendVerificationPayload,
  ResetPasswordPayload, VerifyEmailPayload,
} from '../domain/auth.model';
import { Arrival } from './arrival';

/** Each method creates its mutation in the calling component's injection context. */
@Service()
export class GuestAccess {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);
  private readonly router = inject(Router);
  private readonly session = inject(Session);
  private readonly translations = inject(Translations);
  private readonly arrival = inject(Arrival);

  login() {
    return injectMutation(() => ({
      mutationFn: (payload: LoginPayload) => this.api.post<AuthUser>('/auth/login', payload),
      onSuccess: async (user: AuthUser) => {
        this.queryClient.setQueryData(SESSION_KEY, await this.session.rememberLanguage(user));
        const from = this.arrival.from();
        if (user.second_factor === 'done') {
          await this.router.navigateByUrl(from, { replaceUrl: true });
        } else {
          await this.router.navigateByUrl('/two-factor', { replaceUrl: true, state: { from } });
        }
      },
      onError: (error: Error, payload: LoginPayload) => {
        if (ApiError.from(error)?.status === HttpStatusCode.Forbidden) {
          void this.router.navigateByUrl('/verify-email', { state: { email: payload.email } });
          return;
        }
        toast.error(this.translations.translate('auth:toasts.signInFailed'), { description: error.message });
      },
    }));
  }

  register() {
    return injectMutation(() => ({
      mutationFn: (payload: RegisterPayload) =>
        this.api.post<RegisterResponse>('/auth/register', { ...payload, language: this.panelLanguage() }),
      onSuccess: (_response: RegisterResponse, payload: RegisterPayload) =>
        this.router.navigateByUrl('/verify-email', { state: { email: payload.email } }),
      onError: (error: Error) =>
        toast.error(this.translations.translate('auth:toasts.registrationFailed'), { description: error.message }),
    }));
  }

  verifyEmail() {
    return injectMutation(() => ({
      mutationFn: (payload: VerifyEmailPayload) => this.api.post<AuthUser>('/auth/otp/verify-email', payload),
      onSuccess: (user: AuthUser) => {
        this.queryClient.setQueryData(SESSION_KEY, user);
        return this.router.navigateByUrl(user.second_factor === 'done' ? '/' : '/two-factor', { replaceUrl: true });
      },
      onError: (error: Error) =>
        toast.error(this.translations.translate('auth:toasts.verificationFailed'), { description: error.message }),
    }));
  }

  resendVerification() {
    return injectMutation(() => ({
      mutationFn: (payload: ResendVerificationPayload) =>
        this.api.post<{ ok: boolean }>('/auth/otp/resend', { ...payload, language: this.panelLanguage() }),
      onError: (error: Error) => {
        if (ApiError.from(error)?.status === HttpStatusCode.TooManyRequests) {
          toast.error(this.translations.translate('auth:toasts.tooManyRequests'), {
            description: this.translations.translate('auth:toasts.waitForCode'),
          });
        }
      },
    }));
  }

  forgotPassword() {
    return injectMutation(() => ({
      mutationFn: (payload: ForgotPasswordPayload) =>
        this.api.post<{ ok: boolean }>('/auth/password/forgot', { ...payload, language: this.panelLanguage() }),
    }));
  }

  resetPassword() {
    return injectMutation(() => ({
      mutationFn: (payload: ResetPasswordPayload) => this.api.post<{ ok: boolean }>('/auth/password/reset', payload),
      onSuccess: () => {
        toast(this.translations.translate('auth:toasts.passwordUpdated'), {
          description: this.translations.translate('auth:toasts.signInWithNew'),
        });
        return this.router.navigateByUrl('/sign-in', { replaceUrl: true });
      },
      onError: (error: Error) =>
        toast.error(this.translations.translate('auth:toasts.resetFailed'), { description: error.message }),
    }));
  }

  /** The panel's language, for the emails the API sends. */
  private panelLanguage(): string {
    return this.translations.language().slice(0, 2);
  }
}
