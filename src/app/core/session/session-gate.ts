import { Service, inject } from '@angular/core';
import { RedirectCommand, Router } from '@angular/router';
import { ReturnTo } from './return-to';
import { Session } from './session';

@Service()
export class SessionGate {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly returnTo = inject(ReturnTo);

  async allowGuest(): Promise<true | RedirectCommand> {
    const user = await this.session.load();
    if (user?.second_factor === 'done') {
      return new RedirectCommand(this.router.parseUrl('/'));
    }
    return true;
  }

  /**
   * Everything behind sign-in. Someone who owes a second factor or is signed out is sent to do
   * that first, and comes back to `url` afterwards; a page remembered before signing in wins.
   */
  async allowMember(url: string): Promise<true | RedirectCommand> {
    const user = await this.session.load();
    if (user !== null && user.second_factor !== 'done') {
      return new RedirectCommand(this.router.parseUrl('/two-factor'), { state: { from: url } });
    }
    if (user === null) {
      return new RedirectCommand(this.router.parseUrl('/sign-in'), { state: { from: url } });
    }
    const remembered = this.returnTo.read();
    if (remembered !== null && remembered !== url) {
      return new RedirectCommand(this.router.parseUrl(remembered));
    }
    return true;
  }
}
