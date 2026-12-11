import type { Signal } from '@angular/core';
import type { Api, Conforms } from '@core/http/api-schemas';
import type { BadgeVariant } from '@shared/ui/badge';

export type UpdateState = Api<'UpdateState'>;

export type ServerState = 'starting' | 'online' | 'offline';

export type PlatformState =
  '' | 'up_to_date' | 'not_reached' | 'downloading' | 'waiting_window' | 'waiting_agent' | 'applying' | 'blocked' | 'failed';

/** From `start_hour` included to `end_hour` excluded, wrapping past midnight when it ends earlier. */
export type UpdateWindow = Api<'UpdateWindowSchema'>;

/** When a server updates. An empty `timezone` is its system's; no `agent_window`, any hour the agent is running nothing. */
export type UpdateSchedule = Required<Api<'UpdateScheduleSchema'>>;

export type AgentPlatform = Omit<Required<Api<'AgentPlatformResponse'>>, 'state' | 'schedule'> & {
  state: PlatformState;
  schedule: UpdateSchedule | null;
};

export type Agent = Omit<Required<Api<'AgentResponse'>>, 'network' | 'platform' | 'update_schedule'> & {
  network: ServerNetworkInput['network'];
  platform: AgentPlatform;
  update_schedule: UpdateSchedule;
};

export type ReleaseNote = Omit<Required<Api<'ReleaseNoteResponse'>>, 'kind'> & { kind: 'agent' | 'images' };

export type Rollout = Omit<Required<Api<'RolloutResponse'>>, 'notes'> & { notes: ReleaseNote[] };

export type ServerCertificate = Api<'CertificateResponse'>;

export type AgentMetric = Api<'AgentMetricResponse'>;

export type ServerNetworkInput = Api<'ServerNetworkRequest'>;

export interface PlacementOptions {
  agents: Agent[];
}

/** A server's public status page; `slug` is empty while it is off. */
export type StatusPage = Api<'StatusPageResponse'>;

export type FreedSpace = Api<'FreeSpaceResponse'>;

export interface BadgeText {
  variant: BadgeVariant;
  label: string;
}

export type ServerTabId = 'overview' | 'updates' | 'storage' | 'alerts' | 'settings';

export interface UpdateStep {
  key: string;
  state: 'done' | 'now' | 'next';
  when: string;
  values?: Record<string, string | number>;
}

export interface UpdateAction {
  offered: Signal<boolean>;
  waiting: Signal<boolean>;
  start: () => void;
}

export interface AgentUpdateAction extends UpdateAction {
  rolledBack: Signal<boolean>;
  state: Signal<UpdateState>;
}

/** Fails to compile when the API stops sending a field the panel reads. */
const conformance: Conforms<PlacementOptions, Api<'PlacementOptionsResponse'>> = true;
void conformance;
