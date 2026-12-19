
'use strict';
(()=>{
const config=window.MHS_CONFIG;
const $=id=>document.getElementById(id), view=$('view');
const source='<!doctype html>\n'+document.documentElement.outerHTML;
const embedded=window.MHS_MAP;
const sections=['Main','Outdoors','Stadium','Lobby','Auditorium','A Wing','Upstairs'];
const defaultTrack=readID(config.music.Main)||'Qu5GIMiRKiw';
const cleanTracks=raw=>Object.fromEntries(sections.map(k=>[k,/^[a-zA-Z0-9_-]{11}$/.test(raw?.[k])?raw[k]:k==='Main'?defaultTrack:'']));
let tracks=cleanTracks(Object.fromEntries(Object.entries(config.music).map(([k,v])=>[k,readID(v)||'']))),region='Outdoors',playing='',enabled=false;
function readID(s){
 s=s.trim();if(!s||/^[\w-]{11}$/.test(s))return s;
 try{const u=new URL(s),host=u.hostname.replace(/^(www|m)\./,'');
 const v=host==='youtu.be'?u.pathname.slice(1):host==='youtube.com'?u.searchParams.get('v')||u.pathname.split('/')[2]:'';
 return /^[\w-]{11}$/.test(v)?v:null}catch{return null}
}
const inputs=sections.map(k=>{
 const l=document.createElement('label'),input=document.createElement('input');l.textContent=k;input.placeholder=k==='Main'?defaultTrack:'Use main track';l.append(input);$('trackInputs').append(l);return input
});
$('tracksBtn').onclick=()=>{
 inputs.forEach((el,i)=>el.value=tracks[sections[i]]);$('trackError').textContent='';$('tracks').showModal()
};
$('resetTracks').onclick=()=>{tracks=cleanTracks(Object.fromEntries(Object.entries(config.music).map(([k,v])=>[k,readID(v)||''])));persist();syncTrack();$('tracks').close()};
$('trackCancel').onclick=()=>$('tracks').close();
$('trackForm').onsubmit=e=>{
 e.preventDefault();const ids=inputs.map(el=>readID(el.value));
 if(ids.includes(null)){$('trackError').textContent='Check the link for '+sections[ids.indexOf(null)];return}
 const old=snapshot();tracks=cleanTracks(Object.fromEntries(sections.map((s,i)=>[s,ids[i]])));record(old);$('tracks').close();syncTrack()
};
function syncTrack(){
 if(!enabled)return;
 const id=tracks[region]||tracks.Main;
 $('regionText').textContent=region+(tracks[region]?' · Custom track':' · Main track');
 if(playing===id)return;
 playing=id;$('yt').src='https://www.youtube.com/embed/'+id+'?start=1&autoplay=1&loop=1&playlist='+id;
 $('ytLink').href='https://www.youtube.com/watch?v='+id+'&t=1s'
}
$('music').onclick=()=>{enabled=true;$('player').hidden=false;syncTrack()};
$('stopMusic').onclick=()=>{enabled=false;playing='';$('yt').removeAttribute('src');$('player').hidden=true};
const batches=[],white='#ffffff',navy='#10264b',gold='#ffcd54',trim='#dadbd2';
function fill(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
const W=240,H=160,N=W*H,canvas=$('plan'),ctx=canvas.getContext('2d'),editor=$('editor');
const palette={Wall:'#253e59',Door:'#11987e',Locker:'#467bc0',Desk:'#be874d',Bench:'#91648e',Stairs:'#cf582d'};
const colors=['#1c7499','#7752b3','#00816b','#b45420','#a6386d','#466d2d'];
const patterns=['Marble','Tile','Checkerboard','Wood','Carpet','Terrazzo','Solid'];
function checkStyle(r){
 return r&&[r.x,r.y,r.w,r.h].every(Number.isInteger)&&r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=W&&r.y+r.h<=H&&
 typeof r.name==='string'&&r.name.length<=40&&typeof r.notes==='string'&&r.notes.length<=5000&&typeof r.stripe==='boolean'&&
 patterns.includes(r.pattern)&&[r.wall,r.base,r.accent].every(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))
}
function texturePaint(c,r){
 let seed=23;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 fill(c,r.base,0,0,128,128);
 if(r.pattern==='Marble'){
 const u=c.canvas.width/128;c.save();c.scale(u,u);c.scale(.25,.25);
 fill(c,r.base,0,0,512,512);
 for(let i=0;i<16;i++){
 c.save();c.translate(i%4*128,Math.floor(i/4)*128);c.beginPath();c.rect(0,0,128,128);c.clip();
 if(rand()>.5){c.translate(128,0);c.scale(-1,1)}
 for(let j=0;j<5;j++){
 let y=rand()*200-110;const slope=rand()*.72+.22;
 c.beginPath();c.moveTo(0,y);
 for(let x=1;x<=132;x+=2){y+=slope*2+(rand()-.5)*3.9;c.lineTo(x,y)}
 for(const [width,opacity] of [[17,.028],[6,.052],[.95,.16]]){
 c.lineWidth=width;c.strokeStyle='rgba(110,128,152,'+opacity+')';c.stroke()
 }
 }
 fill(c,'#a4adb9',0,0,128,1.4);fill(c,'#a4adb9',0,0,1.4,128);c.restore()
 }
 c.restore();return
 }
 if(r.pattern==='Tile'||r.pattern==='Checkerboard'){
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 if(r.pattern==='Checkerboard'&&(i+j)%2)fill(c,r.accent,i*32,j*32,32,32);
 fill(c,'#0003',i*32,j*32,32,1);fill(c,'#0003',i*32,j*32,1,32)
 }
 }
 if(r.pattern==='Wood')for(let j=0;j<8;j++){
 fill(c,'rgba(35,15,0,'+(rand()*.2)+')',0,j*16,128,16);fill(c,'#29160670',0,j*16,128,1);
 fill(c,'#29160670',Math.floor(rand()*128),j*16,1,16)
 }
 const count={Carpet:8500,Terrazzo:850,Wood:390}[r.pattern]||0;
 for(let n=0;n<count;n++){
 const wood=r.pattern==='Wood',chips=r.pattern==='Terrazzo';
 fill(c,chips&&n%3===0?r.accent:rand()<.5?'#ffffff30':'#00000029',rand()*128,rand()*128,wood?rand()*36:chips?2:1,chips?2:1)
 }
}
const fields=['wall','base','accent','pattern','notes'];
function readFinish(){
 return {name:$('areaName').value.trim(),...Object.fromEntries(fields.map(k=>[k,$(k).value])),stripe:$('stripe').checked}
}
function preview(){
 const r=readFinish(),c=$('swatch').getContext('2d'),tile=document.createElement('canvas');tile.width=tile.height=128;
 texturePaint(tile.getContext('2d'),r);
 fill(c,r.wall,0,0,480,53);if(r.stripe)fill(c,r.accent,0,29,480,6);fill(c,'#192c3d',0,50,480,4);
 for(let x=0;x<480;x+=96)c.drawImage(tile,x,54,96,96)
}
function contains(r,x,y){return x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h}
function roomDesign(rect,old){
 const point=rect.w===1&&rect.h===1;
 const existing=point&&plan.styles.slice().reverse().find(r=>contains(r,rect.x,rect.y));
 if(existing)rect=existing;
 else if(point){
 const key=plan.labels[rect.y*W+rect.x]?.toLowerCase();
 const preset={'auditorium':[100,68,26,25],'main entrance':[127,69,7,24],'security office':[135,79,6,7]}[key];
 if(Array.isArray(preset)){
 const [x,y,w,h]=preset;if(contains({x,y,w,h},rect.x,rect.y))rect={x,y,w,h}
 }
 }
 const {x,y,w,h}=rect;
 const label=Object.entries(plan.labels).find(([i])=>contains(rect,i%W,Math.floor(i/W)));
 const current=existing||{name:label?.[1]||'',wall:'#faf9f5',base:'#fdfdfb',accent:'#215699',stripe:true,pattern:'Marble',notes:''};
 $('sizeInfo').textContent='Floor '+(level+1)+' · '+w+' × '+h+' m · Includes walls bordering this area';
 $('chairBox').hidden=current.role!=='seating';$('chairColor').value=current.seat||'#e1e5e2';
 $('areaName').value=current.name;fields.forEach(k=>$(k).value=current[k]);$('stripe').checked=current.stripe;
 const d=$('finish');$('discard').hidden=!existing;
 $('dismiss').onclick=()=>d.close();
 $('discard').onclick=()=>{plan.styles.splice(plan.styles.indexOf(existing),1);d.close();record(old)};
 $('finishForm').oninput=preview;
 $('finishForm').onsubmit=e=>{
 e.preventDefault();const r={...existing,x,y,w,h,...readFinish()};if(r.role==='seating')r.seat=$('chairColor').value;if(!r.name){$('areaName').focus();return}
 if(existing)plan.styles.splice(plan.styles.indexOf(existing),1);
 plan.styles.push(r);d.close();record(old)
 };
 d.onclose=draw;preview();d.showModal();$('areaName').focus()
}

const blank=()=>({styles:[],cells:Array(N).fill(''),labels:{},wings:[],start:90*W+120});
function migrate(p){
 const f=blank(),idx=i=>(Math.floor(i/40)+68)*W+i%40+100;
 if(p.width!==40||p.height!==24||p.cells.length!==960)throw Error();
 p.cells.forEach((t,i)=>f.cells[idx(i)]=t);
 for(const [i,n] of Object.entries(p.labels))f.labels[idx(+i)]=n;
 f.start=idx(p.start);return f
}
function auditorium(){
 const hall=plan.styles.find(r=>r.role==='house');
 if(!hall)return null;
 const platform=plan.styles.find(r=>r.role==='platform');
 const banks=plan.styles.filter(r=>r.role==='seating');
 return {hall,platform,banks}
}
function seatList(r,visit){
 const count=Math.max(1,Math.floor((r.h-.4)/.65));
 for(let x=r.x+.72;x<r.x+r.w-.48;x+=1.38)
 for(let i=0;i<count;i++)visit(x,r.y+r.h/2+(i-(count-1)/2)*.65,i,count)
}
const stairCenters=[69.5,91.5];
function floorPlan(c,s){
 const a=auditorium();if(!a)return;
 const {hall:h,platform:p,banks}=a;
 for(const r of [h,p,...banks])if(r)fill(c,r.base,r.x*s,r.y*s,r.w*s,r.h*s);
 if(p){
 for(const z of stairCenters)for(let j=0;j<9;j++)fill(c,j%2?'#7b4f32':'#bea174',(107+j*.27)*s,(z-.9)*s,.27*s,1.8*s);
 fill(c,p.wall,100*s,68*s,.5*s,25*s)
 }
 fill(c,'#08090b',125.55*s,81.15*s,.45*s,2.7*s);
 fill(c,'#18191e',124.59*s,81.58*s,.84*s,1.84*s);
 for(const z of [70.7,90.3])fill(c,'#e5ecee',107*s,(z-2.3)*s,.3*s,4.6*s);
 for(const bank of banks)seatList(bank,(x,z)=>{fill(c,bank.seat,(x-.22)*s,(z-.27)*s,.44*s,.54*s)});
}

function demo(){
 const p=blank(),idx=(x,y)=>(y+67)*W+x+99;
 const row=(a,b,y,t='Wall')=>{for(let x=a;x<=b;x++)p.cells[idx(x,y)]=t};
 const col=(x,a,b,t='Wall')=>{for(let y=a;y<=b;y++)p.cells[idx(x,y)]=t};
 row(0,36,0);col(0,0,26);row(0,27,26);col(27,0,26);
 row(5,6,0,'Door');for(const y of [0,1])row(28,35,y,'Door');
 col(36,0,11);row(36,42,11);col(42,11,19);row(35,42,19);col(35,19,26);
 col(28,9,10,'Bench');col(28,20,22,'Bench');
 col(27,12,14,'Door');col(27,16,18,'Door');
 p.labels[idx(13,13)]='Auditorium';p.labels[idx(38,15)]='Security Office';p.labels[idx(31,5)]='Main Entrance';
 p.start=idx(31,26);
 return [p,blank()]
}
function entranceFinish(f){
 const key=Object.keys(f.labels).find(i=>/^main entrance$/i.test(f.labels[i].trim()));
 if(key===undefined||f.styles.some(r=>r.role==='lobby'||/^main entrance$/i.test(r.name)))return;
 const x=+key%W,y=Math.floor(+key/W);
 const l=Math.max(0,x-3),t=Math.max(0,y-4);let width=7;while(width<10&&l+width<W&&f.cells[y*W+l+width]!=='Wall')width++;if(width===10)width=7;
 f.styles.unshift({role:'lobby',x:l,y:t,w:Math.min(W-l,width),h:Math.min(H-t,24),name:'Main Entrance',wall:'#d9b68d',base:'#513429',stripe:true,accent:'#234d83',pattern:'Carpet',notes:'Light brown walls and dark brown carpet with a navy entrance mat.'})
}
function validate(data){
 const fs=data.version===1?[migrate(data),blank()]:data.floors;
 const name=s=>typeof s==='string'&&s.length<=40,index=i=>Number.isInteger(i)&&i>=0&&i<N;
 if(!Array.isArray(fs)||fs.length!==2)throw Error();
 for(const f of fs){
 f.styles??=[];if(!Array.isArray(f.styles)||!f.styles.every(r=>checkStyle(r)&&(r.role!=='seating'||/^#[0-9a-f]{6}$/i.test(r.seat))))throw Error();
 if(!Array.isArray(f.cells)||f.cells.length!==N||!f.cells.every(t=>t===''||typeof t==='string'&&Object.hasOwn(palette,t))||!index(f.start)||f.cells[f.start]!==''||!f.labels||Array.isArray(f.labels)||typeof f.labels!=='object'||Object.entries(f.labels).some(([i,n])=>!index(+i)||String(+i)!==i||!name(n)))throw Error();
 if(!Array.isArray(f.wings)||!f.wings.every(r=>name(r.name)&&[r.x,r.y,r.w,r.h,r.color].every(Number.isInteger)&&r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=W&&r.y+r.h<=H&&colors[r.color]))throw Error();
 }
 if(fs[0].cells.some((t,i)=>(t==='Stairs')!==(fs[1].cells[i]==='Stairs')))throw Error();
 entranceFinish(fs[0]);return fs
}
const slot='mhs-walk-v3-'+(embedded?.id||'sketch'),historyBack=[],future=[];
let floors=embedded?validate(embedded):demo(),level=embedded?.level||0,tool='Room',stroke=null,indoor=[],objects=[],dirty=true;
try{const raw=localStorage.getItem(slot);if(raw){floors=validate(JSON.parse(raw));tracks=cleanTracks(JSON.parse(raw).music)}}catch{}
if(embedded)$('projectName').value=embedded.name;
let labelHits=[];
let plan=floors[level],scale=16,cx=120,cy=80,vw,vh,originX,originY;
const other=()=>floors[1-level],pack=()=>JSON.stringify({version:2,width:W,height:H,floors,music:tracks});
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function draw(){
 const c=ctx,r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);
 if(!r.width)return;
 vw=r.width;vh=r.height;
 if(canvas.width!==Math.round(vw*d)||canvas.height!==Math.round(vh*d)){canvas.width=Math.round(vw*d);canvas.height=Math.round(vh*d)}
 c.setTransform(d,0,0,d,0,0);fill(c,'#d5e0eb',0,0,vw,vh);
 scale=clamp(scale,Math.min(vw/W,vh/H)*.95,64);
 cx=clamp(cx,0,W);cy=clamp(cy,0,H);originX=vw/2-cx*scale;originY=vh/2-cy*scale;
 $('scale').textContent=Math.round(scale/16*100)+'%';
 c.save();c.translate(originX,originY);c.scale(scale,scale);fill(c,'#fbfdff',0,0,W,H);
 function zone(r){
 const color=colors[r.color];fill(c,color+'20',r.x,r.y,r.w,r.h);
 c.lineWidth=2/scale;c.strokeStyle=color;c.strokeRect(r.x,r.y,r.w,r.h)
 }
 for(const r of plan.styles){
 fill(c,r.base+'af',r.x,r.y,r.w,r.h);c.lineWidth=3/scale;c.strokeStyle=r.wall;c.strokeRect(r.x,r.y,r.w,r.h)
 }
 floorPlan(c,1);plan.wings.forEach(zone);
 if(stroke?.rect)zone(stroke.rect);
 c.textAlign='center';c.textBaseline='middle';
 const step=scale<7?5:1;
 for(let a=0;a<2;a++)for(let i=0;i<=(a?H:W);i+=step){
 c.strokeStyle=i%10?'#dce5ed':'#b1c6d7';c.lineWidth=.8/scale;c.beginPath();c.moveTo(a?0:i,a?i:0);c.lineTo(a?W:i,a?i:H);c.stroke()
 }
 const trace=$('ghost').checked;
 for(let y=Math.max(0,Math.floor(-originY/scale));y<Math.min(H,(vh-originY)/scale);y++)
 for(let x=Math.max(0,Math.floor(-originX/scale));x<Math.min(W,(vw-originX)/scale);x++){
 const i=y*W+x,t=plan.cells[i],start=i===plan.start;
 if(!t&&!start){if(trace&&other().cells[i])fill(c,'#8899b45e',x,y,1,1);continue}
 fill(c,start?gold:palette[t],x,y,1,1);
 if(scale>=10&&t!=='Wall'){c.font='bold 0.65px Arial';c.fillStyle=start?navy:white;c.fillText(start?'↑':t==='Stairs'?'⇅':t[0],x+.5,y+.53)}
 }
 c.restore();
 labelHits=[];
 function tag(x,y,n,color,size,index){
 c.font='bold '+size+'px Arial';const w=Math.min(210,c.measureText(n).width+12);
 if(index!==undefined)labelHits.push({x,y,w,h:size*1.44,index:+index});
 fill(c,color,x-w/2,y-size*.72,w,size*1.44);c.fillStyle=white;c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y,w-6)
 }
 for(const [i,n] of Object.entries(plan.labels))tag(originX+(i%W+.5)*scale,originY+(Math.floor(i/W)+.5)*scale,n,'#203956ed',clamp(scale*.65,10,16),i);
 for(const r of plan.styles)if(!r.role||r.role==="platform")tag(originX+(r.x+r.w/2)*scale,originY+r.y*scale+11,r.name+' · '+r.pattern,'#116254',11);
 for(const r of plan.wings)tag(originX+(r.x+r.w/2)*scale,originY+r.y*scale-10,r.name,colors[r.color],13)
}
function fit(r){
 cx=r.x+r.w/2;cy=r.y+r.h/2;scale=Math.min(vw/(r.w+4),vh/(r.h+5));draw()
}
function fitDrawing(){
 let a=W,b=H,x=0,y=0;
 function add(u,v){a=Math.min(a,u);b=Math.min(b,v);x=Math.max(x,u);y=Math.max(y,v)}
 plan.cells.forEach((t,i)=>{if(t||plan.labels[i]||i===plan.start)add(i%W,Math.floor(i/W))});
 for(const r of [...plan.wings,...plan.styles]){add(r.x,r.y);add(r.x+r.w-1,r.y+r.h-1)}
 fit({x:a,y:b,w:x-a+1,h:y-b+1})
}
function refresh(){
 plan=floors[level];dirty=true;$('visit').hidden=!floors[0].styles.some(r=>r.role==='house');
 $('first').classList.toggle('active',!level);$('second').classList.toggle('active',!!level);
 $('wings').replaceChildren(new Option('Jump to wing',''));
 floors.forEach((f,l)=>f.wings.forEach((r,i)=>$('wings').add(new Option('F'+(l+1)+' · '+r.name,l+':'+i))));
 draw()
}
$('wings').onchange=e=>{if(!e.target.value)return;const [l,i]=e.target.value.split(':').map(Number);level=l;refresh();fit(plan.wings[i])};
$('first').onclick=()=>{level=0;refresh()};$('second').onclick=()=>{level=1;refresh()};
$('ghost').onchange=draw;$('fit').onclick=fitDrawing;$('all').onclick=()=>fit({x:0,y:0,w:W,h:H});
$('minus').onclick=()=>{scale/=1.4;draw()};$('plus').onclick=()=>{scale*=1.4;draw()};
window.addEventListener('resize',draw);
canvas.onwheel=e=>{
 e.preventDefault();if(stroke)return;
 const r=canvas.getBoundingClientRect(),s=clamp(scale*Math.exp(-e.deltaY*.002),Math.min(vw/W,vh/H)*.95,64);
 cx+=(e.clientX-r.left-vw/2)*(1/scale-1/s);cy+=(e.clientY-r.top-vh/2)*(1/scale-1/s);scale=s;draw()
};
function persist(){
 refresh();try{localStorage.setItem(slot,pack());$('status').textContent='Both floors saved locally'}catch{$('status').textContent='Export to keep changes'}
}
function record(old){
 if(old.data===pack()){draw();return}
 historyBack.push(old);if(historyBack.length>40)historyBack.shift();future.length=0;persist()
}
const snapshot=()=>({data:pack(),level});
function rewind(a,b){if(a.length){b.push(snapshot());const state=a.pop();tracks=cleanTracks(JSON.parse(state.data).music);syncTrack();floors=JSON.parse(state.data).floors;level=state.level;persist()}}
$('undo').onclick=()=>rewind(historyBack,future);$('redo').onclick=()=>rewind(future,historyBack);
function replace(fs,music){const old=snapshot();if(music){tracks=cleanTracks(music);syncTrack()}floors=fs;level=0;refresh();record(old);fitDrawing()}
$('sample').onclick=()=>replace(embedded?structuredClone(embedded.floors):demo());
$('blank').onclick=()=>{
 const old=snapshot();floors[level]=blank();
 other().cells.forEach((t,i)=>{if(t==='Stairs')other().cells[i]=''});
 refresh();record(old)
};
const hints={Design:'Click Auditorium to style it. Drag over any room to design it, or click a tinted area to edit.',Pan:'Drag to pan. Scroll to zoom. Right-drag pans with any tool.',Wing:'Drag a region to name it. Click inside a wing to rename or remove it.',Stairs:'Click an empty tile on both floors. Stand there and press E to switch floors.',Room:'Drag between opposite corners to outline a room. Add a door to enter.',Wall:'Drag to draw a straight wall.',Door:'Click a wall tile to create a walkable opening.',Locker:'Paint lockers facing down the plan.',Desk:'Place desks with chairs.',Bench:'Place seating.',Label:'Click a square to add a label. Click an existing label to rename or remove it.',Start:'Click an empty square to move the yellow starting arrow.',Erase:'Drag across tiles to remove objects and labels.'};
for(const [name,hint] of Object.entries(hints)){
 const b=document.createElement('button');b.textContent=name;if(name==="Design")b.id="designTool";if(palette[name])b.style.borderBottom='4px solid '+palette[name];
 b.onclick=()=>{tool=name;$('note').textContent=hint;for(const other of $('tools').children)other.classList.toggle('active',other===b)};
 $('tools').append(b);if(name===tool)b.click()
}
function nameBox(title,previous,apply){
 const dialog=$('names'),input=$('nameField');
 $('titleName').textContent=title;input.value=previous||'';
 $('removeName').hidden=!previous;
 $('removeName').onclick=()=>{dialog.close();apply('')};
 $('cancelName').onclick=()=>dialog.close();
 dialog.onclose=draw;
 $('rename').onsubmit=e=>{e.preventDefault();const n=input.value.trim();if(n){dialog.close();apply(n)}};
 dialog.showModal();input.focus();input.select()
}
const bucket='mhs-designs-3';
function designs(){try{return JSON.parse(localStorage.getItem(bucket)||'[]')}catch{return []}}
function listDesigns(){
 const list=$('savedList'),items=designs();
 list.replaceChildren();
 items.forEach((s,i)=>list.add(new Option(s.name+' · '+new Date(s.time).toLocaleString(),i)));
 if(!items.length)list.add(new Option('No browser saves yet',''));
 $('restore').disabled=!items.length
}
$('projects').onclick=()=>{listDesigns();$('message').textContent='';$('library').showModal()};
$('closeLibrary').onclick=()=>$('library').close();
function design(){
 return {...JSON.parse(pack()),level,name:$('projectName').value.trim()||'MHS-Walk',time:Date.now(),id:Date.now().toString(36)}
}
$('local').onclick=()=>{
 const item=design();
 try{
 localStorage.setItem(bucket,JSON.stringify([item,...designs()]));
 listDesigns();$('message').textContent='Saved a new version of '+item.name
 }catch{$('message').textContent='Browser storage unavailable or full. Download HTML to save your map.'}
};
$('restore').onclick=()=>{
 const item=designs()[+$('savedList').value];if(!item)return;
 replace(validate(item),item.music);level=item.level;refresh();fitDrawing();$('projectName').value=item.name;$('library').close()
};
function standalone(item){
 if(!window.MHS_BUNDLE)throw Error('Please run the local server before exporting HTML. JSON export always works.');
 return window.MHS_BUNDLE.replace(/\/\*beginDesign\*\/[\s\S]*?\/\*endDesign\*\//,()=> '/*beginDesign*/'+JSON.stringify(item).replaceAll('<','\\u003c')+'/*endDesign*/');
}
$('portable').onclick=()=>{
 const item=design(),link=document.createElement('a');
 link.download=item.name.replace(/[\\/:*?"<>|]/g,'-')+'.html';
 link.href=URL.createObjectURL(new Blob([standalone(item)],{type:'text/html;charset=utf-8'}));
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 $('message').textContent='Check Downloads for '+link.download+'. Reopen that copy to continue editing.'
};
window.addEventListener('keydown',e=>{
 if(!editor.hidden&&!$('finish').open&&(e.ctrlKey||e.metaKey)&&e.code==='KeyS'){
 e.preventDefault();if(!$('names').open&&!$('library').open)$('projects').click()
 }
});

function coords(e){
 const r=canvas.getBoundingClientRect();return [Math.floor((e.clientX-r.left-originX)/scale),Math.floor((e.clientY-r.top-originY)/scale)]
}
function area(a,b,x,y){return {x:Math.min(a,x),y:Math.min(b,y),w:Math.abs(x-a)+1,h:Math.abs(y-b)+1,color:plan.wings.length%colors.length}}
function paint(e){
 const s=stroke;
 if(s.pan){cx=s.cx-(e.clientX-s.x)/scale;cy=s.cy-(e.clientY-s.y)/scale;draw();return}
 let [x,y]=coords(e),{a,b}=s;x=clamp(x,0,W-1);y=clamp(y,0,H-1);
 if(tool==='Wall'){if(Math.abs(x-a)>Math.abs(y-b))y=b;else x=a}
 if(['Wing','Design','Room','Wall'].includes(tool)){
 const r=area(a,b,x,y);$('status').textContent=r.w+' × '+r.h+' m';
 if(tool==='Wing'||tool==='Design')s.rect=r;
 else{
 plan.cells=s.cells.slice();
 for(let u=r.x;u<r.x+r.w;u++)for(let v=r.y;v<r.y+r.h;v++){
 const i=v*W+u;if((u===a||u===x||v===b||v===y)&&i!==plan.start&&plan.cells[i]!=='Stairs')plan.cells[i]='Wall'
 }
 }
 }else{
 const steps=Math.max(1,Math.abs(x-a),Math.abs(y-b));
 for(let n=1;n<=steps;n++){
 const i=Math.round(b+(y-b)*n/steps)*W+Math.round(a+(x-a)*n/steps);
 if(tool==='Erase'){if(plan.cells[i]==='Stairs')other().cells[i]='';delete plan.labels[i];plan.cells[i]=''}
 else if(tool==='Start'){if(!plan.cells[i])plan.start=i}
 else if(i!==plan.start&&plan.cells[i]!=='Stairs')plan.cells[i]=tool
 }
 s.a=x;s.b=y
 }
 draw()
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(stroke)return;
 if(tool==='Pan'||e.button>0||e.shiftKey){stroke={pan:true,cx,cy,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return}
 const [a,b]=coords(e),i=b*W+a;
 if(a<0||b<0||a>=W||b>=H)return;
 const old=snapshot();
 if(tool==='Design'){
 const bounds=canvas.getBoundingClientRect(),hit=labelHits.slice().reverse().find(h=>Math.abs(e.clientX-bounds.left-h.x)<=h.w/2&&Math.abs(e.clientY-bounds.top-h.y)<=h.h/2);
 if(hit&&auditorium()&&plan.labels[hit.index]==='Auditorium'){roomDesign(area(108,75,108,75),old);return}
 if(hit){roomDesign(area(hit.index%W,Math.floor(hit.index/W),hit.index%W,Math.floor(hit.index/W)),old);return}
 }
 if(tool==='Label'){
 const r=canvas.getBoundingClientRect();
 const hit=labelHits.slice().reverse().find(h=>Math.abs(e.clientX-r.left-h.x)<=h.w/2&&Math.abs(e.clientY-r.top-h.y)<=h.h/2);
 const index=hit?.index??i;
 nameBox('Map label',plan.labels[index],n=>{if(n)plan.labels[index]=n;else delete plan.labels[index];record(old)});return
 }
 if(tool==='Stairs'){
 if(floors.some(f=>f.cells[i]||i===f.start)){$('status').textContent='Choose a clear tile on both floors';return}
 floors.forEach(f=>f.cells[i]='Stairs');record(old);return
 }
 canvas.setPointerCapture(e.pointerId);stroke={a,b,old,cells:plan.cells.slice()};paint(e)
};
canvas.onpointermove=e=>{
 const [x,y]=coords(e);$('pos').textContent=x>=0&&y>=0&&x<W&&y<H?'X '+x+' · Y '+y:'';
 if(stroke)paint(e)
};
canvas.onlostpointercapture=()=>{
 const s=stroke;stroke=null;if(!s||s.pan)return;
 if(s.rect&&tool==="Design"){roomDesign(s.rect,s.old);return}
 if(s.rect){
 const r=s.rect,existing=r.w===1&&r.h===1?plan.wings.slice().reverse().find(w=>r.x>=w.x&&r.x<w.x+w.w&&r.y>=w.y&&r.y<w.y+w.h):null;
 nameBox('Wing name',existing?.name,n=>{
 if(existing){if(n)existing.name=n;else plan.wings.splice(plan.wings.indexOf(existing),1)}
 else if(n)plan.wings.push({...r,name:n});
 record(s.old)
 });return
 }
 record(s.old)
};
$('save').onclick=()=>{
 const a=document.createElement('a');a.download='MHS-two-floors.json';a.href=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 try{const f=e.target.files[0];if(!f)return;if(f.size>12000000)throw Error();const text=await f.text(),embeddedMap=text.match(/\/\*beginDesign\*\/([\s\S]*?)\/\*endDesign\*\//);const imported=JSON.parse(embeddedMap?embeddedMap[1]:text);replace(validate(imported),imported.music);$('status').textContent='Imported both floors'}catch{alert('Choose a JSON or HTML design saved by this editor.')}finally{e.target.value=''}
};
refresh();fitDrawing();
$('png').onclick=()=>{
 const out=document.createElement('canvas'),s=20;
 out.width=W*s+80;out.height=H*s+160;
 const c=out.getContext('2d');
 fill(c,'#f5f8fc',0,0,out.width,out.height);fill(c,navy,0,0,out.width,94);
 c.fillStyle=white;c.font='bold 44px Arial';c.fillText('Marlboro High School   /   Floor '+(level+1)+'   ·   Concept map',40,62);
 c.fillStyle=gold;c.textAlign='right';c.font='bold 30px Arial';c.fillText('Grid spacing   1 m',out.width-40,59);
 c.translate(40,120);c.textAlign='center';c.textBaseline='middle';
 for(const r of plan.styles)fill(c,r.base+'99',r.x*s,r.y*s,r.w*s,r.h*s);
 floorPlan(c,s);
 for(const r of plan.wings){fill(c,colors[r.color]+'25',r.x*s,r.y*s,r.w*s,r.h*s)}
 for(let x=0;x<=W;x++)fill(c,x%10?'#dce4ed':'#afc2d6',x*s,0,1,H*s);
 for(let y=0;y<=H;y++)fill(c,y%10?'#dce4ed':'#afc2d6',0,y*s,W*s,1);
 plan.cells.forEach((t,i)=>{
 if(!t&&i!==plan.start)return;const x=i%W*s,y=Math.floor(i/W)*s;
 fill(c,palette[t]||gold,x,y,s,s);
 if(t!=='Wall'){c.font='bold 14px Arial';c.fillStyle=t?white:navy;c.fillText(t?t[0]:'↑',x+10,y+10)}
 });
 function caption(x,y,text,bg,size){
 c.font='bold '+size+'px Arial';const w=Math.min(300,c.measureText(text).width+14);
 x=clamp(x,w/2,W*s-w/2);fill(c,bg,x-w/2,y-size*.72,w,size*1.44);c.fillStyle=white;c.fillText(text,x,y,w-10)
 }
 for(const [i,name] of Object.entries(plan.labels))caption((i%W+.5)*s,(Math.floor(i/W)+.5)*s,name,navy,14);
 for(const r of plan.wings)caption((r.x+r.w/2)*s,r.y*s-9,r.name,colors[r.color],21);
 const a=document.createElement('a');a.download='MHS-Floor-'+(level+1)+'.png';
 out.toBlob(blob=>{a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
};
$('newMap').onclick=()=>{if(confirm('Start a blank two-floor map? Export JSON first to keep a separate copy.'))replace([blank(),blank()])};


function editorKeys(e){
 if($('talk').open||$('tracks').open||$('finish').open||$('names').open||$('library').open)return;
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
}
window.onkeydown=editorKeys;
function start3D(){
const gl=view.getContext('webgl2',{antialias:true});
if(!gl) throw Error('WebGL 2 unavailable');
const program=gl.createProgram();
function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
 gl.attachShader(program,s);
}
shader(gl.VERTEX_SHADER,`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 rgb;
layout(location=2) in vec2 uv;
uniform vec3 eye;
uniform vec4 billboard;
uniform vec4 look;
uniform vec2 lens;
out vec3 color, world;
out vec2 tex;
void main(){
 vec3 position=pos;
 if(billboard.w>0.){float offset=pos.x-billboard.x;position=vec3(billboard.x+offset*look.y,pos.y,billboard.z+offset*look.x);}
 vec3 d=position-eye;
 float f=dot(d.xz,vec2(look.x,-look.y));
 float z=f*look.w+d.y*look.z;
 gl_Position=vec4(dot(d.xz,look.yx)*lens.x,(d.y*look.w-f*look.z)*lens.y,z*1.0003-.1,z);
 color=rgb; tex=uv; world=d;
}`);
shader(gl.FRAGMENT_SHADER,`
precision highp float;
in vec3 color,world;
in vec2 tex;
uniform sampler2D surface;
out vec4 result;
void main(){
 vec4 p=texture(surface,tex);
 if(p.a<.31)discard;
 vec3 dir=normalize(world);
 vec3 sky=mix(vec3(.91,.95,.98),vec3(.19,.55,.91),smoothstep(-.06,.72,dir.y));
 if(color.r<0.){
   vec2 v=dir.xz/max(.02,dir.y)*.055;
   float clouds=texture(surface,v).r*.72+texture(surface,v*3.).r*.28;
   sky=mix(sky,vec3(1.),smoothstep(.53,.77,clouds)*.72*smoothstep(.03,.23,dir.y));
   result=vec4(sky,1.);
 }else{
   result=vec4(mix(color*p.rgb,sky,1.-exp(-.000017*dot(world,world))),p.a);
 }
}`);
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
const uniform=n=>gl.getUniformLocation(program,n),eye=uniform('eye'),look=uniform('look'),lens=uniform('lens');
let seed=847;
const rnd=()=> (seed=seed*16807%2147483647)/2147483647;

function material(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
 const m={t,data:[]};batches.push(m);return m;
}

const plain=material(1,1,c=>fill(c,white,0,0,1,1));
const noise=material(64,64,c=>{for(let i=0;i<4096;i++)fill(c,'hsl(0 0% '+rnd()*100+'%)',i%64,i>>6,1,1)});
function grain(c,n,w,h){for(let i=0;i<n;i++)fill(c,rnd()<.5?'#fff2':'#0002',rnd()*w,rnd()*h,2,2)}
const brick=material(512,512,(c,w,h)=>{
 fill(c,'#b59883',0,0,w,h);
 for(let j=0;j<32;j++)for(let i=-1;i<13;i++)fill(c,'hsl('+(10+rnd()*9)+' 38% '+(39+rnd()*14)+'%)',(i+j%2*.5)*w/12,j*16,41,14.5);
 grain(c,44000,w,h);
});
const grit=material(256,256,(c,w,h)=>{fill(c,'#eeeeee',0,0,w,h);grain(c,29000,w,h)});
const glass=material(128,128,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);['#3d5967','#8199a4','#425965','#263947'].forEach((v,i)=>g.addColorStop(i/3,v));fill(c,g,0,0,w,h);fill(c,'#11253277',0,0,w,10);
});
function quad(a,b,c,d,col,m=plain,u=1,v=1,k=1){
 const n=parseInt(col.slice(1),16), rgb=col==='sky'?[-1,0,0]:[n>>16,n>>8&255,n&255].map(x=>x*k/255);
 for(const [p,x,y] of [[a,0,0],[b,u,0],[c,u,v],[a,0,0],[c,u,v],[d,0,v]])m.data.push(...p,...rgb,x,y);
}
function flat(x,y,z,w,d,col,m=plain,u=1,v=1){
 const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2;
 quad([l,y,a],[r,y,a],[r,y,b],[l,y,b],col,m,u,v);
}
function face(x,y,z,w,h,col,m=plain,u=1,v=1,k=1){
 quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],col,m,u,v,k);
}
const walls=[];
function box(x,y,z,w,h,d,col,m=plain,solid=false){
 const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h,s=m===brick?2.6:m===grit?3:m.repeat||0;
 if(solid)walls.push([l-.32,r+.32,a-.32,b+.32]);
 face(x,y,b,w,h,col,m,s?w/s:1,s?h/s:1);
 face(x,y,a,w,h,col,m,s?w/s:1,s?h/s:1,.76);
 for(const X of [l,r])quad([X,t,a],[X,t,b],[X,y,b],[X,y,a],col,m,s?d/s:1,s?h/s:1,X===l?.89:.68);
 flat(x,t,z,w,d,col,m,s?w/s:1,s?d/s:1);
 if(y>0)flat(x,y,z,w,d,'#55535a');
}
box(0,-140,0,360,285,360,'sky',noise);
flat(0,-.04,0,350,350,'#83a653',grit,90,90);
function paving(x,z,w,d,col='#ded4c2',y=0){flat(x,y,z,w,d,col,grit,w/3,d/3)}
function label(str,w,h,color,bg,font='900 100px Arial',outline=''){
 return material(w,h,c=>{
 if(bg)fill(c,bg,0,0,w,h);
 c.font=font;c.textAlign='center';c.textBaseline='middle';
 c.scale(.97*w/c.measureText(str).width,h/110);
 if(outline){c.lineJoin="round";c.strokeStyle=outline;c.lineWidth=9;c.strokeText(str,w/2/(.97*w/c.measureText(str).width),57)}
 c.fillStyle=color;c.fillText(str,c.measureText(str).width/.97/2,57);
 });
}
function sign(str,x,y,z,w,h,color,bg,font){
 const m=label(str,1024,128,color,bg,font);
 if(!bg)face(x+.035,y-.045,z-.012,w,h,'#342424',m);
 face(x,y,z,w,h,white,m);
}
// School wings and recessed entries
function wing(x,z,w,d,h){
 box(x,0,z-d/2,w,h,d,white,brick,true);
 box(x,h,z-d/2,w+.23,.19,d+.22,'#abb5ba');
 box(x,h+.17,z-d/2,w+.3,.065,d+.3,trim);
 box(x,0,z+.02,w,.18,.11,'#736861');
 paving(x,z+.42,w,.85,'#978a7c',.012);
}
function windows(x,y,z,n){
 box(x,y-.07,z+.07,n*1.45+.17,1.89,.14,trim);
 for(let i=0;i<n;i++){
 const a=x+(i-(n-1)/2)*1.45;
 face(a,y,z+.15,1.38,1.74,white,glass);
 box(a,y+.52,z+.16,1.41,.048,.05,trim);
 face(a,y+1.38,z+.16,1.38,.36,'#adb3ab');
 }
 box(x,y-.09,z+.14,n*1.45+.3,.11,.24,trim);
}
function doors(x,z,n){
 box(x,0,z+.09,n*1.08+.16,3.18,.2,'#adb5b5');
 for(let i=0;i<n;i++){
 const a=x+(i-(n-1)/2)*1.08;
 box(a,0,z+.21,1.02,2.34,.08,'#17446c');
 face(a,2.39,z+.22,1.02,.71,'#8e989b',glass);
 face(a,1,z+.26,.76,1.16,trim);face(a,1.05,z+.27,.67,1.06,'#97a6ab',glass);
 box(a+.33,.75,z+.3,.05,.42,.09,trim);box(a,.05,z+.26,.99,.16,.03,'#78888c');
 }
}
wing(-12,0,17,21,7.7);wing(0,-4,7,17,5.3);wing(19,-1.8,31,19.2,7.1);
wing(-31,-2,21,19,6.9);wing(0,-21,77,18,5.6);
for(const x of [-37,-30,-23.9,8,15,22,29])for(const y of [1,4.27])windows(x,y,x<0?-2:-1.8,4);
for(let x=-36;x<37;x+=6)for(let i=0;i<3;i++)face(x+i*1.4,1.3,-39.02,1.28,1.9,white,glass);
for(const x of [-41.52,34.52])for(let j=0;j<12;j++)for(let y of [1,4.2]){
 const z=-3-j*1.43;quad([x,y+1.7,z],[x,y+1.7,z-1.32],[x,y,z-1.32],[x,y,z],white,glass)
}
box(-12.5,0,.09,.19,7.73,.21,'#554b48');
sign('MARLBORO',-9.15,5.65,.105,5.8,.95,'#101c30',null,'bold 100px Georgia');
sign('HIGH SCHOOL',-8.63,4.62,.105,6.84,.95,'#101c30',null,'bold 100px Georgia');
sign('FREEHOLD  REGIONAL  HIGH  SCHOOL  DISTRICT',-8.1,4.06,.105,7.65,.43,gold);
doors(.2,-4,5);
box(0,3.2,-1.93,7.4,.4,4.84,'#43505a');box(0,3.57,-1.93,7.58,.12,5,trim);
paving(0,-1.6,7,4.7,'#948c85',.016);
for(const x of [-3.79,4.08]){
 box(x,3.68,x<0?.2:-1.61,.16,.52,.34,navy);
 box(x,4,x<0?.36:-1.45,.29,.32,.28,'#fff7d9');
}
const M=label('M',512,512,navy,null,'1000 100px Georgia',gold);
for(const x of [4.13,11.5,18.5,25.5]){
 box(x,.15,-1.62,.55,6.85,.4,white,brick);
}
for(let i=0;i<2;i++){
 const x=-3.2+i*.43;
 box(x,0,1,.4,.88,.68,'#145990',plain,true);box(x,.86,1,.44,.1,.73,'#3476a1');
}
box(13,0,2,.11,11,.11,trim,plain,true);box(13,0,2,.45,.38,.45,'#98999a');
face(14.25,9.15,2,2.5,1.45,navy);face(14.2,9.31,2.02,1.2,1.13,white,M);
// Athletic entrance
wing(49,-6,29,18,5.2);wing(57,-1,13,5,4.56);
windows(40,1,-6,5);windows(54,1,-1,3);windows(60,1,-1,3);
doors(47,-6,4);
box(47,3.19,-4.98,7,.54,2.5,'#403738');
sign('MUSTANGS   MAIN ATHLETIC ENTRANCE',47,3.22,-3.7,6.84,.45,gold);
for(const x of [43.8,50.2])box(x,0,-4.4,.54,3.2,1.2,white,brick,true);
paving(9,3,116,14);paving(0,10,19,9);
paving(0,17,168,14,'#666d73',-.016);
paving(0,35,150,22,'#747a80',-.016);
for(let x=-75;x<=75;x+=3)flat(x,0,30,.09,6,'#fff0b3');
for(let x=-78;x<79;x+=6)flat(x,-.004,17,3,.105,'#ffce52');
for(let x=-47;x<66;x+=2.5)flat(x,.006,6,.017,7.96,'#9b9793');
for(let z=3;z<10;z+=2.4)flat(9,.008,z,116,.016,'#9b9793');
for(let x of [-27,33])box(x,0,9.92,46,.1,.18,'#f6cb60');
for(let i=-4;i<=4;i++)flat(i*1.01,.01,19,.58,9,'#efe9da');
paving(47,3.5,6,4,'#604735',.02);
box(47,0,5,1.9,.22,.79,trim,plain,true);box(47,.21,5,1.66,1.52,.51,'#c7c6bf');
face(47,.26,5.27,1.55,1.47,white,M);
// Layered foliage and ground shade
const shade=material(128,128,c=>{const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#172017bb');g.addColorStop(1,'#17201700');fill(c,g,0,0,128,128)});
function shadow(x,z,w,d){flat(x,.037,z,w,d,white,shade)}
function foliage(hue){
 return material(512,512,c=>{
 for(let i=0;i<12500;i++){
 let a=rnd()*6.283,r=Math.sqrt(rnd())*226*(1+.05*Math.sin(11*a)),x=256+r*Math.cos(a),y=254+r*Math.sin(a);
 c.fillStyle='hsl('+(hue+rnd()*21)+' 52% '+(45-y*.052-x*.022+rnd()*17+6*Math.sin(x*.05+y*.03))+'%)';
 c.beginPath();c.arc(x,y,3+rnd()*11,0,6.29);c.fill();
 }
 });
}
const greens=[foliage(74),foliage(92),foliage(65)];
function bush(x,y,z,w,h,m){
 face(x,y,z,w,h,white,m);
 quad([x,y+h,z-w/2],[x,y+h,z+w/2],[x,y,z+w/2],[x,y,z-w/2],white,m);
}
function tree(x,z,h){
 box(x,0,z,.05*h,h*.68,.05*h,'#644737',grit,true);shadow(x+1,z-1,h*1.2,h*.73);
 for(let i=0;i<7;i++)bush(x+Math.sin(i)*h*.21,h*(.36+rnd()*.24),z+Math.cos(i)*h*.2,h*.57,h*.53,greens[i%2]);
}
for(const [x,z,w] of [[-12,1.5,16],[15,.3,20],[30,.4,7],[40,-3,6],[57,1,11],[47,3,5]]){
 paving(x,z,w,3,'#533e30',.024);
 for(let i=0;i<w*2;i++){
 const a=x-w/2+.33+i*.48,b=z+rnd()*2-1;
 shadow(a,b,2,1.6);bush(a,-.12,b,1.6,.84+rnd()*(b<z?1.24:.42),greens[i%3]);
 }
}
for(const [x,z] of [[-18,2],[10,1],[25,3],[56,3],[-30,3],[-16,25],[23,25],[-47,6],[68,5]])tree(x,z,9+rnd()*4);
for(let i=-95;i<99;i+=5)for(const [x,z] of [[i,-140],[i,56],[-102,i],[101,i]])bush(x,-1,z,14,9+rnd()*10,greens[Math.floor(rnd()*3)]);
// Stadium surface drawn in yards, 120 by 53 1/3
const field=material(3072,1366,(c,w,h)=>{
 c.scale(w/120,h/(160/3));const H=160/3;
 fill(c,navy,0,0,120,H);
 for(let x=10;x<110;x+=5)fill(c,x%10?'#387d44':'#33743d',x,0,5,H);
 for(let x=10;x<=110;x++){
 if(x%5===0)fill(c,white,x-.065,0,.13,H);
 for(let y of [1,17.7,H-18.4,H-1.7])fill(c,white,x-.045,y,.09,.7);
 if(x%10===0&&x>10&&x<110){
 c.font='bold 2.8px Arial';c.fillStyle=white;c.textAlign='center';
 for(let s of [-1,1]){c.save();c.translate(x,H/2+s*17);c.scale(s,s);c.fillText(50-Math.abs(x-60),0,1);c.restore()}
 }
 }
 c.lineWidth=.32;c.strokeStyle=white;c.strokeRect(0,0,120,H);
 for(let s of [-1,1]){
 c.save();c.translate(60+s*55,H/2);c.rotate(s*Math.PI/2);c.fillStyle=gold;c.font='900 7px Arial';c.fillText(s<0?'MARLBORO':'MUSTANGS',0,2.5);c.restore()
 }
 c.font='bold 16px Georgia';c.lineJoin="round";c.lineWidth=1.3;c.strokeText('M',60,32);c.lineWidth=.72;c.strokeStyle=gold;c.strokeText('M',60,32);c.fillStyle=navy;c.fillText('M',60,32);
});
flat(0,.01,-91,109.73,48.77,white,field);
function track(inner,outer,y,color){
 function point(i,r){let a=i*Math.PI/60;return [(i<=60?52:-52)+Math.sin(a)*r,y,-91+Math.cos(a)*r]}
 for(const sign of [-1,1])flat(0,y,-91+sign*(outer+inner)/2,104,outer-inner,color);
 for(let i=0;i<120;i++){
 const j=i+1;
 const p=(n,r)=>{let v=point(n,r);if(i===60&&n===60)v[0]=-52;return v};quad(p(i,outer),p(j,outer),p(j,inner),p(i,inner),color);
 }
}
track(29,38,-.01,'#42434a');
for(let i=0;i<=8;i++)track(29+i*1.125,29.046+i*1.125,0,'#e8e6d9');
for(const s of [-1,1]){
 const x=s*54.86;
 box(x,0,-91,.15,3,.15,gold,plain,true);box(x,3,-91,.12,.13,7.2,gold);
 for(const z of [-94.55,-87.45])box(x,3,z,.12,6,.12,gold);
 for(let i=0;i<9;i++){
 box(0,0,-91+s*(39+i*.79),34,.42+i*.43,.79,i%2?'#94a8bf':'#526f99',plain,true);
 }
 for(const a of [-44,44]){
 const z=-91+s*40;
 box(a,0,z,.23,16,.23,'#9da3a8',plain,true);
 box(a,15,z,4,1.6,.28,navy);
 for(let j=-2;j<=2;j++)for(let y of [15.13,15.87])box(a+.76*j,y,z,.58,.58,.4,trim);
 }
}
box(67,2,-91,10,4,.5,navy);sign('MUSTANGS',67,4.5,-90.7,8,1.1,gold);
for(let x of [64,70])box(x,0,-91,.22,2,.22,'#545457',plain,true);
// Upload static geometry once per material
function upload(list){for(const b of list){
 b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.data),gl.STATIC_DRAW);
 b.count=b.data.length/8;b.data=null;
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)}
}
}upload(batches);const drawOrder=[...batches.filter(b=>b!==shade),shade];
let inside=false;const stops=[['Main entrance',-2,15,-.19,.109],['Athletic entrance',46,10,.08,.06],['Football field',0,-61,0,-.09],['Stadium overview',0,-42,0,-.79],['Interior',0,0,0,0],['A Wing',0,0,0,0],['Joe · Lobby',0,0,0,0]];
let X,Z,yaw,pitch,altitude,keys={},joyX=0,joyY=0,running=false,phase=0;
function jump(i){inside=false;if(i===4)return enter();
 if(i===6){level=0;refresh();enter();X=132.6;Z=90;yaw=0;pitch=-.19;return}
 if(i===5){level=0;refresh();enter();if(plan.wings.some(w=>w.name.toUpperCase()==='A WING')){X=143;Z=64;yaw=Math.PI/2;pitch=-.05}return}
 [,X,Z,yaw,pitch]=stops[i];altitude=i===3?54:1.68;$('menu').hidden=true;
}
jump(0);
stops.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=(i+1)+'   '+name;b.onclick=()=>{jump(i);b.blur()};$('menu').append(b);
});
$('toggle').onclick=()=>{$('menu').hidden=!$('menu').hidden};
const locked=()=>document.pointerLockElement===view;
function capture(){
 $('menu').hidden=true;
 try{view.requestPointerLock()?.catch(()=>{$('start').textContent='Drag to look • WASD to walk'})}catch{}
}
$('start').onclick=capture;
document.onpointerlockchange=()=>{document.body.classList.toggle('walking',locked());if(!locked())keys={}};
function rotate(dx,dy){yaw+=dx*.003;pitch=Math.max(-1.45,Math.min(1.45,pitch-dy*.003))}
document.onmousemove=e=>{if(locked())rotate(e.movementX,e.movementY)};
let drag=null,px,py;
view.onpointerdown=e=>{if(locked())return;view.setPointerCapture(e.pointerId);drag=e.pointerId;px=e.clientX;py=e.clientY};
view.onpointermove=e=>{if(!locked()&&drag===e.pointerId){rotate(e.clientX-px,e.clientY-py);px=e.clientX;py=e.clientY}};
view.onpointerup=e=>{drag=null;if(innerWidth>650&&!locked()&&e.pointerType==='mouse')capture()};
view.onpointercancel=()=>drag=null;
const pad=$('pad');
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return;
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-56,y=e.clientY-r.top-56,d=Math.max(36,Math.hypot(x,y));
 joyX=x/d;joyY=-y/d;$('stick').style.transform='translate('+joyX*34+'px,'+(-joyY*34)+'px)';
};
pad.onlostpointercapture=()=>{joyX=joyY=0;$('stick').style.transform=''};
$('run').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);running=true};
$('run').onlostpointercapture=()=>running=false;
let house=null;
function theatreGeometry(){
 const {hall:h,platform:p,banks}=house;
 const black='#1d1b1a',metal='#333639',brass='#d8ae65';
 flat(113,8,80.5,26,25,'#272526');
 for(let z=69;z<93;z+=3.8){
 box(113,7.69,z,26,.29,.15,black);
 for(let x=109;x<126;x+=3.8){
 box(x,7.56,z,.62,.14,.59,'#6e5940');flat(x,7.55,z,.48,.45,'#fff1bb')
 }
 }
 for(const z of [68.02,92.98]){
 face(113,3.299,z,26,4.701,h.wall,plain,1,1,.8);
 for(let x=101;x<126;x+=2){
 box(x,3.38,z,.058,4.6,.11,'#27272a');
 if(x>106&&x%4===1){
 box(x,3.84,z,.42,1.4,.34,black);
 box(x,4,z,.29,1.06,.38,'#ffe1a1')
 }
 }
 box(113,3.29,z,26,.06,.12,brass);
 }
 for(const x of [100.01,125.99]){
 quad([x,8,68],[x,8,93],[x,3.299,93],[x,3.299,68],h.wall,plain,1,1,.76);
 box(x,3.29,80.5,.12,.06,25,brass);
 }
 if(p){
 const wood=material(128,128,c=>texturePaint(c,p));
 box(103.5,-1.56,80.5,7,1.74,25,'#62351b');
 flat(103.5,.182,80.5,7,25,white,wood,4,12);
 box(106.98,.12,80.5,.058,.055,25,brass);
 for(let z=68.5;z<93;z+=1)box(107.005,-1.54,z,.019,1.64,.035,'#412616');
 for(const z of stairCenters)for(let j=0;j<9;j++){
 const x=107.135+.27*j,y=.18-(j+1)*.173;
 box(x,-1.56,z,.27,y+1.56,1.8,'#80512d');flat(x+.1,y+.002,z,.055,1.8,brass)
 }
 const curtain=material(128,128,c=>{
 for(let u=0;u<128;u++){
 const light=.5+.5*Math.cos(u*Math.PI/16);
 fill(c,'rgb('+[14+light*43,14+light*40,18+light*42].join(',')+')',u,0,1,128)
 }
 });
 function drape(x,z,y,w,height){
 quad([x,y+height,z-w/2],[x,y+height,z+w/2],[x,y,z+w/2],[x,y,z-w/2],white,curtain,w/1.3,1)
 }
 drape(100.45,80.5,.18,25,7.82);
 for(let z of [72,89]){
 box(106.5,.18,z,.49,7.18,2,p.wall,plain,true);
 drape(106.77,z,.18,2,7.18);box(106.8,.18,z+(z<80?.97:-.97),.07,6,.045,brass)
 }
 drape(106.83,80.5,6.18,25,1.82);
 box(106.86,6.18,80.5,.08,.07,25,brass);
 for(let z=74;z<=87;z+=2){
 box(105.7,6.25,z,.48,.48,.38,black);
 flat(105.7,6.24,z,.35,.28,'#ffe5ad')
 }
 const crest=label('M',256,256,'#f6d78e',navy,'bold 100px Georgia');
 quad([100.56,5.3,78.95],[100.56,5.3,82.05],[100.56,2.3,82.05],[100.56,2.3,78.95],white,crest);
 }
 // Front projection screens angled toward the middle seats.
 const screen=material(1024,576,c=>{
 const g=c.createLinearGradient(0,0,1024,576);
 g.addColorStop(0,'#123059');g.addColorStop(.5,'#215087');g.addColorStop(1,'#0b2040');fill(c,g,0,0,1024,576);
 c.textAlign='center';c.fillStyle='#ffda80';c.font='bold 282px Georgia';c.fillText('M',512,325);
 fill(c,'#ffcf6c',302,375,420,6);c.fillStyle='#ffffff';c.font='bold 54px Arial';c.fillText('MARLBORO HIGH SCHOOL',512,467)
 });
 for(const z of [70.7,90.3]){
 const k=z<80?-0.27:0.27;
 const pt=(u,v,t)=>[107.95+k*u+t,v,z+u];
 function panel(w,h,t,col,mat=plain){
 quad(pt(-w,5.13+h,t),pt(w,5.13+h,t),pt(w,5.13-h,t),pt(-w,5.13-h,t),col,mat)
 }
 panel(2.41,1.41,0,'#050508');panel(-2.32,1.305,.025,white,screen);
 panel(2.41,1.41,-.09,'#23252b');
 for(const u of [-2.41,2.41]){
 quad(pt(u,6.54,0),pt(u,6.54,-.09),pt(u,3.72,-.09),pt(u,3.72,0),metal);
 box(107.95+k*u*.8,6.53,z+u*.8,.065,1.47,.065,metal)
 }
 }
 // Entrance divider and console.
 box(125.8,0,82.5,.46,2.7,2.7,'#070809',plain,true);
 box(125.54,2.69,82.5,.08,.045,2.7,'#323338');
 for(const z of [81.15,83.85])box(125.56,0,z,.06,2.7,.045,'#34363a');
 
 box(125.01,.84,82.5,.84,.09,1.84,'#18191c',plain,true);
 box(125.32,0,82.5,.09,.84,1.79,'#08090b');
 for(const z of [81.65,83.35])box(125,0,z,.7,.84,.085,'#101115');
 box(125.01,.94,82.5,.23,.04,.39,black);
 box(125.01,.96,82.5,.055,.22,.055,metal);
 box(125.01,1.13,82.5,.07,.36,.59,black);
 box(124.97,1.15,82.5,.01,.31,.54,'#345265');
 for(const z of [80.5,84.5]){
 box(123.85,4.42,z,.085,3.58,.085,metal);
 box(123.85,4.3,z,.58,.14,.64,black);
 box(123.85,3.98,z,.75,.32,.83,'#c4c7cd');
 for(let j=0;j<7;j++)box(124.05,4.04,z-.31+j*.1,.36,.11,.05,'#565864');
 for(const [x,r,color] of [[123.46,.138,black],[123.38,.106,'#657383'],[123.33,.085,'#ecf9ff']]){
 for(let k=0;k<20;k++){
 const point=(u,a)=>[u,4.14+r*Math.sin(a),z+.15+r*Math.cos(a)];
 const a=k*Math.PI/10,b=a+Math.PI/10;
 quad(point(x,a),point(x,b),point(x+.09,b),point(x+.09,a),color);
 quad([x,4.14,z+.15],point(x,a),point(x,b),[x,4.14,z+.15],color)
 }
 }
 }
 for(const bank of banks){
 seatList(bank,(x,z,i,count)=>{
 if(i===0){
 walls.push([x-.58,x+.58,z-.5,z+.5+(count-1)*.65]);
 sloped(x-.405,x+.405,bank.y+bank.h/2-count*.325,bank.y+bank.h/2+count*.325,plain,1,1,'#080809',.006)
 }
 const seat=bank.seat;const offset=audienceHeight(x);
 box(x,offset+.03,z,.23,.41,.29,metal);
 box(x-.046,offset+.422,z,.47,.115,.56,seat);
 box(x+.194,offset+.45,z,.12,.59,.548,seat);
 box(x+.201,offset+1.036,z,.11,.055,.486,seat);
 box(x+.26,offset+.5,z,.022,.13,.48,'#595b60');
 box(x+.16,offset+.23,z-.299,.105,.41,.048,metal);
 box(x-.015,offset+.635,z-.299,.49,.057,.073,'#242830');
 if(i===count-1)box(x-.015,offset+.635,z+.299,.49,.057,.073,'#242830')
 })
 }
}
function audienceHeight(x){return -1.55*clamp((122-x)/12.5,0,1)}
function sloped(l,r,a,b,mat,u,v,col=white,offset=0){
 const lo=audienceHeight(l)+offset,hi=audienceHeight(r)+offset;
 quad([l,lo,a],[r,hi,a],[r,hi,b],[l,lo,b],col,mat,u,v)
}
function stageHeight(x,z){
 if(!inside||!house||z<68||z>93||x<100||x>=126)return 0;
 if(house.platform){
 if(x<=107)return .18;
 if(x<109.43&&stairCenters.some(mid=>Math.abs(mid-z)<.9))return .18-(1+Math.floor((x-107)/.27))*.173
 }
 return audienceHeight(x)
}
function visitHall(){
 level=0;refresh();enter();X=123.75;Z=80.5;yaw=-Math.PI/2;pitch=.04
}
$('visit').onclick=visitHall;

