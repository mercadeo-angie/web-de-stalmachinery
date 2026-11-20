import es from '../src/content/es.json' with { type: 'json' };
import en from '../src/content/en.json' with { type: 'json' };

import de from '../src/content/de.json' with { type: 'json' };

export const languages = { en, de, es };
const knownModels = ['P38X-5RZ', 'M-16', 'SP60.13.118RS'];
const configurations = [
  ['Camión con pluma articulada', 'Truck with articulated boom', 'Lkw mit Gelenkmast'],
  ['Camión con tambor mezclador', 'Truck with mixer drum', 'Lkw mit Mischtrommel'],
  ['Chasis remolcable', 'Towable chassis', 'Anhängerfahrgestell'],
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
             en: {name: 'Configuration', value: configurations[i][1]},
             de: {name: 'Ausführung', value: configurations[i][2]}}],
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
  if (!row) return null;
  const record = JSON.parse(row.document);
  // Existing catalogs retain their inventory and revisions. Supply translations of
  // unchanged factory copy, and leave custom copy for the editor to translate.
  const original = seed.find(item => item.id === record.id);
  if (original) {
    if (!record.locales.de && Object.entries(original.locales.en).every(([key, value]) =>
      JSON.stringify(record.locales.en[key]) === JSON.stringify(value))) {
      record.locales.de = original.locales.de;
    }
    for (const spec of record.specs) {
      const match = original.specs.find(s => s.en.name === spec.en.name && s.en.value === spec.en.value);
      if (!spec.de && match) spec.de = match.de;
    }
  }
  return { ...record, revision: row.revision };
}
export async function listEquipment(db) {
  await initialize(db);
  const { results } = await db.prepare('SELECT document, revision FROM equipment ORDER BY position, id').all();
  return results.map(unpack);
}
