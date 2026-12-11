import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCloud } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';

@Component({
  selector: 'ds-upcoming-location',
  imports: [NgIcon, TranslatePipe, Badge],
  viewProviders: [provideIcons({ lucideCloud })],
  template: `
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="flex items-center gap-2 text-sm font-medium">
          <ng-icon name="lucideCloud" size="1rem" class="shrink-0" />
          {{ 'orgs:backupStorage.additional' | translate }}
        </p>
        <p class="mt-1 truncate text-xs">{{ 'orgs:backupStorage.otherRegion' | translate }}</p>
      </div>
      <ds-badge variant="muted">{{ 'orgs:backupStorage.state.notBuilt' | translate }}</ds-badge>
    </div>
    <p class="text-xs">{{ 'orgs:backupStorage.why.notBuilt' | translate }}</p>
  `,
  host: { class: 'flex flex-col gap-4 bg-muted/30 p-5 text-muted-foreground' },
})
export class UpcomingLocation {}
