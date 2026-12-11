import type { TierLook } from './resources.model';

export const MINIMUM_DAYS = 2;

export const HISTORY_DAYS = 90;

export const TONES = ['#2A7F8A', '#C2703D', '#7C6BAF', '#4D7C2F', '#9A3412', '#525252'];

export const WORKER_TIERS = [1, 2, 4, 8] as const;

export const SLOW_STATEMENTS_SHOWN = 5;

export const TIER_LOOKS: Record<TierLook, string> = {
  blocked: 'cursor-not-allowed border-border bg-muted text-muted-foreground/60 dark:border-zinc-800 dark:bg-zinc-900',
  active: 'border-brand-teal bg-brand-teal-light text-brand-teal',
  idle: 'border-border bg-card text-muted-foreground hover:border-zinc-300 hover:text-foreground dark:border-zinc-700 dark:bg-zinc-800',
};
