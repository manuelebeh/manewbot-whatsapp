'use strict';

const logger = require('../logger').child('dl/youtube');
const axios = require('axios');
const config = require('../../set');
const { trimBase } = require('../service-urls');

const ytdl = async (url, format = 'video') => {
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

module.exports = { ytdl };
