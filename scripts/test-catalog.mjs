import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { unpack } from '../worker/catalog.js';
import { specSections } from '../src/content/spec-sections.js';
import { pumpTruckSpecs } from '../worker/pump-truck-38.js';
import { localRuntime } from './local-runtime.mjs';

const mf=await localRuntime();
const origin='https://catalog.test', api='/api/admin/equipment';
const owner={'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':'local-admin@example.test'};
const get=(path,headers={})=>mf.dispatchFetch(origin+path,{headers});
const items=async()=>(await (await get(api,owner)).json()).items;
const image=await readFile('public/assets/equipment/m-16.jpg');
const check=async(response,status)=>{assert.equal(response.status,status,await response.clone().text());return response;};
function draft(item) {
  return {model:item.model,images:item.images.map(i=>({...i})),specs:structuredClone(item.specs),
    locales:Object.fromEntries(Object.entries(item.locales).map(([k,v])=>[k,{...v,headline:v.headline.join('\n')}]))};
}
async function save(record,files={},existing=null) {
  const fd=new FormData();
  fd.set('record',JSON.stringify(record));
  for(const [id,bytes] of Object.entries(files))fd.set(id,new Blob([bytes],{type:'image/jpeg'}),'equipment.jpg');
  const req=new Request(origin+api+(existing?'/'+existing.id:''),{method:existing?'PUT':'POST',body:fd});
  const headers={...owner,origin,'content-type':req.headers.get('content-type')};
  if(existing)headers['if-match']='"'+existing.revision+'"';
  return mf.dispatchFetch(req.url,{method:req.method,headers,body:await req.arrayBuffer()});
}
const remove=(record,headers=owner)=>mf.dispatchFetch(origin+api+'/'+record.id,{method:'DELETE',headers:{...headers,origin,'if-match':'"'+record.revision+'"'}});
try {
  await check(await get('/admin/'),401);
  await check(await get('/en/admin/',{...owner,'oai-authenticated-user-email':'viewer@example.test'}),403);
  await check(await get(api),403);
  for (const asset of ['industrial-hall.webp','equipment/sp100-21-338.webp','masks/sp100-21-338.webp']) {
    const response = await check(await get('/assets/'+asset),200);
    assert.equal(response.headers.get('content-type'),'image/webp');
  }
  const initial=await items();assert.equal(initial.length,12);
  const newModels=['SP50.16.132','SP100.21.338','SP120.21.338'];
  for (const model of newModels) {
    const item=initial.find(record=>record.model===model);
    assert.equal(item.category,'pumps');
    assert.deepEqual(item.images,[{url:'/assets/equipment/'+item.id+'.webp'}]);
    assert.equal(item.specs.length,({'SP50.16.132':28,'SP100.21.338':30,'SP120.21.338':29})[model]);
  }
  const admin=await (await check(await get('/admin/',owner),200)).text();
  assert.equal(JSON.parse(admin.match(/id="catalog-data">(.*?)<\/script>/)[1]).length,12);
  for (const [code, path, story] of [['en','/','Our story'],['de','/de/','Unsere Geschichte'],['es','/es/','Nuestra historia']]) {
    const home = await (await check(await get(path),200)).text();
    assert.doesNotMatch(home,/\b(?:FAW|Sinotruk)\b/i);
    assert.ok(home.includes('<html lang="'+code+'"'));
    assert.ok(home.indexOf('data-slide') >= 0 && home.indexOf(story) > home.indexOf('data-slide') && home.indexOf(story) < home.indexOf('id="products"'));
    assert.deepEqual([...home.matchAll(/<a [^>]*?hreflang="(en|de|es)"[^>]*?data-lang-link/g)].map(match => match[1]),['en','de','es']);
    assert.ok(home.includes('mailto:sales@stalmachinery.com'));
    const [headline,description,explore,quote,subject] = {
      en: ['Built to Pump.', 'Truck-mounted boom pumps and stationary concrete pumps for demanding jobsites.',
        'Explore Equipment', 'Request a Quote', 'Quotation request'],
      de: ['Zum Pumpen gebaut.', 'Autobetonpumpen mit Verteilermast und stationäre Betonpumpen für anspruchsvolle Baustellen.',
        'Maschinen ansehen', 'Angebot anfordern', 'Angebotsanfrage'],
      es: ['Hechas para bombear.', 'Bombas pluma sobre camión y bombas estacionarias de concreto para obras exigentes.',
        'Explorar equipos', 'Solicitar cotización', 'Solicitud de cotización'],
    }[code];
    const disclosure={en:'Illustrative testimonials',de:'Beispielstimmen',es:'Testimonios ilustrativos'}[code];
    const hero=home.match(/<section id="home"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(hero?.includes('<h1>'+headline+'</h1>') && hero.includes(description), code+' hero');
    const actions=[...hero.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)];
    assert.deepEqual(actions.map(a=>a[2]), [explore,quote]);
    assert.equal(actions[0][1], '#products');
    const email=new URL(actions[1][1]);
    assert.equal(email.protocol, 'mailto:');
    assert.equal(email.pathname, 'sales@stalmachinery.com');
    assert.equal(email.searchParams.get('subject'), subject+' | STAL Machinery');
    const about=home.match(/<section id="about"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.match(about, /<img [^>]*src="\/assets\/equipment\/sp100-21-338\.webp"[^>]*alt="[^"]*SP100\.21\.338/);
    const viewer={'oai-authenticated-user-id':'viewer'};
    const previewPath=path+'?preview=1';
    for (const normal of [home,await (await get(path,viewer)).text(),await (await get(previewPath)).text()]) {
      assert.doesNotMatch(normal,/testimonial-preview|id="testimonials"|Lukas Weber|Camille Laurent|Oliver Bennett/);
    }
    const review=await (await check(await get(previewPath,viewer),200)).text();
    const samples=review.match(/<section id="testimonials"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(samples && review.indexOf('id="products"') < review.indexOf('id="testimonials"') && review.indexOf('id="testimonials"') < review.indexOf('id="contact"'));
    assert.equal(samples.split(disclosure).length-1,1);
    assert.equal((samples.match(/<blockquote\b/g)||[]).length,3);
    for(const name of ['Lukas Weber','Camille Laurent','Oliver Bennett']) {
      assert.ok(samples.includes(name));
      const initials = name.split(' ').map(word=>word[0]).join('');
      assert.ok(samples.includes('>'+initials+'<'));
    }
    if(code==='en') {
      for (const line of [
        'Site Manager', 'Procurement Manager', 'Operations Manager',
        'The spec sheet gave us the reach and setup dimensions we needed to plan the pour.',
        'Having output and pressure listed by model made it easier to compare the stationary pumps.',
        'The team answered our questions about access and setup before we chose a boom pump.'
      ]) assert.ok(samples.includes(line));
    }
    assert.doesNotMatch(samples,/<img|Liam Whitaker|Klara Hoffmann|Matteo Ferraro/);
    assert.doesNotMatch(samples,/★|aggregateRating|reviewRating/);
    assert.equal((home.match(/class="product" id=/g) || []).length,12);
    assert.equal((home.match(/data-slide id=/g)||[]).length,9);
    for(const item of initial) {
      const block=home.split('class="product" id="'+item.id+'"')[1].split('</article>')[0];
      const address=new URL(block.match(/href="(mailto:[^"]+)"/)[1].replaceAll('&amp;', '&'));
      assert.equal(address.pathname,'sales@stalmachinery.com');
      assert.ok(address.searchParams.get('subject').endsWith(' | STAL '+item.model));
      assert.ok(address.searchParams.get('body').includes(item.model));
      const top=block.split('<dl class="facts">')[1].split('</dl>')[0];
      const facts=[...top.matchAll(/<dd>([^<]+)<\/dd>/g)].map(m=>m[1]);
      assert.ok(facts.length>0 && facts.length<=3);
      if (item.category==='pumps') assert.equal(facts.length,3);
      for (const value of facts) assert.ok(item.specs.some(s=>s[code]?.value===value));
    }
    for (const model of newModels) {
      const id=initial.find(item=>item.model===model).id;
      const card=home.split('class="product" id="'+id+'"')[1].split('</article>')[0];
      assert.ok(card.includes('mailto:sales@stalmachinery.com?subject=') && card.includes('STAL%20'+model));
      assert.ok(card.includes(initial.find(item=>item.model===model).locales[code].name));
      assert.ok(home.includes('id="slide-'+id+'"') && card.includes('/assets/equipment/'+id+'.webp'));
      assert.ok(card.includes('<details'));
      assert.ok(card.includes(id+'.pdf#page='+({en:1,de:3,es:5}[code])));
      for (const spec of initial.find(record=>record.id===id).specs) {
        assert.ok(card.includes(spec[code].name) && card.includes(spec[code].value));
      }
    }
    const panel = await (await check(await get(path+'admin/',owner),200)).text();
    assert.ok(panel.includes('<html lang="'+code+'"'));
    assert.deepEqual([...panel.matchAll(/data-locale="([a-z]+)"/g)].map(m => m[1]),['en','de','es']);
  }
  for (const alias of ['/en','/en/','/en/index.html','/index.html']) {
    assert.match(await (await check(await get(alias),200)).text(), /<html lang="en"/);
  }
  const old = structuredClone(initial[0]);
  delete old.category;
  delete old.locales.de;
  delete old.specs.find(s=>s.en.name==='Configuration').de;
  const migrated = unpack({document:JSON.stringify(old),revision:7});
  assert.equal(migrated.category,'pumps');
  assert.equal(migrated.locales.de.name,'Autobetonpumpe mit Verteilermast');
  assert.equal(migrated.specs.find(s=>s.en.name==='Configuration').de.name,'Ausführung');
  old.locales.en.summary='Revised original';
  assert.equal(unpack({document:JSON.stringify(old),revision:7}).locales.de,undefined);
  const idsOnPage = html => [...html.matchAll(/class="product" id="([^"]+)"/g)].map(match => match[1]);
  for(const [path,label] of [['/','Wheel loaders'],['/de/','Radlader'],['/es/','Cargadores frontales']]){
    const html = await (await check(await get(path+'?category=wheel-loaders'),200)).text();
    assert.deepEqual(idsOnPage(html),['xg936n','xg955n']);
    assert.ok(html.includes('class="family-title">'+label+'</h3>'));
    assert.ok(html.includes('162 kW') && html.includes('92 kW'));
    for(const model of ['XG936N','XG955N']){
      assert.ok(html.includes('mailto:sales@stalmachinery.com?subject=') && html.includes('STAL%20'+model));
    }
  }
  for(const path of ['/','/en/', '/de/', '/es/']) {
    assert.deepEqual(idsOnPage(await (await get(path+'?category=boom-pumps')).text()),
      ['p38x-5rz','truck-mounted-boom-pump-36m','truck-mounted-boom-pump-38m','stal-43m']);
    assert.deepEqual(idsOnPage(await (await get(path+'?category=stationary-pumps')).text()),
      ['sp60-13-132rs','sp80-16-176rs','sp50-16-132','sp100-21-338','sp120-21-338']);
  }
  assert.deepEqual(idsOnPage(await (await get('/?category=mixers')).text()),['m-16']);
  assert.deepEqual(idsOnPage(await (await get('/?category=pumps')).text()),['p38x-5rz','sp60-13-132rs','sp80-16-176rs','sp50-16-132','sp100-21-338','sp120-21-338','truck-mounted-boom-pump-36m','truck-mounted-boom-pump-38m','stal-43m']);
  for (const model of newModels) {
    const src=initial.find(record=>record.model===model).images[0].url;
    const response=await check(await get(src),200);
    assert.equal(response.headers.get('content-type'),'image/webp');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile('public'+src));
    const pdfPath=src.replace(/\.webp$/,'.pdf');
    const pdf=await check(await get(pdfPath),200);
    assert.equal(pdf.headers.get('content-type'),'application/pdf');
    assert.deepEqual(Buffer.from(await pdf.arrayBuffer()),await readFile('public'+pdfPath));
  }
  const boomTrucks=[
    {id:'truck-mounted-boom-pump-36m',model:'36 m Truck-Mounted Boom Pump',specRows:63,pages:3,values:['105 m³/h','8 MPa','420 L']},
    {id:'truck-mounted-boom-pump-38m',model:'38 m Truck-Mounted Boom Pump',specRows:38,pages:2,values:['350 HP','370°','600 L','28 t','8 MPa']},
    {id:'stal-43m',model:'43 m',specRows:49,pages:3,values:['134 m³/h','8641 mm','9304 mm','9069 mm','125 mm','800 L','32 t']},
  ];
  for (const {id,model,specRows,pages,values} of boomTrucks) {
    const item=initial.find(record=>record.id===id);
    assert.equal(item.model,model);
    assert.equal(item.category,'pumps');
    assert.equal(item.specs.length,specRows);
    for (const [lang,path,offset] of [['en','/',0],['de','/de/',1],['es','/es/',2]]) {
      const html=await (await get(path+'?category=pumps')).text();
      const card=html.split('class="product" id="'+id+'"')[1].split('</article>')[0];
      for (const spec of item.specs) assert.ok(card.includes(spec[lang].name) && card.includes(spec[lang].value));
      for (const value of [...values,'mailto:sales@stalmachinery.com',encodeURIComponent('STAL '+model),
          id+'.webp',id+'.pdf#page='+(1+offset*pages)]) assert.ok(card.includes(value));
      if (id==='truck-mounted-boom-pump-36m') assert.ok(!/500 mL|Hydraulic oil tank capacity|Hydrauliköltankinhalt|Capacidad del tanque de aceite hidráulico/i.test(card));
      if (id==='truck-mounted-boom-pump-38m') assert.ok(!card.includes('m³/h'));
    }
    for (const [ext,mime] of [['webp','image/webp'],['pdf','application/pdf']]) {
      const path='/assets/equipment/'+id+'.'+ext;
      const asset=await check(await get(path),200);
      assert.equal(asset.headers.get('content-type'),mime);
      assert.deepEqual(Buffer.from(await asset.arrayBuffer()),await readFile('public'+path));
    }
    const updated=(await (await check(await save(draft(item),{},item),200)).json()).item;
    assert.deepEqual(updated.specs,item.specs);
  }
  assert.deepEqual([...new Set(initial.find(item=>item.id==='truck-mounted-boom-pump-36m').specs.map(spec=>spec.section))],
    ['chassis','boom','electrical','hydraulics','cleaning','dimensions','pumping']);
  const sp60 = initial.find(item => item.model === 'SP60.13.132RS');
  const truck = initial.find(s=>s.model==='P38X-5RZ');
  assert.deepEqual(truck.specs.filter(s=>s.section),pumpTruckSpecs);
  assert.equal(truck.specs.filter(s => s.section).length,36);
  assert.equal(truck.specs.find(s=>s.en.name==='Maximum vertical boom reach').en.value,'38 m');
  assert.equal(truck.specs.find(s=>s.en.name==='Number of boom sections').en.value,'5');
  assert.equal(truck.specs.find(s=>s.en.name==='Hydraulic system working pressure').en.value,'31.5 (Pa in manual, unit unconfirmed)');
  assert.equal(truck.specs.find(s=>s.en.name==='Maximum concrete outlet pressure').en.value,'6.25 (Pa in manual, unit unconfirmed)');
  assert.equal(truck.specs.find(s=>s.en.name==='Maximum theoretical concrete output'),undefined);
  for (const [lang, path] of [['en','/'],['de','/de/'],['es','/es/']]) {
    const page = await (await get(path+'?category=pumps')).text();
    const card = page.split('class="product" id="'+truck.id+'"')[1].split('</article>')[0];
    for (const section of new Set(pumpTruckSpecs.map(s=>s.section))) assert.ok(card.includes('<h5>'+specSections[section][lang]+'</h5>'));
    assert.ok(!card.includes('8452 mm') && !card.includes('MPa') && !card.includes('Rexroth'));
    assert.ok(card.includes('/assets/equipment/p38x-5rz.pdf#page='+({en:1,de:3,es:5}[lang])));
    for (const spec of truck.specs.filter(s=>s.section)) {
      assert.ok(card.includes(spec[lang].name) && card.includes(spec[lang].value));
    }
    assert.ok(card.includes('mailto:sales@stalmachinery.com') && card.includes(encodeURIComponent(truck.model)));
  }
  const editedTruck = (await (await check(await save(draft(truck),{},truck),200)).json()).item;
  const manual = await check(await get('/assets/equipment/p38x-5rz.pdf'),200);
  assert.equal(manual.headers.get('content-type'),'application/pdf');
  assert.deepEqual(Buffer.from(await manual.arrayBuffer()),await readFile('public/assets/equipment/p38x-5rz.pdf'));
  assert.deepEqual(editedTruck.specs,truck.specs);
  const sp60Photo='/assets/equipment/sp60-13-132rs.webp';
  assert.deepEqual(sp60.images,[{url:sp60Photo}]);
  const sp60Asset=await check(await get(sp60Photo),200);
  assert.equal(sp60Asset.headers.get('content-type'),'image/webp');
  assert.deepEqual(Buffer.from(await sp60Asset.arrayBuffer()),await readFile('public'+sp60Photo));
  assert.equal(sp60.specs.length, 30);
  for (const [lang,path] of [['en','/'],['de','/de/'],['es','/es/']]) {
    const page = await (await get(path+'?category=pumps')).text();
    const card = page.match(/<article class="product" id="sp60-13-132rs"[^>]*>([\s\S]*?)<\/article>/)[1];
    assert.ok(card.includes('src="'+sp60Photo+'"') && card.includes(sp60.locales[lang].alt));
    assert.ok(page.includes('id="slide-sp60-13-132rs"'));
    for (const spec of sp60.specs) {
      assert.ok(card.includes(spec[lang].name) && card.includes(spec[lang].value));
    }
    assert.ok(card.includes('mailto:sales@stalmachinery.com?subject=') && card.includes('STAL%20SP60.13.132RS'));
    assert.ok(!page.includes('118RS') && !page.includes('sp60-13-118rs.jpg'));
  }
  const pump = initial.find(item => item.model === 'SP80.16.176RS');
  assert.equal(pump.category,'pumps');
  assert.equal(pump.specs.length,21);
  const sp80Photo='/assets/equipment/sp80-16-176rs.webp';
  assert.deepEqual(pump.images,[{url:sp80Photo}]);
  const sp80Asset=await check(await get(sp80Photo),200);
  assert.equal(sp80Asset.headers.get('content-type'),'image/webp');
  assert.deepEqual(Buffer.from(await sp80Asset.arrayBuffer()),await readFile('public'+sp80Photo));
  for (const [code,path] of [['en','/'],['de','/de/'],['es','/es/']]) {
    const page = await (await get(path+'?category=pumps')).text();
    const card = page.match(/<article class="product" id="sp80-16-176rs"[^>]*>([\s\S]*?)<\/article>/)[1];
    for (const field of pump.specs) {
      assert.ok(card.includes(field[code].name));
      assert.ok(card.includes(field[code].value));
    }
    assert.ok(!page.includes('src="undefined"'));
    assert.ok(page.includes('id="slide-sp80-16-176rs"'));
    assert.ok(card.includes('src="'+sp80Photo+'"') && card.includes(pump.locales[code].alt));
    assert.ok(card.includes('STAL%20SP80.16.176RS'));
  }
  const savedPump = (await (await check(await save(draft(pump),{},pump),200)).json()).item;
  assert.equal(savedPump.specs.length,21);
  const withPhoto=draft(savedPump);
  withPhoto.images=[{upload:'file-new'}];
  await check(await save(withPhoto,{'file-new':image},savedPump),200);
  assert.ok((await (await get('/')).text()).includes('id="slide-sp80-16-176rs"'));
  for(const model of initial.filter(item=>item.category==='wheel-loaders')){
    const photo=await check(await get(model.images[0].url),200);
    assert.equal(photo.headers.get('content-type'),'image/jpeg');
  }
  const sample=draft(initial[0]);sample.model='STAL QA';sample.category='wheel-loaders';
  sample.locales.de.name='Testmaschine'; sample.locales.es.name='Equipo de prueba';sample.locales.en.name='Test equipment';
  sample.specs=[{es:{name:'Prueba',value:'10 & 20'},en:{name:'Test',value:'10 & 20'},de:{name:'Prüfwert',value:'10 & 20'}}];
  sample.images=[{upload:'file-1'},{upload:'file-2'}];
  const created=(await (await check(await save(sample,{'file-1':image,'file-2':image}),201)).json()).item;
  assert.equal(created.category,'wheel-loaders');assert.equal(created.revision,1);assert.equal(created.images.length,2);
  const url=created.images[0].url;await check(await get(url),200);
  assert.match(await (await get('/')).text(),/10 &amp; 20/);
  assert.match(await (await get('/en/')).text(),/Test equipment/);
  assert.match(await (await get('/de/')).text(),/Testmaschine/);
  assert.match(await (await get('/de/')).text(),/Prüfwert/);
  await check(await save(sample,{'file-1':image,'file-2':image}),409);
  const change=draft(created);change.model='STAL QA EDIT';change.images=[{url:created.images[1].url}];change.locales.en.name='Changed model';delete change.locales.de;change.specs=[];
  change.category='unrecognized';await check(await save(change,{},created),400);
  change.category='mixers';
  const updated=(await (await check(await save(change,{},created),200)).json()).item;
  assert.ok(idsOnPage(await (await get('/?category=mixers')).text()).includes(created.id));
  assert.ok(!idsOnPage(await (await get('/?category=wheel-loaders')).text()).includes(created.id));
  assert.equal(updated.revision,2);assert.equal(updated.locales.de.name,'Testmaschine');
  assert.equal((await items()).find(p=>p.id===created.id).model,'STAL QA EDIT');
  await check(await save(change,{},created),409);await check(await remove(created),409);
  await check(await remove(updated,{}),403);
  await check(await mf.dispatchFetch(origin+api+'/'+updated.id,{method:'DELETE',headers:{...owner,origin:'https://other.test','if-match':'"2"'}}),403);
  await check(await remove(updated),200);
  assert.equal((await items()).length,12);
  await check(await get(url),404);
  const db=await mf.getD1Database('DB');
  // Existing databases use the old IDs. Renaming must preserve customized data and row order.
  for (const [legacyId,brand,size] of [['faw-36m','FAW',36],['sinotruk-38m','Sinotruk',38]]) {
    const id='truck-mounted-boom-pump-'+size+'m';
    const current=initial.find(item=>item.id===id);
    const stored={...structuredClone(current), id:legacyId, model:brand+' '+size+' m'};
    delete stored.revision;
    stored.locales.es.summary='Versión '+brand+' con una opción especial.';
    stored.images=[{url:'/assets/equipment/'+legacyId+'.webp'},{url:'/media/'+legacyId+'/dealer.jpg'}];
    stored.specs.push({en:{name:'Chassis make',value:brand},es:{name:'Marca del chasis',value:brand}});
    const before=await db.prepare('SELECT position FROM equipment WHERE id=?').bind(id).first();
    await db.batch([
      db.prepare('UPDATE equipment SET id=?, model_key=?, document=?, revision=7 WHERE id=?').bind(legacyId,stored.model.toLowerCase(),JSON.stringify(stored),id),
      db.prepare('DELETE FROM catalog_state WHERE key=?').bind('boom-pump-commercial-names-v1'),
    ]);
    const renamed=(await items()).find(item=>item.id===id);
    assert.equal(renamed.revision,8);
    assert.equal(renamed.model,size+' m Truck-Mounted Boom Pump');
    assert.equal(renamed.locales.es.summary,'Versión con una opción especial.');
    assert.deepEqual(renamed.images,[...current.images,stored.images[1]]);
    assert.deepEqual(renamed.specs,current.specs);
    assert.deepEqual(await db.prepare('SELECT position FROM equipment WHERE id=?').bind(id).first(),before);
    assert.ok(!(await items()).some(item=>item.id===legacyId));
    const oldPdf=await mf.dispatchFetch(origin+'/assets/equipment/'+legacyId+'.pdf',{redirect:'manual'});
    assert.equal(oldPdf.status,308);
    assert.equal(new URL(oldPdf.headers.get('location')).pathname,'/assets/equipment/'+id+'.pdf');
  }
  // Upgrading an edited SP80 adds the supplied photograph once, after any existing images.
  const beforePhoto=(await items()).find(item=>item.id===pump.id);
  await db.prepare('DELETE FROM catalog_state WHERE key IN (?,?)').bind('sp80-176rs-photo-v1','boom-pump-commercial-names-v1').run();
  const withFactoryPhoto=(await items()).find(item=>item.id===pump.id);
  assert.deepEqual(withFactoryPhoto.images,[...beforePhoto.images,{url:sp80Photo}]);
  assert.equal(withFactoryPhoto.revision,beforePhoto.revision+1);
  assert.deepEqual((await items()).find(item=>item.id===pump.id),withFactoryPhoto);
  const resetTruckReleases=db.prepare('DELETE FROM catalog_state WHERE key IN (?,?,?,?,?,?)')
    .bind('faw-36m-v1','sinotruk-38m-v1','stal-43m-v1','sp60-132rs-photo-v1','sp80-176rs-photo-v1','boom-pump-commercial-names-v1');
  // Each release adds its truck once and preserves the other records and their revisions.
  for (const {id} of boomTrucks) {
    const before=(await items()).filter(item=>item.id!==id);
    await db.batch([db.prepare('DELETE FROM equipment WHERE id=?').bind(id),resetTruckReleases]);
    const after=await items();
    assert.deepEqual(after.filter(item=>item.id!==id),before);
    assert.equal(after.filter(item=>item.id===id).length,1);
  }
  // Upgrade a previously edited 118RS record as it exists in an installed catalog.
  const legacy = structuredClone(sp60);
  legacy.id = 'sp60-13-118rs';
  legacy.model = 'SP60.13.118RS';
  legacy.locales.en.summary = 'Custom copy for STAL SP60.13.118RS.';
  legacy.images = [{url:'/assets/equipment/sp60-13-118rs.jpg'}, {url:'/media/sp60-13-118rs/abc.jpg'}];
  legacy.specs = [{en:{name:'Dealer note',value:'Local configuration'},es:{name:'Nota',value:'Configuración local'}}];
  delete legacy.revision;
  await db.batch([
    resetTruckReleases,
    db.prepare('DELETE FROM catalog_state WHERE key IN (?,?,?,?,?,?)').bind('sp60-132-v1','p38x-five-section-manual-v1','sp50-ap100-sp120-v1','sp100-21-338-photo-v1','sp120-photo-sp50-manual-v1','sp100-sp120-technical-sheets-v1'),
    db.prepare('UPDATE equipment SET id=?, model_key=?, document=?, revision=4 WHERE id=?')
      .bind(legacy.id, legacy.model.toLowerCase(), JSON.stringify(legacy), sp60.id),
  ]);
  const upgraded = (await items()).find(item => item.id === sp60.id);
  assert.equal(upgraded.model,'SP60.13.132RS');
  assert.equal(upgraded.revision,6);
  assert.equal(upgraded.locales.en.summary,'Custom copy for STAL SP60.13.132RS.');
  assert.deepEqual(upgraded.images,[legacy.images[1],{url:sp60Photo}]);
  assert.equal(upgraded.specs[0].en.value,'60 m³/h');
  assert.deepEqual(upgraded.specs.at(-1),legacy.specs[0]);
  assert.equal((await items()).filter(item => item.model.startsWith('SP60')).length,1);
  // Installed records may already use the STAL model code and contain dealer edits.
  const dieselSheetRelease='sp100-sp120-technical-sheets-v1';
  for (const model of ['SP100.21.338','SP120.21.338']) {
    const canonical=initial.find(item=>item.model===model);
    const stored={...structuredClone(canonical),specs:legacy.specs,images:[{url:'/media/'+canonical.id+'/dealer.jpg'}]};
    delete stored.revision;
    stored.locales.es.summary='Descripción del distribuidor';
    await db.batch([
      db.prepare('UPDATE equipment SET document=?, revision=3 WHERE id=?').bind(JSON.stringify(stored),canonical.id),
      resetTruckReleases,
      db.prepare('DELETE FROM catalog_state WHERE key=?').bind(dieselSheetRelease),
    ]);
    const readUpdated=async()=>(await items()).find(item=>item.id===canonical.id);
    const result=await readUpdated();
    assert.equal(result.revision,4);
    assert.deepEqual(result.specs,[...canonical.specs,...stored.specs]);
    assert.deepEqual(result.images,stored.images);
    assert.equal(result.locales.es.summary,stored.locales.es.summary);
    assert.equal((await readUpdated()).revision,4);
  }
  for (const [previous,model] of [['AP100','SP100.21.338'],['SP120','SP120.21.338'],['SP50','SP50.16.132']]) {
    const current=initial.find(item=>item.model===model);
    const id=previous.toLowerCase();
    const oldRecord={...structuredClone(current),id,model:previous,images:[{url:'/media/'+id+'/abc.jpg'}],specs:legacy.specs};
    oldRecord.locales.es.summary=previous+' / '+model;
    delete oldRecord.revision;
    await db.batch([
      resetTruckReleases,
      db.prepare('DELETE FROM catalog_state WHERE key IN (?,?)').bind('sp120-photo-sp50-manual-v1','sp100-sp120-technical-sheets-v1'),
      db.prepare('UPDATE equipment SET id=?,model_key=?,document=?,revision=4 WHERE id=?')
        .bind(id,id,JSON.stringify(oldRecord),current.id),
    ]);
    const converted=(await items()).find(item=>item.id===current.id);
    assert.equal(converted.revision,5);
    assert.equal(converted.locales.es.summary,model+' / '+model);
    assert.deepEqual(converted.images,[...current.images,...oldRecord.images]);
    assert.deepEqual(converted.specs,[...current.specs,...oldRecord.specs]);
  }
  assert.equal((await items()).length,12);
  for(const item of await items())await check(await remove(item),200);
  await db.prepare('DELETE FROM catalog_state WHERE key IN (?,?)').bind('sp60-132-v1','p38x-five-section-manual-v1').run();
  assert.deepEqual(await items(),[]);
  assert.match(await (await get('/')).text(),/Please contact sales/);
  assert.match(await (await get('/es/')).text(),/Consulte con ventas/);
  assert.match(await (await get('/de/')).text(),/Maschinenverfügbarkeit/);
  console.log('Passed: EN/DE/ES routes, navigation, brand story, review-only fictional testimonials, legacy translations, trilingual catalog, access restrictions, twelve products, category filter and reassignment, loader photographs and specifications, create, read, image upload and removal, specs, duplicate, revision conflicts, delete, and persistent empty inventory.');
}finally{await mf.dispose();}
