/* ================= A Very Handsome Christmas: the sets ================= */
const KING_O={w:50,sw:118,skin:'#f0c4a4',skinSh:'#c48a6a',hair:'#4a2e1a',hairSh:'#2c1a0e',hairHi:'#8a5a34',eye:'#2a6ac0',eyeHi:'#a8d8ff',cloth:'#a01828',clothSh:'#6a0e18',trim:'#f4efe6',style:'king',shade:1,brow:'#2c1a0e',full:true};
const KINGB_O=Object.assign({},KING_O,{full:false});
const CHARLTON_O={w:66,sw:150,skin:'#eab08e',skinSh:'#b9775a',hair:'#5a4a3a',hairSh:'#3a2e24',hairHi:'#8a7a6a',eye:'#5a3a1a',eyeHi:'#b08a4a',cloth:'#6a2a5a',clothSh:'#40183a',trim:'#e0b84a',style:'charlton',shade:1,brow:'#2a1a10',
  wart:'#8a6a4a',wartSh:'#5a4430',warts:[[-36,20,6],[40,30,5.4],[22,-14,4.6],[-24,60,4.8],[30,64,4],[-50,4,4.2],[52,8,3.6],[-8,-30,3.8]]};
const JT_O={w:45,female:true,skin:'#f0c8b0',skinSh:'#c0907a',hair:'#7a4428',hairSh:'#552c16',hairHi:'#b8805a',eye:'#3a5a2a',eyeHi:'#9ac080',cloth:'#5a2a6a',clothSh:'#3a1848',trim:'#f0e8d8',style:'jt',shade:-1,brow:'#24140c',warts:[]};
const STATUE_O={w:50,sw:112,skin:'#e8c25a',skinSh:'#a8802a',hair:'#d8a83a',hairSh:'#9a7020',hairHi:'#fff0a0',eye:'#6a4a10',eyeHi:'#c8a040',cloth:'#d8b048',clothSh:'#9a7428',trim:'#f0d070',style:'statue',shade:1,brow:'#8a6018',blank:true,warts:[]};
const PIETRO_O={w:48,skin:'#e8b48e',skinSh:'#b87a5a',hair:'#3a2414',hairSh:'#22140a',hairHi:'#6a4a2a',eye:'#4a2a14',eyeHi:'#a07040',cloth:'#3a6a3a',clothSh:'#22401e',trim:'#c8a060',style:'pietro',shade:1};
const ELISA_O={w:45,female:true,skin:'#f2cdb4',skinSh:'#c4947a',hair:'#c89048',hairSh:'#8a5a24',hairHi:'#f0c878',eye:'#3a6a8a',eyeHi:'#a0d0e8',cloth:'#2a4a7a',clothSh:'#18304e',trim:'#e8d8b0',cloak:'#7a1a2a',style:'elisa',shade:-1};
const DAVIDE_O={w:47,skin:'#d8a47c',skinSh:'#a8744e',hair:'#1a1410',hairSh:'#0a0806',hairHi:'#5a4a3a',eye:'#3a2a12',eyeHi:'#a88a50',cloth:'#2f5a3a',clothSh:'#1a3a22',cloak:'#3a2a1e',trim:'#c8b890',style:'davide',shade:-1,brow:'#0a0604',
  wart:'#8a744a',wartSh:'#5e4c2e',warts:[[-30,28,5],[30,22,4.6],[-14,-20,4],[22,-30,3.6],[-40,6,3.8],[38,46,4]]};
const MARIO_O={w:48,skin:'#e8b896',skinSh:'#b8805e',hair:'#2a1a10',hairSh:'#1a0e06',hairHi:'#5a3a20',eye:'#3a2a1a',eyeHi:'#9a7a50',cloth:'#2a5aa0',clothSh:'#1a3a70',trim:'#f0e0a0',style:'mario',shade:1};
function hexPts(cx,cy,r){let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1)+' '}return s}
function hash(a,b,c){const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)}
const T=(p,x,y,txt,a)=>{const t=el('text',Object.assign({x,y,'text-anchor':'middle'},a||{}),p);t.textContent=txt;return t};
const CIN={'font-family':'Cinzel,serif','font-weight':800},COR={'font-family':'Cormorant Garamond,serif','font-style':'italic','font-weight':600};
function sunburst(p,cx,cy,c1,c2){const g=el('g',{},p);for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/24,L=1600;el('path',{d:`M${cx},${cy} L${cx+Math.cos(a)*L},${cy+Math.sin(a)*L} L${cx+Math.cos(b)*L},${cy+Math.sin(b)*L}Z`,fill:i%2?c1:c2},g)}return g}
function star5(cx,cy,r,ri){let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?ri:r;d+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1)}return d+'Z'}
function garland(p,x0,y0,x1,y1,sag,w){el('path',{d:`M${x0},${y0} Q${(x0+x1)/2},${(y0+y1)/2+sag} ${x1},${y1}`,stroke:'#1f5a2a','stroke-width':w||12,fill:'none','stroke-linecap':'round'},p);
  el('path',{d:`M${x0},${y0} Q${(x0+x1)/2},${(y0+y1)/2+sag} ${x1},${y1}`,stroke:'#2f7a3a','stroke-width':(w||12)*.4,fill:'none','stroke-dasharray':'3 7','stroke-linecap':'round'},p)}
function snowCap(p,x,y,w,h){el('path',{d:`M${x-4},${y+2} Q${x+w*.2},${y-h} ${x+w*.5},${y-h*.7} Q${x+w*.8},${y-h*1.1} ${x+w+4},${y+2} Q${x+w*.7},${y+h*.5} ${x+w*.5},${y+2} Q${x+w*.3},${y+h*.6} ${x-4},${y+2}Z`,fill:'#f4f8ff',stroke:'#9ab0c8','stroke-width':1.5},p)}
function gift(p,x,y,s,c,rib){const g=el('g',{transform:`translate(${x},${y})`},p);el('rect',{x:-s/2,y:-s,width:s,height:s,fill:c,stroke:LINE,'stroke-width':2.5},g);el('rect',{x:s/2-s*.25,y:-s,width:s*.25,height:s,fill:'#000',opacity:.18},g);
  el('path',{d:`M0,${-s} L0,0 M${-s/2},${-s/2} L${s/2},${-s/2}`,stroke:rib||'#f0d070','stroke-width':s*.12},g);
  el('path',{d:`M0,${-s} q${-s*.3},${-s*.3} ${-s*.3},0 q0,${s*.12} ${s*.3},0 q${s*.3},${-s*.3} ${s*.3},0 q0,${s*.12} ${-s*.3},0`,fill:rib||'#f0d070',stroke:LINE,'stroke-width':1.5},g);return g}

