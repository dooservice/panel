import { Component, computed, inject, input } from '@angular/core';
import type { AuditEntry } from '../domain/audit.model';
import { AuditTexts } from '../domain/audit-texts';
import { LocalDateTimePipe } from './local-date-time-pipe';

@Component({
  selector: 'tr[dsActivityRow]',
  imports: [LocalDateTimePipe],
  template: `
    <td class="whitespace-nowrap px-6 py-2.5 tabular-nums text-muted-foreground">{{ entry().at | localDateTime }}</td>
    <td class="truncate px-6 py-2.5" [title]="who()">{{ who() }}</td>
    <td class="truncate px-6 py-2.5">{{ action() }}</td>
    <td class="truncate px-6 py-2.5" [title]="targetTitle()">
      {{ target().name || '—' }}
      @if (target().detail) {
        <span class="text-muted-foreground"> · {{ target().detail }}</span>
      }
    </td>
  `,
  host: { class: 'hover:bg-muted/40' },
})
export class ActivityRow {
  private readonly texts = inject(AuditTexts);

  readonly entry = input.required<AuditEntry>();

  protected readonly who = computed(() => this.texts.who(this.entry()));
  protected readonly action = computed(() => this.texts.action(this.entry()));
  protected readonly target = computed(() => this.texts.target(this.entry()));
  protected readonly targetTitle = computed(() => [this.target().name, this.target().detail].filter(Boolean).join(' · '));
}
