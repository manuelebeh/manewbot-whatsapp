import fs from 'fs';
import path from 'path';
import simpleGit from 'simple-git';
import config from '../../set.js';
import { updateEnvFile, writeConfigEnv } from '../../lib/manage_env.js';
import { formatConfigValue } from '../../lib/config-display.js';
import { isAllowedEnvKey } from '../../lib/env-keys.js';

const git = simpleGit();
const ENV_FILE = path.join(process.cwd(), '.env');
const CONFIG_ENV_FILE = path.join(process.cwd(), 'config_env.json');

function formatDateGMTFr(dateInput) {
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
