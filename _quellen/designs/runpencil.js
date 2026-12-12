const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent('<html><body></body></html>');
await p.addScriptTag({content:require('fs').readFileSync(__dirname+'/genpencil.js','utf8')});
const out=await p.evaluate(()=>window.genPencil());require('fs').writeFileSync(process.argv[2],JSON.stringify(out));console.log(Object.keys(out).length,'Bilder');await b.close();})();
