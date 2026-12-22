import { set_cmd, del_cmd, list_cmd } from '../../database/public_private_cmd.js';
import { registerCmdAclCommands } from '../../lib/cmd-acl-registry.js';

registerCmdAclCommands({ set_cmd, del_cmd, list_cmd });

import './messages.js';
import './tools.js';
import './system.js';
import './ban.js';
import './sudo.js';
import './wa-conf.js';
import './mention.js';
import './stick-cmd.js';
import './sessions.js';
