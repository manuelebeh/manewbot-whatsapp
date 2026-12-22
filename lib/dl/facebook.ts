import axios from 'axios';
import * as cheerio from 'cheerio';
import config from '../../set.ts';

async function fbdl(videoId: string) {
  try {
    const response = await axios.post(
      config.GETMYFB_PROCESS_URL,
      new URLSearchParams({ id: videoId, locale: 'en' }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'user-agent': 'GoogleBot',
        },
      }
    );
    const $ = cheerio.load(response.data);
    const downloadUrl = $('.results-list-item a').first().attr('href');
    return downloadUrl || 'Aucun lien de téléchargement trouvé.';
  } catch (err) {
    return 'Erreur : ' + err.message;
  }
}

export { fbdl };
