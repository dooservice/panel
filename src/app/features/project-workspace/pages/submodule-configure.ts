import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideGitBranch, lucideGlobe, lucideKeyRound, lucideLock, lucideRefreshCw, lucideTriangleAlert } from '@ng-icons/lucide';
import { tablerBrandGithub } from '@ng-icons/tabler-icons';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { toast } from '@spartan-ng/brain/sonner';
import { ApiError } from '@core/http/api-error';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { FailureNote } from '@shared/ui/failure-note';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { Spinner } from '@shared/ui/spinner';
import { Submodules } from '../data/submodules';
import { BY_HAND } from '../domain/constants';
import { RepoAddress } from '../domain/repo-address';
import type { RepoCandidate, RepoKey } from '../domain/submodule.model';
import { ByHandCommand } from '../ui/by-hand-command';
import { RepoKeyPending } from '../ui/repo-key-pending';

/** A private repository needs its deploy key installed before it can be added. */
@Component({
  selector: 'ds-submodule-configure',
  imports: [
    NgIcon, BrnPopoverContent, BrnSelectValue, TranslatePipe, Button, FailureNote, Select, SelectContent, SelectItem, SelectTrigger,
    Spinner, ByHandCommand, RepoKeyPending,
  ],
  viewProviders: [provideIcons({
    lucideArrowLeft, lucideGitBranch, lucideGlobe, lucideKeyRound, lucideLock, lucideRefreshCw, lucideTriangleAlert, tablerBrandGithub,
  })],
  templateUrl: './submodule-configure.html',
  host: { class: 'block' },
})
export class SubmoduleConfigure {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);
  private readonly submodules = inject(Submodules);

  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly envBranch = input.required<string>();
  readonly odooVersion = input.required<string>();
  readonly repository = input.required<RepoCandidate>();
  readonly back = output();
  readonly added = output<string>();

  protected readonly fullName = computed(() => this.repository().full_name);
  protected readonly address = computed(() => RepoAddress.ssh(this.fullName()));
  protected readonly branchLookup = this.submodules.branches(this.projectId, this.environmentId, this.address);
  protected readonly keyInstall = this.submodules.installRepoKey(this.projectId, this.environmentId);
  protected readonly addition = this.submodules.add(this.projectId, this.environmentId);

  protected readonly branches = computed(() => (this.branchLookup.isError() ? [] : this.branchLookup.data()?.branches ?? []));
  protected readonly branch = linkedSignal(() => {
    const found = this.branchLookup.data();
    if (!found) {
      return '';
    }
    return found.branches.includes(this.odooVersion()) ? this.odooVersion() : found.head || found.branches[0] || '';
  });
  protected readonly repoKey = linkedSignal<RepoKey>(() => this.branchLookup.data() ?? { public_key: '', key_title: '', key_installed: false });
  protected readonly installFailed = signal(false);
  protected readonly unread = computed(() => {
    const error = this.branchLookup.error();
    if (error) {
      return this.failures.ofError(error);
    }
    const found = this.branchLookup.data();
    return found && !found.branches.length ? this.failures.text({ code: found.failure_code, detail: found.detail }) : null;
  });
  protected readonly path = linkedSignal(() => this.fullName());
  protected readonly byHand = signal(false);

  protected readonly where = computed(() => RepoAddress.withoutEdgeSlashes(this.path().trim()) || this.fullName());
  protected readonly entry = computed(() =>
    `[submodule "${this.where()}"]\n\tpath = ${this.where()}\n\turl = ${this.address()}\n\tbranch = ${this.branch()}`);
  protected readonly command = computed(() =>
    `git submodule add -b ${this.branch()} ${this.address()} ${this.where()} && git commit -m "Add submodule ${this.where()}" && git push origin ${this.envBranch()}`);
  protected readonly canAdd = computed(() => Boolean(this.branch()) && (!this.repoKey().public_key || this.repoKey().key_installed));

  protected lookUp(): void {
    void this.branchLookup.refetch();
  }

  protected installKey(): void {
    this.keyInstall.mutate(this.address(), {
      onSuccess: done => {
        if (done.key_installed) {
          this.repoKey.set(done);
          this.lookUp();
        } else {
          this.installFailed.set(true);
        }
      },
      onError: () => this.installFailed.set(true),
    });
  }

  protected chooseBranch(branch: string | null | undefined): void {
    this.branch.set(branch ?? '');
  }

  protected submit(): void {
    this.addition.mutate({ repo_url: this.address(), branch: this.branch(), path: this.where() }, {
      onSuccess: job => this.added.emit(job.job_id),
      onError: error => {
        if (BY_HAND.has(ApiError.from(error)?.problem.code ?? '')) {
          this.byHand.set(true);
        } else {
          toast.error(this.translations.translate('projects:submodules.addFailed'), { description: this.failures.ofError(error).message });
        }
      },
    });
  }
}
