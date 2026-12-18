/* ================= The Great Yule Heist: the sets ================= */
const GRUMP_O={w:46,sw:106,skin:'#e8b894',skinSh:'#b8846a',hair:'#3a2414',hairSh:'#22140a',hairHi:'#6a4a2a',eye:'#5a3a1a',eyeHi:'#b08850',cloth:'#4a3a2a',clothSh:'#2e2418',trim:'#8a7a5a',cloak:'#6a5438',patch:'#8a8a5a',scarf:'#c89a3a',scarfSt:'#7a4a3a',cap:'#7a7a8a',capSt:'#a4a4b2',capBand:'#e8e0cc',nose:'#e89a80',glove:'#5a6a7a',style:'grump',shade:1,brow:'#22140a'};
const GRUMP_H=Object.assign({},GRUMP_O,{hands:true});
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
      const nm=Object.keys(players).filter(id=>has[id]).map(id=>players[id]&&players[id].name).filter(n=>n&&!/bohrer/i.test(n));if(nm.length>=4)setListNames(nm)}const owned=[];for(const key in cells){const c=cells[key];if(!c||!c.o)continue;const p=key.split('_');owned.push([+p[0],+p[1],c.k==='castle'])}
    if(owned.length<50)return;const rf=w&&w.rifts?(Array.isArray(w.rifts)?w.rifts:Object.keys(w.rifts).sort().map(k=>w.rifts[k])):[];
    const go=()=>{if(typeof CUR!=='undefined'&&CUR<12.5&&playing){setTimeout(go,1000);return}try{buildMap(owned,{rifts:rf})}catch(e){}};go()}).catch(()=>{});
})();


