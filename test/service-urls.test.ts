import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getServiceUrls,
  serviceNotConfiguredMessage,
  buildYoutubeDownloadUrl,
} from '../lib/service-urls.ts';

describe('service-urls', () => {
  it('getServiceUrls trims bases and defaults ezgif', () => {
    const urls = getServiceUrls({
      OVL_API_BASE: 'https://api.example/',
      REMINI_API_BASE: '',
      QUOTELY_API_BASE: 'https://quote.example',
      VYRO_API_BASE: 'https://vyro.example',
      EZGIF_API_BASE: '',
    } as any);
    assert.equal(urls.ovl, 'https://api.example');
    assert.equal(urls.remini, '');
    assert.equal(urls.quotely, 'https://quote.example');
    assert.equal(urls.ezgif, 'https://ezgif.com');
  });

  it('serviceNotConfiguredMessage names env key', () => {
    assert.match(serviceNotConfiguredMessage('OVL_API_BASE'), /OVL_API_BASE/);
  });

  it('buildYoutubeDownloadUrl uses configured base', () => {
    const url = buildYoutubeDownloadUrl(
      { YOUTUBE_DL_API_BASE: 'https://yt.example/' } as any,
      'https://cdn.example/file.mp4'
    );
    assert.equal(
      url,
      'https://yt.example/youtube/download?url=' +
        encodeURIComponent('https://cdn.example/file.mp4')
    );
    assert.equal(buildYoutubeDownloadUrl({ YOUTUBE_DL_API_BASE: '' } as any, 'x'), null);
  });
});
