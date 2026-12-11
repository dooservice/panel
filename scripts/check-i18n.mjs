/**
 * Every text key written in the code, such as 'auth:signIn', exists in the English locales.
 *
 * A missing key is invisible to TypeScript and to the build: i18next shows the key itself, so
 * the screen reads `auth.signIn` and nothing fails. Keys built at run time (`projects:nav.${id}`)
 * and prefixes ending in a dot are not checked.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LOCALES = 'locales/en/panel';
const SOURCE = 'src/app';
const QUOTES = ["'", '"'];
const KEY_CHARACTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.';

class I18nCheck {
  constructor() {
    this.dictionaries = Object.fromEntries(
      readdirSync(LOCALES)
        .filter(name => name.endsWith('.json'))
        .map(name => [name.replace('.json', ''), JSON.parse(readFileSync(join(LOCALES, name), 'utf8'))]),
    );
  }

  /** As `file: key`. */
  missing() {
    const missing = [];
    for (const path of this.files(SOURCE)) {
      for (const key of this.keysIn(readFileSync(path, 'utf8'))) {
        if (!this.has(key)) {
          missing.push(`${path}: ${key}`);
        }
      }
    }
    return missing;
  }

  /** Quoted texts shaped like `namespace:key` whose namespace is one of the locales' files. */
  *keysIn(source) {
    for (const quote of QUOTES) {
      const pieces = source.split(quote);
      for (let index = 1; index < pieces.length; index += 2) {
        const [namespace, key, ...rest] = pieces[index].split(':');
        if (rest.length === 0 && key && !key.endsWith('.') && namespace in this.dictionaries && this.isKey(key)) {
          yield `${namespace}:${key}`;
        }
      }
    }
  }

  isKey(text) {
    return [...text].every(character => KEY_CHARACTERS.includes(character));
  }

  /** i18next reads `key_other` for plurals, so either shape counts as present. */
  has(fullKey) {
    const [namespace, key] = fullKey.split(':');
    let node = this.dictionaries[namespace];
    for (const part of key.split('.')) {
      if (node === null || typeof node !== 'object') {
        return false;
      }
      if (part in node) {
        node = node[part];
      } else if (`${part}_other` in node) {
        node = node[`${part}_other`];
      } else {
        return false;
      }
    }
    return true;
  }

  *files(directory) {
    for (const entry of readdirSync(directory)) {
      const path = join(directory, entry);
      if (statSync(path).isDirectory()) {
        yield* this.files(path);
      } else if (path.endsWith('.ts') || path.endsWith('.html')) {
        yield path;
      }
    }
  }
}

const missing = new I18nCheck().missing();
if (missing.length > 0) {
  console.error(`Text keys missing from ${LOCALES}:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log('Every text key exists.');
