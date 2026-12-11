const DNS_LABEL_CHARACTERS = new Set('abcdefghijklmnopqrstuvwxyz0123456789-');

export class TextRules {
  static isDnsLabel(value: string): boolean {
    const onlyAllowed = [...value].every(character => DNS_LABEL_CHARACTERS.has(character));
    return onlyAllowed && !value.startsWith('-') && !value.endsWith('-');
  }

  static isDomain(value: string): boolean {
    const labels = value.split('.');
    const topLevel = labels.at(-1) ?? '';
    return labels.length > 1 && labels.every(label => label !== '' && TextRules.isDnsLabel(label)) && TextRules.isLetters(topLevel);
  }

  /** Letters of any alphabet and spaces. */
  static isLetters(value: string): boolean {
    return [...value.replaceAll(' ', '')].every(character => character.toLowerCase() !== character.toUpperCase());
  }
}
