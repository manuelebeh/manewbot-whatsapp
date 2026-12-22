import { child as createChild } from '../../lib/logger.ts';
import axios from 'axios';
import wiki from 'wikipedia';
import { Sticker, StickerTypes } from 'wa-sticker-formatter';
import config from '../../set.ts';
import { translate } from '@vitalets/google-translate-api';
import FormData from 'form-data';
import { ytdl } from '../../lib/dl.ts';
// @ts-expect-error — les types fournis par acrcloud sont invalides
import acrcloud from 'acrcloud';
import fs from 'fs';

const logger = createChild('search/deps');

async function searchImages(query: string) {
  try {
    const ddgBase = (config.DUCKDUCKGO_BASE || 'https://duckduckgo.com').replace(/\/$/, '');
    const homePage = await axios.get(ddgBase + '/', {
      params: { q: query },
      headers: { 'user-agent': 'Mozilla/5.0' },
    });
    const html = homePage.data;
    let vqdToken;
    const vqdPatterns = [/vqd="(.*?)"/, /vqd='(.*?)'/, /"vqd":"(.*?)"/, /vqd=([\d-]+)\&/];
    for (const pattern of vqdPatterns) {
      const match = html.match(pattern);
      if (match) {
        vqdToken = match[1];
        break;
      }
    }
    if (!vqdToken) throw new Error('Impossible de récupérer le token');
    const imageResponse = await axios.get(ddgBase + '/i.js', {
      params: { q: query, vqd: vqdToken, o: 'json', l: 'fr-fr', p: '1' },
      headers: {
        referer: ddgBase + '/',
        'user-agent': 'Mozilla/5.0',
        'x-requested-with': 'XMLHttpRequest',
      },
    });
    return imageResponse.data.results || [];
  } catch (err) {
    logger.error({ err }, 'Traitement en échec');
    return [];
  }
}

const acr =
  config.ACRCLOUD_ACCESS_KEY && config.ACRCLOUD_ACCESS_SECRET
    ? new acrcloud({
        host: config.ACRCLOUD_HOST,
        access_key: config.ACRCLOUD_ACCESS_KEY,
        access_secret: config.ACRCLOUD_ACCESS_SECRET,
      })
    : null;

export {
  axios,
  wiki,
  Sticker,
  StickerTypes,
  config,
  translate,
  FormData,
  ytdl,
  fs,
  searchImages,
  acr,
};
