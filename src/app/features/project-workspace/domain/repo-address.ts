const NAME_CHARACTERS = new Set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.-');
const SSH_PREFIX = 'git@github.com:';
const SSH_SUFFIX = '.git';

export class RepoAddress {
  static ssh(fullName: string): string {
    return `${SSH_PREFIX}${fullName}${SSH_SUFFIX}`;
  }

  /** `owner/name` of a `git@github.com:owner/name.git` address, or '' when it is not one. */
  static fullNameOfSsh(address: string): string {
    if (!address.startsWith(SSH_PREFIX) || !address.endsWith(SSH_SUFFIX)) {
      return '';
    }
    return RepoAddress.fullName(address.slice(SSH_PREFIX.length, -SSH_SUFFIX.length));
  }

  /** The text itself when it reads `owner/name`, or ''. */
  static fullName(text: string): string {
    const parts = text.split('/');
    return parts.length === 2 && parts.every(part => RepoAddress.isNamePart(part)) ? text : '';
  }

  static withoutEdgeSlashes(path: string): string {
    let start = 0;
    let end = path.length;
    while (start < end && path[start] === '/') {
      start += 1;
    }
    while (end > start && path[end - 1] === '/') {
      end -= 1;
    }
    return path.slice(start, end);
  }

  private static isNamePart(part: string): boolean {
    return part !== '' && [...part].every(character => NAME_CHARACTERS.has(character));
  }
}