/* ================= MARCHLAND UNDER SNOW: the real world, from above ================= */
const GROUND_COL=['#86a552','#3f7230','#a8a296','#74748c','#d2b450','#3f74a8'];
const MAP_R=10;
function parseRows(s){const out=[];s.split('|').forEach(row=>{const i=row.indexOf(':'),r=+row.slice(0,i);row.slice(i+1).split(' ').forEach(tok=>{const m=/^(-?\d+)(?:\+(\d+))?(?:f(\d))?$/.exec(tok);if(!m)return;for(let k=0;k<=(+m[2]||0);k++)out.push([+m[1]+k,r,+m[3]||0])})});return out}
function hexPath(c,x,y,r){c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath()}
function mixHex(a,b,k){const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b);return '#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*k).toString(16).padStart(2,'0')).join('')}
function buildMap(owned,world){            // owned: [[q,r,isCastle]]
  WORLD.setWorld({meta:{world:world}});
  const [WQ,WR]=WORLD.size(),R=MAP_R,s3=Math.sqrt(3),TAU=Math.PI*2;
  let sq=0,cq=0,sr=0,cr=0;owned.forEach(([q,r])=>{sq+=Math.sin(TAU*q/WQ);cq+=Math.cos(TAU*q/WQ);sr+=Math.sin(TAU*r/WR);cr+=Math.cos(TAU*r/WR)});
  const q0=Math.round(Math.atan2(sq,cq)*WQ/TAU),r0=Math.round(Math.atan2(sr,cr)*WR/TAU);
  const own={};owned.forEach(([q,r,k])=>{own[WORLD.wrapQ(q)+'_'+WORLD.wrapR(r)]=k?2:1});
  const RX=1100,RY=700,sc=1.6,cv=document.createElement('canvas');cv.width=Math.round(2*RX*sc);cv.height=Math.round(2*RY*sc);
  const c=cv.getContext('2d');c.fillStyle='#1a2230';c.fillRect(0,0,cv.width,cv.height);c.setTransform(sc,0,0,sc,sc*(RX-640),sc*(RY-360));
  const lights=[],keeps=[];
  const rA=Math.floor(-RY/(1.5*R))-1,rB=Math.ceil(RY/(1.5*R))+1;
  for(let dr=rA;dr<=rB;dr++){const qa=Math.floor(-RX/(s3*R)-dr/2)-1,qb=Math.ceil(RX/(s3*R)-dr/2)+1;
    for(let dq=qa;dq<=qb;dq++){
      const q=WORLD.wrapQ(q0+dq),r=WORLD.wrapR(r0+dr),x=640+s3*R*(dq+dr/2),y=360+1.5*R*dr,g=WORLD.groundAt(q,r),o=own[q+'_'+r],base=GROUND_COL[g]||GROUND_COL[0];
      hexPath(c,x,y,R-.2);
      if(g===5){c.fillStyle=o?'#5a86b0':'#3a5a7a';c.fill();c.strokeStyle='#a8c8e8';c.lineWidth=.5;c.stroke();continue}
      const snow=mixHex(base,'#eef3fa',o?.62:.7);c.fillStyle=o?snow:mixHex(snow,'#2a3448',.45);c.fill();c.strokeStyle=o?'#b8c4d8':'#4a5468';c.lineWidth=.6;c.stroke();
      if(g===1){c.fillStyle=o?'#2f5a34':'#3a4a50';[[-3,1],[3,3]].forEach(([a,b])=>{c.beginPath();c.moveTo(x+a,y+b-6);c.lineTo(x+a-3,y+b);c.lineTo(x+a+3,y+b);c.fill()});c.fillStyle='#fff';[[-3,1],[3,3]].forEach(([a,b])=>{c.beginPath();c.moveTo(x+a,y+b-6);c.lineTo(x+a-1.4,y+b-3);c.lineTo(x+a+1.4,y+b-3);c.fill()})}
      if(g===2||g===3){c.fillStyle=g===3?'#6a6a84':'#b8b2a6';c.beginPath();c.moveTo(x-4,y+3);c.lineTo(x,y-4);c.lineTo(x+4,y+3);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(x-1.6,y-1.2);c.lineTo(x,y-4);c.lineTo(x+1.6,y-1.2);c.fill()}
      if(o&&hash(dq,dr,5)<.14)lights.push({x:x+(hash(dq,dr,6)-.5)*8,y:y+(hash(dq,dr,7)-.5)*8,c:['255,80,80','80,220,120','255,210,90','120,170,255','255,255,255'][Math.floor(hash(dq,dr,8)*5)],ph:hash(dq,dr,9)*6.28});
      if(o===2)keeps.push({x,y,d:Math.hypot(x-640,y-360)});
    }}
  const L=$('map');while(L.firstChild)L.removeChild(L.firstChild);
  el('rect',{x:-2000,y:-2000,width:5280,height:4720,fill:'#1a2230'},L);
  const im=el('image',{x:640-RX,y:360-RY,width:2*RX,height:2*RY,preserveAspectRatio:'none'},L);im.setAttribute('href',cv.toDataURL('image/jpeg',.88));
  keeps.sort((a,b)=>a.y-b.y);let main=null,bd=1e9;
  keeps.forEach(k=>{const K=el('g',{transform:`translate(${k.x},${k.y+2}) scale(.36)`},L);
    el('rect',{x:-26,y:-20,width:52,height:34,fill:'#d8ccb4',stroke:LINE,'stroke-width':3},K);[-1,1].forEach(s=>{el('rect',{x:s*26-9,y:-36,width:18,height:50,fill:'#d8ccb4',stroke:LINE,'stroke-width':3},K);el('path',{d:`M${s*26-12},-36 L${s*26},-52 L${s*26+12},-36Z`,fill:'#f4f8ff',stroke:LINE,'stroke-width':2.5},K)});
    el('rect',{x:-6,y:-2,width:12,height:16,fill:'#ffcf6a'},K);el('path',{d:'M-28,-20 L28,-20',stroke:'#fff','stroke-width':6},K);
    if(k.d<bd){bd=k.d;main=k}});
  P.map={lights,main:main||{x:640,y:360}};
}
(function(){
  const snap=BOARD_SNAP,owned=[];parseRows(snap.mine).forEach(([q,r,f])=>owned.push([q,r,f&2]));parseRows(snap.near).forEach(([q,r])=>owned.push([q,r,0]));
  buildMap(owned,snap.world);
  // in the game, the live board: every player's land, and every player's name for the gifts
  const DB='https://marchland-352fc-default-rtdb.firebaseio.com/marchland/OCT26/';
  const get=p=>fetch(DB+p+'.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
  Promise.all([get('cells'),get('players'),get('meta/world')]).then(([cells,players,w])=>{
    if(!cells)return;
    if(players){const has={};for(const k in cells){const c=cells[k];if(c&&c.o)has[c.o]=1}   // only players still on the board: the knocked-out get no gift
      const nm=Object.keys(players).filter(id=>has[id]).map(id=>players[id]&&players[id].name).filter(n=>n&&!/bohrer/i.test(n));if(nm.length>=4)setGiftNames(nm)}const owned=[];for(const key in cells){const c=cells[key];if(!c||!c.o)continue;const p=key.split('_');owned.push([+p[0],+p[1],c.k==='castle'])}
    if(owned.length<50)return;const rf=w&&w.rifts?(Array.isArray(w.rifts)?w.rifts:Object.keys(w.rifts).sort().map(k=>w.rifts[k])):[];
    const go=()=>{if(typeof CUR!=='undefined'&&CUR<10.5&&playing){setTimeout(go,1000);return}try{buildMap(owned,{rifts:rf})}catch(e){}};go()}).catch(()=>{});
})();

/* ================= THE CASTLE COURTYARD ================= */
(function(){
  const C=$('court');
  el('rect',{x:-800,y:-900,width:2880,height:1700,fill:grad('ctSky',[[0,'#060a1e'],[.6,'#16224a'],[1,'#2a3a6a']],true,{x1:0,y1:0,x2:0,y2:1})},C);
  for(let i=0;i<120;i++)el('circle',{cx:-800+hash(i,1,2)*2880,cy:-900+hash(i,2,2)*1000,r:.8+hash(i,3,2)*1.8,fill:'#fff',opacity:.4+hash(i,4,2)*.5},C);
  el('circle',{cx:1180,cy:-60,r:46,fill:'#f4f0dc'},C);el('circle',{cx:1180,cy:-60,r:110,fill:url0('moonG'),opacity:.6},C);
  // the keep: towers, battlements, warm windows
  const stone='#6a6a7a',stoneSh='#4a4a5a';
  el('rect',{x:-600,y:60,width:2480,height:520,fill:stone,stroke:LINE,'stroke-width':3},C);
  for(let y=80;y<560;y+=40)for(let x=-600+((y/40)%2)*40;x<1880;x+=80)el('rect',{x,y,width:80,height:40,fill:'none',stroke:stoneSh,'stroke-width':1.5,opacity:.7},C);
  for(let x=-600;x<1880;x+=60){el('rect',{x,y:30,width:36,height:34,fill:stone,stroke:LINE,'stroke-width':2.5},C);snowCap(C,x,30,36,10)}
  snowCap(C,-600,62,2480,6);
  [[-40,'L'],[1320,'R']].forEach(([x])=>{el('rect',{x:x-90,y:-180,width:180,height:760,fill:stoneSh,stroke:LINE,'stroke-width':3},C);
    el('path',{d:`M${x-110},-180 L${x},-330 L${x+110},-180Z`,fill:'#3a2a5a',stroke:LINE,'stroke-width':3},C);el('path',{d:`M${x-110},-180 Q${x-40},-250 ${x},-330 Q${x-20},-240 ${x-60},-196Z`,fill:'#f4f8ff',opacity:.9},C);
    [-60,120,300].forEach(y=>{el('rect',{x:x-20,y,width:40,height:60,rx:20,fill:'#ffc860',stroke:LINE,'stroke-width':2.5},C);el('rect',{x:x-20,y:y+60,width:40,height:6,fill:'#f4f8ff'},C)})});
  P.ctWin=[];[[160,140],[560,140],[700,140],[1100,140],[160,300],[1100,300],[700,300]].forEach(([x,y],i)=>{el('rect',{x:x-26,y,width:52,height:80,rx:26,fill:'#2a1a10',stroke:LINE,'stroke-width':2.5},C);P.ctWin.push(el('rect',{x:x-22,y:y+4,width:44,height:72,rx:22,fill:'#ffc860'},C));el('path',{d:`M${x},${y+4} L${x},${y+76} M${x-22},${y+40} L${x+22},${y+40}`,stroke:'#2a1a10','stroke-width':3},C);snowCap(C,x-30,y+80,60,6);garland(C,x-30,y-4,x+30,y-4,18,8)});
  // the great doors
  el('path',{d:'M250,560 L250,330 Q360,230 470,330 L470,560Z',fill:'#140a06',stroke:LINE,'stroke-width':4},C);
  P.doorLight=el('path',{d:'M262,560 L262,334 Q360,246 458,334 L458,560Z',fill:url0('doorG'),opacity:0},C);
  P.doors=[-1,1].map(k=>{const g=el('g',{},C);const x0=k<0?262:360;
    el('path',{d:k<0?'M262,560 L262,334 Q300,292 360,280 L360,560Z':'M360,560 L360,280 Q420,292 458,334 L458,560Z',fill:'#6a3a1a',stroke:LINE,'stroke-width':3},g);
    for(let i=1;i<4;i++)el('path',{d:`M${x0+i*24.5},300 L${x0+i*24.5},560`,stroke:'#4a2410','stroke-width':3},g);
    [380,480].forEach(y=>el('rect',{x:x0,y,width:98,height:10,fill:'#3a3a40',stroke:LINE,'stroke-width':1.5},g));
    el('circle',{cx:k<0?346:374,cy:440,r:9,fill:'none',stroke:'#d8b04a','stroke-width':4},g);
    const wr=el('g',{},g);el('circle',{cx:k<0?318:402,cy:350,r:22,fill:'none',stroke:'#2a6a2a','stroke-width':9},wr);el('path',{d:`M${k<0?318:402},372 l-8,16 M${k<0?318:402},372 l8,16`,stroke:'#c01830','stroke-width':5},wr);
    return {g,k}});
  garland(C,240,330,480,330,-60,14);
  for(let i=0;i<5;i++){const u=i/4,x=lerp(240,480,u),y=330-60*2*u*(1-u)*2+0;el('circle',{cx:x,cy:y-4,r:6,fill:['#c01830','#f0d070','#2a5ac0'][i%3],stroke:LINE,'stroke-width':1.5},C)}
  // braziers either side of the doors
  P.braz=[[200,560],[520,560]];P.brazF=[];P.braz.forEach(([x,y])=>{P.brazF.push([0,1,2].map(k=>el('path',{fill:k===1?'#ffe080':'#ff9a30',stroke:'#c04a10','stroke-width':1.5},C)));el('path',{d:`M${x-24},${y-50} L${x+24},${y-50} L${x+14},${y-22} L${x-14},${y-22}Z`,fill:'#3a3a40',stroke:LINE,'stroke-width':2.5},C);el('rect',{x:x-5,y:y-22,width:10,height:22,fill:'#2a2a30'},C)});
  // the ground, deep in snow
  el('path',{d:'M-800,560 Q640,540 2080,560 L2080,1100 L-800,1100Z',fill:'#e8eef8',stroke:'#a8b8d0','stroke-width':2},C);
  for(let i=0;i<30;i++)el('ellipse',{cx:-700+hash(i,1,3)*2700,cy:590+hash(i,2,3)*100,rx:40+hash(i,3,3)*80,ry:6,fill:'#c8d4e8',opacity:.6},C);
  // the tree
  const tx=920,ty=600;P.tree={x:tx,y:ty,top:170};
  el('rect',{x:tx-22,y:ty-40,width:44,height:50,fill:'#5a3a1a',stroke:LINE,'stroke-width':3},C);
  const tiers=[[ty-30,250,110],[ty-120,210,110],[ty-205,166,104],[ty-285,120,96],[ty-355,74,80]];
  tiers.forEach(([y,w,h],i)=>{el('path',{d:`M${tx-w/2},${y} Q${tx},${y+18} ${tx+w/2},${y} L${tx+w*.12},${y-h} L${tx-w*.12},${y-h}Z`,fill:i%2?'#1f5a2a':'#236a30',stroke:LINE,'stroke-width':3},C);
    el('path',{d:`M${tx+w*.05},${y-h+4} L${tx+w/2-6},${y-2} Q${tx+w*.3},${y+8} ${tx+w*.1},${y+10}Z`,fill:'#123a1a',opacity:.6},C);
    el('path',{d:`M${tx-w/2+4},${y-2} Q${tx-w*.2},${y+10} ${tx},${y+8} Q${tx+w*.2},${y+10} ${tx+w/2-4},${y-2} Q${tx},${y-12} ${tx-w/2+4},${y-2}Z`,fill:'#f4f8ff',opacity:.85},C)});
  // tinsel and baubles, and lights that wait for the star
  for(let i=0;i<4;i++){const y=ty-70-i*85,w=210-i*42;el('path',{d:`M${tx-w/2},${y-20} Q${tx},${y+20} ${tx+w/2},${y-36}`,stroke:'#e8c050','stroke-width':4,fill:'none',opacity:.9},C)}
  [[-80,-60,'#c01830'],[60,-80,'#2a5ac0'],[-40,-150,'#e8c050'],[50,-170,'#c01830'],[-20,-240,'#2a5ac0'],[30,-260,'#e8c050'],[-60,-110,'#e8c050'],[90,-40,'#e8c050'],[0,-330,'#c01830']].forEach(([dx,dy,c])=>{el('circle',{cx:tx+dx,cy:ty+dy,r:11,fill:c,stroke:LINE,'stroke-width':2},C);el('circle',{cx:tx+dx-3,cy:ty+dy-4,r:3.5,fill:'#fff',opacity:.7},C)});
  P.treeLights=[];for(let i=0;i<46;i++){const u=hash(i,1,11),yy=ty-30-u*330,half=lerp(120,14,u)*(hash(i,2,11)*1.6-.8);P.treeLights.push({x:tx+half,y:yy,c:['#ff5050','#50e080','#ffd060','#70a8ff','#ffffff'][i%5],e:el('circle',{cx:tx+half,cy:yy,r:4.5,fill:'#2a6a34'},C)})}
  P.treeLights.sort((a,b)=>a.y-b.y);
  P.starG=el('g',{},C);P.starGlow=el('circle',{cx:tx,cy:ty-400,r:120,fill:url0('starG'),opacity:0},P.starG);
  P.star=el('path',{d:star5(tx,ty-400,38,16),fill:'#7a7058',stroke:LINE,'stroke-width':3},P.starG);
  // gifts under the tree
  [[-120,'#c01830'],[-70,'#2a5ac0'],[80,'#e8c050'],[130,'#1a8a4a'],[20,'#7a2a8a']].forEach(([dx,c],i)=>gift(C,tx+dx,ty+20+i%2*10,40+i%3*10,c,i%2?'#f4f0e0':'#f0d070'));
  // villagers trimming the castle: Pietro and Elisa with a garland between them, Mario with a lantern
  P.vil=[];
  [[PIETRO_O,740,420,.42],[ELISA_O,1170,420,.42],[DAVIDE_O,90,440,.38]].forEach(([o,x,y,s],i)=>{const v=character(C,o);v.pose(x,y,s);v.set(i===2?'laugh':'smug');P.vil.push(v)});
  garland(C,780,470,1130,470,60,14);
  // the king, walking out of his doors
  P.king=character(C,KING_O);P.king.g.style.display='none';
})();
function url0(id){const d=document.querySelector('defs');if(!document.getElementById(id)){
  if(id==='moonG')grad(id,[[0,'#fff6d0',.6],[1,'#fff6d0',0]]);
  if(id==='doorG')grad(id,[[0,'#fff4c0'],[.6,'#ffc860'],[1,'#ff9a30']],false,{cx:'.5',cy:'.7',r:'.8'});
  if(id==='starG')grad(id,[[0,'#fff8d0',.95],[.3,'#ffd860',.5],[1,'#ffb020',0]]);
  if(id==='gold')grad(id,[[0,'#fff4c0',.9],[.5,'#ffd060',.35],[1,'#ff9a20',0]])}return 'url(#'+id+')'}

/* ================= HIS MAJESTY, CLOSE ================= */
(function(){
  const K=$('close');
  el('rect',{x:-800,y:-800,width:2880,height:2320,fill:grad('clBg',[[0,'#ffe8a0'],[.45,'#e0902a'],[1,'#5a1a10']],false,{cx:'.5',cy:'.4',r:'.75'})},K);
  P.clRays=sunburst(K,640,300,'#fff6c0','#000');P.clRays.setAttribute('opacity',.12);
  el('circle',{cx:640,cy:300,r:330,fill:url0('gold'),opacity:.9},K);
  P.kingC=character(K,KINGB_O);P.kingC.pose(640,300,1.25);
  P.clHair=el('g',{},K);   // a few loose strands for the wind
})();

/* ================= THE STATUE, AND THE ROOF ================= */
(function(){
  const S=$('statue');
  el('rect',{x:-800,y:-800,width:2880,height:1600,fill:grad('stSky',[[0,'#0a1030'],[1,'#2a3a6a']],true,{x1:0,y1:0,x2:0,y2:1})},S);
  for(let i=0;i<60;i++)el('circle',{cx:-400+hash(i,1,4)*2000,cy:-300+hash(i,2,4)*500,r:1+hash(i,3,4)*1.5,fill:'#fff',opacity:.6},S);
  // the eaves of the hall, heavy with snow
  el('rect',{x:600,y:-200,width:900,height:780,fill:'#6a6a7a',stroke:LINE,'stroke-width':3},S);
  for(let y=-180;y<560;y+=40)for(let x=600+((y/40)%2)*40;x<1500;x+=80)el('rect',{x,y,width:80,height:40,fill:'none',stroke:'#4a4a5a','stroke-width':1.5,opacity:.7},S);
  el('path',{d:'M560,40 L1520,40 L1520,90 L560,90Z',fill:'#4a2a3a',stroke:LINE,'stroke-width':3},S);
  P.slab=el('g',{},S);el('path',{d:'M550,46 Q700,-30 860,10 Q1000,-40 1140,14 Q1300,-30 1530,40 L1530,50 L550,50Z',fill:'#f4f8ff',stroke:'#9ab0c8','stroke-width':2},P.slab);
  for(let i=0;i<9;i++)el('path',{d:`M${600+i*100},50 l8,${20+hash(i,1,6)*24} l8,${-20-hash(i,1,6)*24}Z`,fill:'#dff0ff',stroke:'#9ab0c8','stroke-width':1},S);   // icicles
  el('rect',{x:862,y:192,width:136,height:196,rx:68,fill:'#2a1a10',stroke:LINE,'stroke-width':3},S);el('rect',{x:870,y:200,width:120,height:180,rx:60,fill:'#ffc860'},S);el('path',{d:'M930,200 L930,380 M870,290 L990,290',stroke:'#2a1a10','stroke-width':5},S);snowCap(S,860,388,140,8);garland(S,860,196,1000,196,26,10);
  el('path',{d:'M-800,580 Q640,560 2080,580 L2080,1100 L-800,1100Z',fill:'#e8eef8',stroke:'#a8b8d0','stroke-width':2},S);
  // the statue of Sir Charlton (left over from the Jubilee) in a Christmas hat
  el('path',{d:'M180,520 L460,520 L450,550 L190,550Z',fill:'#e8e0d0',stroke:LINE,'stroke-width':3},S);
  el('rect',{x:200,y:550,width:240,height:110,fill:'#d8d0c0',stroke:LINE,'stroke-width':3},S);snowCap(S,180,520,280,14);
  el('rect',{x:250,y:580,width:140,height:46,fill:'#c89a3a',stroke:LINE,'stroke-width':2},S);T(S,320,600,'SIR CHARLTON',Object.assign({'font-size':14,fill:'#3a2408'},CIN));T(S,320,618,'A PERFECT LIKENESS',Object.assign({'font-size':10,fill:'#3a2408'},CIN));
  P.statue=character(S,STATUE_O);P.statue.pose(320,250,.8);P.statue.set('smug');
  const hat=el('g',{transform:'translate(320,250) scale(.8)'},S);el('path',{d:'M-50,-90 Q0,-200 70,-150 Q30,-140 50,-96Z',fill:'#c01830',stroke:LINE,'stroke-width':3},hat);el('rect',{x:-58,y:-102,width:116,height:20,rx:10,fill:'#f4f8ff',stroke:LINE,'stroke-width':2.5},hat);el('circle',{cx:70,cy:-150,r:13,fill:'#f4f8ff',stroke:LINE,'stroke-width':2.5},hat);
  P.stCrack=el('g',{opacity:0,stroke:'#2a1604','stroke-width':5,fill:'none','stroke-linecap':'round'},S);
  ['M320,190 L312,215 L326,238 L314,262 L322,290','M312,215 L292,226','M326,238 L346,246','M314,262 L298,278','M270,300 L290,330 L280,360','M360,320 L346,350 L356,380'].forEach(d=>el('path',{d},P.stCrack));
  P.stJaw=el('g',{opacity:0},S);el('path',{d:'M300,300 L340,300 L336,316 L304,316Z',fill:'#e8c25a',stroke:LINE,'stroke-width':2},P.stJaw);
  // JT, and the man himself, under the eaves
  P.jtS=character(S,JT_O);P.jtS.pose(760,360,.72);
  P.chS=character(S,CHARLTON_O);P.chS.pose(1110,350,.74);P.chS.warts(1);
  P.heap=el('g',{opacity:0},S);
  el('path',{d:'M940,700 Q930,460 1010,380 Q1050,300 1110,290 Q1180,300 1210,380 Q1290,460 1280,700Z',fill:'#f4f8ff',stroke:'#9ab0c8','stroke-width':3},P.heap);
  for(let i=0;i<8;i++)el('ellipse',{cx:980+hash(i,1,8)*260,cy:420+hash(i,2,8)*240,rx:30,ry:12,fill:'#d8e4f4',opacity:.8},P.heap);
  P.heapEyes=el('g',{},P.heap);[-1,1].forEach(k=>{el('ellipse',{cx:1110+k*22,cy:400,rx:12,ry:9,fill:'#1a1010'},P.heapEyes);el('circle',{cx:1110+k*22+3,cy:397,r:3,fill:'#fff'},P.heapEyes)});
  P.heapCarrot=el('path',{d:'M1104,430 L1150,440 L1104,446Z',fill:'#ff8a2a',stroke:LINE,'stroke-width':2},P.heap);
})();

/* ================= A GIFT FOR EVERY SUBJECT ================= */
let GIFT_NAMES=['Pietro','Pudding','The Keybler Elf','Sir Charlton','Ant','Emmett','Elisa','Stoofy','cutsort','Jenn','JT','GG','Davide','Kit','Monkey','Theo','The Whole Fojo','Young','Shay','Cuwucca','Lina','Count Unidos','Anna','franch','Honorable Carl','Soul Crusher'];   // everyone still holding land on 17 Dec 2026; the game's live board replaces it
const GIFT_COLS=[['#c01830','#f0d070'],['#2a5ac0','#f4f0e0'],['#1a8a4a','#f0d070'],['#7a2a8a','#f0d070'],['#e8c050','#c01830'],['#e07020','#f4f0e0']];
function setGiftNames(nm){nm=nm.filter(n=>!/^mario/i.test(n)).sort((a,b)=>a.localeCompare(b));GIFT_NAMES=nm;buildGifts()}
function buildGifts(){
  const G=P.giftG;while(G.firstChild)G.removeChild(G.firstChild);
  let names=GIFT_NAMES.filter(n=>!/^mario/i.test(n)).sort((a,b)=>a.localeCompare(b));const max=32;if(names.length>max){names=names.slice(0,max-1);names.push('…and all of Marchland')}
  const n=names.length,rows=n<=10?2:(n<=18?3:4),cols=Math.ceil(n/rows),W=Math.min(150,(rows===4?740:700)/cols),RY=rows===2?[470,600]:(rows===3?[385,485,585]:[385,465,545,625]),CX=rows===4?690:640;
  P.gifts=names.map((nm,i)=>{const row=Math.floor(i/cols),ci=i%cols,rowN=Math.min(cols,n-row*cols),x=CX-(rowN-1)*W/2+ci*W,y=RY[row];
    const g=el('g',{style:'display:none'},G),[c,r]=GIFT_COLS[i%GIFT_COLS.length],s=Math.min(50,W*.42);
    gift(g,0,0,s,c,r);
    const tg=el('g',{transform:`translate(0 ${-s-6}) rotate(${(hash(i,1,12)-.5)*10})`},g);
    const fs=Math.min(20,Math.max(12,W/(nm.length*.55)));
    el('rect',{x:-W/2+6,y:-24,width:W-12,height:30,rx:6,fill:'#f8efd8',stroke:'#8a6a3a','stroke-width':2},tg);
    T(tg,0,-3,nm,Object.assign({'font-size':fs,fill:'#3a2210'},COR));
    return {g,x,y,at:0}});
  const t0=54.3,span=4.6;P.gifts.forEach((o,i)=>o.at=t0+span*i/Math.max(1,n-1));
}
(function(){
  const G=$('gifts');
  el('rect',{x:-800,y:-800,width:2880,height:2000,fill:grad('gfBg',[[0,'#3a0e14'],[1,'#1a0408']],true,{x1:0,y1:0,x2:0,y2:1})},G);
  for(let i=-8;i<26;i++)el('path',{d:`M${i*70},-300 L${i*70},620`,stroke:'#5a1a20','stroke-width':3,opacity:.5},G);
  for(let i=0;i<6;i++){garland(G,-40+i*230,70,190+i*230,70,50,16);el('circle',{cx:190+i*230,cy:72,r:10,fill:'#c01830',stroke:LINE,'stroke-width':2},G)}
  el('rect',{x:-800,y:640,width:2880,height:400,fill:'#2a140a'},G);el('path',{d:'M-800,640 L2080,640',stroke:'#6a4020','stroke-width':6},G);
  // the sleigh, heaped with presents
  const sl=el('g',{transform:'translate(170,360)'},G);P.sleigh=sl;
  [[-60,-40,'#c01830'],[-10,-70,'#2a5ac0'],[40,-44,'#1a8a4a'],[-30,-110,'#e8c050'],[20,-120,'#7a2a8a'],[70,-90,'#e07020']].forEach(([x,y,c],i)=>gift(sl,x,y+40,46+i%2*12,c,i%2?'#f4f0e0':'#f0d070'));
  el('path',{d:'M-130,0 L120,0 Q170,-10 170,-70 L196,-74 Q200,60 100,70 L-120,70 Q-150,40 -130,0Z',fill:'#a01828',stroke:LINE,'stroke-width':4},sl);
  el('path',{d:'M-120,24 L140,24',stroke:'#e0b84a','stroke-width':6},sl);
  el('path',{d:'M-150,110 L150,110 Q210,110 214,60',stroke:'#c89a3a','stroke-width':9,fill:'none','stroke-linecap':'round'},sl);
  [-90,60].forEach(x=>el('path',{d:`M${x},70 L${x},110`,stroke:'#c89a3a','stroke-width':7},sl));
  P.giftG=el('g',{},G);buildGifts();
  // the king, by the sleigh
  P.kingG=character(G,KINGB_O);P.kingG.pose(1165,300,.78);
  // Mario's present: a box in the shape of a 67
  P.box67=el('g',{style:'display:none'});
  T(P.box67,0,0,'67',Object.assign({'font-size':150,fill:'#2a5ac0',stroke:LINE,'stroke-width':5},CIN));
  el('path',{d:'M-74,-60 L74,-60',stroke:'#f0d070','stroke-width':12},P.box67);el('path',{d:'M0,-60 q-26,-26 -26,0 q0,8 26,0 q26,-26 26,0 q0,8 -26,0',fill:'#f0d070',stroke:LINE,'stroke-width':2},P.box67);
  const tg=el('g',{transform:'translate(0 -100) rotate(-6)'},P.box67);el('rect',{x:-60,y:-24,width:120,height:32,rx:6,fill:'#f8efd8',stroke:'#8a6a3a','stroke-width':2},tg);T(tg,0,-1,'Mario',Object.assign({'font-size':22,fill:'#3a2210'},COR));
})();

/* ================= THE FEAST ================= */
(function(){
  const F=$('feast');
  el('rect',{x:-800,y:-800,width:2880,height:2000,fill:grad('fBg',[[0,'#2a1810'],[1,'#4a2a18']],true,{x1:0,y1:0,x2:0,y2:1})},F);
  for(let i=-8;i<26;i++)el('path',{d:`M${i*90},-300 L${i*90},700`,stroke:'#3a2014','stroke-width':4,opacity:.6},F);
  // three tall windows onto the night, where the fireworks go off
  P.fWin=[[200,90,180,300],[550,70,180,300],[900,90,180,300]];
  P.fWin.forEach(([x,y,w,h])=>{el('path',{d:`M${x},${y+h} L${x},${y+w/2} Q${x+w/2},${y-w*.2} ${x+w},${y+w/2} L${x+w},${y+h}Z`,fill:'#0a1030',stroke:LINE,'stroke-width':5},F);
    for(let i=0;i<14;i++)el('circle',{cx:x+10+hash(i,x,1)*(w-20),cy:y+40+hash(i,x,2)*(h-60),r:1.2,fill:'#fff',opacity:.6},F)});
  P.fWinFrames=el('g',{},F);   // drawn over the fireworks (on the canvas) by the next layer
  // banners
  [[110,'#a01828'],[1170,'#a01828']].forEach(([x,c])=>{el('path',{d:`M${x-50},-60 L${x+50},-60 L${x+50},300 L${x},270 L${x-50},300Z`,fill:c,stroke:LINE,'stroke-width':3},F);el('path',{d:star5(x,100,30,12),fill:'#f0d070',stroke:LINE,'stroke-width':2},F)});
  // the guests behind the table
  P.fGuests=[];
  [[CHARLTON_O,180,380,.5,1],[JT_O,380,370,.5,0],[PIETRO_O,900,370,.5,0],[ELISA_O,1100,370,.5,0]].forEach(([o,x,y,s,w])=>{const c=character(F,o);c.pose(x,y,s);if(w)c.warts(1);c.set('laugh');P.fGuests.push(c)});
  P.kingF=character(F,KINGB_O);P.kingF.pose(640,330,.62);
  // goblets, raised
  P.goblets=[];[[230,474],[520,474],[762,474],[872,474],[1240,474]].forEach(([x,y],i)=>{const g=el('g',{},F);el('path',{d:'M-18,-40 L18,-40 Q16,-6 0,0 Q-16,-6 -18,-40Z',fill:'#e8c050',stroke:LINE,'stroke-width':2.5},g);el('path',{d:'M-15,-36 L15,-36 Q14,-26 0,-24 Q-14,-26 -15,-36Z',fill:'#8a1020'},g);el('path',{d:'M0,0 L0,24 M-12,26 L12,26',stroke:LINE,'stroke-width':4},g);
    P.goblets.push({g,x,y,k:i})});
  // the table, piled high
  el('rect',{x:-200,y:500,width:1680,height:300,fill:'#f0e8d8',stroke:LINE,'stroke-width':3},F);
  for(let i=0;i<22;i++)el('path',{d:`M${-200+i*80},500 Q${-160+i*80},540 ${-120+i*80},500`,fill:'none',stroke:'#c8b898','stroke-width':3},F);
  const food=(x,f)=>{const g=el('g',{transform:`translate(${x},500)`},F);el('ellipse',{cx:0,cy:0,rx:80,ry:16,fill:'#d8d0c0',stroke:LINE,'stroke-width':2.5},g);f(g)};
  food(640,g=>{el('path',{d:'M-60,-4 Q-64,-60 0,-66 Q64,-60 60,-4Z',fill:'#a8602a',stroke:LINE,'stroke-width':3},g);el('path',{d:'M-30,-50 Q0,-62 30,-50',stroke:'#e8a060','stroke-width':6,fill:'none'},g);[-46,46].forEach(x=>{el('path',{d:`M${x},-20 l${x>0?24:-24},-30`,stroke:'#e8d8b8','stroke-width':8,'stroke-linecap':'round'},g)})});
  food(300,g=>{el('path',{d:'M-46,-4 Q-50,-70 0,-72 Q50,-70 46,-4Z',fill:'#4a2814',stroke:LINE,'stroke-width':3},g);el('path',{d:'M-40,-50 Q-20,-80 0,-60 Q20,-84 40,-50 Q30,-40 20,-50 Q10,-34 0,-46 Q-10,-32 -20,-48 Q-30,-38 -40,-50Z',fill:'#fffaf0',stroke:LINE,'stroke-width':2},g);el('path',{d:'M-6,-74 l-10,-10 M6,-74 l10,-10',stroke:'#1a6a2a','stroke-width':5},g);el('circle',{cx:0,cy:-76,r:6,fill:'#c01830'},g)});
  food(980,g=>{for(let i=0;i<7;i++)el('circle',{cx:-40+i*13,cy:-14-(i%2)*14,r:16,fill:['#d84a2a','#e8c050','#7a3a8a'][i%3],stroke:LINE,'stroke-width':2},g)});
  [[460,480],[820,480],[100,480],[1180,480]].forEach(([x,y],i)=>{el('rect',{x:x-6,y:y-50,width:12,height:50,fill:'#f4ecd8',stroke:LINE,'stroke-width':1.5},F)});
  P.fCandles=[[460,430],[820,430],[100,430],[1180,430]];
  P.goblets.forEach(o=>F.appendChild(o.g));
})();

/* ================= THE CARD ================= */
(function(){
  const C=$('card');
  el('rect',{x:-800,y:-800,width:2880,height:2000,fill:grad('cdBg',[[0,'#1a3a6a'],[.6,'#0a1838'],[1,'#040818']],false,{cx:'.5',cy:'.45',r:'.8'})},C);
  P.cRays=sunburst(C,640,330,'#ffd860','#000');P.cRays.setAttribute('opacity',.06);
  el('path',{d:'M-800,600 Q300,560 640,590 Q1000,560 2080,600 L2080,1100 L-800,1100Z',fill:'#e8eef8'},C);
  // a little castle on the hill, all lit
  const k=el('g',{transform:'translate(1050,560) scale(1.2)'},C);
  el('rect',{x:-60,y:-60,width:120,height:60,fill:'#6a6a7a',stroke:LINE,'stroke-width':3},k);[-1,1].forEach(s=>{el('rect',{x:s*60-16,y:-100,width:32,height:100,fill:'#5a5a6a',stroke:LINE,'stroke-width':3},k);el('path',{d:`M${s*60-22},-100 L${s*60},-134 L${s*60+22},-100Z`,fill:'#f4f8ff',stroke:LINE,'stroke-width':2.5},k);el('rect',{x:s*60-6,y:-80,width:12,height:18,rx:6,fill:'#ffc860'},k)});
  el('path',{d:'M-14,0 L-14,-28 Q0,-42 14,-28 L14,0Z',fill:'#ffc860',stroke:LINE,'stroke-width':2},k);
  const tr=el('g',{transform:'translate(200,600) scale(.8)'},C);[[0,0,140,90],[0,-70,110,80],[0,-130,76,70]].forEach(([x,y,w,h])=>el('path',{d:`M${-w/2},${y} L${w/2},${y} L0,${y-h}Z`,fill:'#236a30',stroke:LINE,'stroke-width':3},tr));el('path',{d:star5(0,-205,22,9),fill:'#ffe070',stroke:LINE,'stroke-width':2},tr);
  P.cardT=el('g',{opacity:0},C);
  T(P.cardT,640,250,'Merry Christmas',Object.assign({'font-size':104,fill:'#ffe9a8',style:'filter:drop-shadow(0 0 18px rgba(255,200,80,.7)) drop-shadow(0 3px 6px #000)'},COR));
  T(P.cardT,640,318,'MARCHLAND',Object.assign({'font-size':44,'letter-spacing':18,fill:'#f0d070',style:'filter:drop-shadow(0 2px 6px #000)'},CIN));
  P.cardF=el('g',{opacity:0},C);
  T(P.cardF,640,392,'from King Bohrer, His Most Handsome Majesty,',Object.assign({'font-size':32,fill:'#f4ead0',style:'filter:drop-shadow(0 2px 4px #000)'},COR));
  T(P.cardF,640,432,'and the gods of Marchland',Object.assign({'font-size':32,fill:'#f4ead0',style:'filter:drop-shadow(0 2px 4px #000)'},COR));
  // a medallion of the king
  P.medal=el('g',{opacity:0,transform:'translate(640,530)'},C);
  el('circle',{r:74,fill:'#c89a3a',stroke:LINE,'stroke-width':3},P.medal);el('circle',{r:66,fill:'#f0d070'},P.medal);
  const mc=clip('medC','M-60,0 A60,60 0 1 0 60,0 A60,60 0 1 0 -60,0Z'),mi=el('g',{'clip-path':mc},P.medal);el('rect',{x:-70,y:-70,width:140,height:140,fill:'#a01828'},mi);
  P.kingM=character(mi,KINGB_O);P.kingM.pose(0,-6,.36);P.kingM.set('charm');
})();

/* ================= ON TOP: the title, his name card ================= */
(function(){
  const U=$('ui');$('over').insertBefore(U,$('bars'));
  P.title=el('g',{opacity:0},U);
  el('rect',{x:0,y:220,width:1280,height:280,fill:grad('tBand',[[0,'#000',0],[.3,'#060a16',.82],[.7,'#060a16',.82],[1,'#000',0]],true,{x1:0,y1:0,x2:0,y2:1})},P.title);
  T(P.title,640,300,'MARCHLAND PRESENTS',Object.assign({'font-size':18,'letter-spacing':12,fill:'#cdb98a'},CIN));
  el('rect',{x:470,y:318,width:340,height:1.5,fill:'#c9a14e'},P.title);
  T(P.title,640,376,'A Very Handsome',Object.assign({'font-size':58,fill:'#f4ead0',style:'filter:drop-shadow(0 2px 6px #000)'},COR));
  T(P.title,640,446,'CHRISTMAS',Object.assign({'font-size':72,'letter-spacing':22,fill:'#ffe08a',style:'filter:drop-shadow(0 0 14px rgba(255,190,60,.55)) drop-shadow(0 2px 6px #000)'},CIN));
  el('rect',{x:470,y:468,width:340,height:1.5,fill:'#c9a14e'},P.title);
  // the closing credits, over the card
  P.credits=el('g',{opacity:0},U);
  el('rect',{x:0,y:200,width:1280,height:330,fill:grad('cBand',[[0,'#000',0],[.25,'#040816',.75],[.75,'#040816',.75],[1,'#000',0]],true,{x1:0,y1:0,x2:0,y2:1})},P.credits);
  [['STARRING','King Bohrer as himself'],['WITH','Sir Charlton  ·  JT  ·  Pietro  ·  Elisa  ·  Davide'],['MUSIC','Deck the Halls  ·  Good King Wenceslas  ·  We Wish You a Merry Christmas']].forEach(([a,b],i)=>{
    T(P.credits,640,250+i*70,a,Object.assign({'font-size':15,'letter-spacing':8,fill:'#c9a14e'},CIN));T(P.credits,640,280+i*70,b,Object.assign({'font-size':27,fill:'#f4ead0',style:'filter:drop-shadow(0 2px 4px #000)'},COR))});
  T(P.credits,640,490,'MERRY CHRISTMAS FROM MARCHLAND',Object.assign({'font-size':20,'letter-spacing':5,fill:'#ffe08a'},CIN));
  P.tag=el('g',{opacity:0},U);
  el('rect',{x:70,y:470,width:520,height:120,rx:10,fill:'#000',opacity:.5,filter:'url(#ob10)'},P.tag);
  el('text',Object.assign({x:90,y:528,'font-size':54,'letter-spacing':8,fill:'#ffe9b0',style:'filter:drop-shadow(0 2px 8px #000)'},CIN),P.tag).textContent='KING BOHRER';
  el('rect',{x:90,y:540,width:470,height:3,fill:'#e0b84a'},P.tag);
  el('text',Object.assign({x:92,y:574,'font-size':28,fill:'#f0dca0',style:'filter:drop-shadow(0 2px 6px #000)'},COR),P.tag).textContent='His Most Handsome Majesty';
})();
