// node rec.js anim.html '<json>' outdir  -> frames
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.argv[2]+'#'+encodeURIComponent(process.argv[3]));await p.waitForFunction(()=>typeof window.draw==='function');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const fps=24,dur=+(process.argv[5]||7);fs.mkdirSync(process.argv[4],{recursive:true});
for(let i=0;i<fps*dur;i++){const u=await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',0.85)},i/fps);
fs.writeFileSync(process.argv[4]+'/f'+String(i).padStart(4,'0')+'.jpg',Buffer.from(u.split(',')[1],'base64'))}await b.close()})();