/* ================= THE TOWER ON THE CRAG, ABOVE THE TOWN (the crag shot and the window shot) ================= */
(function(){
  const C=$('tower');
  el('rect',{x:-900,y:-900,width:3080,height:2600,fill:grad('twSky',[[0,'#05070f'],[.55,'#10183a'],[1,'#26305a']],true,{x1:0,y1:0,x2:0,y2:1})},C);
  for(let i=0;i<160;i++)el('circle',{cx:-600+hash(i,1,71)*2500,cy:-500+hash(i,2,71)*900,r:.6+hash(i,3,71)*1.6,fill:'#fff',opacity:.3+hash(i,4,71)*.6},C);
  el('circle',{cx:300,cy:40,r:120,fill:'url(#b24)',opacity:0},C);
  el('circle',{cx:760,cy:-170,r:46,fill:'#eef2ff'},C);el('circle',{cx:781,cy:-180,r:43,fill:'#10183a'},C);   // a thin, cold moon
  // far hills and the town below, all warm light
  el('path',{d:'M-900,300 Q-300,260 200,285 Q700,250 1200,275 Q1700,260 2200,300 L2200,1700 L-900,1700Z',fill:'#2a3458'},C);
  el('path',{d:'M-900,350 Q0,330 600,345 Q1200,335 2200,350 L2200,1700 L-900,1700Z',fill:'#d8e2f2'},C);
  const town=el('g',{},C);P.twWin=[];
  for(let i=0;i<26;i++){const x=500+i*40+(hash(i,1,72)-.5)*20,y=372+hash(i,2,72)*56,s=(.5+hash(i,3,72)*.3)*(1+(y-372)/110),h=el('g',{transform:`translate(${x},${y}) scale(${s})`},town);
    el('rect',{x:-26,y:-34,width:52,height:34,fill:['#6a4a3a','#5a4a5a','#7a5a3a'][i%3],stroke:LINE,'stroke-width':2.5},h);
    el('path',{d:'M-32,-32 L0,-62 L32,-32Z',fill:'#eef4ff',stroke:LINE,'stroke-width':2.5},h);
    const w=el('rect',{x:-8,y:-24,width:14,height:14,fill:'#ffc860'},h);P.twWin.push(w);}
  const tr=el('g',{transform:'translate(1000,400) scale(.62)'},C);[[0,0,150,100],[0,-80,120,90],[0,-150,84,80]].forEach(([x,y,w,h])=>el('path',{d:`M${-w/2},${y} L${w/2},${y} L0,${y-h}Z`,fill:'#1f5a2a',stroke:LINE,'stroke-width':3},tr));
  P.twTreeStar=el('path',{d:star5(0,-238,24,10),fill:'#ffe070',stroke:LINE,'stroke-width':2},tr);P.twTree=[1000,400];
  P.twLights=[];for(let i=0;i<22;i++){const u=hash(i,1,73),v=hash(i,2,73),y=-20-u*200,w=(150-u*130)*.45;P.twLights.push([1000+(v-.5)*2*w*.62,400+y*.62,['255,80,80','255,210,90','120,170,255','80,220,120'][i%4]])}
  // the crag, black and jagged, and the crooked tower on it
  el('path',{d:'M-900,1700 L-900,420 Q-500,380 -300,330 L-160,300 L-60,250 L60,262 L150,330 L220,420 L300,470 L400,640 L470,1700Z',fill:'#0c0e18',stroke:'#000','stroke-width':3},C);
  el('path',{d:'M-300,330 Q-200,316 -160,300 L-60,250 L60,262 L150,330 Q60,300 0,296 Q-120,300 -300,330Z',fill:'#cfd8ea',opacity:.85},C);
  const T=el('g',{transform:'rotate(-4 0 260)'},C);
  el('path',{d:'M-70,270 L-58,-120 L58,-120 L70,270Z',fill:'#1a1a26',stroke:'#000','stroke-width':4},T);
  const tbc=el('g',{'clip-path':clip('twBr','M-68,268 L-57,-118 L57,-118 L68,268Z')},T);for(let r=0;r<12;r++)for(let k=-1;k<4;k++)el('rect',{x:-64+k*42+(r%2)*21,y:-110+r*32,width:40,height:30,fill:'none',stroke:'#2a2a3a','stroke-width':2},tbc);
  el('path',{d:'M-84,-120 L-84,-150 L-60,-150 L-60,-136 L-36,-136 L-36,-150 L-12,-150 L-12,-136 L12,-136 L12,-150 L36,-150 L36,-136 L60,-136 L60,-150 L84,-150 L84,-120Z',fill:'#20202e',stroke:'#000','stroke-width':4},T);
  el('path',{d:'M-90,-150 L0,-300 L90,-150Z',fill:'#16141f',stroke:'#000','stroke-width':4},T);
  el('path',{d:'M0,-300 L4,-340 L-6,-318',stroke:'#000','stroke-width':4,fill:'none'},T);
  el('path',{d:'M-40,-186 Q0,-200 40,-186 L50,-170 Q0,-184 -50,-170Z',fill:'#e8eefa',opacity:.8},T);
  // the window: Pietro looks out of it
  const wx=0,wy=-40;P.winXY=[wx,wy];
  el('path',{d:`M${wx-40},${wy+60} L${wx-40},${wy-20} Q${wx},${wy-70} ${wx+40},${wy-20} L${wx+40},${wy+60}Z`,fill:'#0a1a30',stroke:'#000','stroke-width':5},T);
  el('path',{d:`M${wx-40},${wy+60} L${wx-40},${wy-20} Q${wx},${wy-70} ${wx+40},${wy-20} L${wx+40},${wy+60}Z`,fill:grad('winGl',[[0,'#7ad8ff',.85],[1,'#1a5a9a',.4]],false,{cx:'.5',cy:'.4',r:'.7'})},T);
  const wc=clip('winC',`M${wx-38},${wy+58} L${wx-38},${wy-20} Q${wx},${wy-67} ${wx+38},${wy-20} L${wx+38},${wy+58}Z`),wi=el('g',{'clip-path':wc},T);
  P.pW=character(wi,GRUMP_O);P.pW.pose(wx+2,wy-6,.36);P.pW.set('grump');
  el('path',{d:`M${wx},${wy-44} L${wx},${wy+60} M${wx-40},${wy+12} L${wx+40},${wy+12}`,stroke:'#000','stroke-width':4},T);
  el('rect',{x:wx-50,y:wy+58,width:100,height:12,fill:'#2a2a3a',stroke:'#000','stroke-width':3},T);
  el('path',{d:`M${wx-48},${wy+58} Q${wx},${wy+48} ${wx+48},${wy+58}Z`,fill:'#e8eefa'},T);
  P.winGlow=el('circle',{cx:wx,cy:wy+10,r:110,fill:'#5ac8ff',opacity:.18,filter:'url(#b24)'},T);
  // crows on the battlements
  P.crows=[[-50,-152],[30,-152],[70,-152]].map(([x,y],i)=>{const g=el('g',{transform:`translate(${x},${y})`},T);el('path',{d:'M-10,0 Q-12,-12 0,-14 Q6,-20 12,-14 L18,-16 L13,-11 Q12,0 4,2Z',fill:'#05050a'},g);el('circle',{cx:6,cy:-14,r:1.4,fill:'#ffd040'},g);return g});
})();

