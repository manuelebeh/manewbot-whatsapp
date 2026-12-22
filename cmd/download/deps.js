import axios from 'axios';
import fs from 'fs';
import path from 'path';
import config from '../../set.js';
import { fbdl, ttdl, igdl, twitterdl, ytdl, apkdl } from '../../lib/dl.js';
import {
  buildYoutubeDownloadUrl,
  serviceNotConfiguredMessage,
} from '../../lib/service-urls.js';

function resolveArgsWithLink(arg, msg_Repondu) {
  let commandArgs = arg;
  if (!commandArgs.length && msg_Repondu) {
    const repliedText =
      msg_Repondu.conversation || msg_Repondu.extendedTextMessage?.text || '';
    if (typeof repliedText === 'string') {
      const words = repliedText.split(/ +/);
      const urlToken = words.find((word) => word.startsWith('https'));
      if (urlToken) commandArgs = [urlToken];
    }
  }
  return commandArgs;
}

async function extractLink(arg, msg_Repondu) {
  const commandArgs = resolveArgsWithLink(arg, msg_Repondu);
  return commandArgs.join(' ');
}

export {
  config,
  buildYoutubeDownloadUrl,
  serviceNotConfiguredMessage,
  fbdl,
  ttdl,
  igdl,
  twitterdl,
  ytdl,
  apkdl,
  axios,
  fs,
  path,
  resolveArgsWithLink,
  extractLink,
};
