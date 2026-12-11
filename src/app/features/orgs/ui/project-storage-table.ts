import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import { IconInput } from '@shared/ui/icon-input';
import { Input } from '@shared/ui/input';
import type { BackupLocation, BackupStorage, ProjectRow } from '../domain/storage.model';
import { StorageTexts } from '../domain/storage-texts';

/** Hidden when no place is kept. */
@Component({
  selector: 'ds-project-storage-table',
  imports: [RouterLink, TranslatePipe, IconInput, Input, ByteSizePipe],
  viewProviders: [provideIcons({ lucideSearch })],
  template: `
    @if (places().length > 0) {
      <div class="card">
        <div class="card-header flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <div class="space-y-1">
            <h3 class="card-title font-sans text-base font-semibold">{{ 'orgs:backupStorage.byProject' | translate }}</h3>
            <p class="card-description">{{ 'orgs:backupStorage.byProjectHint' | translate }}</p>
          </div>
          @if (rows().length > 0) {
            <ds-icon-input class="sm:w-64" icon="lucideSearch">
              <input #search dsInput [placeholder]="'orgs:backupStorage.search' | translate" (input)="query.set(search.value)" />
            </ds-icon-input>
          }
        </div>

        @if (rows().length === 0) {
          <div class="card-content">
            <p class="text-sm text-muted-foreground">{{ 'orgs:backupStorage.empty' | translate }}</p>
          </div>
        } @else {
          <div class="max-h-[28rem] overflow-auto">
            <table class="w-full text-sm">
              <thead class="sticky top-0 bg-card text-xs text-muted-foreground shadow-[inset_0_-1px_0] shadow-zinc-600/20">
                <tr>
                  <th class="px-6 py-3 text-left font-medium">{{ 'orgs:backupStorage.project' | translate }}</th>
                  @for (name of placeNames(); track $index) {
                    <th class="whitespace-nowrap px-6 py-3 text-right font-medium">{{ name }}</th>
                  }
                </tr>
              </thead>
              <tbody class="divide-y divide-zinc-600/20">
                @for (row of shown(); track row.id) {
                  <tr class="hover:bg-muted/40">
                    <td class="max-w-0 px-6 py-2.5">
                      <a class="block truncate hover:underline" [routerLink]="['/projects', row.id]">{{ row.name }}</a>
                    </td>
                    @for (bytes of row.bytes; track $index) {
                      <td class="whitespace-nowrap px-6 py-2.5 text-right tabular-nums text-muted-foreground">
                        {{ bytes ? (bytes | byteSize) : '—' }}
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr>
                    <td class="px-6 py-6 text-center text-muted-foreground" [attr.colspan]="places().length + 1">
                      {{ 'orgs:backupStorage.noMatch' | translate }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="card-footer justify-between text-xs text-muted-foreground">
            <span>{{ 'orgs:backupStorage.projectCount' | translate: { count: rows().length } }}</span>
            <span class="tabular-nums">{{ 'orgs:backupStorage.total' | translate: { used: totalBytes() | byteSize } }}</span>
          </div>
        }
      </div>
    }
  `,
  host: { class: 'block' },
})
export class ProjectStorageTable {
  private readonly texts = inject(StorageTexts);

  readonly storage = input.required<BackupStorage>();

  protected readonly query = signal('');
  protected readonly places = computed(() => {
    const { locations, own_location } = this.storage();
    const active = locations.filter(location => location.active);
    return own_location ? [...active, own_location] : active;
  });
  protected readonly placeNames = computed(() => this.places().map(place => this.texts.placeName(place)));
  protected readonly rows = computed(() => this.rowsOf(this.places()));
  protected readonly shown = computed(() => {
    const needle = this.query().trim().toLowerCase();
    return needle ? this.rows().filter(row => row.name.toLowerCase().includes(needle)) : this.rows();
  });
  protected readonly totalBytes = computed(() => this.rows().reduce((sum, row) => sum + row.total, 0));

  private rowsOf(places: BackupLocation[]): ProjectRow[] {
    const byProject = new Map<string, ProjectRow>();
    places.forEach((place, column) => {
      for (const holding of place.projects) {
        const row = byProject.get(holding.project_id)
          ?? { id: holding.project_id, name: holding.project_name, bytes: places.map(() => 0), total: 0 };
        row.bytes[column] = holding.used_bytes;
        row.total += holding.used_bytes;
        byProject.set(holding.project_id, row);
      }
    });
    return [...byProject.values()].sort((first, second) => second.total - first.total);
  }
}
