import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

const POSTER = 'https://cdn.example.com/affiche.jpg';

const moduleUrl = (file: string) => new URL(file, import.meta.url).href;
mock.module(moduleUrl('../cmd/search/deps.ts'), {
  namedExports: {
    axios: {
      get: async (url: string) => ({
        data: url.includes('/random/anime')
          ? { data: { title: 'A', synopsis: 's', status: 'ok', images: { jpg: { image_url: POSTER } } } }
          : { Title: 'F', Poster: POSTER },
      }),
    },
    config: { OMDB_API_KEY: 'test' },
    translate: async (text: string) => ({ text }),
    Sticker: null,
    StickerTypes: null,
  },
});
const welcomed: string[] = [];
mock.module(moduleUrl('../database/events.ts'), {
  namedExports: {
    GroupSettings: { findOne: async () => ({ welcome: 'oui' }) },
    Events2: { findOne: async () => ({}) },
  },
});
mock.module(moduleUrl('../database/sudo.ts'), { namedExports: { Sudo: {} } });
mock.module(moduleUrl('../lib/groupe_cache.ts'), {
  namedExports: { getGroupMetadata: async () => ({}), isRateLimitError: () => false },
});
mock.module(moduleUrl('../events/group_participants/welcome-goodbye-send.ts'), {
  namedExports: {
    envoyerWelcomeGoodbye: async (_group: string, member: string) => welcomed.push(member),
  },
});

const { cmd } = await import('../lib/commands.ts');
await import('../cmd/search/entertainment/anime.ts');
await import('../cmd/search/entertainment/imdb.ts');
await import('../cmd/group/profile.ts');
const { group_participants_update } = await import('../events/group_participants_update.ts');

async function run(name: string, sockOverrides: object = {}, ctx: object = {}) {
  const sent: any[] = [];
  const sock = {
    sendMessage: async (_jid: string, content: unknown) => sent.push(content),
    ...sockOverrides,
  };
  const command = cmd.find((entry) => entry.nom_cmd === name);
  await command!.fonction('120363@g.us', sock as any, ctx as any);
  return sent;
}

describe('régressions révélées par le typage', () => {
  it('.anime envoie l’image avec son adresse', async () => {
    const [content] = await run('anime');
    assert.equal(content.image.url, POSTER);
  });

  it('.imdb envoie l’affiche avec son adresse', async () => {
    const [content] = await run('imdb', {}, { arg: ['film'] });
    assert.equal(content.image.url, POSTER);
  });

  it('.gpp prévient quand la photo est introuvable', async () => {
    const [content] = await run('getpp', {
      profilePictureUrl: async () => {
        throw new Error('item-not-found');
      },
    });
    assert.match(content.text, /pas pu obtenir la photo/);
  });

  it('accueille un participant sans numéro', async () => {
    await group_participants_update(
      { id: '120363@g.us', author: '', action: 'add', participants: [{ id: '42@lid' }] },
      {} as any
    );
    assert.deepEqual(welcomed, ['42@lid']);
  });
});
