const NAME_CHARACTERS = new Set('abcdefghijklmnopqrstuvwxyz0123456789');

/** What the project name field keeps of what is typed: lower case, each run of spaces a hyphen. */
export class ProjectNameText {
  static normalize(typed: string): string {
    let result = '';
    let previousBlank = false;
    for (const character of typed.toLowerCase()) {
      const blank = character.trim() === '';
      if (!blank) {
        result += character;
      } else if (!previousBlank) {
        result += '-';
      }
      previousBlank = blank;
    }
    return result;
  }

  /** Lower-case letters and digits in groups joined by single hyphens. */
  static isWellFormed(name: string): boolean {
    return name.split('-').every(group => group !== '' && [...group].every(character => NAME_CHARACTERS.has(character)));
  }
}
