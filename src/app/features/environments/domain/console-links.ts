import type { ConsoleAnnouncement } from './console.model';
import { LOGIN_HOSTS } from './constants';

/** Opens what the terminal shows: links only over https, sign-in pages only from known providers. */
export class ConsoleLinks {
  static loginFromAnnouncement(payload: string): string | null {
    let announcement: ConsoleAnnouncement;
    try {
      announcement = JSON.parse(atob(payload)) as ConsoleAnnouncement;
    } catch {
      return null;
    }
    if (announcement.action !== 'open_url' || typeof announcement.url !== 'string') {
      return null;
    }
    const url = ConsoleLinks.https(announcement.url);
    return url && LOGIN_HOSTS.has(url.hostname) ? url.href : null;
  }

  static openTerminalLink(candidate: string): void {
    const url = ConsoleLinks.https(candidate);
    if (url) {
      window.open(url.href, '_blank', 'noopener,noreferrer');
    }
  }

  /**
   * Must run right after the keystroke, while the browser still allows a new tab. Returns false when
   * blocked.
   */
  static openLogin(url: string): boolean {
    const opened = window.open(url, '_blank');
    if (!opened) {
      return false;
    }
    opened.opener = null;
    return true;
  }

  private static https(candidate: string): URL | null {
    const url = URL.canParse(candidate) ? new URL(candidate) : null;
    return url?.protocol === 'https:' ? url : null;
  }
}
