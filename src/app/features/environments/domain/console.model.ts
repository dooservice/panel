import type { Api } from '@core/http/api-schemas';

/** `expires_at` is in seconds since the epoch. */
export type ConsoleOpened = Api<'ConsoleOpenedResponse'>;

export type ConsoleTool = Api<'ConsoleTool'>;

export type ConsoleOpenRequest = Api<'OpenConsoleRequest'>;

export type PublishedPullRequest = Api<'ConsolePullRequestResponse'>;

export type ConsolePolicy = Api<'ConsolePolicySchema'>;

/** The copy of production taken when a production console opens. */
export type ConsoleBackup = Omit<Api<'ConsoleBackupResponse'>, 'state'> & { state: 'backing_up' | 'active' | 'failed' | 'ended' };

export type ConsolePhase = 'idle' | 'opening' | 'live' | 'ended' | 'lost';

type ConsoleEndReason = 'closed' | 'exited' | 'abandoned' | 'idle' | 'expired' | 'failed' | 'agent_stopped';

export interface ConsoleEvent {
  type: 'ready' | 'reset' | 'exit' | 'error';
  cols?: number;
  rows?: number;
  offset?: number;
  reason?: ConsoleEndReason;
  exit_code?: number | null;
  message?: string;
}

export interface ConsoleTarget {
  agentId: string;
  sessionId: string;
  url: string;
}

export interface ConsoleChannelHandlers {
  onOutput: (data: Uint8Array, drawn: () => void) => void;
  onEvent: (event: ConsoleEvent) => void;
  onLost: () => void;
}

export interface ConsoleListeners {
  onPhase: (phase: ConsolePhase, reason?: string) => void;
  onLogin: (url: string) => void;
}

/** A console session remembered in this tab, so a reload reattaches to it. */
export interface StoredConsole {
  sessionId: string;
  agentId: string;
  tool: ConsoleTool;
  logins?: string[];
}

export interface ConsoleAnnouncement {
  action?: string;
  url?: string;
}

/** A text key of `environments` and its values. */
export interface ConsoleNotice {
  key: string;
  values?: Record<string, string>;
}
