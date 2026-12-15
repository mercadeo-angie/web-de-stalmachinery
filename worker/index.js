import { shells, assets } from 'virtual:stal-assets';
import { previousBoomPumpIds } from './boom-pump-names.js';
import { listEquipment } from './catalog.js';
import { renderPublic } from './render.js';
import { manage, RequestError } from './manage.js';

import { adminText } from '../src/content/admin.js';
import { sitePath } from '../src/content/languages.js';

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
function accessPage(path, lang, signedIn) {
  const text = adminText[lang];
  const title = signedIn ? text.restricted : text.signinTitle;
  const link = signedIn ? sitePath(lang) : '/signin-with-chatgpt?return_to=' + encodeURIComponent(path);
  const label = signedIn ? text.site : text.signin;
  return html(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · STAL</title><link rel="stylesheet" href="/admin.css"><main class="access"><img src="/stal-logo.png" width="120" alt="STAL"><h1>${title}</h1><a class="btn primary" target="_top" href="${link}">${label}</a></main></html>`,signedIn?403:401);
}
async function route(request,env,ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const admin=owner(request,env);
  const api=path.match(/^\/api\/admin\/equipment(?:\/([a-z0-9-]{1,80}))?\/?$/);
  if (api) {
    if (!admin) return json({error:'forbidden'},403);
    return json(await manage(request,env,Object.hasOwn(previousBoomPumpIds,api[1]) ? previousBoomPumpIds[api[1]] : api[1],ctx),request.method==='POST'?201:200);
  }
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
  const page = path.match(/^\/(?:(en|de|es)(?=\/|$)\/?)?(admin(?=\/|$)\/?)?(?:index\.html)?$/);
  if (page) {
    const lang = page[1] || 'en';
    if (page[2]) {
      if (!admin) return accessPage(path,lang,Boolean(request.headers.get('oai-authenticated-user-id')));
      const items = await listEquipment(env.DB);
      const serialized = JSON.stringify(items).replaceAll('<','\\u003c');
      return html(shells['admin-'+lang].replace(/(<script[^>]*id="catalog-data"[^>]*>)\[\](<\/script>)/, (_, start, end) => start+serialized+end));
    }
    // The ordinary site never includes sample quotes, even for an editor.
    const review = env.STAL_LOCAL_REVIEW ||
      (url.searchParams.get('preview') === '1' && request.headers.get('oai-authenticated-user-id'));
    const shell = shells[lang].replace(/<template id="testimonial-preview"[^>]*>([\s\S]*?)<\/template>/, review ? '$1' : '');
    return html(renderPublic(shell,await listEquipment(env.DB),lang,admin,url.searchParams.get('category')));
  }
  if (/^\/media\/[a-z0-9-]+\/[a-f0-9-]+\.(jpg|png|webp)$/.test(path)) {
    const item=await env.BUCKET.get(path.slice(7));
    if (!item) return new Response(null,{status:404});
    const headers=new Headers({'cache-control':'private, max-age=3600','x-content-type-options':'nosniff'});
    item.writeHttpMetadata(headers); headers.set('etag',item.httpEtag);
    return new Response(item.body,{headers});
  }
  const legacyAsset=path.match(/^\/assets\/equipment\/([a-z0-9-]+)\.(pdf|webp)$/);
  if (legacyAsset && Object.hasOwn(previousBoomPumpIds,legacyAsset[1])) {
    url.pathname='/assets/equipment/'+previousBoomPumpIds[legacyAsset[1]]+'.'+legacyAsset[2];
    return Response.redirect(url.toString(),308);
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
