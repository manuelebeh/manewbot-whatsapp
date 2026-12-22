import { set_cmd, del_cmd, list_cmd } from '../../database/public_private_cmd.ts';
import { registerCmdAclCommands } from '../../lib/cmd-acl-registry.ts';

registerCmdAclCommands({ set_cmd, del_cmd, list_cmd });

import './messages.ts';
import './tools.ts';
import './system.ts';
import './ban.ts';
import './sudo.ts';
import './wa-conf.ts';
import './mention.ts';
import './stick-cmd.ts';
import './sessions.ts';
