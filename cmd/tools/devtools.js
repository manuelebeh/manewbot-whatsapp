import { child as createChild } from '../../lib/logger.js';
import { registerCommand } from './register.js';
import { fs, path, spawn, AdmZip } from './deps.js';
import { requireOwner, ownerReply } from '../../lib/require-owner.js';

const logger = createChild('tools/devtools');

const OWNER_DENIED = "❌ Réservé au propriétaire du bot.";

registerCommand({
  nom_cmd: "gitclone",
  classe: "Outils",
  react: "📥",
  desc: "clone un repo Git",
  alias: ["gcl"]
}, async (chatJid, sock, ctx) => {
  const {
    arg,
    repondre,
    ms
  } = ctx;
  if (!requireOwner(ctx, () => ownerReply(sock, chatJid, ms, OWNER_DENIED))) return;
  if (!arg || arg.length < 1) {
    return repondre("Veuillez fournir l'URL du dépôt Git à cloner.");
  }
  const value = arg[0];
  const value2 = value + ".git";
  const pluginName = arg[1] ? arg[1] : path.basename(value2, ".git");
  if (/[/\\]|\.\./.test(pluginName)) {
    return repondre("Nom de dossier invalide.");
  }
  const value3 = pluginName + ".zip";
  const value4 = /^(https?:\/\/|git@)([\w.@:\/-]+)(\.git)(\/?)$/;
  if (!value4.test(value2)) {
    return repondre("URL de dépôt Git invalide.");
  }
  const cloneRoot = path.join(process.cwd(), 'downloads', 'gitclone');
  fs.mkdirSync(cloneRoot, { recursive: true });
  const cloneTarget = path.join(cloneRoot, pluginName);
  try {
    repondre("🔄Clonage du dépôt en cours...");
    const cloneProcess = spawn("git", ["clone", value2, pluginName], {
      cwd: cloneRoot,
    });
    let stderr = "";
    cloneProcess.stderr.on("data", chunk => {
      stderr += chunk.toString();
    });
    cloneProcess.on("close", code => {
      if (code !== 0) {
        return repondre("Erreur lors du clonage du dépôt : " + (stderr.trim() || "code " + code));
      }
      try {
        const value5 = new AdmZip();
        value5.addLocalFolder(cloneTarget);
        const zipPath = path.join(cloneRoot, value3);
        value5.writeZip(zipPath);
        const fileData = {
          document: fs.readFileSync(zipPath),
          mimetype: "application/zip",
          fileName: pluginName + ".zip"
        };
        sock.sendMessage(chatJid, fileData, {
          quoted: ms
        });
        fs.rmSync(cloneTarget, {
          recursive: true,
          force: true
        });
        fs.unlinkSync(zipPath);
      } catch (err) {
        repondre("Erreur lors de la compression en zip : " + err.message);
      }
    });
  } catch (tmp4) {
    logger.error({ err: tmp4 }, 'Traitement en échec');
    repondre("Une erreur est survenue lors du clonage du dépôt.");
  }
});
