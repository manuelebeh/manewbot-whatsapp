import { child as createChild } from '../logger.ts';
import axios from 'axios';
import config from '../../set.ts';
import { trimBase } from '../service-urls.ts';

const logger = createChild('dl/youtube');

const ytdl = async (url: string, format = 'video') => {
  try {
    const base = trimBase(config.YOUTUBE_DL_API_BASE);
    if (!base) {
      logger.error('YOUTUBE_DL_API_BASE non configuré');
      return null;
    }
    const response = await axios.get(base + '/youtube', {
      params: { url, format },
    });
    if (!response.data || !response.data.status) {
      return null;
    }
    return response.data.data;
  } catch (err) {
    logger.error({ err }, 'Erreur lors de la récupération via Vercel');
    return null;
  }
};

export { ytdl };
