import { HttpStatusCode } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGlobeLock } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { ApiError } from '@core/http/api-error';
import { FailureToast } from '@core/http/failure-toast';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { NetworkSettings } from '../data/network-settings';
import type { Agent } from '../domain/agent.model';
import { CertificateCard } from '../ui/certificate-card';
import { DnsRecordsCard } from '../ui/dns-records-card';

@Component({
  selector: 'ds-server-network-card',
  imports: [NgIcon, TranslatePipe, Button, CertificateCard, DnsRecordsCard],
  viewProviders: [provideIcons({ lucideGlobeLock })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title flex items-center gap-2">
          <ng-icon name="lucideGlobeLock" size="1rem" class="text-muted-foreground" />
          {{ 'agents:network.title' | translate }}
        </h3>
      </div>
      <div class="card-content">
        <form class="grid gap-4" (submit)="save($event)">
          <p class="text-sm text-muted-foreground">{{ 'agents:network.explanation' | translate }}</p>

          <label class="flex items-start gap-2.5 text-sm" for="server-private">
            <input
              #privateBox
              id="server-private"
              type="checkbox"
              class="mt-0.5 h-4 w-4 rounded border-input"
              [checked]="privateNetwork()"
              (change)="privateNetwork.set(privateBox.checked)"
            />
            <span>
              <span class="font-medium">{{ 'agents:network.private' | translate }}</span>
              <span class="block text-xs text-muted-foreground">{{ 'agents:network.privateHint' | translate }}</span>
            </span>
          </label>

          <div class="grid gap-1.5">
            <label for="server-domain" class="text-xs font-medium text-muted-foreground">{{ 'agents:network.domain' | translate }}</label>
            <div class="flex w-full items-stretch sm:w-96">
              <input
                #domain
                id="server-domain"
                class="min-w-0 flex-1 rounded-l-md border border-r-0 border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/40"
                [value]="name()"
                (input)="edited.set(domain.value.trim().toLowerCase())"
              />
              <span class="flex items-center rounded-r-md border border-border bg-muted px-3 font-mono text-sm text-muted-foreground">.{{ base() }}</span>
            </div>
            <p class="text-xs text-muted-foreground">
              {{ (privateNetwork() ? 'agents:network.domainRequired' : 'agents:network.domainHint') | translate }}
            </p>
          </div>

          <button dsButton type="submit" class="w-fit" [loading]="saving.isPending()">{{ 'agents:network.save' | translate }}</button>
        </form>
      </div>
    </div>

    @if (agent().network === 'private') {
      <ds-certificate-card [certificate]="certificate.data()" [issuing]="issuing.isPending()" (issue)="issue()" />
    }

    <ds-dns-records-card [domains]="certificate.data()?.domains ?? []" [serverIp]="agent().server_ip" />
  `,
  host: { class: 'block space-y-4' },
})
export class ServerNetworkCard {
  private readonly translations = inject(Translations);
  private readonly failureToast = inject(FailureToast);
  private readonly network = inject(NetworkSettings);

  readonly agent = input.required<Agent>();

  private readonly agentPk = computed(() => this.agent().id);
  private readonly platform = this.network.platformDomain();
  protected readonly certificate = this.network.certificate(this.agentPk);
  protected readonly saving = this.network.save(this.agentPk);
  protected readonly issuing = this.network.issueCertificate(this.agentPk);

  private readonly savedPrivate = computed(() => this.agent().network === 'private');
  protected readonly privateNetwork = linkedSignal(() => this.savedPrivate());
  protected readonly edited = signal<string | null>(null);
  protected readonly base = computed(() => this.platform.data()?.base_domain ?? '');
  protected readonly name = computed(() => this.edited() ?? this.agent().local_domain.replace(`.${this.base()}`, ''));

  protected save(event: Event): void {
    event.preventDefault();
    this.saving.mutate({ network: this.privateNetwork() ? 'private' : 'public', local_domain: this.name() }, {
      onSuccess: () => toast(this.translations.translate('agents:network.saved')),
      onError: error => ApiError.from(error)?.status === HttpStatusCode.Conflict
        ? toast.error(this.translations.translate('agents:network.failed'), {
          description: this.translations.translate('agents:network.domainTaken'),
        })
        : this.failureToast.show('agents:network.failed', error),
    });
  }

  protected issue(): void {
    this.issuing.mutate(undefined, {
      onSuccess: () => toast(this.translations.translate('agents:certificate.issued')),
      onError: error => this.failureToast.show('agents:certificate.failed', error),
    });
  }
}
