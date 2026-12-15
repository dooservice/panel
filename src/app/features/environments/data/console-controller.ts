import type { FitAddon } from '@xterm/addon-fit';
import type { Terminal } from '@xterm/xterm';
import { ConsoleLinks } from '../domain/console-links';
import type { ConsoleEvent, ConsoleListeners, ConsoleOpened, ConsoleTool, StoredConsole } from '../domain/console.model';
import { OSC_ANNOUNCE, RENEW_AT_LEAST_EVERY_MS, RENEW_BEFORE_EXPIRY_MS, TERMINAL_OPTIONS } from '../domain/constants';
import { ConsoleChannel } from './console-channel';
import { ConsoleMemory } from './console-memory';
import type { Consoles } from './consoles';

/**
 * The terminal of one environment's console and the session behind it: opens, reattaches after a
 * reload, renews its credential before it expires, and closes it.
 */
export class ConsoleController {
  private terminal: Terminal | null = null;
  private fit: FitAddon | null = null;
  private observer: ResizeObserver | null = null;
  private channel: ConsoleChannel | null = null;
  private session: StoredConsole | null = null;
  private renewTimer: ReturnType<typeof setTimeout> | undefined;
  private disposed = false;
  private readonly memory: ConsoleMemory;

  constructor(
    private readonly projectId: string,
    private readonly environmentId: string,
    private readonly consoles: Consoles,
    private readonly listeners: ConsoleListeners,
  ) {
    this.memory = new ConsoleMemory(environmentId);
  }

  get sessionId(): string | null {
    return this.session?.sessionId ?? null;
  }

  /** Loads xterm on first use, so it stays out of every other page. */
  async mount(element: HTMLElement): Promise<void> {
    const [{ Terminal }, { FitAddon }, { WebLinksAddon }] = await Promise.all([
      import('@xterm/xterm'), import('@xterm/addon-fit'), import('@xterm/addon-web-links'),
    ]);
    if (this.disposed) {
      return;
    }
    const terminal = new Terminal({
      ...TERMINAL_OPTIONS,
      linkHandler: { activate: (_event, uri) => ConsoleLinks.openTerminalLink(uri) },
    });
    const fit = new FitAddon();
    terminal.loadAddon(fit);
    terminal.loadAddon(new WebLinksAddon((_event, uri) => ConsoleLinks.openTerminalLink(uri)));
    terminal.parser.registerOscHandler(OSC_ANNOUNCE, payload => {
      const url = ConsoleLinks.loginFromAnnouncement(payload);
      if (url && this.firstAnnouncement(url)) {
        this.listeners.onLogin(url);
      }
      return true;
    });
    terminal.open(element);
    fit.fit();
    terminal.onData(data => this.channel?.write(data));

    this.observer = new ResizeObserver(() => {
      fit.fit();
      this.channel?.resize(terminal.cols, terminal.rows);
    });
    this.observer.observe(element);
    this.terminal = terminal;
    this.fit = fit;
  }

  size(): { cols: number; rows: number } {
    return { cols: this.terminal?.cols ?? 80, rows: this.terminal?.rows ?? 24 };
  }

  async reattach(): Promise<void> {
    const stored = this.memory.read();
    if (!stored) {
      return;
    }
    try {
      const opened = await this.consoles.renew(this.projectId, this.environmentId, stored.sessionId);
      await this.connect(opened, stored.tool ?? 'shell');
    } catch {
      this.forget();
    }
  }

  async connect(opened: ConsoleOpened, tool: ConsoleTool): Promise<void> {
    await this.channel?.detach();
    this.terminal?.reset();
    const previous = this.memory.read();
    const logins = previous?.sessionId === opened.session_id ? previous.logins : undefined;
    this.session = { sessionId: opened.session_id, agentId: opened.agent_id, tool, logins };
    this.memory.write(this.session);
    this.listeners.onPhase('opening');

    this.channel = new ConsoleChannel(this.consoles.targetOf(opened), opened.nats_creds, {
      onOutput: (data, drawn) => this.terminal?.write(data, drawn),
      onEvent: event => this.handle(event),
      onLost: () => this.listeners.onPhase('lost'),
    });
    this.scheduleRenewal(opened.expires_at);
    try {
      await this.channel.open();
    } catch {
      this.listeners.onPhase('lost');
    }
  }

  async end(): Promise<void> {
    const session = this.session;
    await this.channel?.close();
    this.channel = null;
    this.forget();
    if (session) {
      await this.consoles.close(this.projectId, this.environmentId, session.sessionId).catch(() => undefined);
    }
    this.listeners.onPhase('ended', 'closed');
  }

  /** Leaves the session running on the server, for the next visit to reattach. */
  dispose(): void {
    this.disposed = true;
    clearTimeout(this.renewTimer);
    this.observer?.disconnect();
    void this.channel?.detach();
    this.terminal?.dispose();
    this.terminal = null;
    this.fit = null;
    this.observer = null;
    this.channel = null;
  }

  private handle(event: ConsoleEvent): void {
    switch (event.type) {
      case 'ready':
        this.listeners.onPhase('live');
        this.fit?.fit();
        if (this.terminal) {
          this.channel?.resize(this.terminal.cols, this.terminal.rows);
        }
        this.terminal?.focus();
        return;
      case 'reset':
        this.terminal?.reset();
        return;
      case 'error':
        this.listeners.onPhase('ended', 'failed');
        return;
      case 'exit':
        this.forget();
        this.listeners.onPhase('ended', event.reason ?? 'exited');
    }
  }

  private scheduleRenewal(expiresAt: number): void {
    clearTimeout(this.renewTimer);
    const delay = Math.max(expiresAt * 1000 - Date.now() - RENEW_BEFORE_EXPIRY_MS, RENEW_AT_LEAST_EVERY_MS);
    this.renewTimer = setTimeout(() => void this.renew(), delay);
  }

  private async renew(): Promise<void> {
    const session = this.session;
    if (!session || !this.channel) {
      return;
    }
    try {
      const opened = await this.consoles.renew(this.projectId, this.environmentId, session.sessionId);
      this.channel.renew(opened.nats_creds);
      this.scheduleRenewal(opened.expires_at);
    } catch {
      this.forget();
    }
  }

  /** Whether this sign-in page is new to the session: each is offered once, even across reloads. */
  private firstAnnouncement(url: string): boolean {
    const session = this.session;
    if (!session) {
      return true;
    }
    const logins = session.logins ?? [];
    if (logins.includes(url)) {
      return false;
    }
    session.logins = [...logins, url];
    this.memory.write(session);
    return true;
  }

  private forget(): void {
    this.session = null;
    this.memory.clear();
  }
}
