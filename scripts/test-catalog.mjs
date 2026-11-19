import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
  const initial=await items();assert.equal(initial.length,3);
  const admin=await (await check(await get('/admin/',owner),200)).text();
  assert.equal(JSON.parse(admin.match(/id="catalog-data">(.*?)<\/script>/)[1]).length,3);
  const sample=draft(initial[0]);sample.model='STAL QA';
  sample.locales.es.name='Equipo de prueba';sample.locales.en.name='Test equipment';
  sample.specs=[{es:{name:'Prueba',value:'10 & 20'},en:{name:'Test',value:'10 & 20'}}];
  sample.images=[{upload:'file-1'},{upload:'file-2'}];
  const created=(await (await check(await save(sample,{'file-1':image,'file-2':image}),201)).json()).item;
  assert.equal(created.revision,1);assert.equal(created.images.length,2);
  const url=created.images[0].url;await check(await get(url),200);
  assert.match(await (await get('/')).text(),/10 &amp; 20/);
  assert.match(await (await get('/en/')).text(),/Test equipment/);
  await check(await save(sample,{'file-1':image,'file-2':image}),409);
  const change=draft(created);change.model='STAL QA EDIT';change.images=[{url:created.images[1].url}];change.locales.en.name='Changed model';change.specs=[];
  const updated=(await (await check(await save(change,{},created),200)).json()).item;
  assert.equal(updated.revision,2);
  assert.equal((await items()).find(p=>p.id===created.id).model,'STAL QA EDIT');
  await check(await save(change,{},created),409);await check(await remove(created),409);
  await check(await remove(updated,{}),403);
  await check(await mf.dispatchFetch(origin+api+'/'+updated.id,{method:'DELETE',headers:{...owner,origin:'https://other.test','if-match':'"2"'}}),403);
  await check(await remove(updated),200);
  assert.equal((await items()).length,3);
  await check(await get(url),404);
  for(const item of await items())await check(await remove(item),200);
  assert.deepEqual(await items(),[]);
  assert.match(await (await get('/')).text(),/Consulte con ventas/);
  console.log('Passed: bilingual catalog, access restrictions, three original products, create, read, image upload and removal, specs, duplicate, revision conflicts, delete, and persistent empty inventory.');
}finally{await mf.dispose();}
