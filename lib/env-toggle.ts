const ON_VALUES = new Set(['oui', 'yes', 'true', '1', 'on']);
const OFF_VALUES = new Set(['non', 'no', 'false', '0', 'off']);

function parseEnvToggle(value: unknown): boolean|null {
  if (value == null || String(value).trim() === '') return null;
  const normalized = String(value).trim().toLowerCase();
  if (ON_VALUES.has(normalized)) return true;
  if (OFF_VALUES.has(normalized)) return false;
  return null;
}

function formatFeatureState(enabled: boolean, envOverride: boolean|null) {
  const state = enabled ? 'activé' : 'désactivé';
  if (envOverride === true) return state + ' (forcé par .env)';
  if (envOverride === false) return state + ' (bloqué par .env)';
  return state + ' (base de données)';
}

/**
 * Réaction emoji sur le message lors de l'exécution d'une commande (défaut : activé).
 */
function resolveCommandReactEnabled(envConfig: { COMMAND_REACT?: string; }) {
  const fromEnv = parseEnvToggle(envConfig.COMMAND_REACT);
  if (fromEnv !== null) return fromEnv;
  return true;
}

function getCommandReactEnvOverride(envConfig: { COMMAND_REACT?: string; }) {
  return parseEnvToggle(envConfig.COMMAND_REACT);
}

export {
  parseEnvToggle,
  formatFeatureState,
  resolveCommandReactEnabled,
  getCommandReactEnvOverride,
};
