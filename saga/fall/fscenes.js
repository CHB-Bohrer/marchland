/* ================= The Fall of the Charlton Empire: the sets =================
   Every backdrop is painted once on a canvas (light, stone, haze) and laid under the characters; the sea is painted live in fmain.js. */
const CHARLTON_O={w:66,sw:150,skin:'#eab08e',skinSh:'#b9775a',hair:'#5a4a3a',hairSh:'#3a2e24',hairHi:'#8a7a6a',eye:'#5a3a1a',eyeHi:'#b08a4a',cloth:'#6a2a5a',clothSh:'#40183a',trim:'#e0b84a',style:'charlton',shade:1,brow:'#2a1a10',full:true,
  wart:'#8a6a4a',wartSh:'#5a4430',warts:[[-36,20,6],[40,30,5.4],[22,-14,4.6],[-24,60,4.8],[30,64,4],[-50,4,4.2],[52,8,3.6]]};
const ELISA_O={w:45,female:true,skin:'#f2cdb4',skinSh:'#c4947a',hair:'#c89048',hairSh:'#8a5a24',hairHi:'#f0c878',eye:'#3a6a8a',eyeHi:'#a0d0e8',cloth:'#2a4a7a',clothSh:'#18304e',trim:'#e8d8b0',cloak:'#7a1a2a',style:'elisa',shade:-1,full:true};
const STATUE_O={w:50,sw:112,skin:'#e8c25a',skinSh:'#a8802a',hair:'#d8a83a',hairSh:'#9a7020',hairHi:'#fff0a0',eye:'#6a4a10',eyeHi:'#c8a040',cloth:'#d8b048',clothSh:'#9a7428',trim:'#f0d070',style:'statue',shade:1,brow:'#8a6018',blank:true,full:true,warts:[]};
const SEER_O={w:46,sw:96,skin:'#b8a890',skinSh:'#7a6a5a',hair:'#d8d4cc',hairSh:'#9a968e',hairHi:'#fff',eye:'#9ab8c8',eyeHi:'#f0ffff',cloth:'#4a4a42',clothSh:'#2a2a26',trim:'#6a6456',style:'hood',shade:-1,brow:'#d8d4cc',full:true,warts:[]};
const PIETRO_O={w:48,skin:'#e8b48e',skinSh:'#b87a5a',hair:'#3a2414',hairSh:'#22140a',hairHi:'#6a4a2a',eye:'#4a2a14',eyeHi:'#a07040',cloth:'#3a6a3a',clothSh:'#22401e',trim:'#c8a060',style:'pietro',shade:1};
const DAVIDE_O={w:47,skin:'#d8a47c',skinSh:'#a8744e',hair:'#1a1410',hairSh:'#0a0806',hairHi:'#5a4a3a',eye:'#3a2a12',eyeHi:'#a88a50',cloth:'#2f5a3a',clothSh:'#1a3a22',cloak:'#3a2a1e',trim:'#c8b890',style:'davide',shade:-1,brow:'#0a0604',warts:[]};
const CIN={'font-family':'Cinzel,serif','font-weight':800},COR={'font-family':'Cormorant Garamond,serif','font-style':'italic','font-weight':600};
const T=(p,x,y,txt,a)=>{const t=el('text',Object.assign({x,y,'text-anchor':'middle'},a||{}),p);t.textContent=txt;return t};
function hash(a,b,c){const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)}
function mixHex(a,b,k){const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b);return '#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*k).toString(16).padStart(2,'0')).join('')}

