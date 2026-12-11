import { Component, computed, inject, input } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import type { Agent, Rollout } from '../domain/agent.model';
import { RECENT_NOTES } from '../domain/constants';
import { ReleaseNotes } from '../domain/release-notes';
import { ServerSection } from './server-section';

@Component({
  selector: 'ds-release-notes-card',
  imports: [ServerSection],
  template: `
    @if (notes().length > 0) {
      <ds-server-section [title]="title()">
        <div class="grid gap-4">
          @for (note of notes(); track note.id) {
            <div class="grid gap-1.5">
              <h3 class="font-semibold">
                {{ note.heading }}
                @if (note.day) {
                  <span class="font-normal text-muted-foreground"> · {{ note.day }}</span>
                }
              </h3>
              <ul class="grid list-disc gap-1 pl-5 text-sm text-muted-foreground">
                @for (line of note.lines; track line) {
                  <li>{{ line }}</li>
                }
              </ul>
            </div>
          }
        </div>
      </ds-server-section>
    }
  `,
  host: { class: 'contents' },
})
export class ReleaseNotesCard {
  private readonly translations = inject(Translations);

  readonly agent = input.required<Agent>();
  readonly rollout = input.required<Rollout>();

  private readonly coming = computed(() => ReleaseNotes.coming(this.agent(), this.rollout().notes));
  protected readonly title = computed(() =>
    this.translations.translate(this.coming().length ? 'agents:server.notes' : 'agents:server.recentNotes'));
  protected readonly notes = computed(() => {
    const language = this.translations.language();
    const shown = this.coming().length ? this.coming() : this.rollout().notes.slice(0, RECENT_NOTES);
    return shown.map(note => ({
      id: `${note.kind}-${note.version}`,
      heading: this.translations.translate(note.kind === 'agent' ? 'agents:server.agentVersion' : 'agents:server.imagesVersion', {
        version: note.version,
      }),
      day: note.date
        ? new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(note.date))
        : '',
      lines: ReleaseNotes.linesIn(note, language),
    }));
  });
}
