import fs from 'fs';
import path from 'path';

const AUTH_ROOT = path.join(import.meta.dirname, '../auth');

function localAuthExists(folderName: string) {
  return fs.existsSync(path.join(AUTH_ROOT, folderName, 'creds.json'));
}

function ensureAuthDir(folderName: string) {
  const dir = path.join(AUTH_ROOT, folderName);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function listLocalAuthFolders() {
  if (!fs.existsSync(AUTH_ROOT)) return [];
  return fs
    .readdirSync(AUTH_ROOT, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        fs.existsSync(path.join(AUTH_ROOT, entry.name, 'creds.json'))
    )
    .map((entry) => entry.name);
}

export {
  AUTH_ROOT,
  localAuthExists,
  ensureAuthDir,
  listLocalAuthFolders,
};
