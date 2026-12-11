import { APP_CODE_LENGTH, RECOVERY_CODE_MIN_LENGTH, SECRET_GROUP_SIZE } from './constants';

export class SecondFactorCode {
  /** An app's six digits, or a recovery code. */
  static isSendable(code: string): boolean {
    return code.length === APP_CODE_LENGTH || code.length >= RECOVERY_CODE_MIN_LENGTH;
  }

  static isComplete(code: string): boolean {
    return code.length === APP_CODE_LENGTH;
  }

  /** `JBSWY3DPEHPK3PXP` as `JBSW Y3DP EHPK 3PXP`. */
  static grouped(secret: string): string {
    const groups: string[] = [];
    for (let start = 0; start < secret.length; start += SECRET_GROUP_SIZE) {
      groups.push(secret.slice(start, start + SECRET_GROUP_SIZE));
    }
    return groups.join(' ');
  }
}
