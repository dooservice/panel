import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSend } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { DashboardLayout } from '@features/shell';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { Audience } from '../data/audience';
import { AudienceMembersCard } from '../ui/audience-members-card';
import { AddedRecipientsCard } from './added-recipients-card';

@Component({
  selector: 'ds-alert-audience',
  imports: [NgIcon, TranslatePipe, DashboardLayout, Button, ContentSkeleton, AudienceMembersCard, AddedRecipientsCard],
  viewProviders: [provideIcons({ lucideSend })],
  template: `
    @if (org()) {
      <ds-dashboard-layout
        [title]="'alerts:audience.title' | translate"
        [description]="'alerts:audience.subtitle' | translate"
        [breadcrumbs]="breadcrumbs()"
      >
        <button actions dsButton variant="outline" type="button" [loading]="test.isPending()" (click)="sendTest()">
          <ng-icon name="lucideSend" size="1rem" />
          {{ 'alerts:audience.test' | translate }}
        </button>
        @if (audience.data(); as audience) {
          <div class="max-w-3xl space-y-6">
            <ds-audience-members-card
              [members]="audience.members"
              [saving]="setMine.isPending()"
              (myLevelChange)="setMine.mutate($event)"
            />
            <ds-added-recipients-card [added]="audience.added" />
            <p class="text-xs text-muted-foreground">{{ 'alerts:audience.levelsHint' | translate }}</p>
          </div>
        } @else {
          <ds-content-skeleton />
        }
      </ds-dashboard-layout>
    }
  `,
})
export class AlertAudience {
  private readonly translations = inject(Translations);
  private readonly service = inject(Audience);

  protected readonly org = inject(ActiveOrganization).current;
  protected readonly audience = this.service.audience();
  protected readonly setMine = this.service.setMine();
  protected readonly test = this.service.test();
  protected readonly breadcrumbs = computed(() => [
    { label: this.org()?.name ?? '' },
    { label: this.translations.translate('alerts:audience.title') },
  ]);

  protected sendTest(): void {
    this.test.mutate(undefined, {
      onSuccess: ({ sent }) => toast(this.translations.translate('alerts:audience.testSent', { count: sent })),
    });
  }
}
