import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

import { child as createChild } from './logger.ts';

type PackageManifest = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
type Dependency = { name: string; version: string };

const logger = createChild('deps');

const ROOT = path.join(import.meta.dirname, '..');
const MAX_AUTO_INSTALL = 8;
const LINKED_SPEC_RE = /^(file:|git\+|git:|link:|workspace:|http:|https:)/i;

function isLinkedSpec(version: string) {
  return typeof version === 'string' && LINKED_SPEC_RE.test(version.trim());
}

/** Runtime dependencies from package.json that are not present in node_modules. */
function listMissingRuntimeDeps(pkg?: PackageManifest) {
  const manifest = pkg || JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const missing = [];

  for (const [name, version] of Object.entries(manifest.dependencies || {})) {
    if (!fs.existsSync(path.join(ROOT, 'node_modules', name, 'package.json'))) {
      missing.push({ name, version: String(version || '') });
    }
  }

  return missing;
}

function toNpmPackageArgs(entries: Dependency[]) {
  return entries.map(({ name, version }: Dependency) => {
    if (isLinkedSpec(version)) {
      return name;
    }
    const spec = version.trim();
    return spec ? name + '@' + spec : name;
  });
}

function shouldAutoInstall() {
  if (process.env.AUTO_INSTALL_MISSING_DEPS === 'false') {
    return false;
  }
  if (process.env.AUTO_INSTALL_MISSING_DEPS === 'true') {
    return true;
  }
  return process.env.NODE_ENV !== 'production';
}

/**
 * Install missing runtime deps (self-host dev only by default).
 * Uses spawn argv (no shell), --no-save, batch limit, dependencies only.
 */
async function installMissingDependencies(options: { maxInstall?: number; packageJson?: PackageManifest } = {}) {
  const maxInstall = options.maxInstall ?? MAX_AUTO_INSTALL;
  const missing = listMissingRuntimeDeps(options.packageJson);

  if (!missing.length) {
    return { installed: [], skipped: [], warned: false, failed: false };
  }

  const names = missing.map((entry) => entry.name);

  if (!shouldAutoInstall()) {
    logger.warn({ paquets: names }, 'Dépendances manquantes, installation auto désactivée : lancez npm ci');
    return { installed: [], skipped: names, warned: true, failed: false };
  }

  const batch = missing.slice(0, maxInstall);
  const deferred = missing.slice(maxInstall);
  const npmPackages = toNpmPackageArgs(batch);

  logger.info({ paquets: npmPackages }, 'Installation des dépendances manquantes');

  if (deferred.length) {
    logger.warn(
      { paquets: deferred.map((entry) => entry.name), limite: maxInstall },
      'Paquets non installés : lancez npm ci'
    );
  }

  const result = spawnSync(
    'npm',
    ['install', '--no-save', '--prefer-offline', ...npmPackages],
    { cwd: ROOT, stdio: 'inherit', env: process.env }
  );

  if (result.status !== 0) {
    logger.error({ code: result.status }, 'Installation npm en échec : lancez npm ci');
    return {
      installed: [],
      skipped: names,
      warned: true,
      failed: true,
    };
  }

  logger.info('Dépendances installées');
  return {
    installed: batch.map((entry) => entry.name),
    skipped: deferred.map((entry) => entry.name),
    warned: deferred.length > 0,
    failed: false,
  };
}

export {
  ROOT,
  MAX_AUTO_INSTALL,
  isLinkedSpec,
  listMissingRuntimeDeps,
  shouldAutoInstall,
  toNpmPackageArgs,
  installMissingDependencies,
};
