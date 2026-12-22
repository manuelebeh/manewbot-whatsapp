// @ts-check
'use strict';

const ON_VALUES = new Set(['oui', 'yes', 'true', '1', 'on']);
const OFF_VALUES = new Set(['non', 'no', 'false', '0', 'off']);

/**
 * @param {unknown} value
 * @returns {boolean | null} null = non défini dans l'env
 */
function parseEnvToggle(value) {
  if (value == null || String(value).trim() === '') return null;
  const normalized = String(value).trim().toLowerCase();
  if (ON_VALUES.has(normalized)) return true;
  if (OFF_VALUES.has(normalized)) return false;
  return null;
}

/**
 * @param {boolean} enabled
 * @param {boolean | null} [envOverride]
 */
function formatFeatureState(enabled, envOverride) {
  const state = enabled ? 'activé' : 'désactivé';
  if (envOverride === true) return state + ' (forcé par .env)';
  if (envOverride === false) return state + ' (bloqué par .env)';
  return state + ' (base de données)';
}

/**
 * Réaction emoji sur le message lors de l'exécution d'une commande (défaut : activé).
 *
 * @param {{ COMMAND_REACT?: string }} envConfig
 */
function resolveCommandReactEnabled(envConfig) {
  const fromEnv = parseEnvToggle(envConfig.COMMAND_REACT);
  if (fromEnv !== null) return fromEnv;
  return true;
}

/** @param {{ COMMAND_REACT?: string }} envConfig */
function getCommandReactEnvOverride(envConfig) {
  return parseEnvToggle(envConfig.COMMAND_REACT);
}

module.exports = {
  parseEnvToggle,
  formatFeatureState,
  resolveCommandReactEnabled,
  getCommandReactEnvOverride,
};
