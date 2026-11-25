import { sp50Specs, sp50Summaries } from './sp50.js';
import { dhbt100Specs, dhbt120Specs } from './diesel-pump-sheets.js';
const translations = {
  en: { name: 'Concrete pump', inquiry: model => `Contact sales for technical information on the STAL ${model}.` },
  de: { name: 'Betonpumpe', inquiry: model => `Technische Auskünfte zur STAL ${model} erhalten Sie bei unserem Vertrieb.` },
  es: { name: 'Bomba de concreto', inquiry: model => `Consulte con ventas para obtener información técnica sobre la STAL ${model}.` },
};

const pumpModels = [
  { id: 'sp50-16-132', model: 'SP50.16.132', previous: 'SP50', image: '/assets/equipment/sp50-16-132.webp', specs:sp50Specs, summaries:sp50Summaries },
  {
    id:'sp100-21-338', model:'SP100.21.338', previous:'AP100', image:'/assets/equipment/sp100-21-338.webp', specs:dhbt100Specs,
    summaries:{
      en:'The STAL SP100.21.338 has a 191 kW Cummins diesel engine and a theoretical concrete output of 100 m³/h.',
      de:'Die STAL SP100.21.338 hat einen 191-kW-Dieselmotor von Cummins und einen theoretischen Förderstrom von 100 m³/h.',
      es:'La STAL SP100.21.338 cuenta con un motor diésel Cummins de 191 kW y una producción teórica de concreto de 100 m³/h.',
    },
  },
  {
    id:'sp120-21-338', model:'SP120.21.338', previous:'SP120', image:'/assets/equipment/sp120-21-338.webp', specs:dhbt120Specs,
    summaries:{
      en:'The STAL SP120.21.338 has a 336 kW diesel engine and a theoretical concrete output of 120 m³/h.',
      de:'Die STAL SP120.21.338 hat einen 336-kW-Dieselmotor und einen theoretischen Förderstrom von 120 m³/h.',
      es:'La STAL SP120.21.338 cuenta con un motor diésel de 336 kW y una producción teórica de concreto de 120 m³/h.',
    },
  },
];

function pumpLocales(model, summaries) {
  return Object.fromEntries(Object.entries(translations).map(([lang, { name, inquiry }]) => {
    const summary = summaries?.[lang] || inquiry(model);
    return [lang, { name, type: name, headline: [name], summary, description: summary, alt: `STAL ${model}` }];
  }));
}

export const additionalPumps = pumpModels.map(({id, model, image, specs = [], summaries}) => ({
  id, model, category: 'pumps', images: [{url:image}], specs, locales:pumpLocales(model,summaries),
}));

// Upgrade records already stored under the current STAL codes. Keep custom
// copy, photos, and specification rows outside the supplied sheets.
export function addDieselPumpSheets(db, release) {
  const update = db.prepare(`
    UPDATE equipment SET revision=revision+1, document=json_set(document,
      '$.locales', json(CASE WHEN json_extract(document,'$.locales')=?3 THEN ?4 ELSE json_extract(document,'$.locales') END),
      '$.specs', (SELECT json_group_array(json(entry)) FROM (
        SELECT value AS entry FROM json_each(?5)
        UNION ALL SELECT old.value FROM json_each(document,'$.specs') old
        WHERE NOT EXISTS (SELECT 1 FROM json_each(?5) supplied WHERE
          json_extract(supplied.value,'$.en.name')=json_extract(old.value,'$.en.name')))))
    WHERE id=?1 AND model_key=lower(?2) AND NOT EXISTS (SELECT 1 FROM catalog_state WHERE key=?6)
      AND (json_extract(document,'$.specs')<>?5 OR json_extract(document,'$.locales')=?3)
  `);
  return additionalPumps.filter(pump => pump.id==='sp100-21-338' || pump.id==='sp120-21-338').map(pump =>
    update.bind(pump.id,pump.model,JSON.stringify(pumpLocales(pump.model)),
      JSON.stringify(pump.locales),JSON.stringify(pump.specs),release));
}

// Retain the original row's position, specifications and any uploaded images.
export function correctPumpModels(db) {
  const update = db.prepare(`
    UPDATE equipment SET id=?1, model_key=lower(?2), revision=revision+1,
      document=json_set(document, '$.id', ?1, '$.model', ?2,
        -- Protect any complete model codes already present in edited descriptions.
        -- Serialized JSON cannot contain an unescaped control character.
        '$.locales', json(CASE WHEN json_extract(document, '$.locales')=?6 THEN ?7
          ELSE replace(replace(replace(json_extract(document, '$.locales'),
          ?2,char(31)), ?4,?2), char(31),?2) END),
        '$.specs', json(CASE WHEN ?5 IS NULL THEN json_extract(document,'$.specs')
          ELSE (SELECT json_group_array(json(entry)) FROM (
            SELECT value AS entry FROM json_each(?5)
            UNION ALL SELECT old.value FROM json_each(document,'$.specs') AS old
            WHERE NOT EXISTS (SELECT 1 FROM json_each(?5) AS spec WHERE
              json_extract(spec.value,'$.en.name')=json_extract(old.value,'$.en.name'))))
          END),
        '$.images', json(CASE WHEN json_array_length(document, '$.images') >= 8
          THEN json_extract(document, '$.images')
          ELSE (SELECT json_group_array(json(entry)) FROM (
            SELECT json_object('url',?3) AS entry
            UNION ALL SELECT value FROM json_each(document, '$.images')
            WHERE json_extract(value,'$.url')<>?3))
        END))
    WHERE id=lower(?4) AND model_key IN (lower(?4),lower(?2))
      AND NOT EXISTS (SELECT 1 FROM equipment WHERE id<>lower(?4) AND (id=?1 OR model_key=lower(?2)))
  `);
  return pumpModels.map(pump => update.bind(
    pump.id,pump.model,pump.image,pump.previous,pump.specs ? JSON.stringify(pump.specs) : null,
    JSON.stringify(pumpLocales(pump.previous)),JSON.stringify(pumpLocales(pump.model,pump.summaries))
  ));
}
