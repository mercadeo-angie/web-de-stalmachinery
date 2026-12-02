import es from '../src/content/es.json' with { type: 'json' };
import en from '../src/content/en.json' with { type: 'json' };

import de from '../src/content/de.json' with { type: 'json' };

import { categories, defaultCategory } from '../src/content/categories.js';
import { loaders } from './loaders.js';
import { sp80 } from './sp80.js';
import { sp60Id, sp60Model, sp60Photo, sp60Specs, correctSp60 } from './sp60.js';
import { boomPumpNamesRelease, updateBoomPumpNames } from './boom-pump-names.js';
import { boomPump38 } from './pump-truck-sinotruk.js';
import { truck43 } from './pump-truck-43.js';
import { boomPump36 } from './pump-truck-36.js';
import { pumpTruckSpecs } from './pump-truck-38.js';
import { additionalPumps, correctPumpModels, addDieselPumpSheets } from './concrete-pumps.js';

export const languages = { en, de, es };
const knownModels = ['P38X-5RZ', 'M-16', sp60Model];
const configurations = [
  ['Camión con pluma articulada', 'Truck with articulated boom', 'Lkw mit Gelenkmast'],
  ['Camión con tambor mezclador', 'Truck with mixer drum', 'Lkw mit Mischtrommel'],
  ['Chasis remolcable', 'Towable chassis', 'Anhängerfahrgestell'],
];
const concrete = es.catalog.products.map((p, i) => {
  const locales = {};
  for (const [lang, page] of Object.entries(languages)) {
    const { id, ...copy } = page.catalog.products.find(item => item.id === p.id);
    locales[lang] = copy;
  }
  return {
    id: p.id, model: knownModels[i], category: defaultCategory({ locales }), locales,
    images: [{url: p.id === sp60Id ? sp60Photo : '/assets/equipment/' + p.id + '.jpg'}],
    specs: [...(p.id === sp60Id ? sp60Specs : []),
            {es: {name: 'Configuración', value: configurations[i][0]},
             en: {name: 'Configuration', value: configurations[i][1]},
             de: {name: 'Ausführung', value: configurations[i][2]}}],
  };
});

const seed = [...concrete, ...loaders, sp80, ...additionalPumps, boomPump36, boomPump38, truck43];

// Apply each release once. Keep the catalog order, edits and intentional deletions.
function addRelease(db, key, records) {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO equipment (id, model_key, document, position) ' +
    'SELECT ?, ?, ?, COALESCE((SELECT MAX(position)+1 FROM equipment), 0) ' +
    'WHERE NOT EXISTS (SELECT 1 FROM catalog_state WHERE key=?)'
  );
  return [
    ...records.map(record => insert.bind(record.id, record.model.toLowerCase(), JSON.stringify(record), key)),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind(key),
  ];
}

function addProductPhoto(db, release, id, model, photo) {
  return [
    db.prepare(`
      UPDATE equipment SET revision=revision+1,
        document=json_insert(document, '$.images[#]', json_object('url',?1))
      WHERE id=?2 AND model_key=lower(?3)
        AND json_array_length(document,'$.images') < 8
        AND NOT EXISTS (SELECT 1 FROM json_each(document,'$.images') WHERE json_extract(value,'$.url')=?1)
        AND NOT EXISTS (SELECT 1 FROM catalog_state WHERE key=?4)
    `).bind(photo,id,model,release),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind(release),
  ];
}

export async function initialize(db) {
  if (await db.prepare('SELECT key FROM catalog_state WHERE key=?').bind(boomPumpNamesRelease).first()) return;
  await updateBoomPumpNames(db, {[boomPump36.id]:boomPump36, [boomPump38.id]:boomPump38});
  await initializeInventory(db);
  await db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind(boomPumpNamesRelease).run();
}

async function initializeInventory(db) {
  const latest = 'sp80-176rs-photo-v1';
  const dieselSheets = 'sp100-sp120-technical-sheets-v1';
  const truckRelease = 'p38x-five-section-manual-v1';
  if (await db.prepare('SELECT key FROM catalog_state WHERE key=?').bind(latest).first()) return;
  await db.batch([
    ...addRelease(db, 'initial-v1', concrete),
    ...addRelease(db, 'wheel-loaders-v1', loaders),
    ...addRelease(db, 'sp80-v1', [sp80]),
    correctSp60(db),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind('sp60-132-v1'),
    // Update the existing truck card once. Retain its media, translations and dealer fields.
    db.prepare(`
      UPDATE equipment SET revision=revision+1,
        document=json_set(document, '$.specs', (
          SELECT json_group_array(json(entry)) FROM (
            SELECT value AS entry FROM json_each(?1)
            UNION ALL
            SELECT old.value FROM json_each(document, '$.specs') AS old
            WHERE NOT EXISTS (
              SELECT 1 FROM json_each(?1) AS supplied
              WHERE json_extract(supplied.value,'$.en.name')=json_extract(old.value,'$.en.name')
            )
          )
        ))
      WHERE id='p38x-5rz' AND model_key='p38x-5rz'
        AND NOT EXISTS (SELECT 1 FROM catalog_state WHERE key=?2)
    `).bind(JSON.stringify(pumpTruckSpecs), truckRelease),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind(truckRelease),
    ...addRelease(db, 'sp50-ap100-sp120-v1', additionalPumps),
    ...addDieselPumpSheets(db, dieselSheets),
    ...correctPumpModels(db),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind('sp100-21-338-photo-v1'),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind('sp120-photo-sp50-manual-v1'),
    db.prepare('INSERT OR IGNORE INTO catalog_state (key) VALUES (?)').bind(dieselSheets),
    ...addRelease(db, 'faw-36m-v1', [boomPump36]),
    ...addRelease(db, 'sinotruk-38m-v1', [boomPump38]),
    ...addRelease(db, 'stal-43m-v1', [truck43]),
    ...addProductPhoto(db, 'sp60-132rs-photo-v1', sp60Id, sp60Model, sp60Photo),
    ...addProductPhoto(db, latest, sp80.id, sp80.model, sp80.images[0].url),
  ]);
}

export function unpack(row) {
  if (!row) return null;
  const record = JSON.parse(row.document);
  // Existing catalogs retain their inventory and revisions. Supply translations of
  // unchanged factory copy, and leave custom copy for the editor to translate.
  const original = seed.find(item => item.id === record.id);
  if (!Object.hasOwn(categories, record.category)) record.category = original?.category || defaultCategory(record);
  if (original) {
    if (!record.locales.de && Object.entries(original.locales.en).every(([key, value]) =>
      JSON.stringify(record.locales.en[key]) === JSON.stringify(value))) {
      record.locales.de = original.locales.de;
    }
    const defaults = record.id === 'p38x-5rz' ? [...original.specs, ...pumpTruckSpecs] : original.specs;
    for (const spec of record.specs) {
      if (!spec.de) {
        const match = defaults.find(s => s.en.name === spec.en.name && s.en.value === spec.en.value);
        if (match) spec.de = match.de;
      }
    }
  }
  return { ...record, revision: row.revision };
}
export async function listEquipment(db) {
  await initialize(db);
  const { results } = await db.prepare('SELECT document, revision FROM equipment ORDER BY position, id').all();
  return results.map(unpack);
}
