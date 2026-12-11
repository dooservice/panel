import type { Api, Conforms } from '@core/http/api-schemas';

export type LeftoverKind =
  | 'container' | 'volume' | 'database' | 'role' | 'pooler' | 'folder' | 'image' | 'certificate' | 'record' | 'hostname';

export type Leftover = Omit<Api<'RemovedSchema'>, 'kind'> & { kind: LeftoverKind };

export type CollectorRun = Omit<Api<'CollectorRunSchema'>, 'removed'> & { removed: Leftover[] };

export type CollectorRuns = Omit<Api<'CollectorRunsResponse'>, 'runs'> & { runs: CollectorRun[] };

/** A run asked for now; none when another one was already running. */
export interface CleanResult {
  run: CollectorRun | null;
}

export interface LeftoverCount {
  kind: LeftoverKind;
  count: number;
}

/** Fails to compile when the API stops sending a field the panel reads. */
const conformance: Conforms<CleanResult, Api<'CollectorRunResponse'>> = true;
void conformance;