/* ================= THE LAIR: a cold stone room, a war table, the plan ================= */
(function(){
  const C=$('lair');
  el('rect',{x:-600,y:-600,width:2480,height:1920,fill:'#141826'},C);
  for(let r=0;r<20;r++)for(let k=0;k<20;k++){const x=-200+k*96+(r%2)*48,y=-120+r*48;el('rect',{x,y,width:92,height:44,rx:4,fill:mixHex('#232a40','#1a1e30',hash(r,k,81)),stroke:'#0c0e18','stroke-width':3},C)}
  // the window, with the warm town far away, and lightning when it strikes
  const W=el('g',{},C);
  el('path',{d:'M90,470 L90,170 Q190,60 290,170 L290,470Z',fill:'#0a0c16',stroke:'#05060c','stroke-width':10},W);
  const wc=clip('lwC','M100,460 L100,175 Q190,74 280,175 L280,460Z'),wi=el('g',{'clip-path':wc},W);
  P.lSky=el('rect',{x:90,y:60,width:200,height:420,fill:grad('lwSky',[[0,'#08102a'],[1,'#22305a']],true,{x1:0,y1:0,x2:0,y2:1})},wi);
  el('circle',{cx:150,cy:150,r:22,fill:'#eef2ff'},wi);el('circle',{cx:160,cy:144,r:20,fill:'#0c1430'},wi);
  el('path',{d:'M90,400 Q150,370 200,385 Q250,370 290,390 L290,470 L90,470Z',fill:'#cfd8ea'},wi);
  P.lTown=[];for(let i=0;i<9;i++){const x=110+i*20,y=392+hash(i,1,82)*14;el('path',{d:`M${x-8},${y} L${x},${y-9} L${x+8},${y}Z`,fill:'#eef4ff'},wi);P.lTown.push(el('rect',{x:x-3,y:y,width:5,height:5,fill:'#ffc860'},wi))}
  P.lBolt=el('path',{d:'M220,90 L200,190 L226,186 L196,300 L212,296 L186,390',stroke:'#f4f8ff','stroke-width':5,fill:'none',opacity:0,'stroke-linejoin':'bevel'},wi);
  el('path',{d:'M190,80 L190,470 M100,270 L280,270',stroke:'#05060c','stroke-width':8},W);
  el('path',{d:'M80,470 L300,470 L312,490 L68,490Z',fill:'#2a3048',stroke:'#05060c','stroke-width':4},W);
  // a tattered banner: a snowflake with a slash through it
  const bn=el('g',{transform:'translate(470,60)'},C);el('rect',{x:-6,y:-10,width:132,height:12,fill:'#2a1a10',stroke:LINE,'stroke-width':2},bn);
  el('path',{d:'M0,0 L120,0 L120,190 L96,170 L84,196 L60,174 L36,198 L24,172 L0,190Z',fill:'#5a1020',stroke:LINE,'stroke-width':3},bn);
  const sf=el('g',{transform:'translate(60,90)'},bn);for(let i=0;i<6;i++)el('path',{d:'M0,0 L0,-40 M0,-26 L-9,-34 M0,-26 L9,-34',stroke:'#e8f4ff','stroke-width':4,transform:`rotate(${i*60})`,'stroke-linecap':'round'},sf);
  el('circle',{r:48,fill:'none',stroke:'#d02a2a','stroke-width':7},sf);el('path',{d:'M-34,-34 L34,34',stroke:'#d02a2a','stroke-width':7},sf);
  // the plan, chalked on a slate
  const B=el('g',{transform:'translate(760,120)'},C);P.board=B;
  el('rect',{x:-14,y:-14,width:448,height:428,rx:6,fill:'#4a3020',stroke:LINE,'stroke-width':4},B);
  el('rect',{x:0,y:0,width:420,height:400,fill:'#1e2a26'},B);
  el('rect',{x:0,y:0,width:420,height:400,fill:'#fff',opacity:.04},B);
  const ch={fill:'#eef0e6','font-family':'Cinzel,serif','font-weight':800};
  T(B,210,50,'THE PLAN',Object.assign({'font-size':38,'letter-spacing':6},ch));el('path',{d:'M90,62 Q210,70 330,60',stroke:'#eef0e6','stroke-width':3,fill:'none'},B);
  const rows=[['TIMBER','log'],['STONE','stone'],['GRAIN','grain'],['MARCHES','purse']];P.planX=[];
  rows.forEach(([nm,ic],i)=>{const y=110+i*76,g=el('g',{transform:`translate(70,${y})`},B);
    if(ic==='log'){el('rect',{x:-30,y:-14,width:60,height:28,rx:14,fill:'#8a5a2a',stroke:'#eef0e6','stroke-width':2.5},g);el('ellipse',{cx:30,cy:0,rx:8,ry:14,fill:'#d8a868',stroke:'#eef0e6','stroke-width':2.5},g)}
    if(ic==='stone'){el('path',{d:'M-28,14 L-24,-10 L0,-18 L26,-8 L30,14Z',fill:'#9a9aa8',stroke:'#eef0e6','stroke-width':2.5},g)}
    if(ic==='grain'){el('path',{d:'M-20,18 Q-30,-4 -12,-14 L-8,-22 L8,-22 L12,-14 Q30,-4 20,18Z',fill:'#d8b860',stroke:'#eef0e6','stroke-width':2.5},g);el('path',{d:'M-10,-16 L10,-16',stroke:'#eef0e6','stroke-width':3},g)}
    if(ic==='purse'){el('path',{d:'M-20,16 Q-28,-6 -8,-12 L-12,-20 L12,-20 L8,-12 Q28,-6 20,16Z',fill:'#6a3a6a',stroke:'#eef0e6','stroke-width':2.5},g);T(g,0,10,'M',Object.assign({'font-size':16,fill:'#f0d070'},CIN))}
    T(B,150,y+12,'ALL THE '+nm,Object.assign({'font-size':26,'text-anchor':'start'},ch));
    const x=el('path',{d:`M110,${y-20} L400,${y+20} M110,${y+20} L400,${y-20}`,stroke:'#e83a3a','stroke-width':7,'stroke-linecap':'round',fill:'none','stroke-dasharray':400,'stroke-dashoffset':400},B);P.planX.push(x)});
  T(B,210,392,'— from EVERYONE —',Object.assign({'font-size':20,'letter-spacing':2,fill:'#f0b0a0'},COR));
  // Pietro, hunched behind the table
  P.pL=character(C,GRUMP_H);P.pL.pose(560,300,.8);

  // the war table: a map of Marchland, little keeps, a candle
  el('path',{d:'M-200,560 L1480,560 L1480,900 L-200,900Z',fill:'#3a2414',stroke:LINE,'stroke-width':4},C);
  el('path',{d:'M-200,560 L1480,560 L1480,584 L-200,584Z',fill:'#5a3a20'},C);
  el('path',{d:'M240,566 L880,566 L920,720 L200,720Z',fill:'#d8c49a',stroke:LINE,'stroke-width':3},C);
  P.tokens=[];for(let i=0;i<14;i++){const x=270+hash(i,1,83)*560,y=590+hash(i,2,83)*100,g=el('g',{},C),c=['#c03030','#3060c0','#30a050','#c0a030','#8a40a0'][i%5];
    el('rect',{x:-9,y:-16,width:18,height:16,fill:c,stroke:LINE,'stroke-width':2},g);el('path',{d:'M-11,-16 L0,-26 L11,-16Z',fill:c,stroke:LINE,'stroke-width':2},g);P.tokens.push({g,x,y,k:hash(i,3,83)})}
  for(let i=0;i<40;i++){const x=260+hash(i,4,83)*580,y=575+hash(i,5,83)*130;el('polygon',{points:hexPts(x,y,7),fill:'none',stroke:'#8a7a5a','stroke-width':1,opacity:.6},C)}
  const cd=el('g',{transform:'translate(1010,570)'},C);el('rect',{x:-12,y:-60,width:24,height:60,fill:'#e8e0c8',stroke:LINE,'stroke-width':2.5},cd);el('ellipse',{cx:0,cy:0,rx:30,ry:8,fill:'#6a5a4a',stroke:LINE,'stroke-width':2.5},cd);P.lCandle=[1010,508];
  // his fist, for the slam
  P.fist=el('g',{},C);
  el('path',Object.assign({d:'M-40,0 Q-46,-30 -28,-40 Q-10,-50 14,-44 Q40,-40 42,-16 Q44,8 20,14 Q-20,20 -40,0Z',fill:GRUMP_O.skin},{stroke:LINE,'stroke-width':3}),P.fist);
  el('path',{d:'M-24,-38 Q-20,-20 -26,-6 M-4,-44 Q0,-24 -6,-4 M16,-42 Q20,-22 14,-2',stroke:LINE,'stroke-width':2,fill:'none',opacity:.7},P.fist);
  el('path',Object.assign({d:'M-40,0 Q-60,40 -70,140 L10,140 Q16,60 20,14 Q-20,20 -40,0Z',fill:GRUMP_O.cloak},{stroke:LINE,'stroke-width':3}),P.fist);
  P.fist.style.display='none';
})();