function decorateRoom(r){
 const k=r.theme, x=r.x+r.w/2,z=r.y,ink=r.accent;
 const dark='#203149',paper='#fff6df',sun='#ffcd67';
 const themes=[
 ['United States History','THE CONSTITUTION','1776','1787','1791','What limits the power of government?','Checks and balances','Federalism','Individual rights'],
 ['World History','TRADE NETWORKS','SILK ROAD','SAHARA','INDIAN OCEAN','How did trade spread ideas?','Goods and migration','Cultural exchange','Urban growth'],
 ['Ancient History','CLASSICAL WORLDS','ATHENS','ROME','GIZA','What makes a city a civilization?','Government','Architecture','Written records'],
 ['Macroeconomics','THE BUSINESS CYCLE','GDP','CPI','JOBS','How do we measure the economy?','Real output','Price level','Unemployment']
 ][k];
 function textAt(c,s,xx,yy,size,col,max){
 c.fillStyle=col;c.font='bold '+size+'px Arial';c.fillText(s,xx,yy,max)
 }
 const board=material(1024,512,c=>{
 fill(c,'#f9fbf7',0,0,1024,512);fill(c,ink,0,0,1024,95);
 textAt(c,themes[0],40,65,49,white,900);
 textAt(c,themes[5],44,178,38,dark,942);
 for(let i=0;i<3;i++){
 fill(c,ink,54,243+i*75,14,14);textAt(c,themes[6+i],90,265+i*75,33,ink,805)
 }
 fill(c,'#bd433c',42,198,430,4)
 });
 box(x,1.04,z+.066,4.26,2.04,.12,'#455662');
 face(x,1.09,z+.14,4.15,1.94,white,board);
 box(x,1,z+.15,4.28,.055,.2,'#c4c8c7');
 for(let i=0;i<3;i++)box(x-1.7+i*.25,1.055,z+.2,.19,.04,.04,[ink,'#aa3030',dark][i]);
 for(let j=0;j<2;j++){
 const poster=material(384,512,c=>{
 fill(c,j?paper:ink,0,0,384,512);const line=j?ink:paper;
 c.textAlign='center';textAt(c,j?themes[1]:themes[0].toUpperCase(),192,63,34,line,342);
 fill(c,j?ink:sun,32,90,320,5);
 if(k===0){
 if(!j){
 for(let i=0;i<13;i++)fill(c,i%2?paper:'#c54239',35,150+13*i,314,13);
 fill(c,dark,35,150,136,91);
 for(let u=0;u<7;u++)for(let v=0;v<5;v++)fill(c,white,44+u*18,157+v*17,5,5)
 }else{
 textAt(c,'We the People',192,170,39,ink,310);
 for(let i=0;i<10;i++)fill(c,ink,48,198+15*i,280-(i%4)*20,3)
 }
 }else if(k===1){
 c.strokeStyle=line;c.lineWidth=5;
 for(const width of [127,67,15]){c.beginPath();c.ellipse(192,240,width,122,0,0,6.29);c.stroke()}
 for(let i=-1;i<=1;i++)fill(c,line,82,237+55*i,220,5);
 c.beginPath();c.strokeStyle='#ef8744';c.lineWidth=10;c.moveTo(73,255);c.lineTo(180,175);c.lineTo(238,290);c.lineTo(310,215);c.stroke()
 }else if(k===2){
 c.fillStyle=line;c.beginPath();c.moveTo(30,197);c.lineTo(192,118);c.lineTo(354,197);c.fill();
 for(let i=0;i<6;i++)fill(c,line,57+i*49,209,24,126);
 fill(c,line,36,347,312,18)
 }else{
 for(let i=0;i<6;i++)fill(c,line,42,144+i*44,300,2);
 if(j){c.beginPath();c.strokeStyle=ink;c.lineWidth=9;for(let i=0;i<=300;i++)c.lineTo(42+i,285-i*.28+55*Math.cos(i/35));c.stroke()}
 else for(let i=0;i<5;i++)fill(c,sun,53+i*56,302-i*34,34,62+i*34)
 }
 textAt(c,themes.slice(2,5).join('   /   '),192,448,30,line,340)
 });
 const px=x+(j?3.27:-3.27);
 box(px,1.22,z+.051,1.34,1.78,.07,'#443427');face(px,1.26,z+.092,1.26,1.7,white,poster)
 }
 // Matching teaching station and bookcase
 box(x-1.99,.78,z+1.33,1.84,.1,.81,'#bd874f',plain,true);
 box(x-1.99,0,z+1.52,1.7,.78,.11,'#795439');
 box(x-1.94,.87,z+1.32,.13,.45,.13,dark);box(x-1.94,1.13,z+1.34,.75,.42,.09,dark);
 box(x+3.64,0,z+.46,1.6,1,.64,'#95653d',plain,true);
 for(let i=0;i<16;i++)box(x+2.96+i*.09,1,z+.47,.082,.22+(i%4)*.036,.28,[ink,paper,'#995746',dark,sun][i%5]);
 const tag=label(r.name,1024,128,white,ink);
 face(x,2.47,z+r.h+1.03,3.6,.48,white,tag);
}
const gates=[
 {x:.2,z:-4,w:2.95,ix:130.5,iz:93,angle:0},
 {x:47,z:-6,w:2.4,ix:193,iz:84,angle:-Math.PI/2}
];
function gateIndex(){
 if(inside){
 if(level!==0)return -1;
 if(X>127&&X<134&&Z>91&&Z<=94)return 0;
 if(X>=191&&X<=194&&Z>82&&Z<86&&plan.cells[83*W+193]==='Door')return 1;
 return -1
 }
 return gates.findIndex(g=>Math.abs(X-g.x)<g.w&&Z>g.z&&Z<g.z+2.45)
}
function interact(){
 if(nearJoe()){dialogJoe();return}
 const token=tokenNear();if(token>=0){found|=1<<token;saveQuest();dirty=true;build();soundCheck();return}

 if(onStairs()){switchFloor();return}
 const i=gateIndex();if(i<0)return;
 const g=gates[i];keys={};joyX=joyY=0;
 if(inside){
 jump(0);X=g.x;Z=g.z+2.75;yaw=Math.PI;pitch=-.04
 }else{
 level=0;refresh();enter();
 const tx=g.ix+3*Math.sin(g.angle),tz=g.iz-3*Math.cos(g.angle);
 if(free(tx,tz)){X=tx;Z=tz;yaw=g.angle;pitch=-.04}
 }
}
function arrivalDoors(){
 if(level!==0)return;
 if(plan.cells[93*W+130]==='Door'){
 box(130.5,0,93.4,7,2.4,.13,'#344353',plain,true);
 for(let i=0;i<7;i++){
 const a=127.5+i;
 face(a,.02,93.32,.94,2.25,'#28517a');face(a,.81,93.31,.77,1.35,'#91a9ba');
 box(a,.91,93.25,.83,.055,.08,trim)
 }
 const exit=label('MAIN ENTRANCE   /   EXIT',512,64,white,navy);
 face(130.5,2.48,92.97,-3.65,.42,white,exit)
 }
 if(plan.cells[83*W+193]==='Door'){
 box(193.48,0,84,.14,2.36,2,navy,plain,true);
 for(const a of [83.5,84.5])box(193.4,.86,a,.04,1.25,.79,'#89a7b6');
 const exit=label('ATHLETICS   /   EXIT',512,64,white,navy);
 quad([193.35,2.97,85.45],[193.35,2.97,82.55],[193.35,2.53,82.55],[193.35,2.53,85.45],white,exit)
 }
}
const joe=[132.6,87.5],tokens=[
 [130.5,74,'Main entrance · near the blue mat'],
 [154.5,64,'A Wing · under the hallway sign'],
 [104,80.5,'Auditorium · center stage']
];
let quest=0,found=0;
try{const s=JSON.parse(localStorage.getItem(slot+'-quest'));if([0,1,2].includes(s?.quest)&&Number.isInteger(s.found)&&s.found>=0&&s.found<=7)({quest,found}=s)}catch{}
const total=()=>[1,2,4].filter(bit=>found&bit).length;
function saveQuest(){try{localStorage.setItem(slot+'-quest',JSON.stringify({quest,found}))}catch{}}
function enabledQuest(){return level===0&&!!plan.styles.find(r=>r.role==='house')}
function nearJoe(){return inside&&enabledQuest()&&Math.hypot(X-joe[0],Z-joe[1])<2.65}
function tokenNear(){return quest===1&&inside&&enabledQuest()?tokens.findIndex(([x,z],i)=>!(found&(1<<i))&&Math.hypot(X-x,Z-z)<1.55):-1}
function soundCheck(){
 const next=tokens.findIndex((_,i)=>!(found&(1<<i)));
 $('job').hidden=false;
 const title=quest===0?'NEW QUEST':quest===2?'✓ SOUND CHECK COMPLETE':'SOUND CHECK · '+total()+'/3';
 const hint=quest===0?'Talk to Joe in the lobby · 7 to jump there.':quest===2?'Backstage pass earned · Talk to Joe to replay.':next<0?'Return to Joe in the main lobby.':'Find a gold record · '+tokens[next][2];
 if($('objective').textContent!==hint){$('jobTitle').textContent=title;$('objective').textContent=hint}
 const nextRegion=!inside?(Z<-50?'Stadium':'Outdoors'):level?'Upstairs':house&&contains(house.hall,X,Z)?'Auditorium':X>=140&&X<=182&&Z>=60&&Z<78?'A Wing':'Lobby';
 if(nextRegion!==region){region=nextRegion;syncTrack()}
}
function dialogJoe(){
 document.exitPointerLock?.();keys={};joyX=joyY=0;
 const done=found===7;
 $('speech').textContent=(quest===0?config.npc.dialogue.intro:quest===2?config.npc.dialogue.replay:done?config.npc.dialogue.complete:config.npc.dialogue.progress).replaceAll('{found}',total()).replaceAll('{remaining}',3-total());
 $('accept').textContent=quest===0?'Accept quest':quest===2?'Play again':done?'Claim pass':'Keep looking';
 $('talk').showModal()
}
$('later').onclick=()=>$('talk').close();
$('accept').onclick=()=>{
 if(quest===2||!quest){quest=1;found=0}else if(found===7)quest=2;
 saveQuest();$('talk').close();dirty=true;build();soundCheck()
};
const npcPhoto=new Image();npcPhoto.onload=()=>{dirty=true;if(inside)build()};npcPhoto.src=config.npc.image;
document.querySelector('#talk img').src=config.npc.image;
document.querySelector('#talk h2').textContent=config.npc.name;
function cast(){
 if(!enabledQuest())return;
 const [x,z]=joe;
 walls.push([x-.55,x+.55,z-.4,z+.4]);
 const picture=material(512,512,c=>{if(npcPhoto.complete&&npcPhoto.naturalWidth)c.drawImage(npcPhoto,0,0,512,512);else fill(c,'#193754',0,0,512,512)});
 picture.billboard=true;
 face(x,0,z,config.npc.width,config.npc.height,white,picture);
 const tag=label(config.npc.name,512,80,white,navy);
 face(x,2.045,z,1.8,.23,white,tag);face(x,2.045,z-.01,-1.8,.23,white,tag);
 if(quest!==2)box(x,2.35,z,.07,.2,.07,gold);
 if(quest!==1)return;
 tokens.forEach(([a,b],i)=>{
 if(found&(1<<i))return;
 const y=i===2?.19:.01;
 flat(a,y,b,.7,.7,'#b77b14');flat(a,y+.004,b,.61,.61,navy);
 for(let n=0;n<28;n++){
 const t=n*Math.PI/14;
 box(a+.276*Math.sin(t),y+.94+.276*Math.cos(t),b,.069,.069,.086,gold);
 box(a,y+.94+.276*Math.cos(t),b+.276*Math.sin(t),.086,.069,.069,gold)
 }
 box(a,y+.855,b,.17,.17,.17,'#ffcb40')
 })
}
function build(){
 if(!dirty)return;house=auditorium();
 for(const b of indoor){gl.deleteBuffer(b.buffer);gl.deleteVertexArray(b.vao);if(b.t!==plain.t)gl.deleteTexture(b.t)}
 const startBatch=batches.length,startWall=walls.length;
 const solid={t:plain.t,data:[]};plain.data=solid.data;
 const tiles=material(128,128,(c)=>{
 fill(c,'#bac4ca',0,0,128,128);fill(c,'#e1e5e2',1,1,126,126);grain(c,650,128,128)
 });
 const marble=material(512,512,c=>texturePaint(c,{pattern:'Marble',base:'#fcfcfb'}));
 const dotted=material(256,256,c=>{
 fill(c,'#fafaf6',0,0,256,256);
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
 c.fillStyle='#3064a0';c.beginPath();c.arc((i+(j%2?.75:.25))*51.2,(j+.5)*51.2,2.85,0,Math.PI*2);c.fill()
 }
 });
 dotted.repeat=1;const styles=Array(N).fill(null),mats=new Map();
 for(const r of plan.styles){
 for(let row=r.y;row<r.y+r.h;row++)styles.fill(r,row*W+r.x,row*W+r.x+r.w);
 const res=r.pattern==='Marble'?512:128;
 mats.set(r,material(res,res,c=>texturePaint(c,r)));
 if(r.role==='lobby'){
 const x=r.x+r.w/2,z=r.y+Math.min(3,r.h/2),w=Math.min(4.5,r.w*.82),d=Math.min(4,r.h*.85);
 const rug=material(128,128,c=>texturePaint(c,{pattern:'Carpet',base:'#18355a'}));
 flat(x,.007,z,w,d,'#bc9a65');flat(x,.009,z,w-.08,d-.08,white,rug,4,4)
 }
 }
 for(let row=0;row<H;row++)for(let col=0;col<W;){
 const r=styles[row*W+col];let end=col+1;
 while(end<W&&styles[row*W+end]===r)end++;
 const w=end-col;
 if(house&&row>=68&&row<93&&col>=100&&end<=126){
 for(let k=col;k<end;k++)sloped(k,k+1,row,row+1,r?mats.get(r):tiles,1,1)
 }else if(!r||r.pattern==='Marble'){
 const shift=row%2*.5;
 const m=r?mats.get(r):marble;
 const offset=m.data.length;
 flat(col+w/2,0,row+.5,w,1,white,m,w/2,.5);
 for(let q=offset;q<m.data.length;q+=8){m.data[q+6]+=col%2*.5;m.data[q+7]+=shift}
 }else flat(col+w/2,0,row+.5,w,1,white,mats.get(r),w,1);col=end
 }
 function finishedWall(x,z,i){
 walls.push([x-.82,x+.82,z-.82,z+.82]);
 for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
 const j=i+dx+dz*W;
 if(plan.cells[j]==='Wall')continue;
 const r=styles[j]||styles[i],a=x+dx*.5,b=z+dz*.5;
 function band(y,h,color,dots=false){
 const mat=dots?dotted:plain,repeat=dots?h:1;
 if(dz)face(a,y,b,1,h,color,mat,1,repeat,dz===1?1:.91);
 else quad([a,y+h,b-.5],[a,y+h,b+.5],[a,y,b+.5],[a,y,b-.5],color,mat,1,repeat,.88)
 }
 if(house&&dz&&a>=100&&a<126&&(b===68||b===93))band(-1.56,1.56,house.hall.wall);
 if(!r||(!r.role&&['#ede8dc','#faf9f5'].includes(r.wall))){
 band(0,.13,'#193957');band(.13,.85,white,true);band(.98,.18,r?.accent||'#205998');band(1.16,.045,white);band(1.205,.035,'#3569a5');band(1.24,2.06,white,true);continue
 }
 const paint=r.wall;
 band(0,.14,'#37495d');band(.14,.86,paint);band(1,.2,r?(r.stripe?r.accent:paint):'#284b74');band(1.2,2.1,paint)
 }
 }

 if(house){
 theatreGeometry();
 for(const [x,z,w,d] of [[50,80,100,160],[183,80,114,160],[113,34,26,68],[113,126.5,26,67]])flat(x,3.3,z,w,d,'#eef1f4',tiles,w,d)
 }else flat(W/2,3.3,H/2,W,H,'#eef1f4',tiles,W,H);
 for(let x=2;x<W;x+=4)for(let z=2;z<H;z+=4){
 if(house&&x>=100&&x<=126&&z>=68&&z<=93)continue;
 flat(x,3.28,z,1.95,.92,'#a6aaad');flat(x,3.27,z,1.85,.82,white)
 }
 function wall(x,z,w,d){
 box(x,0,z,w,3.3,d,white,dotted,true);
 box(x,0,z,w+.016,.14,d+.016,'#37495d');
 box(x,1,z,w+.022,.19,d+.022,'#284b74');
 box(x,1.21,z,w+.024,.045,d+.024,'#3569a5')
 }
 wall(W/2,-.1,W,.2);wall(W/2,H+.1,W,.2);wall(-.1,H/2,.2,H);wall(W+.1,H/2,.2,H);
 for(let i=0;i<W*H;i++){
 const x=i%W+.5,z=Math.floor(i/W)+.5,t=plan.cells[i];
 if(t==='Wall'){finishedWall(x,z,i);continue}

 if(t==='Stairs'){flat(x,.01,z,1,1,gold);for(let k=0;k<5;k++)box(x,0,z+.4-k*.2,.92,.04+k*.05,.19,navy)}
 if(t==='Door'){
 const side=['Wall','Door'].includes(plan.cells[i-W])&&['Wall','Door'].includes(plan.cells[i+W]);
 box(x,2.42,z,1,.88,1,'#dfdfd9');box(x,2.3,z,1.01,.13,1.01,navy);
 for(const s of [-.47,.47])if(plan.cells[i+Math.sign(s)*(side?W:1)]!=='Door')box(x+(side?0:s),0,z+(side?s:0),side?1.02:.06,2.31,side?.06:1.02,navy)
 }
 if(t==='Locker'){
 box(x,0,z,.99,2,.51,'#193552',plain,true);
 for(const dx of [-.25,.25]){
 box(x+dx,.09,z+.26,.48,1.87,.04,'#31669a');
 for(let j=0;j<4;j++)face(x+dx,1.64+j*.055,z+.29,.26,.022,navy);
 box(x+dx+.15,.89,z+.3,.04,.24,.04,trim)
 }
 }
 if(t==='Desk'||t==='Bench'){
 const desk=t==='Desk',y=desk?.74:.43;
 box(x,y,z,.98,.09,.55,'#cb975c',plain,true);
 for(const s of [-.4,.4])box(x+s,0,z,.055,y,.44,'#516171');
 if(desk){
 const dir=plan.styles.some(r=>r.role==='classroom'&&contains(r,x,z))?-1:1;
 box(x,.43,z+dir*.39,.48,.06,.36,navy);box(x,.46,z+dir*.48,.45,.41,.06,'#294d79');for(const a of [-.17,.17])box(x+a,0,z+dir*.4,.04,.43,.045,'#475362')
 }
 }
 }
 arrivalDoors();cast();
 const classrooms=plan.styles.filter(r=>r.role==='classroom'&&Number.isInteger(r.theme)&&r.theme>=0&&r.theme<4);
 for(const r of classrooms){
 const at=solid.data.length,first=batches.length,bounds=walls.length;
 decorateRoom(r);
 const mx=2*r.x+r.w,mz=2*r.y+r.h;
 for(const b of [solid,...batches.slice(first)])for(let i=b===solid?at:0;i<b.data.length;i+=8){b.data[i]=mx-b.data[i];b.data[i+2]=mz-b.data[i+2]}
 for(let i=bounds;i<walls.length;i++){const [l,u,a,v]=walls[i];walls[i]=[mx-u,mx-l,mz-v,mz-a]}
 }
 if(classrooms.length){
 const way=label('A WING   →     /     A101 – A104',1024,128,white,navy);
 face(136,2.55,63.8,4.4,.58,white,way)
 }
 const signs=Object.entries(plan.labels).filter(([,name])=>!plan.wings.some(w=>w.name===name)).filter(([i])=>!classrooms.some(r=>contains(r,i%W,Math.floor(i/W)))).filter(([i])=>!house||!contains(house.hall,i%W,Math.floor(i/W))).concat(plan.wings.map(r=>[Math.floor(r.y+r.h/2)*W+Math.floor(r.x+r.w/2),r.name]));
 for(let j=0;j<signs.length;j+=128){
 const entries=signs.slice(j,j+128);
 const atlas=material(2048,2048,c=>{
 c.textAlign='center';c.textBaseline='middle';c.font='bold 70px Arial';
 entries.forEach(([,name],k)=>{const a=k%4*512,b=(k>>2)*64;
 fill(c,navy,a,b,512,64);fill(c,gold,a,b+58,512,6);c.fillStyle=white;c.font='bold 43px Arial';c.fillText(name,a+256,b+30,480)})
 });
 entries.forEach(([i],k)=>{
 const x=i%W+.5,z=Math.floor(i/W)+.5+(plan.cells[i]==='Wall'?.54:0);
 for(const s of [-1,1]){
 const a=atlas.data.length;
 face(x,2.45,z+s*.01,3*s,.375,white,atlas);
 for(let l=a;l<atlas.data.length;l+=8){atlas.data[l+6]=(k%4+.01+atlas.data[l+6]*.98)/4;atlas.data[l+7]=((k>>2)+.03+atlas.data[l+7]*.94)/32}
 }
 box(x,2.83,z,.025,.47,.025,navy)
 })
 }
 objects=walls.splice(startWall);indoor=[solid,...batches.splice(startBatch)];plain.data=null;upload(indoor);dirty=false
}
function edit(){
 $('use').hidden=true;$('job').hidden=true;
 document.exitPointerLock?.();keys={};editor.hidden=false;draw()
}
function enter(){
 build();inside=true;editor.hidden=true;keys={};altitude=1.68;X=plan.start%W+.5;Z=Math.floor(plan.start/W)+.5;yaw=0;pitch=-.065;$('menu').hidden=true
}
$('walk').onclick=enter;$('edit').onclick=edit;$('outside').onclick=()=>{editor.hidden=true;keys={};jump(0);yaw=Math.atan2(2.2,19);pitch=.06};
function onStairs(){return inside&&plan.cells[Math.floor(Z)*W+Math.floor(X)]==='Stairs'}
function switchFloor(){
 if(!onStairs())return;
 level=1-level;refresh();build();X=Math.floor(X)+.5;Z=Math.floor(Z)+.5;keys={}
}
$('use').onclick=interact;
function locationName(){
 if(house&&contains(house.hall,X,Z))return X<107?'Stage · B to edit':'Auditorium · B to edit';
 if(X>=140&&X<182&&Z>=60&&Z<68)return 'A Wing';const r=plan.styles.slice().reverse().find(r=>contains(r,X,Z))||plan.wings.find(w=>X>=w.x&&X<w.x+w.w&&Z>=w.y&&Z<w.y+w.h);
 return 'Floor '+(level+1)+' · '+(r?.name||'Interior')+' · B to edit'
}
window.onkeydown=e=>{
 if($('talk').open||$('tracks').open||$('finish').open||$('names').open||$('library').open)return;
 if(!editor.hidden){
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
 return
 }
 if(e.code==='KeyE'&&!e.repeat){interact();return}
 if(e.code==='KeyB'){edit();return}

 keys[e.code]=true;if(/^[1-7]$/.test(e.key))jump(+e.key-1)};
