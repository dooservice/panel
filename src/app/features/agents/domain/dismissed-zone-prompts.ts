import { DISMISSED_ZONE_PROMPTS } from './constants';

/** A browser without storage asks again. */
export class DismissedZonePrompts {
  static includes(agentPk: string): boolean {
    return DismissedZonePrompts.all().includes(agentPk);
  }

  static remember(agentPk: string): void {
    try {
      localStorage.setItem(DISMISSED_ZONE_PROMPTS, JSON.stringify([...DismissedZonePrompts.all(), agentPk]));
    } catch {
      return;
    }
  }

  private static all(): string[] {
    try {
      return JSON.parse(localStorage.getItem(DISMISSED_ZONE_PROMPTS) ?? '[]') as string[];
    } catch {
      return [];
    }
  }
}
