import { Service, signal } from '@angular/core';
import * as z from 'zod/mini';

const AppConfigSchema = z.object({
  apiUrl: z.url(),
  natsWsUrl: z.url(),
  releasesUrl: z.url(),
  mcpUrl: z.url(),
});

export type AppConfigValues = z.infer<typeof AppConfigSchema>;

/**
 * Where this installation's services live, read once at start from `config.json` beside the
 * app, so one build serves every installation.
 */
@Service()
export class AppConfig {
  private readonly values = signal<AppConfigValues | null>(null);

  async load(): Promise<void> {
    const response = await fetch('config.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`config.json could not be read: HTTP ${response.status}`);
    }
    this.values.set(AppConfigSchema.parse(await response.json()));
  }

  get apiUrl(): string {
    return this.current().apiUrl;
  }

  get natsWsUrl(): string {
    return this.current().natsWsUrl;
  }

  get releasesUrl(): string {
    return this.current().releasesUrl;
  }

  get mcpUrl(): string {
    return this.current().mcpUrl;
  }

  private current(): AppConfigValues {
    const values = this.values();
    if (values === null) {
      throw new Error('AppConfig was read before load() finished');
    }
    return values;
  }
}
