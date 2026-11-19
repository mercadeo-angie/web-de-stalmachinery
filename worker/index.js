import { shells, assets } from 'virtual:stal-assets';
import { listEquipment } from './catalog.js';
import { renderPublic } from './render.js';
import { manage, RequestError } from './manage.js';

const noStore = {'cache-control':'private, no-store', 'x-content-type-options':'nosniff'};
function owner(request, env) {
  const id=request.headers.get('oai-authenticated-user-id');
  const email=request.headers.get('oai-authenticated-user-email');
  return Boolean(id && email && env.STAL_ADMIN_EMAIL && email.trim().toLowerCase()===env.STAL_ADMIN_EMAIL.trim().toLowerCase());
}
function html(body, status=200) {
  return new Response(body,{status,headers:{...noStore,'content-type':'text/html; charset=utf-8'}});
}
function json(data,status=200) { return Response.json(data,{status,headers:noStore}); }
function accessPage(path, signedIn) {
  const en=path.startsWith('/en/');
  const title=signedIn ? (en?'Administrator access required':'Acceso reservado a administración') : (en?'Sign in to manage the catalog':'Inicie sesión para administrar el catálogo');
  const link=signedIn ? '/' : '/signin-with-chatgpt?return_to='+encodeURIComponent(path);
  const label=signedIn ? (en?'View website':'Ver sitio web') : (en?'Sign in with ChatGPT':'Iniciar sesión con ChatGPT');
  return html(`<!doctype html><html lang="${en?'en':'es'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · STAL</title><link rel="stylesheet" href="/admin.css"><main class="access"><img src="/stal-logo.png" width="120" alt="STAL"><h1>${title}</h1><a class="btn primary" target="_top" href="${link}">${label}</a></main></html>`,signedIn?403:401);
}
async function route(request,env,ctx) {
  const path=new URL(request.url).pathname;
  const admin=owner(request,env);
  const api=path.match(/^\/api\/admin\/equipment(?:\/([a-z0-9-]{1,80}))?\/?$/);
  if (api) {
    if (!admin) return json({error:'forbidden'},403);
    return json(await manage(request,env,api[1],ctx),request.method==='POST'?201:200);
  }
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
  const lang=path.startsWith('/en/')?'en':'es';
  if (/^\/(?:en\/)?admin(?:\/|\/index\.html)?$/.test(path)) {
    if (!admin) return accessPage(path,Boolean(request.headers.get('oai-authenticated-user-id')));
    const items=await listEquipment(env.DB);
    const serialized=JSON.stringify(items).replaceAll('<','\\u003c');
    return html(shells['admin-'+lang].replace(/(<script[^>]*id="catalog-data"[^>]*>)\[\](<\/script>)/, (_, start, end) => start+serialized+end));
  }
  if (['/','/index.html','/en','/en/','/en/index.html'].includes(path)) {
    const locale=path==='/en'?'en':lang;
    return html(renderPublic(shells[locale],await listEquipment(env.DB),locale,admin));
  }
  if (/^\/media\/[a-z0-9-]+\/[a-f0-9-]+\.(jpg|png|webp)$/.test(path)) {
    const item=await env.BUCKET.get(path.slice(7));
    if (!item) return new Response(null,{status:404});
    const headers=new Headers({'cache-control':'private, max-age=3600','x-content-type-options':'nosniff'});
    item.writeHttpMetadata(headers); headers.set('etag',item.httpEtag);
    return new Response(item.body,{headers});
  }
  const asset=Object.hasOwn(assets,path) && assets[path];
  if (!asset) return new Response('Not found',{status:404});
  const [type,data]=asset;
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  return new Response(bytes,{headers:{'content-type':type,'cache-control':'private, max-age=0, must-revalidate','x-content-type-options':'nosniff'}});
}
export default {
  async fetch(request,env,ctx) {
    try {
      const response=await route(request,env,ctx);
      return request.method==='HEAD'?new Response(null,response):response;
    } catch (error) {
      if (error instanceof RequestError) return json({error:error.message},error.status);
      console.error('STAL request error',error.name,error.message);
      return json({error:'unavailable'},503);
    }
  }
};
