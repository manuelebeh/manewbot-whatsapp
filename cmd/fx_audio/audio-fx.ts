import { child as createChild } from '../../lib/logger.ts';
import fs from 'fs';
import { registerCommand } from '../../lib/commands.ts';
import { runFfmpeg } from '../../lib/ffmpeg.ts';

const logger = createChild('fx_audio/audio-fx');

function addAudioEffectCommand(commandName: string, ffmpegArgs: string) {
  registerCommand({
    nom_cmd: commandName,
    classe: "FX_Audio",
    react: "🎶",
    desc: "Applique l'effet \"" + commandName + "\" à un audio."
  }, async (jid, bot, {
    ms,
    msg_Repondu,
    repondre
  }) => {
    if (!msg_Repondu?.audioMessage) {
      return repondre("Réponds à un message audio*");
    }
    const inputPath = await bot.dl_save_media_ms(msg_Repondu.audioMessage);
    const outputPath = "output_" + Date.now() + ".mp3";
    try {
      await runFfmpeg(inputPath, ffmpegArgs, outputPath);
      const audioBuffer = fs.readFileSync(outputPath);
      await bot.sendMessage(jid, {
        audio: audioBuffer,
        mimetype: "audio/mpeg"
      }, {
        quoted: ms
      });
    } catch (err) {
      logger.error({ err }, "Erreur AudioFX");
      repondre("Erreur FFmpeg : " + err.message);
    } finally {
      try {
        fs.unlinkSync(inputPath);
      } catch (_) {
        // fichier temporaire déjà supprimé
      }
      try {
        fs.unlinkSync(outputPath);
      } catch (_) {
        // fichier temporaire déjà supprimé
      }
    }
  });
}

export { registerCommand, fs, runFfmpeg, addAudioEffectCommand };
