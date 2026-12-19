const fs=require('node:fs');
const vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('edit.js','utf8'),ctx);vm.runInNewContext(fs.readFileSync('map.js','utf8'),ctx);
const cfg=ctx.window.MHS_CONFIG;
if(!cfg.npc.image.startsWith('data:')){
 const ext=cfg.npc.image.split('.').pop().toLowerCase();
 const mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext];
 if(!mime)throw Error('Use a local PNG, JPEG or WebP NPC image.');
 cfg.npc.image='data:'+mime+';base64,'+fs.readFileSync(cfg.npc.image).toString('base64');
}
const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const prefix=fs.readFileSync('index.html','utf8').split('<script src="edit.js">')[0].replace('src="assets/joe.png"','src="'+cfg.npc.image+'"');
const js=fs.readFileSync('app.js','utf8').replace("const source='<!doctype html>\\n'+document.documentElement.outerHTML;","const source='<!doctype html>\\n'+document.documentElement.outerHTML;window.MHS_BUNDLE=source;");
const html=prefix+'<script>window.MHS_CONFIG='+safe(cfg)+';window.MHS_MAP=/*beginDesign*/'+safe(ctx.window.MHS_MAP)+'/*endDesign*/;</script><script>'+js+'</script></html>';
fs.writeFileSync('bundle.js','window.MHS_BUNDLE='+safe(html)+';');
fs.writeFileSync('MHS-Walk.html',html);
console.log('Built MHS-Walk.html and refreshed portable exports.');
