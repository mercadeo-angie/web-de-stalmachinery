import { initialize, listEquipment, unpack } from './catalog.js';

import { categories, defaultCategory } from '../src/content/categories.js';
import { maxSpecRows, specSections } from '../src/content/spec-sections.js';

export class RequestError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}
const fail = (status, code) => { throw new RequestError(status, code); };
const requireValue = (condition, code = 'invalid') => { if (!condition) fail(400, code); };
const MAX_FILE = 5 * 1024 * 1024;
const MAX_REQUEST = 18 * 1024 * 1024;
function text(value, max, required = false) {
  requireValue(typeof value === 'string' && value.trim().length <= max);
  const clean = value.trim();
  requireValue(!required || clean.length > 0);
  return clean;
}
function localize(copy) {
  requireValue(copy && typeof copy === 'object');
  const name = text(copy.name, 120, true);
  const summary = text(copy.summary, 1200, true);
  const headline = text(copy.headline || '', 180).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  requireValue(headline.length <= 2);
  return {name, summary, type:text(copy.type || '', 80) || name,
    description:text(copy.description || '', 1400) || summary,
    headline:headline.length ? headline : [name], alt:text(copy.alt || '', 250) || name};
}
function specs(values, previous = []) {
  requireValue(Array.isArray(values) && values.length <= maxSpecRows);
  return values.map(row => {
    const result = {};
    for (const lang of ['en','es']) {
      requireValue(row?.[lang]);
      result[lang] = {name:text(row[lang].name, 120, true), value:text(row[lang].value, 350, true)};
    }
    const original = previous.find(old => old.en.name === result.en.name);
    const section = row.section ?? original?.section;
    if (section) {
      requireValue(typeof section === 'string' && Object.hasOwn(specSections, section));
      result.section = section;
    }
    if (row.de !== undefined) {
      requireValue(row.de);
      result.de = {name:text(row.de.name,120,true), value:text(row.de.value,350,true)};
    } else {
      const match = previous.find(old => old.en.name === result.en.name && old.en.value === result.en.value);
      if (match?.de) result.de = match.de;
    }
    return result;
  });
}
async function formData(request) {
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) fail(415,'invalid');
  if (Number(request.headers.get('content-length')) > MAX_REQUEST) fail(413,'too_large');
  const reader = request.body?.getReader();
  requireValue(reader);
  let size = 0;
  const parts = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REQUEST) { await reader.cancel(); fail(413,'too_large'); }
    parts.push(value);
  }
  try { return await new Response(new Blob(parts),{headers:{'content-type':request.headers.get('content-type')}}).formData(); }
  catch { fail(400,'invalid'); }
}
async function fileInfo(file) {
  requireValue(file && typeof file.arrayBuffer==='function' && file.size>0, 'invalid_image');
  if (file.size>MAX_FILE) fail(413,'too_large');
  const b = new Uint8Array(await file.slice(0,16).arrayBuffer());
  if (b[0]===255 && b[1]===216 && b[2]===255) return ['jpg','image/jpeg'];
  if ([137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)) return ['png','image/png'];
  const ascii = String.fromCharCode(...b);
  if (ascii.startsWith('RIFF') && ascii.slice(8,12)==='WEBP') return ['webp','image/webp'];
  fail(415,'invalid_image');
}
async function imagesFor(form, entries, previous, id) {
  requireValue(Array.isArray(entries) && (entries.length>0 || previous?.images.length===0) && entries.length<=8,'images');
  const allowed = new Set(previous?.images.map(i=>i.url) || []);
  const used = new Set();
  const uploads = [], images = [];
  for (const entry of entries) {
    const token = entry?.url || entry?.upload;
    requireValue(typeof token==='string' && !used.has(token),'images');
    used.add(token);
    if (entry.url) {
      requireValue(allowed.has(entry.url),'images');
      images.push({url:entry.url});
    } else {
      requireValue(/^file-[a-zA-Z0-9-]+$/.test(token),'images');
      const file = form.get(token);
      const [ext,type] = await fileInfo(file);
      const key = id + '/' + crypto.randomUUID() + '.' + ext;
      uploads.push({key,type,file});
      images.push({url:'/media/'+key});
    }
  }
  return { images, uploads };
}
async function cleanup(env, keys) {
  if (keys.length) await env.BUCKET.delete(keys);
}
function revisionFrom(request) {
  const raw=request.headers.get('if-match');
  if (!/^"[1-9][0-9]*"$/.test(raw || '')) fail(428,'revision');
  return Number(raw.slice(1,-1));
}
export async function manage(request, env, id, ctx) {
  const db = env.DB;
  if (request.method==='GET' && !id) return {items:await listEquipment(db)};
  const create = request.method==='POST' && !id;
  const edit = request.method==='PUT' && id;
  const remove = request.method==='DELETE' && id;
  if (!create && !edit && !remove) fail(405,'method');
  if (request.headers.get('origin') !== new URL(request.url).origin) fail(403,'forbidden');
  await initialize(db);
  let old, rev;
  if (id) {
    rev = revisionFrom(request);
    old = unpack(await db.prepare('SELECT document,revision FROM equipment WHERE id=?').bind(id).first());
    if (!old) fail(404,'not_found');
    if (old.revision!==rev) fail(409,'conflict');
  }
  const obsolete = (previous, current) => previous.images.map(i=>i.url).filter(url=>url.startsWith('/media/') && !current.some(i=>i.url===url)).map(url=>url.slice(7));
  if (remove) {
    const {meta} = await db.prepare('DELETE FROM equipment WHERE id=? AND revision=?').bind(id,rev).run();
    if (meta.changes!==1) fail(409,'conflict');
    ctx.waitUntil(cleanup(env,obsolete(old,[])));
    return {deleted:id};
  }
  const form=await formData(request);
  let draft;
  try { draft=JSON.parse(form.get('record')); } catch { fail(400,'invalid'); }
  requireValue(draft && typeof draft==='object');
  const model=text(draft.model,80,true), modelKey=model.toLowerCase();
  if (create) id=crypto.randomUUID();
  if (await db.prepare('SELECT id FROM equipment WHERE model_key=? AND id<>?').bind(modelKey,id).first()) fail(409,'duplicate');
  const locales={es:localize(draft.locales?.es),en:localize(draft.locales?.en)};
  if (draft.locales.de !== undefined) locales.de = localize(draft.locales.de);
  else if (old?.locales.de) locales.de = old.locales.de;
  const category = draft.category ?? old?.category ?? defaultCategory({locales});
  requireValue(typeof category === 'string' && Object.hasOwn(categories, category));
  const features=specs(draft.specs, old?.specs);
  const {images,uploads}=await imagesFor(form,draft.images,old,id);
  const record={id,model,category,locales,specs:features,images};
  const uploaded=[];
  try {
    for (const {key,type,file} of uploads) {
      await env.BUCKET.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:type}});
      uploaded.push(key);
    }
  } catch (err) { ctx.waitUntil(cleanup(env,uploaded)); throw err; }
  try {
    const result= create
      ? await db.prepare('INSERT INTO equipment (id,model_key,document,position) SELECT ?,?,?,COALESCE(MAX(position),-1)+1 FROM equipment').bind(id,modelKey,JSON.stringify(record)).run()
      : await db.prepare('UPDATE equipment SET model_key=?, document=?, revision=revision+1 WHERE id=? AND revision=?').bind(modelKey,JSON.stringify(record),id,rev).run();
    if (result.meta.changes!==1) fail(409,'conflict');
  } catch (err) {
    if (/UNIQUE constraint/i.test(err.message) || err instanceof RequestError) {
      ctx.waitUntil(cleanup(env,uploaded));
      if (!(err instanceof RequestError)) fail(409,'duplicate');
    }
    throw err;
  }
  if (old) ctx.waitUntil(cleanup(env,obsolete(old,images)));
  return {item:{...record,revision:create ? 1 : rev+1}};
}
