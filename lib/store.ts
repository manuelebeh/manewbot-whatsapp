import { child as createChild } from './logger.ts';
import fs from 'fs';
import path from 'path';

const logger = createChild('store');

const storeFilePath = path.resolve(import.meta.dirname, 'store_msg.json');
const MAX_STORE_SIZE_MB = 5;
const FLUSH_DELAY_MS = 2000;

const cache = new Map();
let loaded = false;
let dirty = false;
let flushTimer: NodeJS.Timeout | null = null;

function checkAndResetStore() {
  try {
    const stats = fs.statSync(storeFilePath);
    const sizeMb = stats.size / 1048576;
    if (sizeMb > MAX_STORE_SIZE_MB) {
      logger.warn(`Le fichier store_msg.json dépasse ${MAX_STORE_SIZE_MB} Mo. Réinitialisation...`);
      cache.clear();
      fs.writeFileSync(storeFilePath, JSON.stringify({}));
      dirty = false;
    }
  } catch {
    // Fichier absent ou illisible.
  }
}

function loadFromDisk() {
  if (loaded) return;
  loaded = true;
  try {
    if (!fs.existsSync(storeFilePath)) {
      fs.writeFileSync(storeFilePath, JSON.stringify({}));
      return;
    }
    const data = JSON.parse(fs.readFileSync(storeFilePath, 'utf8'));
    for (const [id, msg] of Object.entries(data)) {
      cache.set(id, msg);
    }
    checkAndResetStore();
  } catch (err) {
    logger.error({ err }, 'Erreur chargement store_msg.json');
  }
}

function flushToDisk() {
  if (!dirty) return;
  try {
    const obj = Object.fromEntries(cache);
    fs.writeFileSync(storeFilePath, JSON.stringify(obj, null, 2));
    dirty = false;
    checkAndResetStore();
  } catch (err) {
    logger.error({ err }, 'Erreur écriture store_msg.json');
  }
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushToDisk();
  }, FLUSH_DELAY_MS);
}

function getMessage(messageId: string) {
  loadFromDisk();
  return cache.get(messageId) || null;
}

function addMessage(messageId: string, messageData: unknown) {
  loadFromDisk();
  cache.set(messageId, messageData);
  dirty = true;
  scheduleFlush();
}

process.on('beforeExit', () => {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  flushToDisk();
});

export {
  getMessage,
  addMessage,
};
