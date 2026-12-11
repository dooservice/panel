import type { BranchChoice, BranchFields } from './wizard.model';

export class BranchRequest {
  constructor(
    private readonly choice: BranchChoice,
    private readonly existing: string[],
  ) {}

  get name(): string {
    return this.choice.branch.trim();
  }

  /** A new branch whose name the repository already has. */
  get taken(): boolean {
    return this.choice.mode === 'new' && this.name !== '' && this.existing.includes(this.name);
  }

  get ready(): boolean {
    return this.choice.mode === 'default' || (this.name !== '' && !this.taken);
  }

  get fields(): BranchFields {
    if (this.choice.mode === 'default') {
      return { new_branch: false };
    }
    if (this.choice.mode === 'existing') {
      return { new_branch: false, branch: this.name };
    }
    return { new_branch: true, branch: this.name, source_branch: this.choice.sourceBranch || undefined };
  }
}
