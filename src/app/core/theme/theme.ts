import { DOCUMENT } from '@angular/common';
import { Service, computed, inject, signal } from '@angular/core';
import { THEME_CHOICES, THEME_STORAGE_KEY } from './theme.constants';

export type ThemeChoice = (typeof THEME_CHOICES)[number];

/**
 * Light, dark or the system's: sets `color-scheme` on `<html>`, which the colours follow through
 * `light-dark()`, and the `dark` class that Tailwind's `dark:` utilities read.
 */
@Service()
export class Theme {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly darkQuery = matchMedia('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(this.darkQuery.matches);

  private readonly choiceState = signal<ThemeChoice>(this.stored());
  readonly choice = this.choiceState.asReadonly();
  readonly isDark = computed(() => {
    const choice = this.choice();
    return choice === 'dark' || (choice === 'system' && this.systemDark());
  });

  start(): void {
    this.apply();
    this.darkQuery.addEventListener('change', event => {
      this.systemDark.set(event.matches);
      this.apply();
    });
  }

  choose(choice: ThemeChoice): void {
    this.choiceState.set(choice);
    this.apply();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, choice);
    } catch {
      return;
    }
  }

  private apply(): void {
    const dark = this.isDark();
    this.root.style.colorScheme = dark ? 'dark' : 'light';
    this.root.classList.toggle('dark', dark);
  }

  private stored(): ThemeChoice {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      return THEME_CHOICES.find(choice => choice === stored) ?? 'system';
    } catch {
      return 'system';
    }
  }
}
