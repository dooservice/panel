/**
 * Writes `public/config.json` from the environment when the installation has none, so a hosted
 * build (Cloudflare Workers Builds) gets its addresses from its build variables. A config.json
 * already in place is left alone. A missing variable stops the build, so nothing half-configured
 * is published.
 */
import { existsSync, writeFileSync } from 'node:fs';

const TARGET = 'public/config.json';
const VARIABLES = {
  apiUrl: 'API_URL',
  natsWsUrl: 'NATS_WS_URL',
  releasesUrl: 'RELEASES_URL',
  mcpUrl: 'MCP_URL',
};

class ConfigWriter {
  write() {
    if (existsSync(TARGET)) {
      console.log(`${TARGET} already exists; left as it is.`);
      return;
    }
    const missing = Object.values(VARIABLES).filter(name => !process.env[name]);
    if (missing.length > 0) {
      console.error(`No ${TARGET} and these build variables are missing: ${missing.join(', ')}`);
      process.exit(1);
    }
    const config = Object.fromEntries(Object.entries(VARIABLES).map(([key, name]) => [key, process.env[name]]));
    writeFileSync(TARGET, `${JSON.stringify(config, null, 2)}\n`);
    console.log(`${TARGET} written from the build variables.`);
  }
}

new ConfigWriter().write();
