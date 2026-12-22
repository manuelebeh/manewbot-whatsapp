import { reactionActions, addReactionCommand } from './deps.js';

for (const [nom_cmd, action] of Object.entries(reactionActions)) {
  addReactionCommand(nom_cmd, action);
}
