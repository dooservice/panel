
export const MINIMUM_DAYS = 2;

export const HISTORY_DAYS = 90;

export const TONES = ['#2A7F8A', '#C2703D', '#7C6BAF', '#4D7C2F', '#9A3412', '#525252'];

export const WORKER_TIERS = [1, 2, 4, 8] as const;

export const SLOW_STATEMENTS_SHOWN = 5;

export const LOAD_PERIODS = ['day', 'week', 'month', 'year'] as const;

/** Slower than this, a p95 is worth a look. */
export const SLOW_P95_MS = 1500;