/* ================= THE LIST: everyone, and the stamp ================= */
let LIST_NAMES=['Pudding','The Keybler Elf','Sir Charlton','Ant','Emmett','Elisa','Stoofy','cutsort','Jenn','JT','GG','Davide','Kit','Monkey','Theo','The Whole Fojo','Young','Shay','Cuwucca','Lina','Count Unidos','Anna','franch','Honorable Carl','Soul Crusher'];   // everyone holding land on 17 Dec 2026 but Pietro himself; the game's live board replaces it
function setListNames(nm){nm=nm.filter(n=>!/^mario/i.test(n)&&!/^pietro/i.test(n)).sort((a,b)=>a.localeCompare(b));if(nm.length<4)return;LIST_NAMES=nm;buildList()}
function buildList(){
  const C=$('list');while(C.firstChild)C.removeChild(C.firstChild);
  el('rect',{x:-600,y:-800,width:2480,height:2800,fill:'#120e14'},C);
  el('circle',{cx:560,cy:300,r:520,fill:'url(#warm)',opacity:.35},C);
  const n=LIST_NAMES.length,per=Math.ceil(n/2),lh=Math.min(46,760/per),top=150,H=top+per*lh+80;
  P.listH=H;
  const S=el('g',{},C);
  el('rect',{x:300,y:80,width:520,height:H-40,fill:'#efe0bc',stroke:LINE,'stroke-width':4},S);
  el('rect',{x:300,y:80,width:520,height:H-40,fill:grad('parch',[[0,'#fff',.0],[.8,'#7a5a2a',.0],[1,'#7a5a2a',.35]],false,{cx:'.5',cy:'.5',r:'.75'})},S);
  el('rect',{x:280,y:56,width:560,height:34,rx:17,fill:'#c8b088',stroke:LINE,'stroke-width':4},S);
  P.rollerB=el('rect',{x:280,y:H+30,width:560,height:34,rx:17,fill:'#c8b088',stroke:LINE,'stroke-width':4},S);
  T(S,560,128,'THE NAUGHTY LIST',Object.assign({'font-size':34,'letter-spacing':4,fill:'#5a1010'},CIN));
  el('path',{d:'M380,140 L740,140',stroke:'#5a1010','stroke-width':2},S);
  P.stamps=[];
  LIST_NAMES.forEach((nm,i)=>{const col=i<per?0:1,row=i%per,x=col?590:330,y=top+30+row*lh;
    const t=T(S,x,y,nm,Object.assign({'font-size':Math.min(26,lh*.62),'text-anchor':'start',fill:'#2a1a10'},COR));t.setAttribute('textLength',Math.min(200,nm.length*12));t.setAttribute('lengthAdjust','spacingAndGlyphs');
    const st=el('g',{opacity:0},S);
    el('rect',{x:x+20,y:y-lh*.5,width:150,height:lh*.66,rx:4,fill:'none',stroke:'#c81e1e','stroke-width':3},st);
    T(st,x+95,y-lh*.04,'NAUGHTY',Object.assign({'font-size':lh*.4,'letter-spacing':3,fill:'#c81e1e'},CIN));
    st.setAttribute('transform',`rotate(${-8+hash(i,1,91)*10} ${x+95} ${y-lh*.2})`);P.stamps.push({g:st,x:x+95,y:y-lh*.2,r:-8+hash(i,1,91)*10})});
  // the paper mask that unrolls
  P.unroll=el('rect',{x:290,y:150,width:540,height:H,fill:'#120e14'},S);
  P.pList=character(C,GRUMP_O);P.pList.pose(1050,330,.78);
  P.quill=el('g',{},C);el('path',{d:'M0,0 Q30,-90 90,-160 Q60,-80 6,4Z',fill:'#f4f0e8',stroke:LINE,'stroke-width':2.5},P.quill);el('path',{d:'M0,0 L-6,16',stroke:LINE,'stroke-width':3},P.quill);
}
buildList();

