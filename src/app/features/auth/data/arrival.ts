import { Location } from '@angular/common';
import { Service, inject } from '@angular/core';
import type { ArrivalState } from '../domain/auth.model';

/** Reads what the previous page left in the navigation's state: an email, or where to return. */
@Service()
export class Arrival {
  private readonly location = inject(Location);

  email(): string {
    return this.state()?.email ?? '';
  }

  /** The dashboard when none. */
  from(): string {
    return this.state()?.from ?? '/';
  }

  private state(): ArrivalState | null {
    return this.location.getState() as ArrivalState | null;
  }
}
