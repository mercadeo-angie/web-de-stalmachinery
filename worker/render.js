import { languages } from './catalog.js';
import { categories } from '../src/content/categories.js';
import { specSections, ungrouped } from '../src/content/spec-sections.js';
import { sitePath } from '../src/content/languages.js';
import { adminText } from '../src/content/admin.js';
import { salesEmail } from '../src/lib/equipment.ts';

const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value).replace(/[&<>"']/g, ch => replacements[ch]);
const envelope = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="4.5" width="19" height="15" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>';

function equipmentView(record, lang, catalog) {
  const copyLang = record.locales[lang] ? lang : 'en';
  const copy = record.locales[copyLang];
  const subject = catalog.subject + ' | STAL ' + record.model;
  const body = catalog.body.replace('{product}', () => copy.name + ' STAL ' + record.model).replaceAll('\n', '\r\n');
  return {
    id: escape(record.id), model: escape(record.model), category: record.category, family: familyOf(record), copyLang,
    ...Object.fromEntries(['name','alt','summary'].map(k => [k, escape(copy[k])])),
    images: record.images.map(image => escape(image.url)),
    specs: record.specs.map(spec => {
      const code = spec[lang] ? lang : 'en';
      return { key: spec.en.name, lang: code, section: spec.section, name: escape(spec[code].name), value: escape(spec[code].value) };
    }),
    quote: escape('mailto:' + salesEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)),
  };
}


// Group the public catalog without changing the categories stored by the editor.
function familyOf(record) {
  if (record.category !== 'pumps') return record.category;
  const type = record.locales.en.type;
  if (/boom/i.test(type)) return 'boom-pumps';
  if (/stationary/i.test(type) || /^SP\d/i.test(record.model)) return 'stationary-pumps';
  return 'pumps';
}

// Use the same localized values as the full sheet. Skip missing or renamed fields.
const metrics = [
  /^Maximum vertical boom (height|reach)$/i, /^(Maximum )?horizontal placing radius$/i, /^Placing depth$/i,
  /^(Maximum )?theoretical (delivery rate|concrete output)$/i,
  /^(Maximum )?theoretical (outlet|delivery) pressure$/i, /^Diesel engine power$/i,
  /^Bucket capacity$/i, /^Rated power$/i, /^Operating weight$/i
];
function highlights(p, catalog) {
  const first = {'boom-pumps':0,'stationary-pumps':3,'wheel-loaders':6}[p.family];
  if (first == null) return p.specs.slice(0,3);
  return [first,first+1,first+2].flatMap(index => {
    const field = p.specs.find(s=>metrics[index].test(s.key));
    return field ? [{...field, name:catalog.metrics[index]}] : [];
  });
}

// Silhouettes are registered to the original studio photographs only.
const studio = ['p38x-5rz','sp60-13-132rs','stal-43m','sp100-21-338','truck-mounted-boom-pump-36m',
  'sp50-16-132','truck-mounted-boom-pump-38m','sp80-16-176rs','sp120-21-338'];
function slide(p, i) {
  const masked = studio.includes(p.id) && p.images[0] === '/assets/equipment/'+p.id+(p.id==='p38x-5rz'?'.jpg':'.webp');
  const mask = masked ? `style="mask-image:url(/assets/masks/${p.id}.webp)"` : 'class="uploaded-photo"';
  const spec = p.metrics[0];
  return `<figure class="slide" data-slide id="slide-${p.id}" ${i ? 'hidden' : ''}>
    <div class="machine"><img src="${p.images[0]}" alt="${p.alt}" lang="${p.copyLang}" decoding="async"
       ${mask} fetchpriority="${i?'low':'high'}" loading="${i?'lazy':'eager'}"></div>
    <figcaption><strong>${p.model}</strong>${spec ? `<span lang="${spec.lang}">${spec.name} <b>${spec.value}</b></span>` : ''}</figcaption>
  </figure>`;
}
function specificationList(specs, lang) {
  const groups = new Map();
  for (const s of specs) {
    const title = specSections[s.section]?.[lang] || '';
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title).push(`<div lang="${s.lang}"><dt>${s.name}</dt><dd>${s.value}</dd></div>`);
  }
  return Array.from(groups, ([name, rows]) => {
    const title = name || (groups.size > 1 ? ungrouped[lang] : '');
    return (title ? `<h5>${title}</h5>` : '') + '<dl>' + rows.join('') + '</dl>';
  }).join('');
}
const manuals = {
  'p38x-5rz': {model:'P38X-5RZ', pagesPerLanguage:2},
  'sp50-16-132': {model:'SP50.16.132', pagesPerLanguage:2},
  'sp100-21-338': {model:'SP100.21.338', pagesPerLanguage:2},
  'sp120-21-338': {model:'SP120.21.338', pagesPerLanguage:2},
  'stal-43m': {model:'43 m', pagesPerLanguage:3},
  'truck-mounted-boom-pump-38m': {model:'38 m Truck-Mounted Boom Pump', pagesPerLanguage:2},
  'truck-mounted-boom-pump-36m': {model:'36 m Truck-Mounted Boom Pump', pagesPerLanguage:3},
};
function card(p, catalog, lang, canCompare) {
  const quoteLabel = catalog.quote;
  const labels = {en:'Technical data sheet (PDF)', de:'Technisches Datenblatt (PDF)', es:'Ficha técnica (PDF)'};
  const manual = manuals[p.id];
  const sheetLink = manual?.model === p.model
    ? `<a class="manual-link" href="/assets/equipment/${p.id}.pdf#page=${1 + {en:0, de:1, es:2}[lang] * manual.pagesPerLanguage}">${labels[lang]}</a>` : '';
  const specs = specificationList(p.specs, lang);
  const gallery = p.images.slice(1).map((url,i) => `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" loading="lazy" alt="${p.model} · ${catalog.photo} ${i+2}"></a>`).join('');
  const isRendering = ['/assets/equipment/xg936n.jpg', '/assets/equipment/xg955n.jpg'].includes(p.images[0]);
  const caption = isRendering ? `<figcaption>${catalog.livery}</figcaption>` : '';
  const firstSpec = p.specs[0];
  const cover = p.images.length
    ? `<figure class="product-figure"><div class="product-photo"><img src="${p.images[0]}" alt="${p.alt}" lang="${p.copyLang}" loading="lazy" decoding="async"></div>${caption}</figure>`
    : `<div class="spec-cover"><img src="/stal-logo.png" alt="STAL" width="94">
        ${firstSpec ? `<dl lang="${firstSpec.lang}"><dt>${firstSpec.name}</dt><dd>${firstSpec.value}</dd></dl>` : ''}</div>`;
  const details = `<details class="equipment-details" data-category="${p.family}">
    <summary>${catalog.details}</summary>
    <div class="sheet"><p class="product-summary" lang="${p.copyLang}">${p.summary}</p>
      ${sheetLink}${specs}${gallery ? '<div class="photo-gallery">'+gallery+'</div>' : ''}
    </div>
  </details>`;
  const facts = p.metrics.map(s=>`<div lang="${s.lang}"><dt>${s.name}</dt><dd>${s.value}</dd></div>`).join('');
  return `<article class="product" id="${p.id}" aria-labelledby="title-${p.id}" data-family="${p.family}">
    ${cover}
    <div class="product-text"><p class="product-type" lang="${p.copyLang}">${p.name}</p>
      <h4 id="title-${p.id}">${p.model}</h4>
      <dl class="facts">${facts}</dl>
      ${details}
      <div class="product-actions">
        <a class="button primary quote" href="${p.quote}" aria-label="${quoteLabel} · ${p.model}">${envelope}${quoteLabel}</a>
        ${canCompare ? `<label class="choose" hidden><input type="checkbox" aria-label="${catalog.compare} · ${p.model}">${catalog.compare}</label>` : ''}
      </div>
    </div></article>`;
}
function families(items, lang, catalog) {
  const names = {'boom-pumps':catalog.boom, 'stationary-pumps':catalog.stationary,
    ...Object.fromEntries(Object.entries(categories).map(([key, labels])=>[key,labels[lang]]))};
  return Object.entries(names).map(([key,label])=>({
    key, label, url:sitePath(lang)+'?category='+key+'#products', items:items.filter(p=>p.family===key)
  })).filter(g=>g.items.length);
}
function groupedCatalog(groups, lang, catalog, selected, items) {
  if (!items.length) return `<p>${catalog.empty} <a href="mailto:${salesEmail}">${salesEmail}</a></p>`;
  const pumps = items.filter(p=>p.category==='pumps');
  const legacy = selected==='pumps' && pumps.length;
  const active = legacy || groups.some(g=>g.key===selected) ? selected : '';
  const all = { key:'', label:catalog.all, url:sitePath(lang)+'#products' };
  const filters = [all, ...groups].map(({key,label,url}) =>
    `<a class="catalog-filter" href="${url}" ${key===active?'aria-current="true"':''}>${label}</a>`
  ).join('');
  const visible = legacy ? [{key:'pumps',label:categories.pumps[lang],items:pumps}]
    : groups.filter(g=>!active || g.key===active);
  const sections = visible.map(group =>
    `<section class="catalog-family" aria-labelledby="family-${group.key}">
      <h3 id="family-${group.key}" class="family-title">${group.label}</h3>
      <div class="product-grid grid">${group.items.map(item=>card(item,catalog,lang,
        group.items.some(other=>other!==item && other.family===item.family))).join('')}</div></section>`
  ).join('');
  return `<nav class="catalog-filters" aria-label="${catalog.filterLabel}">${filters}</nav>${sections}`;
}

export function renderPublic(shell, records, lang, admin, selected) {
  const { catalog } = languages[lang];
  const items = records.map(r => equipmentView(r, lang, catalog));
  for (const item of items) item.metrics = highlights(item,catalog);
  const groups = families(items,lang,catalog);
  const rank = p => studio.includes(p.id) ? studio.indexOf(p.id) : studio.length;
  const featured = items.filter(p=>p.category==='pumps' && p.images.length)
    .sort((a,b)=>rank(a)-rank(b));
  const adminLink = admin ? `<a href="${sitePath(lang)}admin/">${adminText[lang].admin}</a>` : '';
  return shell.replace('<catalog-slides></catalog-slides>', () => featured.map(slide).join(''))
    .replace('<catalog-links></catalog-links>', () => groups.map(g=>`<a href="${g.url}">${g.label}</a>`).join(''))
    .replace('<catalog-cards></catalog-cards>', () => groupedCatalog(groups, lang, catalog, selected, items))
    .replace('<admin-access></admin-access>', () => adminLink);
}