/* ================= PIETRO, CLOSE ================= */
(function(){
  const K=$('close');
  el('rect',{x:-400,y:-400,width:2080,height:1520,fill:grad('clBg',[[0,'#1a3a5a'],[.6,'#0a1428'],[1,'#02040a']],false,{cx:'.5',cy:'.45',r:'.7'})},K);
  P.clRays=sunburst(K,640,300,'#6ad0ff','#000');P.clRays.setAttribute('opacity',.08);
  for(let i=0;i<5;i++)P['fog'+i]=el('ellipse',{cx:200+i*240,cy:620,rx:320,ry:90,fill:'#9ac8e8',opacity:.12,filter:'url(#b24)'},K);
  P.pC=character(K,GRUMP_H);P.pC.pose(640,300,1.25);
})();

/* ================= THE CARD ================= */
(function(){
  const C=$('card');
  el('rect',{x:-800,y:-800,width:2880,height:2000,fill:grad('cdBg',[[0,'#2a1a3a'],[.6,'#0a0a1e'],[1,'#020208']],false,{cx:'.5',cy:'.45',r:'.8'})},C);
  P.cRays=sunburst(C,640,330,'#6ad0ff','#000');P.cRays.setAttribute('opacity',.05);
  el('path',{d:'M-800,610 Q300,570 640,600 Q1000,570 2080,610 L2080,1100 L-800,1100Z',fill:'#d0d8ea'},C);
  P.cardT=el('g',{opacity:0},C);
  T(P.cardT,640,236,'Lock up your barns,',Object.assign({'font-size':84,fill:'#e4f4ff',style:'filter:drop-shadow(0 0 18px rgba(90,200,255,.6)) drop-shadow(0 3px 6px #000)'},COR));
  T(P.cardT,640,306,'MARCHLAND',Object.assign({'font-size':48,'letter-spacing':18,fill:'#bfe6ff',style:'filter:drop-shadow(0 2px 6px #000)'},CIN));
  P.cardF=el('g',{opacity:0},C);
  T(P.cardF,640,380,'Pietro is coming for Christmas.',Object.assign({'font-size':34,fill:'#f0c8c8',style:'filter:drop-shadow(0 2px 4px #000)'},COR));
  P.medal=el('g',{opacity:0,transform:'translate(640,500)'},C);
  el('circle',{r:74,fill:'#5a6a7a',stroke:LINE,'stroke-width':3},P.medal);el('circle',{r:66,fill:'#cfe4f4'},P.medal);
  const mc=clip('medC','M-60,0 A60,60 0 1 0 60,0 A60,60 0 1 0 -60,0Z'),mi=el('g',{'clip-path':mc},P.medal);el('rect',{x:-70,y:-70,width:140,height:140,fill:'#5a1020'},mi);
  P.pM=character(mi,GRUMP_O);P.pM.pose(0,-2,.34);P.pM.set('sneer');
})();

