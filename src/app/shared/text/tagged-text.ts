import type { TextPart } from './text-part.model';

/** Splits a text such as `Accept the <terms>terms</terms>` into plain parts and link parts. */
export class TaggedText {
  static split(text: string, urls: Record<string, string>): TextPart[] {
    const parts: TextPart[] = [];
    let rest = text;
    let tag = TaggedText.firstTag(rest, Object.keys(urls));
    while (tag !== null) {
      const open = `<${tag}>`;
      const close = `</${tag}>`;
      const start = rest.indexOf(open);
      const end = rest.indexOf(close, start);
      parts.push({ text: rest.slice(0, start), url: null });
      parts.push({ text: rest.slice(start + open.length, end), url: urls[tag] });
      rest = rest.slice(end + close.length);
      tag = TaggedText.firstTag(rest, Object.keys(urls));
    }
    parts.push({ text: rest, url: null });
    return parts.filter(part => part.text !== '');
  }

  /** The tag, among `tags`, that opens first in `text` and is closed after it. */
  private static firstTag(text: string, tags: string[]): string | null {
    const found = tags
      .map(tag => ({ tag, start: text.indexOf(`<${tag}>`) }))
      .filter(({ tag, start }) => start >= 0 && text.indexOf(`</${tag}>`, start) >= 0)
      .sort((first, second) => first.start - second.start);
    return found[0]?.tag ?? null;
  }
}
