/**
 * Joins each language's panel texts, `locales/<language>/panel/<namespace>.json`, into one
 * `.locales/<language>/panel.json` keyed by namespace, so the panel reads one file per language.
 * Every file present is joined, so a build that copies more namespaces in gets them too.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const SOURCE = 'locales';
const TARGET = '.locales';
const PANEL = 'panel';
const EXTENSION = '.json';

class LocaleBundle {
  write() {
    rmSync(TARGET, { recursive: true, force: true });
    for (const language of this.languages()) {
      const directory = join(SOURCE, language, PANEL);
      const texts = Object.fromEntries(
        readdirSync(directory)
          .filter(name => name.endsWith(EXTENSION))
          .sort()
          .map(name => [basename(name, EXTENSION), JSON.parse(readFileSync(join(directory, name), 'utf8'))]),
      );
      mkdirSync(join(TARGET, language), { recursive: true });
      writeFileSync(join(TARGET, language, `${PANEL}${EXTENSION}`), JSON.stringify(texts));
    }
  }

  languages() {
    return readdirSync(SOURCE, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && existsSync(join(SOURCE, entry.name, PANEL)))
      .map(entry => entry.name);
  }
}

new LocaleBundle().write();
