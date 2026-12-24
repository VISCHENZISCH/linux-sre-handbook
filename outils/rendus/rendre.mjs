import {chromium} from 'playwright-core';import fs from 'fs';
const [,,w,N,dir,...jobs]=process.argv;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,200)));p.on('pageerror',e=>console.log(e.message));
await p.setContent('<body></body>');await p.addScriptTag({path:'out.js'});
for(const j of jobs){const t=Date.now(),[n,s]=j.split(':');const u=await p.evaluate(([n,s,w,N])=>window.rendu(n,s,w,N),[n,s==='sombre',+w,+N]);const f=`${dir}/${n}${s?'-'+s:''}.webp`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));console.log(f,(fs.statSync(f).size/1024|0)+'Ko',Date.now()-t+'ms')}
await b.close();
