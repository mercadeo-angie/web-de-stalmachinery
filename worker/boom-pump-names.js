// Existing bookmarks, downloaded sheet links and older editor tabs use these product IDs.
export const previousBoomPumpIds = {
  'faw-36m': 'truck-mounted-boom-pump-36m',
  'sinotruk-38m': 'truck-mounted-boom-pump-38m',
};

export const boomPumpNamesRelease = 'boom-pump-commercial-names-v1';

const originalHeadlines = {
  'faw-36m':{en:['36 m truck-mounted','concrete pump'],de:['Autobetonpumpe','der 36-m-Klasse'],es:['Bomba pluma','de 36 m']},
  'sinotruk-38m':{en:['38 m concrete pump','on a Sinotruk chassis'],de:['38-m-Autobetonpumpe','auf Sinotruk-Fahrgestell'],es:['Bomba pluma de 38 m','sobre chasis Sinotruk']},
};

function neutralCopy(text) {
  if (!/\b(?:FAW|Sinotruk)\b/i.test(text)) return text;
  return text
    .replace(/The 350 HP Sinotruk 6 × 4 carries/g, 'The 350 HP, 6 × 4 chassis carries')
    .replace(/The left-hand-drive Sinotruk chassis/g, 'The left-hand-drive chassis')
    .replace(/on a Sinotruk chassis/g, 'with an RZ-folding boom')
    .replace(/auf Sinotruk-Fahrgestell/g, 'mit RZ-Faltung')
    .replace(/sobre chasis Sinotruk/g, 'con plegado RZ')
    .replace(/auf FAW-Fahrgestell/g, 'auf einem Lkw-Fahrgestell')
    .replace(/ von FAW\b/g, '')
    .replace(/\b(?:FAW|Sinotruk)-/gi, '')
    .replace(/\b(?:FAW|Sinotruk)\b\s*/gi, '')
    .replace(/ +([.,])/g, '$1')
    .replace(/ {2,}/g, ' ').trim();
}

export function renameCatalogRecord(previous, defaults) {
  const id = previousBoomPumpIds[previous.id];
  const record = structuredClone(previous);
  for (const [lang, copy] of Object.entries(record.locales)) {
    for (const field of Object.keys(copy)) {
      if (typeof copy[field] === 'string') copy[field] = neutralCopy(copy[field]);
    }
    if (Array.isArray(copy.headline)) {
      // Replace the original hero headline while retaining any customized heading.
      const original = originalHeadlines[previous.id]?.[lang];
      copy.headline = original && JSON.stringify(original) === JSON.stringify(copy.headline)
        ? defaults.locales[lang].headline : copy.headline.map(neutralCopy);
    }
  }
  if (id) {
    record.id = id;
    record.model = defaults.model;
    record.images = record.images.map(image => image.url === '/assets/equipment/'+previous.id+'.webp'
      ? {...image,url:defaults.images[0].url} : image);
  }
  record.specs = record.specs.filter(row => row.en?.name !== 'Chassis make' && !Object.values(row).some(field =>
    typeof field?.value === 'string' && /^(?:FAW|Sinotruk)$/i.test(field.value.trim())));
  return record;
}

// Compare revisions so a simultaneous edit cannot be overwritten by the name change.
export async function updateBoomPumpNames(db, defaults) {
  const select=db.prepare("SELECT id, document, revision FROM equipment WHERE id IN ('faw-36m','sinotruk-38m','p38x-5rz','m-16')");
  const update=db.prepare('UPDATE equipment SET id=?, model_key=?, document=?, revision=revision+1 WHERE id=? AND revision=?');
  while (true) {
    const {results:rows}=await select.all();
    const edits=[];
    for (const row of rows) {
      const previous=JSON.parse(row.document);
      const record=renameCatalogRecord(previous,defaults[previousBoomPumpIds[row.id]]);
      const document=JSON.stringify(record);
      if (document !== JSON.stringify(previous)) edits.push(update.bind(record.id,record.model.toLowerCase(),document,row.id,row.revision));
    }
    if (!edits.length) break;
    const results=await db.batch(edits);
    if (results.every(result=>result.meta.changes===1)) break;
  }
}
