import { Service } from '@angular/core';

const RETURN_TO_KEY = 'dooservice.return-to';

/**
 * A page to go back to once signed in, such as an invitation link opened while signed out.
 * Kept for this tab only; a browser that refuses storage simply forgets it.
 */
@Service()
export class ReturnTo {
  remember(path: string): void {
    try {
      sessionStorage.setItem(RETURN_TO_KEY, path);
    } catch {
      return;
    }
  }

  read(): string | null {
    try {
      return sessionStorage.getItem(RETURN_TO_KEY);
    } catch {
      return null;
    }
  }

  forget(): void {
    try {
      sessionStorage.removeItem(RETURN_TO_KEY);
    } catch {
      return;
    }
  }
}
