const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const D=JSON.parse(fs.readFileSync(process.argv[2]));for(const d of D){await p.goto('file://'+process.argv[3]+'#'+encodeURIComponent(JSON.stringify(d)));await p.reload();await p.waitForTimeout(300);
await p.screenshot({path:process.argv[4]+'/'+d[0]+'-'+d[1]+(d[2]=='v'?'-v2':'')+'.jpg',type:'jpeg',quality:88})}await b.close()})();
