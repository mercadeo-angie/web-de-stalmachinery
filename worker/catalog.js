import es from '../src/content/es.json' with { type: 'json' };
import en from '../src/content/en.json' with { type: 'json' };

export const languages = { es, en };
const knownModels = ['P38X-5RZ', 'M-16', 'SP60.13.118RS'];
const configurations = [
  ['Camión con pluma articulada', 'Truck with articulated boom'],
  ['Camión con tambor mezclador', 'Truck with mixer drum'],
  ['Chasis remolcable', 'Towable chassis'],
];
const seed = es.catalog.products.map((p, i) => {
  const locales = {};
  for (const [lang, page] of Object.entries(languages)) {
    const { id, ...copy } = page.catalog.products.find(item => item.id === p.id);
    locales[lang] = copy;
  }
  return {
    id: p.id, model: knownModels[i], locales,
    images: [{ url: '/assets/equipment/' + p.id + '.jpg' }],
    specs: [{es: {name: 'Configuración', value: configurations[i][0]},
             en: {name: 'Configuration', value: configurations[i][1]}}],
  };
});

// Seed and mark in one transaction. An intentionally empty inventory stays empty.
export async function initialize(db) {
  if (await db.prepare("SELECT key FROM catalog_state WHERE key='initial-v1'").first()) return;
  const inserts = seed.map((p, index) => db.prepare(
    "INSERT INTO equipment (id, model_key, document, position) SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM catalog_state WHERE key='initial-v1')"
  ).bind(p.id, p.model.toLowerCase(), JSON.stringify(p), index));
  await db.batch([...inserts, db.prepare("INSERT OR IGNORE INTO catalog_state (key) VALUES ('initial-v1')")]);
}

export function unpack(row) {
  return row ? { ...JSON.parse(row.document), revision: row.revision } : null;
}
export async function listEquipment(db) {
  await initialize(db);
  const { results } = await db.prepare('SELECT document, revision FROM equipment ORDER BY position, id').all();
  return results.map(unpack);
}
