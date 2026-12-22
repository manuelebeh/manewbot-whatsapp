import { spawn } from 'child_process';

/** Découpe une chaîne d'arguments ffmpeg (guillemets simples/doubles). */
function tokenizeFfmpegArgs(argString: string) {
  const tokens = argString.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
  return tokens.map((t: string) => t.replace(/^["']|["']$/g, ''));
}

function runProcess(command: string, args: string[]) {
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    const proc = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    proc.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error((stderr || stdout).trim() || `${command} exit ${code}`));
      }
    });
  });
}

/**
 * Lance ffmpeg avec chemins contrôlés et filtres prédéfinis (pas d'entrée utilisateur).
 */
function runFfmpeg(inputPath: string, ffmpegArgString: string, outputPath: string): Promise<void> {
  const args = ['-y', '-i', inputPath, ...tokenizeFfmpegArgs(ffmpegArgString), outputPath];
  return runProcess('ffmpeg', args).then(() => undefined);
}

/** Durée média en secondes via ffprobe (sans shell). */
async function probeMediaDuration(mediaPath: string) {
  const { stdout } = await runProcess('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=nk=1:nw=1',
    mediaPath,
  ]);
  const duration = parseFloat(String(stdout).trim());
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Durée média invalide');
  }
  return duration;
}

export {
  runFfmpeg,
  tokenizeFfmpegArgs,
  probeMediaDuration,
};
