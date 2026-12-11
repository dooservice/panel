import { Component, inject, input, output } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { ALL, NAMED_KINDS, STATUSES } from '../domain/constants';
import { JobTexts } from '../domain/job-texts';
import type { HistoryFilter, HistoryServer } from '../domain/job.model';

@Component({
  selector: 'ds-job-history-filters',
  imports: [
    BrnPopoverContent, BrnSelectValue, TranslatePipe, Select, SelectContent, SelectItem, SelectTrigger,
  ],
  template: `
    <ds-select [value]="filter().agentId || all" [itemToString]="serverName" (valueChange)="choose('agentId', $event)">
      <button dsSelectTrigger type="button" [attr.aria-label]="'common:jobs.history.server' | translate">
        <span brnSelectValue></span>
      </button>
      <ds-select-content *brnPopoverContent class="max-h-64">
        <ds-select-item [value]="all">{{ 'common:jobs.history.allServers' | translate }}</ds-select-item>
        @for (server of servers(); track server.id) {
          <ds-select-item [value]="server.id">{{ server.name }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
    <ds-select [value]="filter().status || all" [itemToString]="statusName" (valueChange)="choose('status', $event)">
      <button dsSelectTrigger type="button" [attr.aria-label]="'common:jobs.history.state' | translate">
        <span brnSelectValue></span>
      </button>
      <ds-select-content *brnPopoverContent>
        <ds-select-item [value]="all">{{ 'common:jobs.history.allStates' | translate }}</ds-select-item>
        @for (status of statuses; track status) {
          <ds-select-item [value]="status">{{ statusName(status) }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
    <ds-select [value]="filter().kind || all" [itemToString]="kindName" (valueChange)="choose('kind', $event)">
      <button dsSelectTrigger type="button" [attr.aria-label]="'common:jobs.history.kind' | translate">
        <span brnSelectValue></span>
      </button>
      <ds-select-content *brnPopoverContent class="max-h-64">
        <ds-select-item [value]="all">{{ 'common:jobs.history.allKinds' | translate }}</ds-select-item>
        @for (kind of kinds; track kind) {
          <ds-select-item [value]="kind">{{ kindName(kind) }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
  `,
  host: { class: 'grid gap-3 sm:grid-cols-3' },
})
export class JobHistoryFilters {
  private readonly translations = inject(Translations);
  private readonly texts = inject(JobTexts);

  readonly filter = input.required<HistoryFilter>();
  readonly servers = input.required<HistoryServer[]>();
  readonly filterChange = output<HistoryFilter>();

  protected readonly all = ALL;
  protected readonly statuses = STATUSES;
  protected readonly kinds = NAMED_KINDS;

  protected readonly serverName = (serverId: string): string => serverId === ALL
    ? this.translations.translate('common:jobs.history.allServers')
    : this.servers().find(server => server.id === serverId)?.name ?? '';

  protected readonly statusName = (status: string): string => status === ALL
    ? this.translations.translate('common:jobs.history.allStates')
    : this.translations.translate(`common:jobs.status.${status}`);

  protected readonly kindName = (kind: string): string => kind === ALL
    ? this.translations.translate('common:jobs.history.allKinds')
    : this.texts.kind(kind);

  protected choose(key: 'agentId' | 'status' | 'kind', value: string | null | undefined): void {
    this.filterChange.emit({ ...this.filter(), [key]: !value || value === ALL ? '' : value });
  }
}