/* ---------- the paintbox ---------- */
function canvasOf(w,h,sc,x0,y0,fn){const cv=document.createElement('canvas');cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);const c=cv.getContext('2d');c.setTransform(sc,0,0,sc,-x0*sc,-y0*sc);fn(c);return cv}
function paint(parent,x,y,w,h,sc,alpha,fn){const cv=canvasOf(w,h,sc,x,y,fn),im=el('image',{x,y,width:w,height:h,preserveAspectRatio:'none'},parent);im.setAttribute('href',alpha?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',.92));return im}
function vgrad(c,y0,y1,stops){const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([o,k])=>g.addColorStop(o,k));return g}
function hgrad(c,x0,x1,stops){const g=c.createLinearGradient(x0,0,x1,0);stops.forEach(([o,k])=>g.addColorStop(o,k));return g}
function glow(c,x,y,r,rgb,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.4,`rgba(${rgb},${a*.4})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function cloud(c,x,y,s,rgbHi,rgbLo,a,seed){for(let i=0;i<26;i++){const u=hash(i,seed,1)*2-1,v=hash(i,seed,2),px=x+u*170*s,py=y-(1-u*u)*v*62*s,r=(26+hash(i,seed,3)*44)*s*(1-.45*Math.abs(u));
  glow(c,px,py+r*.45,r*1.15,rgbLo,a*.5);glow(c,px,py,r,rgbHi,a*.55)}}
function poly(c,pts,fill,stroke,lw){c.beginPath();pts.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||2;c.lineJoin='round';c.stroke()}}
function speckle(c,x,y,w,h,n,col,seed,r){c.fillStyle=col;for(let i=0;i<n;i++){const q=(r||1.5)*(.4+hash(i,seed,3));c.fillRect(x+hash(i,seed,1)*w,y+hash(i,seed,2)*h,q,q)}}
/* a fluted marble column, foot at (x,y) */
function column(c,x,y,w,h,pal,broken){
  const cap=w*.42,top=y-h,g=hgrad(c,x-w/2,x+w/2,[[0,pal.sh],[.3,pal.hi],[.55,pal.mid],[1,pal.dk]]);
  const st=broken?top:top+cap;
  c.beginPath();c.moveTo(x-w*.46,y-cap*.6);
  if(broken){c.lineTo(x-w*.43,st+w*.2);for(let i=0;i<=6;i++)c.lineTo(x-w*.43+i*w*.143,st+(i%2?-w*.22:w*.16)*hash(i,x,4)+(i*w*.08))}
  else{c.lineTo(x-w*.4,st);c.lineTo(x+w*.4,st)}
  c.lineTo(x+w*.46,y-cap*.6);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=pal.ln;c.lineWidth=2.4;c.lineJoin='round';c.stroke();
  c.save();c.clip();for(let i=-3;i<=3;i++){const u=i/3.5,px=x+Math.sin(u*1.4)*w*.44;c.strokeStyle=pal.dk;c.globalAlpha=.55;c.lineWidth=w*.045;c.beginPath();c.moveTo(px,st-20);c.lineTo(px*1.0+u*w*.04,y);c.stroke();c.strokeStyle=pal.hi;c.globalAlpha=.4;c.lineWidth=w*.02;c.beginPath();c.moveTo(px+w*.04,st-20);c.lineTo(px+w*.04+u*w*.04,y);c.stroke()}
  c.globalAlpha=1;c.restore();
  const box=(bw,by,bh)=>{c.fillStyle=hgrad(c,x-bw/2,x+bw/2,[[0,pal.sh],[.3,pal.hi],[.6,pal.mid],[1,pal.dk]]);c.fillRect(x-bw/2,by,bw,bh);c.strokeStyle=pal.ln;c.lineWidth=2.2;c.strokeRect(x-bw/2,by,bw,bh)};
  box(w*1.12,y-cap*.6,cap*.3);box(w*1.26,y-cap*.32,cap*.32);
  if(!broken){box(w*1.24,top,cap*.4);box(w*.96,top+cap*.7,cap*.3);[-1,1].forEach(k=>{c.beginPath();c.arc(x+k*w*.47,top+cap*.62,w*.14,0,6.284);c.fillStyle=k<0?pal.hi:pal.mid;c.fill();c.strokeStyle=pal.ln;c.lineWidth=2;c.stroke();c.beginPath();c.arc(x+k*w*.47,top+cap*.62,w*.05,0,6.284);c.fillStyle=pal.dk;c.fill()})}
}
const MARBLE_DAY={hi:'#fff4dc',mid:'#e8d2ae',sh:'#c8a47e',dk:'#8e6a5a',ln:'#4a2e24'},MARBLE_NIGHT={hi:'#a8b6da',mid:'#5e6a98',sh:'#3c4470',dk:'#20264a',ln:'#0c0e22'},MARBLE_FIRE={hi:'#f0b088',mid:'#a8705e',sh:'#6a4450',dk:'#33233a',ln:'#170c18'};
const GOLD_LEAF='#e8c050';
/* a wreath of golden laurel, for a head or for the floor */
function laurel(p){const g=el('g',{},p);[-1,1].forEach(k=>{for(let i=0;i<8;i++){const a=i/7,x=k*(68-a*a*52),y=-40-Math.sin(a*1.5)*42,r=k*(20-a*78);
  el('path',{d:'M0,8 Q-10,-6 0,-22 Q10,-6 0,8Z',transform:`translate(${x},${y}) rotate(${r+k*26})`,fill:i%2?'#e8c050':'#c89a30',stroke:LINE,'stroke-width':1.8},g);el('path',{d:'M0,5 L0,-16',transform:`translate(${x},${y}) rotate(${r+k*26})`,stroke:'#fff2b0','stroke-width':1.3,opacity:.8},g)}});
  el('circle',{cx:0,cy:-82,r:8,fill:'#c02040',stroke:LINE,'stroke-width':2},g);return g}
/* dress a Sir Charlton as an emperor: a cream drape over one shoulder, a laurel */
function imperial(ch){
  const b=ch.body,d=el('g',{},b);
  el('path',{d:'M-150,132 Q-120,102 -62,100 Q-20,170 60,240 Q130,300 178,316 L150,420 Q40,380 -60,280 Q-130,210 -150,132Z',fill:'#f2e8d2',stroke:LINE,'stroke-width':3,'stroke-linejoin':'round'},d);
  el('path',{d:'M-62,100 Q-20,170 60,240 Q130,300 178,316 L172,336 Q110,318 44,258 Q-40,182 -82,100Z',fill:'#8a1838'},d);el('path',{d:'M-70,102 Q-28,176 52,249 Q120,306 174,326',stroke:'#e0b84a','stroke-width':3,fill:'none'},d);
  [[-128,150,-20,300],[-104,140,20,330],[-84,140,70,356]].forEach(([x,y,X,Y])=>el('path',{d:`M${x},${y} Q${x+20},${(y+Y)/2+20} ${X},${Y}`,stroke:'#b8a888','stroke-width':3,fill:'none',opacity:.8},d));
  el('circle',{cx:-92,cy:122,r:15,fill:GOLD_LEAF,stroke:LINE,'stroke-width':2.5},d);el('circle',{cx:-92,cy:122,r:7,fill:'#2a7a5a',stroke:LINE,'stroke-width':1.5},d);
  ch.laurel=laurel(ch.head);ch.btns.forEach(x=>b.appendChild(x));ch.warts(1);return ch}

/* ================= THE EMPIRE, FROM ABOVE: his real squares on the board, at their height ================= */
const GROUND_COL=['#8aa552','#46762f','#b0a894','#7c7a90','#dcb850','#3f74a8'];
const MR=10,S3=Math.sqrt(3);
function parseRows(s){const out=[];s.split('|').forEach(row=>{const i=row.indexOf(':'),r=+row.slice(0,i);row.slice(i+1).split(' ').forEach(tok=>{const m=/^(-?\d+)(?:\+(\d+))?(?:f(\d))?$/.exec(tok);if(!m)return;for(let k=0;k<=(+m[2]||0);k++)out.push([+m[1]+k,r,+m[3]||0])})});return out}
function hexPath(c,x,y,r){c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath()}
(function(){
  const snap=BOARD_SNAP,mine=parseRows(snap.mine),L=$('map');WORLD.setWorld({meta:{world:snap.world}});
  const [WQ,WR]=WORLD.size(),TAU=Math.PI*2;let sq=0,cq=0,sr=0,cr=0;
  mine.forEach(([q,r])=>{sq+=Math.sin(TAU*q/WQ);cq+=Math.cos(TAU*q/WQ);sr+=Math.sin(TAU*r/WR);cr+=Math.cos(TAU*r/WR)});
  const q0=Math.round(Math.atan2(sq,cq)*WQ/TAU),r0=Math.round(Math.atan2(sr,cr)*WR/TAU);
  const cells=mine.map(([q,r,f])=>{const n=WORLD.nearCopy(q,r,q0,r0),dq=n[0]-q0,dr=n[1]-r0;return {f,dq,dr,g:WORLD.groundAt(q,r),x:S3*MR*(dq+dr/2),y:1.5*MR*dr}});
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;cells.forEach(c=>{x0=Math.min(x0,c.x);x1=Math.max(x1,c.x);y0=Math.min(y0,c.y);y1=Math.max(y1,c.y)});
  const ox=640-(x0+x1)/2,oy=360-(y0+y1)/2,at={};cells.forEach(c=>{c.x+=ox;c.y+=oy;at[c.dq+'_'+c.dr]=c});
  const fit=Math.min(1160/(x1-x0+40),540/(y1-y0+40)),RX=740/fit,RY=440/fit,sc=Math.min(2.2,4600/(2*RX));
  // roads: each castle and tower joined to its nearest neighbour already on the road
  const keeps=cells.filter(c=>c.f&6),roads=[],inR=keeps.length?[keeps[0]]:[],left=keeps.slice(1);
  while(left.length){let b=null;left.forEach(a=>inR.forEach(k=>{const d=Math.hypot(a.x-k.x,a.y-k.y);if(!b||d<b.d)b={d,a,k}}));inR.push(b.a);left.splice(left.indexOf(b.a),1);
    if(b.d<430){const n=Math.max(2,Math.round(b.d/17)),pts=[];for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(u*Math.PI)*8;pts.push([lerp(b.k.x,b.a.x,u)+(hash(i,b.d,1)-.5)*w*2,lerp(b.k.y,b.a.y,u)+(hash(i,b.d,2)-.5)*w*2])}roads.push(pts)}}
  paint(L,640-RX,360-RY,2*RX,2*RY,sc,false,c=>{
    c.fillStyle='#171210';c.fillRect(-4000,-4000,9000,9000);
    const rA=Math.floor((360-RY-oy)/(1.5*MR))-1,rB=Math.ceil((360+RY-oy)/(1.5*MR))+1;
    for(let dr=rA;dr<=rB;dr++){const qa=Math.floor((640-RX-ox)/(S3*MR)-dr/2)-1,qb=Math.ceil((640+RX-ox)/(S3*MR)-dr/2)+1;
      for(let dq=qa;dq<=qb;dq++){const x=ox+S3*MR*(dq+dr/2),y=oy+1.5*MR*dr,g=WORLD.groundAt(WORLD.wrapQ(q0+dq),WORLD.wrapR(r0+dr)),my=at[dq+'_'+dr],base=GROUND_COL[g]||GROUND_COL[0],n=hash(dq,dr,3);
        hexPath(c,x,y,MR+.15);
        c.fillStyle=my?mixHex(mixHex(base,'#ffd070',.16),n>.5?'#ffffff':'#7a4a20',.09*n):(g===5?'#1d3448':mixHex(base,'#1c1a22',.68+.06*n));c.fill();
        if(my){c.strokeStyle='rgba(90,50,20,.35)';c.lineWidth=.6;c.stroke()}
        const k=my?1:.35;c.globalAlpha=k;
        if(g===4){c.strokeStyle='#fff0a0';c.lineWidth=.8;c.beginPath();[-4,-1,2,5].forEach(v=>{c.moveTo(x-6,y+v);c.lineTo(x+6,y+v-1)});c.stroke()}
        if(g===1)[[-4,2],[3,4],[0,-1]].forEach(([a,b])=>{c.fillStyle='#1d4418';c.beginPath();c.moveTo(x+a,y+b-7);c.lineTo(x+a-3.4,y+b);c.lineTo(x+a+3.4,y+b);c.fill();c.fillStyle='#6a9a40';c.beginPath();c.moveTo(x+a,y+b-7);c.lineTo(x+a-3.4,y+b);c.lineTo(x+a-.6,y+b);c.fill()});
        if(g===2||g===3){c.fillStyle=g===3?'#4c4a64':'#8e8676';c.beginPath();c.moveTo(x-6,y+4);c.lineTo(x-1,y-6);c.lineTo(x+6,y+4);c.fill();c.fillStyle=g===3?'#a09cc0':'#f0e8d8';c.beginPath();c.moveTo(x-6,y+4);c.lineTo(x-1,y-6);c.lineTo(x-1.5,y+4);c.fill()}
        if(g===5){c.strokeStyle='#a8d8f0';c.lineWidth=.7;c.beginPath();c.moveTo(x-5,y-2);c.quadraticCurveTo(x,y-4,x+5,y-2);c.moveTo(x-4,y+3);c.quadraticCurveTo(x,y+1,x+4,y+3);c.stroke()}
        c.globalAlpha=1}}
    // the roads of the empire, pale and proud
    roads.forEach(p=>{[['#5a3a1c',4.6],['#f4dca4',2.8]].forEach(([col,w])=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke()})});
    // the border, purple edged with gold
    const NB=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];[['rgba(255,210,110,.25)',9],['#7a2a6a',3.6],['#ffd878',1.5]].forEach(([col,w])=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();
      cells.forEach(o=>NB.forEach(([a,b],i)=>{if(at[(o.dq+a)+'_'+(o.dr+b)])return;const a0=Math.PI/180*(60*i-30),a1=Math.PI/180*(60*i+30);c.moveTo(o.x+MR*Math.cos(a0),o.y+MR*Math.sin(a0));c.lineTo(o.x+MR*Math.cos(a1),o.y+MR*Math.sin(a1))}));c.stroke()});
  });
  let cap=null,bd=1e9;keeps.sort((a,b)=>a.y-b.y).forEach(k=>{const tw=!(k.f&2),K=el('g',{transform:`translate(${k.x},${k.y+3}) scale(${tw?.3:.5})`},L);k.K=K;
    el('ellipse',{cx:8,cy:14,rx:tw?20:46,ry:7,fill:'#000',opacity:.35},K);
    if(tw){el('rect',{x:-9,y:-36,width:18,height:48,fill:'#f0e0c0',stroke:LINE,'stroke-width':3},K);el('rect',{x:1,y:-35,width:7,height:46,fill:'#b89070'},K);el('path',{d:'M-14,-36 L0,-56 L14,-36Z',fill:'#7a2a6a',stroke:LINE,'stroke-width':3},K);return}
    el('path',{d:'M-34,14 L-34,-14 L34,-14 L34,14Z',fill:'#f4e6c8',stroke:LINE,'stroke-width':3},K);for(let i=0;i<5;i++)el('rect',{x:-29+i*13,y:-12,width:6,height:24,fill:'#c89a78'},K);
    el('path',{d:'M-40,-14 L0,-40 L40,-14Z',fill:'#fff2d8',stroke:LINE,'stroke-width':3},K);el('path',{d:'M-24,-18 L0,-33 L24,-18Z',fill:'#7a2a6a'},K);el('path',{d:'M0,-40 L0,-72',stroke:LINE,'stroke-width':3},K);el('path',{d:'M0,-72 L26,-65 L0,-57Z',fill:'#a03a8a',stroke:LINE,'stroke-width':2},K);
    const d=Math.hypot(k.x-640,k.y-360);if(d<bd){bd=d;cap=k}});
  cap=cap||{x:640,y:360};cells.forEach(c=>{c.d=Math.hypot(c.x-cap.x,c.y-cap.y);c.n=hash(c.x,c.y,8)});const far=Math.max(...cells.map(c=>c.d));cells.forEach(c=>c.u=c.d/far);
  P.map={cells,roads,cap,fit,far,keeps};
  // clouds that drift over the realm, nearer the eye than the land
  P.clouds=el('g',{},L);paint(P.clouds,640-RX,360-RY,2*RX,2*RY,.5,true,c=>{for(let i=0;i<13;i++)cloud(c,640+(hash(i,1,41)-.5)*2*RX,360+(hash(i,2,41)-.5)*2*RY,1.4+hash(i,3,41)*1.6,'255,240,214','150,110,120',.24,i+50)});
})();

/* ================= ROME, MORE OR LESS: the forum, the temple of the senate, and the colossus ================= */
const COLX=[850,960,1070,1180,1290,1400],COLH=290,FLOOR=560;
(function(){
  const R=$('rome'),X=-1000,Y=-760,W=3400,H=1800;
  function backdrop(c,night){
    const pal=night?MARBLE_FIRE:MARBLE_DAY;
    c.fillStyle=night?vgrad(c,-700,560,[[0,'#0a0a1e'],[.5,'#2a1838'],[.8,'#7a2c34'],[1,'#e0703a']]):vgrad(c,-700,560,[[0,'#2c5a9c'],[.45,'#7aa8cc'],[.75,'#f6cf96'],[1,'#ffe6ac']]);c.fillRect(X,Y,W,H);
    if(night){for(let i=0;i<220;i++){c.fillStyle=`rgba(255,255,255,${.2+hash(i,3,11)*.6})`;c.fillRect(X+hash(i,1,11)*W,Y+hash(i,2,11)*760,1.6,1.6)}}
    glow(c,120,430,night?620:760,night?'255,120,50':'255,240,190',night?.7:.95);if(!night){c.fillStyle='#fffbe8';c.beginPath();c.arc(120,400,44,0,7);c.fill()}
    for(let i=0;i<11;i++)cloud(c,-800+i*320+hash(i,5,12)*120,-120-hash(i,6,12)*420+(i%3)*110,1.5+hash(i,7,12),night?'150,70,80':'255,246,226',night?'40,20,46':'214,150,130',night?.26:.34,i);
    // hills, then the city going on forever
    const hill=(y,a,col,s)=>{c.beginPath();c.moveTo(X,1100);for(let x=X;x<=X+W;x+=20)c.lineTo(x,y-Math.sin(x*.0021+s)*a-Math.sin(x*.0057+s*2)*a*.4);c.lineTo(X+W,1100);c.closePath();c.fillStyle=col;c.fill()};
    hill(400,60,night?'#4a2238':'#b8a8b0',1);hill(440,44,night?'#381a30':'#c8a890',3);
    const wall=night?['#4c2a3c','#5a3040','#3c2034']:['#ead0a8','#f4dcb4','#dcb890'],roof=night?'#70302c':'#c8683c';
    for(let l=0;l<3;l++)for(let i=0;i<54;i++){const x=X+i*64+hash(i,l,13)*30,w=(34+hash(i,l,14)*34)*(1+l*.35),h=(30+hash(i,l,15)*54)*(1+l*.4),y=470+l*28;
      c.fillStyle=wall[(i+l)%3];c.fillRect(x,y-h,w,h);c.fillStyle=night?'rgba(0,0,0,.3)':'rgba(130,70,60,.32)';c.fillRect(x+w*.62,y-h,w*.38,h);poly(c,[[x-4,y-h],[x+w/2,y-h-w*.24],[x+w+4,y-h]],roof);
      c.fillStyle=night?(hash(i,l,16)>.5?'#ffb050':'#1a0c18'):'#7a5248';for(let k=0;k<3;k++)c.fillRect(x+6+k*w*.28,y-h+10,5,8)}
    // the aqueduct
    const aq=night?'#6a3c48':'#e6c49a',aqd=night?'#2c1628':'#a87a64';c.fillStyle=aq;c.fillRect(X,330,1750,20);c.strokeStyle=aqd;c.lineWidth=2;c.strokeRect(X,330,1750,20);
    for(let i=0;i<22;i++){const x=X+i*80;c.fillStyle=aq;c.fillRect(x,350,18,150);c.fillStyle=aqd;c.globalAlpha=.5;c.fillRect(x+11,350,7,150);c.globalAlpha=1;c.beginPath();c.moveTo(x+18,350);c.lineTo(x+18,392);c.arc(x+49,392,31,Math.PI,0);c.lineTo(x+80,350);c.closePath();c.fillStyle=aq;c.fill();c.strokeStyle=aqd;c.lineWidth=2;c.beginPath();c.arc(x+49,392,31,Math.PI,0);c.stroke()}
    const hz=vgrad(c,300,560,[[0,'rgba(0,0,0,0)'],[1,night?'rgba(230,100,50,.42)':'rgba(255,226,170,.55)']]);c.fillStyle=hz;c.fillRect(X,300,W,262);
    // the paved forum
    c.fillStyle=vgrad(c,FLOOR,1000,night?[[0,'#7a4a48'],[.4,'#4a2c3a'],[1,'#1a1020']]:[[0,'#f6dfb6'],[.4,'#dcb890'],[1,'#8a6450']]);c.fillRect(X,FLOOR,W,600);
    c.strokeStyle=night?'rgba(15,6,18,.6)':'rgba(120,76,56,.5)';c.lineWidth=2;for(let i=0;i<10;i++){const y=FLOOR+i*i*4.4+6;c.beginPath();c.moveTo(X,y);c.lineTo(X+W,y);c.stroke()}for(let i=-40;i<44;i++){c.beginPath();c.moveTo(640+i*70,FLOOR);c.lineTo(640+i*230,1000);c.stroke()}
    // a long shadow from the colossus
    c.fillStyle='rgba(60,20,40,.28)';c.beginPath();c.ellipse(720,590,320,16,0,0,7);c.fill();
  }
  P.romeDay=paint(R,X,Y,W,H,1.15,false,c=>backdrop(c,false));P.romeNight=paint(R,X,Y,W,H,1.15,false,c=>backdrop(c,true));
  // a great many smaller statues of the same man: painted from one master
  const defs=document.querySelector('defs'),mg=el('g',{id:'mini'},defs);P.mini=character(mg,STATUE_O);P.mini.set('smug');laurel(P.mini.head);
  el('path',{d:'M-150,612 L150,612 L160,640 L-160,640Z M-130,640 L130,640 L130,860 L-130,860Z',fill:'#e6d6b8',stroke:LINE,'stroke-width':4},mg);
  P.minis=el('g',{},R);[[-640,548,.3],[-500,552,.34],[-350,556,.4],[-180,560,.46],[-10,562,.5],[180,560,.42],[665,556,.34],[1560,562,.5],[1720,560,.46],[1880,556,.4],[2020,552,.34]].forEach(([x,y,s])=>{const u=el('use',{transform:`translate(${x},${y-860*s}) scale(${s})`},P.minis);u.setAttribute('href','#mini')});
  // the temple of the senate
  const pal=[MARBLE_DAY,MARBLE_FIRE];P.temple=[0,1].map(n=>{const g=el('g',{},R),p=pal[n],o={g};
    o.wall=el('g',{},g);paint(o.wall,820,226,612,292,1.4,true,c=>{
      c.fillStyle=vgrad(c,220,520,n?[[0,'#1a0e1c'],[1,'#5a2a2a']]:[[0,'#5a3a34'],[1,'#a87a5a']]);c.fillRect(826,232,600,284);c.fillStyle=n?'#ff9a40':'#2a1614';c.fillRect(1085,300,90,216);if(n)glow(c,1130,420,180,'255,140,50',.6)});
    paint(g,730,500,800,80,1.6,true,c=>{for(let i=0;i<4;i++){c.fillStyle=hgrad(c,750,1500,[[0,p.hi],[.6,p.mid],[1,p.sh]]);c.fillRect(760+i*14,FLOOR-i*11-11,740-i*28,12);c.strokeStyle=p.ln;c.lineWidth=2;c.strokeRect(760+i*14,FLOOR-i*11-11,740-i*28,12)}});
    o.cols=COLX.map(x=>{const cg=el('g',{},g);paint(cg,x-46,FLOOR-44-COLH,92,COLH,2,true,c=>column(c,x,FLOOR-44,58,COLH-2,p));return cg});
    o.ped=[0,1].map(k=>{const q=el('g',{},g);paint(q,770,60,710,180,1.6,true,c=>{c.save();c.beginPath();const e=k?-1:1;c.moveTo(1130+e,0);c.lineTo(1150+e,120);c.lineTo(1118+e,170);c.lineTo(1140+e,300);c.lineTo(k?1600:700,300);c.lineTo(k?1600:700,0);c.closePath();c.clip();
      const roofY=100;c.fillStyle=hgrad(c,780,1470,[[0,p.hi],[.5,p.mid],[1,p.sh]]);c.fillRect(790,196,680,32);c.strokeStyle=p.ln;c.lineWidth=2.6;c.strokeRect(790,196,680,32);
      for(let i=0;i<24;i++){c.fillStyle=p.dk;c.globalAlpha=.5;c.fillRect(800+i*28,202,10,20);c.globalAlpha=1}
      poly(c,[[776,196],[1130,70],[1484,196]],p.mid,p.ln,3);poly(c,[[830,188],[1130,86],[1430,188]],n?'#40203a':'#8a3a5a',p.ln,2);
      c.fillStyle=n?'#c08040':'#ffd870';c.font='800 44px Cinzel,serif';c.textAlign='center';c.fillText('S · P · Q · C',1130,176);c.restore()});return q});
    return o});
  // the colossus
  P.pedestal=[0,1].map(n=>{const p=pal[n];return paint(R,300,430,270,140,2,true,c=>{const g=(x,y,w,h)=>{c.fillStyle=hgrad(c,x,x+w,[[0,p.hi],[.55,p.mid],[1,p.dk]]);c.fillRect(x,y,w,h);c.strokeStyle=p.ln;c.lineWidth=2.6;c.strokeRect(x,y,w,h)};g(322,452,226,92);g(308,544,254,18);g(312,436,246,18);
      c.fillStyle='#d8a83a';c.fillRect(352,474,166,48);c.strokeRect(352,474,166,48);c.fillStyle='#3a2408';c.font='800 18px Cinzel,serif';c.textAlign='center';c.fillText('CHARLTON',435,496);c.font='600 11px Cinzel,serif';c.fillText('THE HANDSOME, HE SAYS',435,513,156)})});
  P.crack=el('path',{d:'M470,436 L482,400 L452,360 L470,310 L436,270 L450,220',stroke:'#140810','stroke-width':5,fill:'none','stroke-dasharray':460,'stroke-dashoffset':460,'stroke-linejoin':'bevel'});
  P.colG=el('g',{},R);P.colossus=character(P.colG,STATUE_O);P.colossus.pose(435,-50,.8);P.colossus.set('smug');laurel(P.colossus.head);
  el('path',{d:'M-92,150 Q-150,110 -176,20 Q-182,-20 -168,-60 L-150,-60 Q-146,-90 -136,-90 L-134,-56 Q-128,-20 -130,10 Q-110,70 -62,110Z',fill:'#e8c25a',stroke:LINE,'stroke-width':3,'stroke-linejoin':'round'},P.colossus.body);   // one arm raised to an adoring public
  P.colG.appendChild(P.crack);
  P.crackP=el('path',{d:'M548,560 L528,540 L540,512 L502,494 L516,466 L470,436',stroke:'#140810','stroke-width':4,fill:'none','stroke-dasharray':190,'stroke-dashoffset':190,'stroke-linejoin':'bevel'},R);
  P.btn=el('g',{},R);el('ellipse',{rx:7,ry:7,fill:'#e8c050',stroke:LINE,'stroke-width':1.6},P.btn);[[-2,-2],[2,-2],[-2,2],[2,2]].forEach(([x,y])=>el('circle',{cx:x,cy:y,r:1,fill:LINE},P.btn));el('path',{d:'M-4.6,-3.4 Q-2,-6 1.6,-5.6',stroke:'#fff8d0','stroke-width':1.3,fill:'none'},P.btn);
})();

/* ================= THE SENATE, by day and by night ================= */
(function(){
  const S=$('sen'),X=-420,Y=-260,W=2120,H=1240;
  function hall(c,night){
    const p=night?MARBLE_NIGHT:MARBLE_DAY;
    c.fillStyle=vgrad(c,-260,600,night?[[0,'#080a1c'],[.6,'#1a2148'],[1,'#2a3260']]:[[0,'#5a3034'],[.5,'#a86a58'],[1,'#e0b088']]);c.fillRect(X,Y,W,H);
    // a coffered half-dome over the apse, with a round window open to the sky
    c.save();c.beginPath();c.moveTo(330,560);c.lineTo(330,150);c.arc(640,150,310,Math.PI,0);c.lineTo(950,560);c.closePath();c.fillStyle=vgrad(c,-160,560,night?[[0,'#151b40'],[1,'#3a4478']]:[[0,'#d8a884'],[1,'#fbe4be']]);c.fill();c.strokeStyle=p.ln;c.lineWidth=5;c.stroke();c.clip();
    for(let r=1;r<6;r++)for(let k=0;k<13;k++){const a=Math.PI+k*Math.PI/12,b=a+Math.PI/12,r0=310-r*42,r1=r0+32;c.beginPath();c.arc(640,150,r1,a+.03,b-.03);c.arc(640,150,r0,b-.03,a+.03,true);c.closePath();c.fillStyle=night?'rgba(6,8,30,.4)':'rgba(150,80,60,.28)';c.fill()}
    c.beginPath();c.arc(640,20,58,0,7);c.fillStyle=night?'#cfe0ff':'#fffbe6';c.fill();c.strokeStyle=p.ln;c.lineWidth=6;c.stroke();glow(c,640,20,240,night?'150,180,255':'255,240,190',.8);
    if(night){c.fillStyle='#26315e';c.beginPath();c.arc(668,8,48,0,7);c.fill()}
    c.restore();
    // tiers of senators, in shadow, whispering
    for(let t=0;t<3;t++)[-1,1].forEach(k=>{const y=452+t*44;c.fillStyle=hgrad(c,k<0?X:900,k<0?380:1700,night?[[0,'#161b3c'],[1,'#2c3564']]:[[0,'#b88468'],[1,'#e8c49c']]);const xa=k<0?X:930+t*50,xb=k<0?350-t*50:1700;c.fillRect(xa,y,xb-xa,60);c.strokeStyle=p.ln;c.lineWidth=2.5;c.strokeRect(xa,y,xb-xa,60);
      for(let i=0;i<9;i++){const x=k<0?320-t*50-i*74-hash(i,t,21)*16:960+t*50+i*74+hash(i,t,22)*16,sk=night?'#28305a':['#d8a080','#b87c5c','#e8b898'][i%3],tg=night?'#39447a':['#fff0dc','#f0dcc0','#e8ccb0'][(i+t)%3];if(night&&hash(i,t,23)<.55)continue;
        c.beginPath();c.moveTo(x-25,y+2);c.quadraticCurveTo(x-24,y-32,x,y-34);c.quadraticCurveTo(x+24,y-32,x+25,y+2);c.closePath();c.fillStyle=tg;c.fill();c.strokeStyle=p.ln;c.lineWidth=2;c.stroke();c.strokeStyle=night?'#4a3a6a':'#a03050';c.lineWidth=4;c.beginPath();c.moveTo(x-14,y-28);c.lineTo(x+14,y);c.stroke();
        c.beginPath();c.ellipse(x,y-48,12,15,0,0,7);c.fillStyle=sk;c.fill();c.strokeStyle=p.ln;c.lineWidth=2;c.stroke();c.fillStyle=night?'#1a2044':['#5a3a24','#c8c0b8','#2a1a14'][(i*2+t)%3];c.beginPath();c.arc(x,y-52,13,Math.PI,0);c.fill()}});
    // the floor, a great compass of marble
    c.fillStyle=vgrad(c,540,980,night?[[0,'#39447a'],[1,'#10142e']]:[[0,'#fff0d0'],[.5,'#e6c49a'],[1,'#8a5a4a']]);c.beginPath();c.moveTo(X,600);c.lineTo(260,540);c.lineTo(1020,540);c.lineTo(X+W,600);c.lineTo(X+W,1000);c.lineTo(X,1000);c.closePath();c.fill();
    c.save();c.clip();c.strokeStyle=night?'rgba(8,10,30,.6)':'rgba(140,80,60,.4)';c.lineWidth=2;for(let i=0;i<9;i++){c.beginPath();c.ellipse(640,640,120+i*110,26+i*24,0,0,7);c.stroke()}for(let i=0;i<24;i++){const a=i*Math.PI/12;c.beginPath();c.moveTo(640+Math.cos(a)*120,640+Math.sin(a)*26);c.lineTo(640+Math.cos(a)*1400,640+Math.sin(a)*310);c.stroke()}
    c.beginPath();c.ellipse(640,640,120,26,0,0,7);c.fillStyle=night?'#4a2a5a':'#8a2a5a';c.fill();c.restore();
    glow(c,640,640,520,night?'140,170,255':'255,236,180',night?.3:.45);
    // the great columns
    [[300,1],[980,1],[90,1.18],[1190,1.18],[-170,1.42],[1450,1.42]].forEach(([x,s])=>column(c,x,560+(s-1)*190,84*s,760*s,p));
    // drapes of imperial purple
    [[195,-1],[1085,1]].forEach(([x,k])=>{c.beginPath();c.moveTo(x-70,-260);c.lineTo(x+70,-260);c.quadraticCurveTo(x+58,60,x+k*34+20,330);c.lineTo(x+k*34-24,350);c.quadraticCurveTo(x-40,60,x-70,-260);c.closePath();c.fillStyle=hgrad(c,x-70,x+70,night?[[0,'#1c1034'],[.4,'#4a2a6a'],[1,'#160c2a']]:[[0,'#5a1a4a'],[.4,'#b04a90'],[1,'#4a1440']]);c.fill();c.strokeStyle=p.ln;c.lineWidth=3;c.stroke();
      [-30,0,30].forEach(o=>{c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=5;c.beginPath();c.moveTo(x+o,-260);c.quadraticCurveTo(x+o*.8,60,x+k*32+o*.3,335);c.stroke()});c.fillStyle='#e0b84a';c.fillRect(x+k*34-30,322,54,10)});
    speckle(c,X,Y,W,H,2600,night?'rgba(180,200,255,.05)':'rgba(120,60,40,.07)',5,3);
    if(night){[[60,1],[1220,1]].forEach(([x])=>{c.fillStyle='#1a1420';c.fillRect(x-6,500,12,160);poly(c,[[x-34,480],[x+34,480],[x+20,508],[x-20,508]],'#4a3a30','#0c0e22',3);glow(c,x,460,330,'255,130,50',.55)})}
  }
  P.senDay=paint(S,X,Y,W,H,1.4,false,c=>hall(c,false));P.senNight=paint(S,X,Y,W,H,1.4,false,c=>hall(c,true));P.brazier=[[60,478],[1220,478]];
  P.shaft=el('path',{d:'M590,20 L690,20 L980,700 L300,700Z',fill:grad('shf',[[0,'#fff4c8',.55],[1,'#fff4c8',0]],true,{x1:0,y1:0,x2:0,y2:1})},S);
  P.shaftN=el('path',{d:'M590,20 L690,20 L900,700 L380,700Z',fill:grad('shfn',[[0,'#a8c4ff',.5],[1,'#a8c4ff',0]],true,{x1:0,y1:0,x2:0,y2:1})},S);
  P.shC=el('ellipse',{cx:560,cy:655,rx:130,ry:18,fill:'#1a0818',opacity:.4},S);P.shE=el('ellipse',{cx:900,cy:655,rx:86,ry:13,fill:'#1a0818',opacity:.4},S);
  P.seer=character(S,SEER_O);el('path',{d:'M-24,62 Q-34,120 -14,190 Q0,214 12,188 Q34,120 24,62 Q0,82 -24,62Z',fill:'#e4e0d8',stroke:LINE,'stroke-width':3},P.seer.head);   // a beard full of prophecy
  el('path',{d:'M-128,40 Q-150,20 -132,0 Q-108,-12 -104,14 Q-110,30 -122,26 L-116,600 L-130,600Z',fill:'#6a4a2a',stroke:LINE,'stroke-width':3},P.seer.body);el('circle',{cx:-112,cy:210,r:17,fill:'#b8a890',stroke:LINE,'stroke-width':3},P.seer.body);
  P.eli=character(S,ELISA_O);
  P.arm=el('g',{},P.eli.g);   // her knife hand: a sleeve, a fist, and (afterwards) a sadly bent table knife
  P.kGood=el('path',{d:'M-7,-14 L-9,-92 Q-6,-112 4,-122 Q8,-60 6,-14Z',fill:'#e4ecf6',stroke:LINE,'stroke-width':2.4},P.arm);
  P.kBent=el('path',{d:'M-7,-14 L-9,-50 Q-10,-78 20,-84 Q48,-88 66,-62 Q42,-68 24,-62 Q8,-56 6,-14Z',fill:'#e4ecf6',stroke:LINE,'stroke-width':2.4},P.arm);
  el('rect',{x:-9,y:-16,width:18,height:44,rx:5,fill:'#5a3418',stroke:LINE,'stroke-width':2.4},P.arm);
  el('path',{d:'M-20,4 Q-22,-10 -8,-10 L12,-10 Q22,-8 20,6 Q22,24 8,28 L-10,28 Q-20,22 -20,4Z',fill:'#f2cdb4',stroke:LINE,'stroke-width':2.6},P.arm);el('path',{d:'M-18,0 L2,0 M-18,9 L4,9 M-16,18 L4,18',stroke:LINE,'stroke-width':1.6,opacity:.6},P.arm);
  el('path',{d:'M-20,22 Q0,34 20,20 L64,120 Q40,160 0,150Z',fill:'#7a1a2a',stroke:LINE,'stroke-width':3,'stroke-linejoin':'round'},P.arm);
  P.emp=imperial(character(S,CHARLTON_O));
  P.wreath=el('g',{style:'display:none'},S);const wi=el('g',{transform:'scale(.72)'},P.wreath);for(let i=0;i<16;i++){const a=i/16*6.283;el('path',{d:'M0,8 Q-9,-5 0,-20 Q9,-5 0,8Z',transform:`translate(${Math.cos(a)*48},${Math.sin(a)*48}) rotate(${a*57.3+190})`,fill:i%2?'#e8c050':'#c89a30',stroke:LINE,'stroke-width':1.8},wi)}
  P.sBtn=el('g',{style:'display:none'},S);el('circle',{r:9,fill:'#e8c050',stroke:LINE,'stroke-width':2},P.sBtn);
})();

/* ================= THE SHADOWS ON THE WALL ================= */
(function(){
  const S=$('shadow');el('filter',{id:'ink'},document.querySelector('defs')).innerHTML='<feColorMatrix values="0 0 0 0 .07  0 0 0 0 .01  0 0 0 0 .03  0 0 0 .92 0"/><feGaussianBlur stdDeviation="2.2"/>';
  paint(S,-300,-200,1880,1120,1.1,false,c=>{c.fillStyle='#200810';c.fillRect(-300,-200,1880,1120);for(let r=0;r<17;r++)for(let k=-1;k<16;k++){const x=-300+k*128+(r%2)*64,y=-200+r*66;c.fillStyle=mixHex('#b0402c','#8a2c26',hash(r,k,31));c.fillRect(x+2,y+2,124,62);c.fillStyle='rgba(255,190,120,.10)';c.fillRect(x+2,y+2,124,5)}
    const g=c.createRadialGradient(640,400,80,640,400,900);g.addColorStop(0,'rgba(255,190,90,.6)');g.addColorStop(.45,'rgba(255,110,40,.12)');g.addColorStop(1,'rgba(10,0,10,.94)');c.fillStyle=g;c.fillRect(-300,-200,1880,1120)});
  P.ink=el('g',{filter:'url(#ink)'},S);P.inkC=imperial(character(P.ink,CHARLTON_O));P.inkC.pose(400,330,1.05);
  P.inkE=character(P.ink,ELISA_O);P.inkE.pose(960,300,1.15);
  P.inkA=el('g',{},P.ink);el('path',{d:'M-26,0 Q-34,-150 -20,-250 L22,-250 Q36,-140 34,10Z'},P.inkA);el('circle',{cx:2,cy:-262,r:27},P.inkA);el('path',{d:'M-34,-286 L38,-286 L38,-274 L-34,-274Z M-13,-284 L-16,-440 L4,-500 L18,-440 L15,-284Z'},P.inkA);
})();

/* ================= THE REIGN OF THE GOAT ================= */
(function(){
  const G=$('goat'),X=-300,Y=-200,W=1880,H=1120;
  paint(G,X,Y,W,H,1.4,false,c=>{
    c.fillStyle=vgrad(c,-200,560,[[0,'#2c2a44'],[.5,'#7a5464'],[.85,'#e09a68'],[1,'#ffc880']]);c.fillRect(X,Y,W,H);glow(c,300,470,620,'255,190,110',.8);
    for(let i=0;i<9;i++)cloud(c,-200+i*210,60+hash(i,1,61)*200,1.4,'240,170,130','70,46,70',.3,i+70);
    for(let i=0;i<30;i++){const x=X+i*66,h=30+hash(i,1,62)*90;poly(c,[[x,560],[x,560-h],[x+18,560-h-14*hash(i,2,62)],[x+34,560-h*.6],[x+58,560-h*.8],[x+62,560]],'#6a4452')}
    [[160,620],[420,560],[1100,560],[1330,620]].forEach(([x,y],i)=>{column(c,x,y+20,i===0||i===3?96:74,[620,250,330,170][i],MARBLE_FIRE,i!==0)});
    c.fillStyle=vgrad(c,560,900,[[0,'#c89070'],[.4,'#8a5a56'],[1,'#30202e']]);c.fillRect(X,572,W,400);
    for(let i=0;i<64;i++){const x=X+hash(i,1,63)*W,y=580+hash(i,2,63)*150,s=10+hash(i,3,63)*34*(y-540)/110;if(x>380&&x<900&&y<690)continue;poly(c,[[x-s,y],[x-s*.7,y-s*.7],[x+s*.2,y-s*.9],[x+s,y-s*.3],[x+s*.8,y+s*.1]],mixHex('#d8a888','#6a4450',hash(i,4,63)),'#2a1420',2);poly(c,[[x-s*.7,y-s*.7],[x+s*.2,y-s*.9],[x+s*.1,y-s*.55],[x-s*.5,y-s*.4]],'rgba(255,220,180,.4)')}
    // the throne, more or less intact
    poly(c,[[430,640],[850,640],[880,690],[400,690]],'#b87c6a','#2a1420',3);poly(c,[[460,596],[820,596],[850,642],[430,642]],'#d8a488','#2a1420',3);
    poly(c,[[510,596],[510,190],[560,150],[640,120],[720,150],[770,190],[770,596]],'#7a2a5a','#2a1420',5);poly(c,[[534,560],[534,210],[640,146],[746,210],[746,560]],'#a84080','#2a1420',2);
    c.strokeStyle='#e8c050';c.lineWidth=7;c.beginPath();c.moveTo(510,596);c.lineTo(510,190);c.lineTo(640,120);c.lineTo(770,190);c.lineTo(770,596);c.stroke();[[510,186],[640,114],[770,186]].forEach(([x,y])=>{c.fillStyle='#e8c050';c.beginPath();c.arc(x,y,15,0,7);c.fill();c.strokeStyle='#2a1420';c.lineWidth=3;c.stroke()});
    poly(c,[[492,470],[788,470],[800,500],[480,500]],'#c85a98','#2a1420',4);poly(c,[[486,500],[794,500],[786,598],[494,598]],'#7a2a5a','#2a1420',4)});
  // His Imperial Majesty
  const g=el('g',{transform:'translate(640,470)'},G),A={stroke:LINE,'stroke-width':3.4,'stroke-linejoin':'round'},F='#f4eee2',FS='#c8baa8';P.goatG=g;
  el('path',Object.assign({d:'M-96,6 Q-120,-120 -52,-176 L52,-176 Q120,-120 96,6 Q60,26 0,24 Q-60,26 -96,6Z',fill:F},A),g);el('path',{d:'M34,-170 Q104,-110 88,8 Q60,22 26,22 Q70,-60 34,-170Z',fill:FS,opacity:.8},g);
  [-1,1].forEach(k=>{el('path',Object.assign({d:`M${k*30},-20 L${k*26},86 L${k*54},86 L${k*62},-20Z`,fill:F},A),g);el('path',Object.assign({d:`M${k*24},84 L${k*56},84 L${k*58},106 L${k*22},106Z`,fill:'#3a2a24'},A),g)});
  for(let i=0;i<14;i++)el('path',{d:`M${-70+hash(i,1,64)*140},${-90+hash(i,2,64)*90} q6,8 2,16`,stroke:FS,'stroke-width':3,fill:'none','stroke-linecap':'round'},g);
  el('path',Object.assign({d:'M-104,-60 Q-110,-150 -58,-180 L58,-180 Q20,-110 100,-10 L80,26 Q-30,-20 -104,-60Z',fill:'#7a2a6a'},A),g);el('path',{d:'M58,-180 Q20,-110 100,-10',stroke:'#e0b84a','stroke-width':7,fill:'none'},g);
  el('circle',Object.assign({cx:46,cy:-160,r:13,fill:'#e8c050'},A),g);
  const h=el('g',{},g);P.goatH=h;
  [-1,1].forEach(k=>{el('path',Object.assign({d:`M${k*20},-306 Q${k*34},-372 ${k*78},-384 Q${k*54},-350 ${k*46},-296Z`,fill:'#a89078'},A),h);[0,1,2].forEach(i=>el('path',{d:`M${k*(26+i*7)},${-322-i*16} l${k*17},7`,stroke:LINE,'stroke-width':2.2},h));
    el('path',Object.assign({d:`M${k*44},-270 Q${k*104},-292 ${k*118},-258 Q${k*90},-236 ${k*46},-246Z`,fill:F},A),h);el('path',{d:`M${k*54},-262 Q${k*90},-274 ${k*104},-258`,stroke:'#e0a090','stroke-width':7,fill:'none','stroke-linecap':'round'},h)});
  P.goatJ=el('g',{},h);el('path',Object.assign({d:'M-26,-176 Q-24,-140 0,-138 Q24,-140 26,-176Z',fill:F},A),P.goatJ);el('path',Object.assign({d:'M-14,-142 Q-10,-104 2,-88 Q12,-108 14,-142Z',fill:FS},A),P.goatJ);
  el('path',Object.assign({d:'M-50,-270 Q-54,-318 0,-320 Q54,-318 50,-270 Q44,-216 34,-180 Q20,-164 0,-164 Q-20,-164 -34,-180 Q-44,-216 -50,-270Z',fill:F},A),h);el('path',{d:'M22,-316 Q54,-304 48,-268 Q42,-214 32,-180 Q24,-170 12,-166 Q34,-240 22,-316Z',fill:FS,opacity:.75},h);
  el('path',{d:'M-24,-188 Q0,-206 24,-188 Q20,-170 0,-168 Q-20,-170 -24,-188Z',fill:'#e0a898'},h);el('path',{d:'M-11,-186 l6,5 M11,-186 l-6,5 M0,-180 L0,-168 M-18,-170 Q0,-160 18,-170',stroke:LINE,'stroke-width':3,fill:'none','stroke-linecap':'round'},h);
  P.goatE=[-1,1].map(k=>{const e=el('g',{transform:`translate(${k*31},-258)`},h);el('ellipse',Object.assign({rx:14,ry:13,fill:'#e8c050'},A,{'stroke-width':2.6}),e);el('rect',{x:-9,y:-3.4,width:18,height:7,rx:3,fill:LINE},e);const l=el('path',{d:'M-16,-14 L16,-14 L16,-5 Q0,-9 -16,-5Z',fill:F,stroke:LINE,'stroke-width':2.4},e);return {e,l}});
  const lw=laurel(h);lw.setAttribute('transform','translate(0 -232) scale(.86) rotate(-7)');
  P.gLeaf=el('g',{},P.goatJ);el('path',{d:'M0,0 Q18,-14 40,-6 Q24,10 0,0Z',fill:'#e8c050',stroke:LINE,'stroke-width':2,transform:'translate(16,-160) rotate(24)'},P.gLeaf);   // he is eating the crown
  P.court=[character(G,DAVIDE_O),character(G,PIETRO_O)];
})();

/* ================= THE CRYPT ================= */
(function(){
  const C=$('crypt'),X=-200,Y=-160,W=1680,H=1040;
  paint(C,X,Y,W,H,1.4,false,c=>{c.fillStyle='#06070e';c.fillRect(X,Y,W,H);
    for(let r=0;r<15;r++)for(let k=-1;k<18;k++){const x=X+k*100+(r%2)*50,y=Y+r*52;c.fillStyle=mixHex('#2a2f48','#171a2c',hash(r,k,91));c.fillRect(x+2,y+2,96,48);c.fillStyle='rgba(160,180,240,.06)';c.fillRect(x+2,y+2,96,4)}
    for(let i=0;i<3;i++){const x=180+i*460;c.strokeStyle='#0a0b16';c.lineWidth=34;c.beginPath();c.arc(x,330,215,Math.PI,0);c.stroke();c.strokeStyle='#3a4062';c.lineWidth=18;c.beginPath();c.arc(x,330,215,Math.PI,0);c.stroke()}
    c.fillStyle=vgrad(c,580,880,[[0,'#2c3048'],[1,'#07080f']]);c.fillRect(X,590,W,400);
    glow(c,250,430,520,'255,160,70',.5);glow(c,1040,430,460,'255,150,60',.36);
    const g=c.createRadialGradient(640,430,200,640,430,820);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,6,.9)');c.fillStyle=g;c.fillRect(X,Y,W,H)});
  P.cryC=[[250,470],[1040,470]];P.cryC.forEach(([x,y])=>{el('rect',{x:x-13,y,width:26,height:76,fill:'#e8dcc0',stroke:LINE,'stroke-width':3},C);el('path',{d:`M${x-60},${y+76} L${x+60},${y+76} L${x+44},${y+130} L${x-44},${y+130}Z`,fill:'#3a3f5c',stroke:LINE,'stroke-width':3},C)});
  // the dark inside, and whoever is in it
  el('path',{d:'M330,300 L950,300 L950,470 L330,470Z',fill:'#020206',opacity:0},C);
  const cl=clip('cryClip','M344,470 L344,100 L936,100 L936,470Z');P.inside=el('g',{'clip-path':cl},C);P.cryV=el('rect',{x:352,y:200,width:576,height:280,fill:'#030308'},P.inside);
  P.cryCh=imperial(character(P.inside,Object.assign({},CHARLTON_O,{full:false})));
  const fw=el('g',{'clip-path':clip('forkC','M0,0 L1280,0 L1280,471 L0,471Z')},C);P.fork=el('g',{},fw);el('path',{d:'M-5,120 L-5,-10 L5,-10 L5,120Z M-22,-60 L-22,-24 Q-20,-6 0,-6 Q20,-6 22,-24 L22,-60 L15,-60 L15,-26 L4,-26 L4,-62 L-4,-62 L-4,-26 L-15,-26 L-15,-60Z',fill:'#dce4f0',stroke:LINE,'stroke-width':2.4},P.fork);el('path',{d:'M-24,60 Q-28,40 -8,38 L12,38 Q26,42 24,60 Q26,86 10,90 L-12,90 Q-26,84 -24,60Z',fill:'#eab08e',stroke:LINE,'stroke-width':3},P.fork);el('path',{d:'M-22,54 L4,54 M-22,66 L6,66 M-20,78 L6,78',stroke:LINE,'stroke-width':1.8,opacity:.6},P.fork);el('path',{d:'M-22,88 L20,88 L40,240 L-40,240Z',fill:'#6a2a5a',stroke:LINE,'stroke-width':3},P.fork);
  P.cryClip=document.querySelector('#cryClip path');
  paint(C,320,460,640,190,1.8,true,c=>{c.fillStyle=vgrad(c,470,640,[[0,'#9aa2c4'],[.5,'#626a90'],[1,'#30344e']]);c.fillRect(340,470,600,150);c.strokeStyle='#0a0b14';c.lineWidth=4;c.strokeRect(340,470,600,150);c.fillStyle='#50567a';c.fillRect(326,612,628,26);c.strokeRect(326,612,628,26);c.strokeRect(362,488,556,112);
    c.fillStyle='#12142a';c.textAlign='center';c.font='800 32px Cinzel,serif';c.fillText('HERE LIES SIR CHARLTON',640,536);c.font='italic 600 27px Cormorant Garamond,serif';c.fillText('He died. And died. And died.',640,576)});
  P.lid=el('g',{},C);paint(P.lid,310,420,660,60,1.8,true,c=>{c.fillStyle=vgrad(c,424,474,[[0,'#c0c8e6'],[.4,'#8088b0'],[1,'#3c4264']]);poly(c,[[350,426],[930,426],[962,472],[318,472]],c.fillStyle,'#0a0b14',4)});C.appendChild(fw);
})();

/* ================= ON TOP: titles and name cards ================= */
(function(){
  const U=$('ui');$('over').insertBefore(U,$('bars'));
  const gold=grad('goldT',[[0,'#fff6cc'],[.45,'#f0c860'],[.55,'#b8802c'],[1,'#ffe49a']],true,{x1:0,y1:0,x2:0,y2:1}),sh='filter:drop-shadow(0 3px 5px rgba(0,0,0,.9)) drop-shadow(0 0 22px rgba(255,170,60,.35))';
  P.title=el('g',{opacity:0},U);el('rect',{y:190,width:1280,height:330,fill:grad('tB',[[0,'#0a0408',0],[.3,'#0a0408',.78],[.7,'#0a0408',.78],[1,'#0a0408',0]],true,{x1:0,y1:0,x2:0,y2:1})},P.title);
  T(P.title,640,276,'MARCHLAND PRESENTS',Object.assign({'font-size':18,'letter-spacing':12,fill:'#d8b890'},CIN));T(P.title,640,340,'The Fall of the',Object.assign({'font-size':52,fill:'#fff0d8',style:sh},COR));
  T(P.title,640,420,'CHARLTON EMPIRE',Object.assign({'font-size':84,'letter-spacing':10,fill:gold,style:sh},CIN));el('rect',{x:440,y:450,width:400,height:2,fill:'#d8a850'},P.title);
  const tag=(n,r,w)=>{const g=el('g',{opacity:0},U);el('rect',{x:60,y:474,width:w+50,height:116,rx:10,fill:'#000',opacity:.62,filter:'url(#ob10)'},g);el('text',Object.assign({x:86,y:530,'font-size':46,'letter-spacing':6,fill:gold,style:'filter:drop-shadow(0 2px 6px #000)'},CIN),g).textContent=n;el('rect',{x:86,y:542,width:w,height:3,fill:'#a03080'},g);el('text',Object.assign({x:88,y:574,'font-size':27,fill:'#fff0d8',style:'filter:drop-shadow(0 2px 5px #000)'},COR),g).textContent=r;return g};
  P.tagC=tag('SIR CHARLTON','Emperor, by his own account',470);P.tagG=tag('GOATUS THE FIRST','Reigned eleven days. Ate the crown.',540);
  P.card=el('g',{opacity:0},U);el('rect',{y:56,width:1280,height:608,fill:'#120616',opacity:.62},P.card);
  T(P.card,640,226,'The Charlton Empire',Object.assign({'font-size':60,fill:'#fff0d8',style:sh},COR));T(P.card,640,318,'HAS FALLEN',Object.assign({'font-size':92,'letter-spacing':16,fill:gold,style:sh},CIN));
  P.card2=el('g',{opacity:0},U);el('rect',{x:440,y:352,width:400,height:2,fill:'#d8a850'},P.card2);T(P.card2,640,414,'Voyage to the New Land',Object.assign({'font-size':48,fill:'#d8f0ff',style:'filter:drop-shadow(0 3px 6px #000)'},COR));T(P.card2,640,464,'JANUARY 2027',Object.assign({'font-size':28,'letter-spacing':12,fill:'#ffe0a0',style:'filter:drop-shadow(0 2px 5px #000)'},CIN));
  P.black=el('rect',{width:1280,height:720,fill:'#000',opacity:0},U);
  P.end=el('g',{opacity:0},U);T(P.end,640,350,'SIR CHARLTON WILL RETURN',Object.assign({'font-size':44,'letter-spacing':8,fill:gold},CIN));T(P.end,640,404,'Hungry.',Object.assign({'font-size':38,fill:'#fff0d8'},COR));
})();
