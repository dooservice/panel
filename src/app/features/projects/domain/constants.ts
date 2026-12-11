import type { ProjectTabLink } from './project.model';

export const PROJECTS_STALE_MS = 60_000;

export const NAME_CHECK_STALE_MS = 10_000;

export const NAME_CHECK_DELAY_MS = 400;

export const NAME_CHECK_MIN_LENGTH = 3;

export const PROJECT_TABS: ProjectTabLink[] = [
  { id: 'environments', path: '', icon: 'lucideLayoutGrid' },
  { id: 'resources', path: '/resources', icon: 'lucideGauge' },
  { id: 'alerts', path: '/alerts', icon: 'lucideTriangleAlert' },
];
