import { languages } from './catalog.js';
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
    id: escape(record.id), model: escape(record.model), copyLang,
    ...Object.fromEntries(['name','description','type','alt','summary'].map(k => [k, escape(copy[k])])),
    headline: copy.headline.map(escape).join('<br>'),
    images: record.images.map(image => escape(image.url)),
    specs: record.specs.map(spec => {
      const code = spec[lang] ? lang : 'en';
      return { lang: code, name: escape(spec[code].name), value: escape(spec[code].value) };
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
function card(p, catalog) {
  const quoteLabel = catalog.quote;
  const specs = p.specs.map(s => `<div lang="${s.lang}"><dt>${s.name}</dt><dd>${s.value}</dd></div>`).join('');
  const gallery = p.images.slice(1).map((url,i) => `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" loading="lazy" alt="${p.model} · ${catalog.photo} ${i+2}"></a>`).join('');
  const details = specs || gallery ? `<details class="equipment-details"><summary>${catalog.details}</summary>${specs ? '<dl>'+specs+'</dl>' : ''}${gallery ? '<div class="photo-gallery">'+gallery+'</div>' : ''}</details>` : '';
  return `<article class="product" id="${p.id}" aria-labelledby="title-${p.id}">
    <div class="product-photo"><img src="${p.images[0]}" alt="${p.alt}" lang="${p.copyLang}" loading="lazy" decoding="async"></div>
    <div class="product-text"><p class="product-type" lang="${p.copyLang}">${p.name}</p><h3 id="title-${p.id}">${p.model}</h3>
      <p class="product-summary" lang="${p.copyLang}">${p.summary}</p>${details}
      <a class="button quote" href="${p.quote}" aria-label="${quoteLabel} · ${p.model}">${envelope}${quoteLabel}</a>
    </div></article>`;
}
export function renderPublic(shell, records, lang, admin) {
  const { hero, catalog } = languages[lang];
  const items = records.map(r => equipmentView(r, lang, catalog));
  const adminLink = admin ? `<a href="${sitePath(lang)}admin/">${adminText[lang].admin}</a>` : '';
  return shell.replace('<catalog-slides></catalog-slides>', () => items.length ? items.map((p,i)=>slide(p,i,hero)).join('') : '')
    .replace('<catalog-tabs></catalog-tabs>', () => items.map(tab).join(''))
    .replace('<catalog-cards></catalog-cards>', () => items.length ? items.map(p=>card(p,catalog)).join('') : `<p>${catalog.empty} <a class="text-link" href="mailto:${salesEmail}">${salesEmail}</a></p>`)
    .replace('<admin-access></admin-access>', () => adminLink);
}
