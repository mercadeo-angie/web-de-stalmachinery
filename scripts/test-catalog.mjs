import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { unpack } from '../worker/catalog.js';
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
  const initial=await items();assert.equal(initial.length,6);
  const admin=await (await check(await get('/admin/',owner),200)).text();
  assert.equal(JSON.parse(admin.match(/id="catalog-data">(.*?)<\/script>/)[1]).length,6);
  for (const [code, path, story] of [['en','/','Our story'],['de','/de/','Unsere Geschichte'],['es','/es/','Nuestra historia']]) {
    const home = await (await check(await get(path),200)).text();
    assert.ok(home.includes('<html lang="'+code+'"'));
    assert.ok(home.indexOf(story) >= 0 && home.indexOf(story) < home.indexOf('data-slide'));
    assert.deepEqual([...home.matchAll(/<a [^>]*?hreflang="(en|de|es)"[^>]*?data-lang-link/g)].map(match => match[1]),['en','de','es']);
    assert.ok(home.includes('mailto:sales@stalmachinery.com'));
    assert.equal((home.match(/class="product" id=/g) || []).length,6);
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
  delete old.specs[0].de;
  const migrated = unpack({document:JSON.stringify(old),revision:7});
  assert.equal(migrated.category,'pumps');
  assert.equal(migrated.locales.de.name,'Autobetonpumpe mit Verteilermast');
  assert.equal(migrated.specs[0].de.name,'Ausführung');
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
  assert.deepEqual(idsOnPage(await (await get('/?category=mixers')).text()),['m-16']);
  assert.deepEqual(idsOnPage(await (await get('/?category=pumps')).text()),['p38x-5rz','sp60-13-118rs','sp80-16-176rs']);
  const pump = initial.find(item => item.model === 'SP80.16.176RS');
  assert.equal(pump.category,'pumps');
  assert.equal(pump.specs.length,21);
  assert.deepEqual(pump.images,[]);
  for (const [code,path] of [['en','/'],['de','/de/'],['es','/es/']]) {
    const page = await (await get(path+'?category=pumps')).text();
    const card = page.match(/<article class="product" id="sp80-16-176rs"[^>]*>([\s\S]*?)<\/article>/)[1];
    for (const field of pump.specs) {
      assert.ok(card.includes(field[code].name));
      assert.ok(card.includes(field[code].value));
    }
    assert.ok(!page.includes('src="undefined"'));
    assert.ok(!page.includes('id="slide-sp80-16-176rs"'));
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
  assert.equal((await items()).length,6);
  await check(await get(url),404);
  for(const item of await items())await check(await remove(item),200);
  assert.deepEqual(await items(),[]);
  assert.match(await (await get('/')).text(),/Please contact sales/);
  assert.match(await (await get('/es/')).text(),/Consulte con ventas/);
  assert.match(await (await get('/de/')).text(),/Maschinenverfügbarkeit/);
  console.log('Passed: EN/DE/ES routes, navigation, brand story, legacy translations, trilingual catalog, access restrictions, six products, category filter and reassignment, loader photographs and specifications, create, read, image upload and removal, specs, duplicate, revision conflicts, delete, and persistent empty inventory.');
}finally{await mf.dispose();}
