import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBot } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import type { Grant } from '../domain/ai.model';

@Component({
  selector: 'li[dsGrantRow]',
  imports: [NgIcon, TranslatePipe, Badge, Button],
  viewProviders: [provideIcons({ lucideBot })],
  template: `
    <ng-icon name="lucideBot" size="1rem" class="shrink-0 text-muted-foreground" />
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <p class="truncate text-sm font-medium">{{ label() }}</p>
        <ds-badge [variant]="grant().level === 'work' ? 'default' : 'success'">{{ levelKey() | translate }}</ds-badge>
      </div>
      <p class="text-xs text-muted-foreground">{{ usage() }}</p>
    </div>
    <button dsButton variant="ghost" type="button" [loading]="revoking()" (click)="revoke.emit()">
      {{ 'ai:connections.revoke' | translate }}
    </button>
  `,
  host: { class: 'flex items-center gap-3 px-6 py-3' },
})
export class GrantRow {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly grant = input.required<Grant>();
  readonly label = input.required<string>();
  readonly revoking = input(false, { transform: booleanAttribute });
  readonly revoke = output();

  protected readonly levelKey = computed(() => `ai:connections.levels.${this.grant().level}`);
  protected readonly usage = computed(() => {
    const { project_ids, last_used_at } = this.grant();
    const reach = this.translations.translate('ai:connections.reach', { count: project_ids.length });
    const used = last_used_at
      ? this.translations.translate('ai:connections.used', { when: this.dates.relative(last_used_at) })
      : this.translations.translate('ai:connections.unused');
    return `${reach} · ${used}`;
  });
}
