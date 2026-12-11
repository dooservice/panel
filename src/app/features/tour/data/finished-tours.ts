import { Service, inject } from '@angular/core';
import { injectMutation } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import { Session } from '@core/session/session';
import type { AccountUser } from '@core/session/session.model';
import type { TourName } from '../domain/tour.model';

/** Remembers on the account that a person has walked, or stopped, a tour. */
@Service()
export class FinishedTours {
  private readonly api = inject(ApiClient);
  private readonly session = inject(Session);

  private readonly finishing = injectMutation(() => ({
    mutationFn: (tour: TourName) => this.api.post<AccountUser>(`/users/me/tours/${tour}/finish`),
    onSuccess: (user: AccountUser) => this.session.store(user),
  }));

  finish(tour: TourName): void {
    this.finishing.mutate(tour);
  }
}
