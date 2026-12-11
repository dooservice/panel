import { HttpStatusCode } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { QueryClient, type InvalidateQueryFilters } from '@tanstack/angular-query';
import type { NatsConnection, Subscription } from '@nats-io/nats-core';
import { AppConfig } from '../config/app-config';
import { ApiClient } from '../http/api-client';
import { ApiError } from '../http/api-error';
import type { LiveCredentials } from '../session/session.model';
import { NoticeRefresh } from './notice-refresh';
import { POLL_WHILE_LIVE_MS, RECONNECT_MAX_WAIT_MS, RENEW_BEFORE_EXPIRY_MS } from './live.constants';

/**
 * Listens to the active organization's notices over NATS and refreshes the queries each one
 * makes stale. NATS' own reconnect is off: it would retry with a credential that may have
 * expired, so this class reconnects itself with a fresh one.
 */
@Service()
export class LiveFeed {
  private readonly api = inject(ApiClient);
  private readonly config = inject(AppConfig);
  private readonly queryClient = inject(QueryClient);

  private readonly flowingState = signal(false);
  readonly flowing = this.flowingState.asReadonly();

  private connection: NatsConnection | null = null;
  private subscription: Subscription | null = null;
  private credentials: LiveCredentials | null = null;
  private orgId: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private attempt = 0;
  private failures = 0;
  private running = false;
  private connectedBefore = false;

  /** How often a screen should poll: rarely while notices flow, `ms` when they do not. */
  pollEvery(ms: number): number {
    return this.flowing() ? POLL_WHILE_LIVE_MS : ms;
  }

  start(credentials: LiveCredentials | null): void {
    this.running = true;
    this.credentials = credentials;
    void this.connect();
  }

  stop(): void {
    this.running = false;
    this.attempt += 1;
    clearTimeout(this.timer);
    this.subscription = null;
    void this.connection?.close();
    this.connection = null;
    this.flowingState.set(false);
  }

  follow(orgId: string | null): void {
    if (orgId === this.orgId) {
      return;
    }
    this.orgId = orgId;
    if (!this.running || this.connection === null) {
      return;
    }
    if (this.isUsable(this.credentials)) {
      this.subscribe();
    } else {
      this.reconnectWithNewCredentials();
    }
  }

  private isUsable(credentials: LiveCredentials | null): credentials is LiveCredentials {
    if (credentials === null) {
      return false;
    }
    const expiresSoon = credentials.expires_at * 1000 - Date.now() < RENEW_BEFORE_EXPIRY_MS;
    if (expiresSoon) {
      return false;
    }
    return this.orgId === null || credentials.subjects.includes(this.subjectOf(this.orgId));
  }

  private reconnectWithNewCredentials(): void {
    this.credentials = null;
    void this.connect();
  }

  private async connect(): Promise<void> {
    this.attempt += 1;
    const attempt = this.attempt;
    clearTimeout(this.timer);
    try {
      const credentials = this.isUsable(this.credentials)
        ? this.credentials
        : await this.api.post<LiveCredentials>('/me/live');
      const { wsconnect, credsAuthenticator } = await import('@nats-io/nats-core');
      if (attempt !== this.attempt) {
        return;
      }
      const connection = await wsconnect({
        servers: credentials.nats_ws_url || this.config.natsWsUrl,
        authenticator: credsAuthenticator(new TextEncoder().encode(credentials.nats_creds)),
        reconnect: false,
      });
      if (attempt !== this.attempt) {
        void connection.close();
        return;
      }
      this.connected(connection, credentials, attempt);
    } catch (error) {
      if (attempt !== this.attempt) {
        return;
      }
      if (ApiError.from(error)?.status === HttpStatusCode.NotFound) {
        this.stop();
        return;
      }
      this.lost(attempt);
    }
  }

  private connected(connection: NatsConnection, credentials: LiveCredentials, attempt: number): void {
    const previous = this.connection;
    this.credentials = credentials;
    this.connection = connection;
    this.subscribe();
    void previous?.close();

    const recovered = this.connectedBefore && !this.flowing();
    this.connectedBefore = true;
    this.flowingState.set(true);
    this.failures = 0;
    if (recovered) {
      void this.queryClient.invalidateQueries(NoticeRefresh.resync);
    }

    const renewIn = credentials.expires_at * 1000 - Date.now() - RENEW_BEFORE_EXPIRY_MS;
    this.timer = setTimeout(() => this.reconnectWithNewCredentials(), Math.max(renewIn, RENEW_BEFORE_EXPIRY_MS));
    void connection.closed().then(() => {
      if (this.connection === connection) {
        this.lost(attempt);
      }
    });
  }

  /** The connection dropped: refresh everything once, then retry with a growing, jittered wait. */
  private lost(attempt: number): void {
    if (!this.running || attempt !== this.attempt) {
      return;
    }
    void this.connection?.close();
    this.connection = null;
    this.subscription = null;
    this.credentials = null;
    if (this.flowing()) {
      this.flowingState.set(false);
      void this.queryClient.invalidateQueries(NoticeRefresh.resync);
    }
    this.failures += 1;
    const backoff = Math.min(RECONNECT_MAX_WAIT_MS, 1000 * 2 ** this.failures);
    const jittered = backoff * (0.5 + Math.random() / 2);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.connect(), jittered);
  }

  private subscribe(): void {
    this.subscription?.unsubscribe();
    this.subscription = null;
    const orgId = this.orgId;
    if (this.connection === null || orgId === null || !this.credentials?.subjects.includes(this.subjectOf(orgId))) {
      return;
    }
    const prefix = `ui.${orgId}.`;
    const decoder = new TextDecoder();
    this.subscription = this.connection.subscribe(this.subjectOf(orgId), {
      callback: (error, message) => {
        if (error || !message.subject.startsWith(prefix)) {
          return;
        }
        let body: Record<string, unknown>;
        try {
          body = JSON.parse(decoder.decode(message.data)) as Record<string, unknown>;
        } catch {
          return;
        }
        const notice = { orgId, kind: message.subject.slice(prefix.length), body };
        this.refresh(NoticeRefresh.filtersFor(notice));
      },
    });
  }

  private refresh(filters: InvalidateQueryFilters[]): void {
    for (const filter of filters) {
      void this.queryClient.invalidateQueries(filter);
    }
  }

  private subjectOf(orgId: string): string {
    return `ui.${orgId}.>`;
  }
}
