export const GITHUB_KEY = ['github'] as const;

/** How long GitHub's answers stay fresh: they change only when the person acts on GitHub. */
export const GITHUB_STALE_MS = 60_000;

export const BRANCHES_STALE_MS = 30_000;

/** Stands for every owner in the repositories' query key. */
export const ALL_OWNERS = '__all__';

/** What the API adds to the panel's address when GitHub sends the person back. */
export const CONNECTED_PARAM = 'github_connected';

export const FAILED_PARAM = 'github_error';
