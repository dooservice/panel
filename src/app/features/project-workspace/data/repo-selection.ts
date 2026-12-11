import { type Signal, computed, inject, signal } from '@angular/core';
import { GitHub, type RepoMode } from '@features/github';
import type { RepoResolution } from '../domain/create-project.model';

/** Create it in an injection context: `new RepoSelection(projectName)`. */
export class RepoSelection {
  private readonly github = inject(GitHub);
  private readonly projectName: Signal<string>;
  private readonly status = this.github.status();
  private readonly modeState = signal<RepoMode>('none');
  private readonly typedName = signal('');
  private readonly chosenOwner = signal('');
  private readonly chosenRepo = signal('');
  private readonly creation = this.github.createRepo();

  readonly connected = computed(() => Boolean(this.status.data()?.connected));
  readonly mode = this.modeState.asReadonly();
  readonly repo = this.chosenRepo.asReadonly();
  readonly newRepoName = computed(() => this.typedName() || this.projectName());
  readonly creatingRepo = computed(() => this.creation.isPending());

  private readonly ownerList = this.github.owners(() => this.connected());
  readonly owners = computed(() => this.ownerList.data() ?? []);
  readonly owner = computed(() => this.chosenOwner() || this.owners()[0]?.login || '');

  private readonly repoList = this.github.repos(this.owner, () => this.mode() === 'link' && this.connected());
  readonly repos = computed(() => this.repoList.data() ?? []);
  readonly loadingRepos = computed(() => this.repoList.isFetching());

  constructor(projectName: Signal<string>) {
    this.projectName = projectName;
  }

  setMode(mode: RepoMode): void {
    this.modeState.set(mode);
  }

  setNewRepoName(name: string): void {
    this.typedName.set(name);
  }

  setOwner(owner: string): void {
    this.chosenOwner.set(owner);
  }

  /** Drops the repository picked under the previous owner. */
  changeOwner(owner: string): void {
    this.chosenOwner.set(owner);
    this.chosenRepo.set('');
  }

  setRepo(fullName: string): void {
    this.chosenRepo.set(fullName);
  }

  /** Null when the project goes without a repository. */
  async resolve(fallbackName: string): Promise<RepoResolution | null> {
    if (this.mode() === 'create' && this.connected()) {
      const created = await this.creation.mutateAsync({ name: this.newRepoName() || fallbackName, private: true, owner: this.owner() });
      return { full_name: created.full_name, id: created.id, default_branch: created.default_branch };
    }
    const linked = this.mode() === 'link' ? this.repos().find(repo => repo.full_name === this.repo()) : undefined;
    return linked ? { full_name: linked.full_name, id: linked.id, default_branch: linked.default_branch } : null;
  }
}
