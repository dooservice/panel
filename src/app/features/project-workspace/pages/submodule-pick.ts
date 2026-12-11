import { Component, type ElementRef, afterNextRender, computed, debounced, inject, input, output, signal, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCornerDownLeft, lucideSearch } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Spinner } from '@shared/ui/spinner';
import { Submodules } from '../data/submodules';
import { CANDIDATES_SHOWN, SEARCH_DELAY_MS } from '../domain/constants';
import { RepoAddress } from '../domain/repo-address';
import type { RepoCandidate } from '../domain/submodule.model';
import { RepositoryRow } from '../ui/repository-row';

/** An `owner/name` GitHub does not show can still be taken as typed. */
@Component({
  selector: 'ds-submodule-pick',
  imports: [NgIcon, TranslatePipe, Spinner, RepositoryRow],
  viewProviders: [provideIcons({ lucideCornerDownLeft, lucideSearch })],
  templateUrl: './submodule-pick.html',
  host: { class: 'block' },
})
export class SubmodulePick {
  private readonly submodules = inject(Submodules);

  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly picked = output<RepoCandidate>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly query = signal('');
  private readonly settled = debounced(() => this.query().trim(), SEARCH_DELAY_MS);
  protected readonly listed = this.submodules.candidates(this.projectId, this.environmentId);
  protected readonly searched = this.submodules.search(this.projectId, this.environmentId, () => this.settled.value());

  private readonly words = computed(() => this.query().toLowerCase().split(' ').filter(Boolean));
  protected readonly shown = computed(() => {
    const words = this.words();
    const fromAccount = (this.listed.data() ?? []).filter(one => words.every(word => one.full_name.toLowerCase().includes(word)));
    const known = new Set(fromAccount.map(one => one.full_name.toLowerCase()));
    const fromSearch = words.length ? (this.searched.data() ?? []).filter(one => !known.has(one.full_name.toLowerCase())) : [];
    return [...fromAccount, ...fromSearch].slice(0, CANDIDATES_SHOWN);
  });
  protected readonly typedName = computed(() => RepoAddress.fullName(this.query().trim()));
  protected readonly typedAddress = computed(() => RepoAddress.ssh(this.typedName()));
  protected readonly typedMissing = computed(() => {
    const typed = this.typedName().toLowerCase();
    return Boolean(typed) && !this.searched.isFetching() && !this.shown().some(one => one.full_name.toLowerCase() === typed);
  });

  constructor() {
    afterNextRender(() => this.field().nativeElement.focus());
  }

  protected takeTyped(): void {
    this.picked.emit({ full_name: this.typedName(), private: true, fork: false, description: '', manual: true });
  }
}