/* ================= ON TOP: the title, his name card, the credits ================= */
(function(){
  const U=$('ui');$('over').insertBefore(U,$('bars'));
  P.title=el('g',{opacity:0},U);
  el('rect',{x:0,y:220,width:1280,height:280,fill:grad('tBand',[[0,'#000',0],[.3,'#060a16',.82],[.7,'#060a16',.82],[1,'#000',0]],true,{x1:0,y1:0,x2:0,y2:1})},P.title);
  T(P.title,640,300,'MARCHLAND PRESENTS',Object.assign({'font-size':18,'letter-spacing':12,fill:'#9ab8cc'},CIN));
  el('rect',{x:470,y:318,width:340,height:1.5,fill:'#7ab0d0'},P.title);
  T(P.title,640,376,'The Great',Object.assign({'font-size':58,fill:'#e8f2fa',style:'filter:drop-shadow(0 2px 6px #000)'},COR));
  T(P.title,640,446,'YULE HEIST',Object.assign({'font-size':72,'letter-spacing':22,fill:'#bfe6ff',style:'filter:drop-shadow(0 0 14px rgba(90,200,255,.55)) drop-shadow(0 2px 6px #000)'},CIN));
  el('rect',{x:470,y:468,width:340,height:1.5,fill:'#7ab0d0'},P.title);
  P.credits=el('g',{opacity:0},U);
  el('rect',{x:0,y:200,width:1280,height:330,fill:grad('cBand',[[0,'#000',0],[.25,'#040816',.78],[.75,'#040816',.78],[1,'#000',0]],true,{x1:0,y1:0,x2:0,y2:1})},P.credits);
  [['STARRING','Pietro as the Grouch'],['AND','every last one of you, as the Naughty List'],['MUSIC','Carol of the Bells  ·  God Rest Ye Merry, Gentlemen']].forEach(([a,b],i)=>{
    T(P.credits,640,250+i*70,a,Object.assign({'font-size':15,'letter-spacing':8,fill:'#7ab0d0'},CIN));T(P.credits,640,280+i*70,b,Object.assign({'font-size':27,fill:'#eef4fa',style:'filter:drop-shadow(0 2px 4px #000)'},COR))});
  T(P.credits,640,490,'A MARCHLAND SAGA',Object.assign({'font-size':20,'letter-spacing':6,fill:'#bfe6ff'},CIN));
  P.tag=el('g',{opacity:0},U);
  el('rect',{x:70,y:470,width:540,height:120,rx:10,fill:'#000',opacity:.5,filter:'url(#ob10)'},P.tag);
  el('text',Object.assign({x:90,y:528,'font-size':54,'letter-spacing':8,fill:'#e4f4ff',style:'filter:drop-shadow(0 2px 8px #000)'},CIN),P.tag).textContent='PIETRO';
  el('rect',{x:90,y:540,width:490,height:3,fill:'#c81e2e'},P.tag);
  el('text',Object.assign({x:92,y:574,'font-size':28,fill:'#cfe4f4',style:'filter:drop-shadow(0 2px 6px #000)'},COR),P.tag).textContent='the Grouch of Marchland, sworn enemy of Christmas';
})();

