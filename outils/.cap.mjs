import { chromium } from "@playwright/test";
const [,,S,port,tag]=process.argv; const b=await chromium.launch({channel:"chrome"});
await Promise.all([[390,844,"light"],[390,844,"dark"],[800,1000,"light"],[1360,800,"light"]].map(async([w,h,c])=>{
 const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:"reduce",colorScheme:c}); await p.goto(`http://localhost:${port}/`);
 for(let y=0;y<9000;y+=600){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(60);} await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300);
 await p.screenshot({path:`${S}/${tag}-${w}-${c}.png`,fullPage:true});
}));await b.close();
