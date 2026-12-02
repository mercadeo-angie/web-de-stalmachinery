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
    id: escape(record.id), model: escape(record.model), category: record.category, copyLang,
    ...Object.fromEntries(['name','description','type','alt','summary'].map(k => [k, escape(copy[k])])),
    headline: copy.headline.map(escape).join('<br>'),
    images: record.images.map(image => escape(image.url)),
    specs: record.specs.map(spec => {
      const code = spec[lang] ? lang : 'en';
      return { lang: code, section: spec.section, name: escape(spec[code].name), value: escape(spec[code].value) };
    }),
    quote: escape('mailto:' + salesEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)),
  };
}

function slide(p, i, hero) {
  return `<div class="slide" data-slide id="slide-${p.id}" role="tabpanel" aria-labelledby="select-${p.id}" ${i ? 'hidden' : ''}>
    <div class="slide-copy"><p class="model-label"><span class="model-rule"></span>STAL <span class="slash">/</span> ${p.model}</p>
      <h2 lang="${p.copyLang}">${p.headline}</h2><p class="hero-desc" lang="${p.copyLang}">${p.description}</p>
      <div class="hero-actions flex flex-wrap items-center"><a class="button primary" href="${p.quote}">${hero.quote}</a><a class="text-link" href="#products">${hero.catalog}</a></div>
    </div><div class="slide-visual"><img src="${p.images[0]}" alt="${p.alt}" lang="${p.copyLang}" decoding="async" fetchpriority="${i ? 'auto' : 'high'}"></div></div>`;
}
function tab(p, i) {
  return `<button type="button" role="tab" id="select-${p.id}" aria-controls="slide-${p.id}" aria-selected="${i===0}" tabindex="${i ? -1 : 0}" class="model-tab"><span class="tab-type" lang="${p.copyLang}">${p.type}</span><span class="tab-code">${p.model}</span></button>`;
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
function card(p, catalog, lang) {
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
  const details = specs || gallery || sheetLink ? `<details class="equipment-details"><summary>${catalog.details}</summary>${sheetLink}${specs}${gallery ? '<div class="photo-gallery">'+gallery+'</div>' : ''}</details>` : '';
  return `<article class="product" id="${p.id}" aria-labelledby="title-${p.id}">
    ${cover}
    <div class="product-text"><p class="product-type" lang="${p.copyLang}">${p.name}</p><h4 id="title-${p.id}">${p.model}</h4>
      <p class="product-summary" lang="${p.copyLang}">${p.summary}</p>${details}
      <a class="button quote" href="${p.quote}" aria-label="${quoteLabel} · ${p.model}">${envelope}${quoteLabel}</a>
    </div></article>`;
}
function groupedCatalog(items, lang, catalog, selected) {
  if (!items.length) return `<p>${catalog.empty} <a class="text-link" href="mailto:${salesEmail}">${salesEmail}</a></p>`;
  const groups = Object.entries(categories).map(([key, labels]) => ({
    key, label: labels[lang], items: items.filter(item => item.category === key)
  })).filter(group => group.items.length);
  const active = groups.some(group => group.key === selected) ? selected : '';
  const filters = [{key:'', label:catalog.all}, ...groups].map(({key, label}) => {
    const url = sitePath(lang) + (key ? '?category='+key : '') + '#products';
    return `<a class="catalog-filter" href="${url}" ${key===active?'aria-current="true"':''}>${label}</a>`;
  }).join('');
  const sections = groups.filter(group => !active || group.key === active).map(group =>
    `<section class="catalog-family" aria-labelledby="family-${group.key}">
      <h3 id="family-${group.key}" class="family-title">${group.label}</h3>
      <div class="product-grid grid">${group.items.map(item=>card(item,catalog,lang)).join('')}</div></section>`
  ).join('');
  return `<nav class="catalog-filters" aria-label="${catalog.filterLabel}">${filters}</nav>${sections}`;
}

export function renderPublic(shell, records, lang, admin, selected) {
  const { hero, catalog } = languages[lang];
  const items = records.map(r => equipmentView(r, lang, catalog));
  const featured = items.filter(item => item.images.length);
  const adminLink = admin ? `<a href="${sitePath(lang)}admin/">${adminText[lang].admin}</a>` : '';
  return shell.replace('<catalog-slides></catalog-slides>', () => featured.map((p,i)=>slide(p,i,hero)).join(''))
    .replace('<catalog-tabs></catalog-tabs>', () => featured.map(tab).join(''))
    .replace('<catalog-cards></catalog-cards>', () => groupedCatalog(items, lang, catalog, selected))
    .replace('<admin-access></admin-access>', () => adminLink);
}
