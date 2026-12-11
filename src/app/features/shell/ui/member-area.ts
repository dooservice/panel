import { Component, DestroyRef, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LiveFeed } from '@core/live/live-feed';
import { ActiveOrganization } from '@core/session/active-organization';
import { GitHubConnectionNotice } from '@features/github';
import { TourGuide } from '@features/tour';

@Component({
  selector: 'ds-member-area',
  imports: [RouterOutlet, TourGuide, GitHubConnectionNotice],
  template: `
    <router-outlet />
    @defer {
      <ds-tour-guide />
      <ds-github-connection-notice />
    }
  `,
})
export class MemberArea {
  private readonly liveFeed = inject(LiveFeed);
  private readonly organization = inject(ActiveOrganization);

  constructor() {
    effect(() => {
      const bootstrap = this.organization.bootstrap;
      if (!bootstrap.isPending()) {
        this.liveFeed.start(bootstrap.data()?.live ?? null);
      }
    });
    effect(() => this.liveFeed.follow(this.organization.id()));
    inject(DestroyRef).onDestroy(() => this.liveFeed.stop());
  }
}
