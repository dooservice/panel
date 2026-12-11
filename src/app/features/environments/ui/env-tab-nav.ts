import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBlocks, lucideDatabaseBackup, lucideGitCommitHorizontal, lucideInfo, lucideScrollText, lucideSettings2, lucideTerminal,
} from '@ng-icons/lucide';
import { Translations } from '@core/i18n/translations';
import { TabNav, type TabItem } from '@shared/ui/tab-nav';
import { ENV_TAB_ICONS, ENV_TAB_IDS } from '../domain/constants';
import type { EnvTabId } from '../domain/environment.model';

@Component({
  selector: 'ds-env-tab-nav',
  imports: [TabNav],
  viewProviders: [provideIcons({
    lucideBlocks, lucideDatabaseBackup, lucideGitCommitHorizontal, lucideInfo, lucideScrollText, lucideSettings2, lucideTerminal,
  })],
  template: '<nav dsTabNav [items]="items()" (tabSelect)="select($event)"></nav>',
  host: { class: 'block' },
})
export class EnvTabNav {
  private readonly translations = inject(Translations);

  readonly activeTab = input.required<EnvTabId>();
  readonly hideSettings = input(false, { transform: booleanAttribute });
  readonly hideConsole = input(false, { transform: booleanAttribute });
  readonly hideAddons = input(false, { transform: booleanAttribute });
  readonly tabChange = output<EnvTabId>();

  protected readonly items = computed<TabItem[]>(() => {
    const hidden: Partial<Record<EnvTabId, boolean>> = {
      settings: this.hideSettings(), console: this.hideConsole(), addons: this.hideAddons(),
    };
    return ENV_TAB_IDS.filter(id => !hidden[id]).map(id => ({
      id,
      label: this.translations.translate(`environments:tabs.${id}`),
      icon: ENV_TAB_ICONS[id],
      active: this.activeTab() === id,
      tour: `tab-${id}`,
    }));
  });

  protected select(item: TabItem): void {
    this.tabChange.emit(item.id as EnvTabId);
  }
}
