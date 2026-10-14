import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Host-injected variables win; local backend settings precede root Neon env.
if (process.env.PICKME_LOAD_LOCAL_ENV !== 'false') {
  dotenv.config({ path: process.env.DOTENV_CONFIG_PATH || fileURLToPath(new URL('../../.env', import.meta.url)) });
  dotenv.config({ path: fileURLToPath(new URL('../../../.env.local', import.meta.url)) });
  dotenv.config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });
}
