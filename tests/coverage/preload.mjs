import { registerHooks } from 'node:module';
const main=new URL('../../src/main.ts',import.meta.url).href;
const css=new URL('../../src/style.css',import.meta.url).href;
registerHooks({resolve(spec,ctx,next){if(spec==='./style.css'&&ctx.parentURL===main)return {url:css,shortCircuit:true};return next(spec,ctx);},
load(url,ctx,next){if(url===css)return {format:'module',source:'',shortCircuit:true};return next(url,ctx);}});
