import type { StoredConsole } from '../domain/console.model';
import { CONSOLE_STORAGE_PREFIX } from '../domain/constants';

export class ConsoleMemory {
  private readonly key: string;

  constructor(environmentId: string) {
    this.key = `${CONSOLE_STORAGE_PREFIX}${environmentId}`;
  }

  read(): StoredConsole | null {
    try {
      const raw = sessionStorage.getItem(this.key);
      return raw ? (JSON.parse(raw) as StoredConsole) : null;
    } catch {
      return null;
    }
  }

  write(session: StoredConsole): void {
    try {
      sessionStorage.setItem(this.key, JSON.stringify(session));
    } catch {
      return;
    }
  }

  clear(): void {
    try {
      sessionStorage.removeItem(this.key);
    } catch {
      return;
    }
  }
}
