const fs=require('fs'),path=require('path');const pp=require('/root/.claude/plugins/synced/56384e81-c3ed-4cfe-bc4a-1898ff01b553_c6b8148e-32dc-4e70-928f-a4db84a2d064/majed-video/video-ad-editor/node_modules/puppeteer-core');
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:1080,height:1920});await p.goto('file://'+path.join(__dirname,'cover.html'));
for(const [f,fx,v,o] of [['frame_26.jpg',1150,'crack','cover_1.jpg'],['frame_64.jpg',1140,'crack','cover_2.jpg'],['frame_8.2.jpg',1130,'gold','cover_3.jpg']]){
 const d=await p.evaluate((s,fx,v)=>window.make(s,fx,v),'file://'+path.join(__dirname,f),fx,v);fs.writeFileSync(path.join(__dirname,o),Buffer.from(d,'base64'));}
await b.close();})();
