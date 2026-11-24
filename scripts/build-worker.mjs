import { build } from 'esbuild';
import { readdirSync, readFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import path from 'node:path';

const base='.astro/site-shell';
const files=readdirSync(base,{recursive:true,withFileTypes:true}).filter(d=>d.isFile());
const shells={}, assets={};
const pages={
  'index.html':'en', 'admin/index.html':'admin-en',
  'de/index.html':'de', 'de/admin/index.html':'admin-de',
  'es/index.html':'es', 'es/admin/index.html':'admin-es'
};
const types={'.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff':'font/woff','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml'};
for (const file of files) {
  const filename=path.join(file.parentPath,file.name);
  const relative=path.relative(base,filename).split(path.sep).join('/');
  if (pages[relative]) shells[pages[relative]]=readFileSync(filename,'utf8');
  else if (types[path.extname(filename)]) assets['/'+relative]=[types[path.extname(filename)],readFileSync(filename).toString('base64')];
}
if (Object.keys(shells).length!==Object.keys(pages).length) throw Error('Missing Astro page');
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/server',{recursive:true});
cpSync('.openai/hosting.json','dist/.openai/hosting.json');
await build({entryPoints:['worker/index.js'],outfile:'dist/server/index.js',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,
  plugins:[{name:'astro-shells',setup(plugin){
    plugin.onResolve({filter:/^virtual:stal-assets$/},()=>({path:'assets',namespace:'stal'}));
    plugin.onLoad({filter:/.*/,namespace:'stal'},()=>({contents:'export const shells='+JSON.stringify(shells)+';export const assets='+JSON.stringify(assets)+';'}));
  }}]});
