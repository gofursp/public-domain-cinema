const { addonBuilder } = require('stremio-addon-sdk');

// Public Domain Cinema — legal catalog + streams from Internet Archive.
// Free tier: first catalog page. Supporter key (config) unlocks full search.
const manifest = {
  id: 'org.sarkem.public-domain-cinema',
  version: '1.0.0',
  name: 'Public Domain Cinema',
  description: 'Classic films in the public domain, streamed legally from the Internet Archive. No account, no debrid, no grey area.',
  logo: 'https://archive.org/images/glogo.jpg',
  resources: ['catalog', 'meta', 'stream'],
  types: ['movie'],
  catalogs: [
    { type: 'movie', id: 'pd-top', name: 'Public Domain Classics', extra: [{ name: 'skip' }, { name: 'search' }] },
    { type: 'movie', id: 'pd-noir', name: 'Film Noir (Public Domain)', extra: [{ name: 'skip' }] },
    { type: 'movie', id: 'pd-scifi', name: 'Sci-Fi & Horror Classics', extra: [{ name: 'skip' }] },
  ],
  idPrefixes: ['pd:'],
  behaviorHints: { configurable: true, configurationRequired: false },
  config: [
    { key: 'supporterKey', type: 'text', title: 'Supporter key — get one at ko-fi.com/s/1028644b54 (optional, unlocks full search)' },
  ],
};

const builder = new addonBuilder(manifest);
const IA = 'https://archive.org';

async function iaSearch(q, rows, page) {
  const url = `${IA}/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&rows=${rows}&page=${page}&output=json`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('archive.org ' + r.status);
  return (await r.json()).response.docs;
}

const QUERIES = {
  'pd-top': 'collection:feature_films AND mediatype:movies AND year:[1920 TO 1962]',
  'pd-noir': 'collection:film_noir AND mediatype:movies AND year:[1930 TO 1962]',
  'pd-scifi': 'collection:scifi_horror AND mediatype:movies AND year:[1930 TO 1962]',
};

builder.defineCatalogHandler(async ({ id, extra, config }) => {
  const skip = parseInt(extra.skip || '0', 10);
  const supporter = config && config.supporterKey && config.supporterKey.length >= 8;
  let q = QUERIES[id] || QUERIES['pd-top'];
  if (extra.search) {
    if (!supporter && skip > 0) return { metas: [] };
    q = `(${q}) AND title:(${extra.search})`;
  }
  const page = Math.floor(skip / 50) + 1;
  const docs = await iaSearch(q, 50, page);
  return {
    metas: docs.map(d => ({
      id: 'pd:' + d.identifier,
      type: 'movie',
      name: d.title || d.identifier,
      poster: `${IA}/services/img/${d.identifier}`,
      posterShape: 'poster',
      year: d.year ? parseInt(d.year, 10) : undefined,
      description: Array.isArray(d.description) ? d.description[0] : d.description,
    })),
  };
});

builder.defineMetaHandler(async ({ id }) => {
  const ident = id.replace(/^pd:/, '');
  const r = await fetch(`${IA}/metadata/${ident}`);
  const j = await r.json();
  const m = j.metadata || {};
  return {
    meta: {
      id, type: 'movie',
      name: m.title || ident,
      poster: `${IA}/services/img/${ident}`,
      background: `${IA}/services/img/${ident}`,
      year: m.year ? parseInt(m.year, 10) : undefined,
      description: Array.isArray(m.description) ? m.description[0] : m.description,
      director: m.director ? [m.director].flat() : undefined,
      cast: m.creator ? [m.creator].flat() : undefined,
      genres: m.subject ? [m.subject].flat().slice(0, 5) : undefined,
    },
  };
});

builder.defineStreamHandler(async ({ id }) => {
  const ident = id.replace(/^pd:/, '');
  const r = await fetch(`${IA}/metadata/${ident}`);
  const j = await r.json();
  const files = (j.files || []).filter(f => /\.(mp4|mkv|webm)$/i.test(f.name));
  files.sort((a, b) => (parseInt(b.size || 0) - parseInt(a.size || 0)));
  return {
    streams: files.slice(0, 4).map(f => ({
      title: `Internet Archive · ${f.name.split('.').pop().toUpperCase()} · ${f.size ? (f.size / 1048576).toFixed(0) + ' MB' : ''}`,
      url: `${IA}/download/${ident}/${encodeURIComponent(f.name)}`,
      behaviorHints: { notWebReady: !/\.mp4$/i.test(f.name) },
    })),
  };
});

module.exports = builder.getInterface();
