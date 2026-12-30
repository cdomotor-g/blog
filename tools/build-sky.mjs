// Makes src/js/sky.js from tools/sky/ and src/js/viewer.js from tools/viewer.src.js.
// Only needed after changing those:  npm i three esbuild && node tools/build-sky.mjs
import {createRequire} from 'node:module';const NM=process.env.NM,es=createRequire(NM?NM+'/':import.meta.url)('esbuild');
const o={bundle:true,minify:true,target:'es2020',nodePaths:NM?[NM+'/node_modules']:[],legalComments:'none'};
es.buildSync({...o,entryPoints:['tools/sky/main.js'],format:'iife',outfile:'src/js/sky.js'});
es.buildSync({...o,entryPoints:['tools/viewer.src.js'],format:'esm',outfile:'src/js/viewer.js'});