/* ================= THE KING'S BEDCHAMBER: His Majesty asleep, and a thief in the night ================= */
const KINGS_O={w:50,sw:118,skin:'#f0c4a4',skinSh:'#c48a6a',hair:'#4a2e1a',hairSh:'#2c1a0e',hairHi:'#8a5a34',eye:'#2a6ac0',eyeHi:'#a8d8ff',cloth:'#f0ece0',clothSh:'#c8c0b0',trim:'#f4efe6',style:'king',shade:1,brow:'#2c1a0e',nocrown:true};
function crownArt(p,x,y,s){const g=el('g',{transform:`translate(${x},${y}) scale(${s})`},p);
  el('path',{d:'M-46,8 L-50,-30 L-30,-12 L-16,-44 L0,-16 L16,-44 L30,-12 L50,-30 L46,8 Q0,18 -46,8Z',fill:'#e8c050',stroke:LINE,'stroke-width':2.6},g);
  el('path',{d:'M-46,8 Q0,18 46,8 L45,-2 Q0,8 -45,-2Z',fill:'#b88a28'},g);
  [[-28,0,'#c01830'],[0,4,'#2a5ac0'],[28,0,'#1a9a4a']].forEach(([a,b,c])=>el('ellipse',{cx:a,cy:b,rx:6,ry:5,fill:c,stroke:LINE,'stroke-width':1.5},g));return g}
