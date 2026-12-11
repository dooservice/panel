import type { ConnectedPosition } from '@angular/cdk/overlay';
import type { OrgRole } from '@core/session/session.model';

export const BUTTON_VARIANTS = {
  default: 'btn-primary',
  outline: 'btn-secondary',
  destructive: 'btn-red',
  ghost: 'btn-ghost',
} as const;

export const BADGE_VARIANTS = {
  default: 'bg-brand-orange-light text-brand-orange-dark ring-brand-orange/20',
  success: 'bg-brand-teal-light text-brand-teal ring-brand-teal/20',
  warning: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 ring-yellow-600/20',
  danger: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 ring-red-600/20',
  muted: 'bg-muted dark:bg-zinc-800 text-muted-foreground dark:text-zinc-400 ring-zinc-500/20',
} as const;

export const ROLE_BADGE_VARIANTS: Record<OrgRole, keyof typeof BADGE_VARIANTS> = {
  owner: 'default',
  admin: 'default',
  developer: 'success',
  viewer: 'muted',
};

export const STATUS_DOT_TONES = {
  good: 'bg-emerald-500 dark:bg-emerald-400',
  bad: 'bg-red-500 dark:bg-red-400',
  busy: 'bg-blue-500 dark:bg-blue-400',
  warn: 'bg-amber-500 dark:bg-amber-400',
  idle: 'bg-zinc-300 dark:bg-zinc-600',
} as const;

export const METER_WARN_PERCENT = 75;

export const METER_FULL_PERCENT = 90;

/** In pixels. */
export const OVERLAY_GAP = 4;

export const DROPDOWN_MENU_POSITIONS: Record<'start' | 'center' | 'end', ConnectedPosition[]> = {
  start: [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: OVERLAY_GAP },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -OVERLAY_GAP },
  ],
  center: [
    { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: OVERLAY_GAP },
    { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -OVERLAY_GAP },
  ],
  end: [
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: OVERLAY_GAP },
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -OVERLAY_GAP },
  ],
};
