import fs from 'fs';
import path from 'path';
import { simpleGit } from 'simple-git';
import config from '../../set.ts';
import { updateEnvFile, writeConfigEnv } from '../../lib/manage_env.ts';
import { formatConfigValue } from '../../lib/config-display.ts';
import { isAllowedEnvKey } from '../../lib/env-keys.ts';

const git = simpleGit();
const ENV_FILE = path.join(process.cwd(), '.env');
const CONFIG_ENV_FILE = path.join(process.cwd(), 'config_env.json');

function formatDateGMTFr(dateInput: string | number | Date) {
  const date = new Date(dateInput);
  return (
    date.toLocaleString('fr-FR', {
      timeZone: 'UTC',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' GMT'
  );
}

export {
  config,
  updateEnvFile,
  fs,
  path,
  git,
  ENV_FILE,
  CONFIG_ENV_FILE,
  formatConfigValue,
  formatDateGMTFr,
  isAllowedEnvKey,
  writeConfigEnv,
};
