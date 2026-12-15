import http from 'node:http';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { spawnSync } from 'node:child_process';
import { localRuntime } from './local-runtime.mjs';

const args=process.argv.slice(2);
const option=(key, fallback)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;
const host=option('--host','127.0.0.1'), port=Number(option('--port',4321));
const result=spawnSync(process.execPath,['node_modules/astro/bin/astro.mjs','build'],{stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
await import('./build-worker.mjs');
const owner='local-admin@example.test';
const mf=await localRuntime({persistent:true,review:true,owner});
const localHosts=new Set(['127.0.0.1','localhost','[::1]']);
const localSession=crypto.randomBytes(32).toString('hex');
const localSignin=localHosts.has(host)&&process.env.SITES_MANAGED_LINUX_CONTAINER!=='1';
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://'+req.headers.host);
    const headers=new Headers();
    for(const [key,value] of Object.entries(req.headers)) {
      if(!key.startsWith('oai-')&&value!=null) headers.set(key,Array.isArray(value)?value.join(','):value);
    }
    if(localSignin&&localHosts.has(url.hostname)){
      if(url.pathname==='/local-admin-login'&&url.searchParams.get('key')===localSession){
        res.writeHead(303,{'location':'/admin/','set-cookie':'stal_local='+localSession+'; HttpOnly; SameSite=Strict; Path=/'});return res.end();
      }
      if((headers.get('cookie')||'').split(';').some(v=>v.trim()==='stal_local='+localSession)){
        headers.set('oai-authenticated-user-id','local-editor');headers.set('oai-authenticated-user-email',owner);
      }
    }
    const init={method:req.method,headers};
    if(!['GET','HEAD'].includes(req.method)){init.body=Readable.toWeb(req);init.duplex='half';}
    const response=await mf.dispatchFetch(url.href,init);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    if(response.body)Readable.fromWeb(response.body).pipe(res);else res.end();
  }catch{res.writeHead(500);res.end('Local preview unavailable');}
});
server.listen(port,host,()=>{
  console.log('STAL local preview: http://'+host+':'+port+'/');
  if(localSignin)console.log('Local administrator: http://'+host+':'+port+'/local-admin-login?key='+localSession);
});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,async()=>{server.close();await mf.dispose();process.exit(0);});