(function(){
  const C=$('steal');
  el('rect',{x:-600,y:-600,width:2480,height:1920,fill:'#1a1a30'},C);
  for(let r=0;r<16;r++)for(let k=0;k<18;k++){const x=-200+k*96+(r%2)*48,y=-100+r*48;el('rect',{x,y,width:92,height:44,rx:4,fill:mixHex('#2a2a48','#22223a',hash(r,k,84)),stroke:'#12121e','stroke-width':3},C)}
  // moonlight through a tall window
  el('path',{d:'M60,420 L60,150 Q140,60 220,150 L220,420Z',fill:'#0e1630',stroke:'#0a0a14','stroke-width':10},C);
  el('path',{d:'M70,410 L70,155 Q140,76 210,155 L210,410Z',fill:grad('bwSky',[[0,'#10204a'],[1,'#3a5088']],true,{x1:0,y1:0,x2:0,y2:1})},C);
  el('circle',{cx:118,cy:150,r:20,fill:'#f4f6ff'},C);el('path',{d:'M140,70 L140,420 M70,280 L210,280',stroke:'#0a0a14','stroke-width':7},C);
  el('path',{d:'M220,420 L520,720 L-100,720 L60,420Z',fill:'#bcd0ff',opacity:.08},C);
  el('path',{d:'M20,120 Q60,260 30,440 L-20,440 L-20,110Z',fill:'#6a1a2a',stroke:LINE,'stroke-width':3},C);
  // the floor
  el('rect',{x:-600,y:560,width:2480,height:800,fill:'#3a2a20'},C);for(let i=0;i<20;i++)el('path',{d:`M${-300+i*110},560 L${-500+i*150},900`,stroke:'#2a1c14','stroke-width':3},C);
  el('ellipse',{cx:760,cy:640,rx:420,ry:60,fill:'#7a1a2a',opacity:.8},C);
  // the royal bed
  const B=el('g',{},C);
  el('rect',{x:500,y:120,width:18,height:470,fill:'#5a3418',stroke:LINE,'stroke-width':3},B);el('rect',{x:1022,y:120,width:18,height:470,fill:'#5a3418',stroke:LINE,'stroke-width':3},B);
  el('path',{d:'M490,120 L1050,120 L1050,150 L490,150Z',fill:'#a01828',stroke:LINE,'stroke-width':3},B);
  for(let i=0;i<14;i++)el('path',{d:`M${490+i*40},150 q20,26 40,0`,fill:'#e0b84a',stroke:LINE,'stroke-width':1.5},B);
  el('path',{d:'M540,420 L540,250 Q770,180 1000,250 L1000,420Z',fill:'#6a3a1c',stroke:LINE,'stroke-width':4},B);
  T(B,770,268,'B',Object.assign({'font-size':54,fill:'#e0b84a',stroke:LINE,'stroke-width':1.5},CIN));
  el('ellipse',{cx:770,cy:410,rx:170,ry:50,fill:'#f4f0e6',stroke:LINE,'stroke-width':3},B);
  P.kingS=character(B,KINGS_O);P.kingS.pose(770,330,.62);
  P.zzz=[0,1,2].map(i=>T(C,0,0,'z',Object.assign({'font-size':34+i*10,fill:'#e8eeff',opacity:0},CIN)));
  // the blanket, pulled up to his chin
  el('path',{d:'M520,440 Q770,400 1020,440 L1040,590 L500,590Z',fill:'#a01828',stroke:LINE,'stroke-width':4},C);
  el('path',{d:'M520,440 Q770,400 1020,440 L1022,470 Q770,430 518,470Z',fill:'#f4efe6',stroke:LINE,'stroke-width':3},C);
  for(let i=0;i<5;i++)el('path',{d:`M${600+i*100},480 Q${590+i*100},540 ${605+i*100},585`,stroke:'#6a0e18','stroke-width':3,fill:'none'},C);
  // the loot, each with a home to be snatched from
  P.loot=[];
  const ns=el('g',{transform:'translate(410,560)'},C);el('rect',{x:-50,y:-90,width:100,height:90,fill:'#5a3418',stroke:LINE,'stroke-width':3},ns);el('rect',{x:-56,y:-98,width:112,height:12,fill:'#7a4a24',stroke:LINE,'stroke-width':3},ns);
  P.loot.push({g:crownArt(C,0,0,.9),x:410,y:478,s:.9});
  const tb=el('g',{transform:'translate(1110,560)'},C);el('rect',{x:-90,y:-80,width:180,height:80,fill:'#5a3418',stroke:LINE,'stroke-width':3},tb);el('rect',{x:-98,y:-88,width:196,height:12,fill:'#7a4a24',stroke:LINE,'stroke-width':3},tb);
  const gob=(x)=>{const g=el('g',{},C);el('path',{d:'M-14,-40 L14,-40 Q14,-14 0,-10 Q-14,-14 -14,-40Z M-3,-10 L-3,0 L-12,4 L12,4 L3,0 L3,-10Z',fill:'#e8c050',stroke:LINE,'stroke-width':2.5},g);return g};
  P.loot.push({g:gob(),x:1070,y:468,s:1});P.loot.push({g:gob(),x:1150,y:468,s:1});
  const ch=el('g',{},C);el('rect',{x:-50,y:-40,width:100,height:40,fill:'#7a4a24',stroke:LINE,'stroke-width':3},ch);el('path',{d:'M-50,-40 Q0,-70 50,-40Z',fill:'#8a5a2c',stroke:LINE,'stroke-width':3},ch);
  for(let i=0;i<9;i++)el('circle',{cx:-36+i*9,cy:-44-(i%3)*5,r:7,fill:'#f0d060',stroke:LINE,'stroke-width':1.5},ch);el('rect',{x:-50,y:-26,width:100,height:6,fill:'#e0b84a'},ch);
  P.loot.push({g:ch,x:1180,y:660,s:1});
  const tr=el('g',{transform:'translate(1310,600) scale(.62)'},C);[[0,0,150,100],[0,-80,120,90],[0,-150,84,80]].forEach(([x,y,w,h])=>el('path',{d:`M${-w/2},${y} L${w/2},${y} L0,${y-h}Z`,fill:'#1f5a2a',stroke:LINE,'stroke-width':3},tr));
  [['#2a5ac0','#f4f0e0',1262,616],['#1a8a4a','#f0d070',1300,668],['#c01830','#f0d070',1240,690]].forEach(([c,r,x,y])=>{const g=el('g',{},C);el('rect',{x:-26,y:-46,width:52,height:46,fill:c,stroke:LINE,'stroke-width':2.5},g);el('rect',{x:-5,y:-46,width:10,height:46,fill:r},g);el('path',{d:'M0,-46 Q-18,-64 -6,-66 Q0,-60 0,-46 Q0,-60 6,-66 Q18,-64 0,-46Z',fill:r,stroke:LINE,'stroke-width':1.5},g);P.loot.push({g,x,y,s:1})});
  // the thief, on tiptoe, with his sack
  P.thief=el('g',{},C);
  P.sack=el('g',{},P.thief);
  P.sackBody=el('path',{d:'M-60,0 Q-90,-70 -40,-110 L40,-110 Q90,-70 60,0Z',fill:'#a8885a',stroke:LINE,'stroke-width':4},P.sack);
  el('path',{d:'M-30,-110 Q0,-124 30,-110 L24,-128 Q0,-140 -24,-128Z',fill:'#8a6a40',stroke:LINE,'stroke-width':3},P.sack);
  el('path',{d:'M-40,-40 l14,4 M20,-70 l12,-6',stroke:LINE,'stroke-width':2,opacity:.5},P.sack);
  P.pS=character(P.thief,GRUMP_O);
})();
