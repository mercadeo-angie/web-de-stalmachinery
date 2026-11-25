// These models were supplied by name. Their technical sheets and images can be
// added to the same records from the equipment editor.
const translations = {
  en: { name: 'Concrete pump', inquiry: model => `Contact sales for technical information on the STAL ${model}.` },
  de: { name: 'Betonpumpe', inquiry: model => `Technische Auskünfte zur STAL ${model} erhalten Sie bei unserem Vertrieb.` },
  es: { name: 'Bomba de concreto', inquiry: model => `Consulte con ventas para obtener información técnica sobre la STAL ${model}.` },
};

const sp100Model = 'SP100.21.338';
const sp100Id = 'sp100-21-338';
const sp100Image = '/assets/equipment/sp100-21-338.webp';

export const additionalPumps = ['SP50', sp100Model, 'SP120'].map(model => ({
  id: model === sp100Model ? sp100Id : model.toLowerCase(), model, category: 'pumps',
  images: model === sp100Model ? [{url:sp100Image}] : [], specs: [],
  locales: Object.fromEntries(Object.entries(translations).map(([lang, { name, inquiry }]) => {
    const summary = inquiry(model);
    return [lang, { name, type: name, headline: [name], summary, description: summary, alt: `STAL ${model}` }];
  })),
}));

// Retain the original row's position, specifications and any uploaded images.
export function correctSp100(db) {
  return db.prepare(`
    UPDATE equipment SET id=?1, model_key=lower(?2), revision=revision+1,
      document=json_set(document, '$.id', ?1, '$.model', ?2,
        '$.locales', json(replace(json_extract(document, '$.locales'), 'AP100', ?2)),
        '$.images', json(CASE WHEN json_array_length(document, '$.images') >= 8
          THEN json_extract(document, '$.images')
          ELSE (SELECT json_group_array(json(entry)) FROM (
            SELECT json_object('url',?3) AS entry
            UNION ALL SELECT value FROM json_each(document, '$.images')
            WHERE json_extract(value,'$.url')<>?3))
        END))
    WHERE id='ap100' AND model_key IN ('ap100',lower(?2))
      AND NOT EXISTS (SELECT 1 FROM equipment WHERE id<>'ap100' AND (id=?1 OR model_key=lower(?2)))
  `).bind(sp100Id,sp100Model,sp100Image);
}
