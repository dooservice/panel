import { Component, inject } from '@angular/core';
import { GitHubCard } from '@features/github';
import { Account } from '../data/account';
import { DeleteAccountCard } from '../ui/delete-account-card';
import { LanguageCard } from '../ui/language-card';
import { ProfileCard } from './profile-card';
import { SettingsLayout } from '../ui/settings-layout';

@Component({
  selector: 'ds-account-settings',
  imports: [GitHubCard, LanguageCard, DeleteAccountCard, ProfileCard, SettingsLayout],
  template: `
    <ds-settings-layout>
      <ds-profile-card />
      <ds-language-card (languageChange)="chooseLanguage($event)" />
      <ds-github-card />
      <ds-delete-account-card [deleting]="remove.isPending()" (confirmed)="remove.mutate()" />
    </ds-settings-layout>
  `,
})
export class AccountSettings {
  private readonly account = inject(Account);

  protected readonly remove = this.account.deleteAccount();

  protected chooseLanguage(language: string): void {
    void this.account.chooseLanguage(language);
  }
}
