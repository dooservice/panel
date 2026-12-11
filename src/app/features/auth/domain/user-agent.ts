import { BROWSER_MARKS, SYSTEM_MARKS } from './constants';

export class UserAgent {
  /** Such as `Chrome · macOS`; null when nothing in it is recognised. */
  static describe(agent: string | null): string | null {
    if (!agent) {
      return null;
    }
    const browser = BROWSER_MARKS.find(([mark]) => agent.includes(mark))?.[1];
    const system = SYSTEM_MARKS.find(([mark]) => agent.includes(mark))?.[1];
    const parts = [browser, system].filter(part => part !== undefined);
    return parts.length ? parts.join(' · ') : null;
  }
}
