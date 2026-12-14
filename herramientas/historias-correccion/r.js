// Uso: node r.js <ruta absoluta a t.html> <carpeta de salida>
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const n of [1,2,3]){await p.goto('file://'+process.argv[2]+'#'+n);await p.reload();await p.waitForTimeout(400);
await p.screenshot({path:process.argv[3]+'/correccion-sfnarrow-'+n+'.jpg',type:'jpeg',quality:88})}await b.close()})();