window.onkeyup=e=>keys[e.code]=false;
window.onblur=()=>{keys={};joyX=joyY=0;running=false};
function free(x,z){if(inside)return !objects.some(([l,r,a,b])=>x>l&&x<r&&z>a&&z<b);return Math.abs(x)<96&&z>-137&&z<51&&!walls.some(([l,r,a,b])=>x>l&&x<r&&z>a&&z<b)}
let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)*.001);last=now;
 if(!editor.hidden||$('talk').open){requestAnimationFrame(frame);return}
 const key=k=>keys[k]?1:0;
 yaw+=(key('ArrowRight')-key('ArrowLeft'))*dt*2;
 const f=key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown')+joyY,r=key('KeyD')-key('KeyA')+joyX;
 const sn=Math.sin(yaw),cs=Math.cos(yaw),speed=(running||keys.ShiftLeft||keys.ShiftRight?8:3.65)*dt/Math.max(1,Math.hypot(f,r));
 if(f||r){
 if(altitude>2)jump(2);
 else{
 const x=X+(sn*f+cs*r)*speed,z=Z+(-cs*f+sn*r)*speed;
 if(free(x,Z)&&Math.abs(stageHeight(x,Z)-stageHeight(X,Z))<.39)X=x;
 if(free(X,z)&&Math.abs(stageHeight(X,z)-stageHeight(X,Z))<.39)Z=z;phase+=speed*2.7;
 }
 }
 soundCheck();const action=nearJoe()?'Talk to Joe':tokenNear()>=0?'Collect record':onStairs()?'Change floor':gateIndex()>=0?(inside?'Go outside':'Go inside'):'';
 const use=$('use');use.hidden=!action;
 if(action&&use.textContent!=='E · '+action)use.textContent='E · '+action;
 const name=inside?locationName():altitude>2?'Stadium overview':Z<-50?'Football field':X>35&&Z>-10?'Athletic entrance':Z>22?'Parking lot':Z>=-4&&Math.abs(X)<20?'Main entrance':'Campus walk';
 if($('place').textContent!==name)$('place').textContent=name;
 const ratio=Math.min(1.5,devicePixelRatio),w=Math.round(view.clientWidth*ratio),h=Math.round(view.clientHeight*ratio);
 if(view.width!==w||view.height!==h){view.width=w;view.height=h;gl.viewport(0,0,w,h)}
 gl.uniform3f(eye,X,altitude+stageHeight(X,Z)+.026*Math.sin(phase),Z);
 gl.uniform4f(look,sn,cs,Math.sin(pitch),Math.cos(pitch));gl.uniform2f(lens,1.48*h/w,1.48);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 for(const b of (inside?indoor:drawOrder)){if(b===shade){gl.enable(gl.BLEND);gl.depthMask(false)}gl.uniform4f(uniform('billboard'),joe[0],0,joe[1],b.billboard?1:0);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.bindVertexArray(b.vao);gl.drawArrays(gl.TRIANGLES,0,b.count)}gl.depthMask(true);gl.disable(gl.BLEND);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


}
try{start3D()}catch(error){
 console.warn('3D unavailable',error);
 $('visit').disabled=$('walk').disabled=$('outside').disabled=true;
 $('walk').textContent='3D unavailable';
 $('outside').hidden=true;
 const msg=document.createElement('div');msg.className='bar';
 msg.textContent='2D mode · Open this file in a browser with WebGL 2 enabled for the 3D walkthrough.';
 editor.prepend(msg);
 window.onkeydown=editorKeys;
}
})();
