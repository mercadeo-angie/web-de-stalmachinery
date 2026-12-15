import { readdir, readFile } from 'node:fs/promises';
import { Miniflare } from 'miniflare';

export async function localRuntime({persistent=false, review=false, owner='local-admin@example.test'}={}) {
  const migrations=[];
  for(const name of (await readdir('drizzle')).filter(s=>s.endsWith('.sql')).sort()) {
    const sql=await readFile('drizzle/'+name,'utf8');
    migrations.push({name,statements:sql.split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean)});
  }
  // Run local-only migrations inside the simulated Worker, against its own D1 binding.
  const entry=`import site from './site.mjs';
    let ready;
    async function migrate(db) {
      await db.prepare('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)').run();
      for(const migration of ${JSON.stringify(migrations)}) {
        if (await db.prepare('SELECT name FROM local_migrations WHERE name=?').bind(migration.name).first()) continue;
        await db.batch([...migration.statements.map(s=>db.prepare(s)),db.prepare('INSERT INTO local_migrations (name) VALUES (?)').bind(migration.name)]);
      }
    }
    export default {async fetch(request,env,ctx){
      ready ??= migrate(env.DB).catch(e=>{ready=null;throw e;});await ready;
      return site.fetch(request,env,ctx);
    }};`;
  const mf=new Miniflare({
    host:'127.0.0.1', modules:[
      {type:'ESModule',path:'local.mjs',contents:entry},
      {type:'ESModule',path:'site.mjs',contents:await readFile('dist/server/index.js','utf8')}
    ],
    compatibilityDate:'2025-09-01',d1Databases:{DB:'stal-local-catalog'},r2Buckets:['BUCKET'],
    bindings:{STAL_ADMIN_EMAIL:owner, STAL_LOCAL_REVIEW:review},d1Persist:persistent?'.stal-local/db':false,r2Persist:persistent?'.stal-local/photos':false,cf:false
  });
  await mf.ready;
  return mf;
}
