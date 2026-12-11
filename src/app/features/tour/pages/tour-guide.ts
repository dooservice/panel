import { Component, ViewEncapsulation, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, PRIMARY_OUTLET, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { Translations } from '@core/i18n/translations';
import { Session } from '@core/session/session';
import { FinishedTours } from '../data/finished-tours';
import { LOOK_FOR_THE_PAGE_EVERY, SETTLE } from '../domain/constants';
import type { TourName } from '../domain/tour.model';
import { TourPath } from '../domain/tour-path';
import { TOURS } from '../domain/tours';
import { TourWalk } from '../ui/tour-walk';

/** Walks a person through the screen they are on, once per screen, after the screen has drawn. */
@Component({
  selector: 'ds-tour-guide',
  template: '',
  styleUrl: './tour-guide.css',
  encapsulation: ViewEncapsulation.None,
})
export class TourGuide {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly translations = inject(Translations);
  private readonly finishedTours = inject(FinishedTours);

  private readonly dismissed = signal<TourName[]>([]);
  private readonly readyFor = signal<string | null>(null);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private readonly segments = computed(() =>
    this.router.parseUrl(this.url()).root.children[PRIMARY_OUTLET]?.segments.map(segment => segment.path) ?? [],
  );

  private readonly tour = computed(() => {
    const finished = this.session.user()?.finished_tours ?? [];
    return TOURS.find(tour =>
      !finished.includes(tour.id) && !this.dismissed().includes(tour.id) && TourPath.matches(tour.match, this.segments()),
    );
  });

  private readonly ready = computed(() => this.readyFor() === this.tour()?.ready);

  constructor() {
    effect(onCleanup => onCleanup(this.waitForPage()));
    effect(onCleanup => onCleanup(this.walk()));
  }

  /** Waits for the tour's page to be drawn, then a moment more so it settles. */
  private waitForPage(): () => void {
    const anchor = this.tour()?.ready;
    if (!anchor || this.readyFor() === anchor) {
      return () => undefined;
    }
    let settle = 0;
    const timer = window.setInterval(() => {
      if (!document.querySelector(anchor)) {
        return;
      }
      window.clearInterval(timer);
      settle = window.setTimeout(() => this.readyFor.set(anchor), SETTLE);
    }, LOOK_FOR_THE_PAGE_EVERY);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(settle);
    };
  }

  private walk(): () => void {
    const tour = this.tour();
    if (!tour || !this.ready()) {
      return () => undefined;
    }
    const walk = untracked(() => {
      const started = new TourWalk(this.translations, {
        steps: tour.steps,
        namespace: `tours.${tour.id}`,
        onFinish: () => this.finishedTours.finish(tour.id),
        onDismiss: () => this.dismiss(tour.id),
      });
      started.start();
      return started;
    });
    return () => walk.destroy();
  }

  private dismiss(tour: TourName): void {
    this.dismissed.update(current => [...current, tour]);
    this.finishedTours.finish(tour);
  }
}
