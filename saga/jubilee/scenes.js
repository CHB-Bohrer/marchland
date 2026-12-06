/* ================= You Are Invited: Sir Charlton's Mille Jubilee — the sets ================= */
// Sir Charlton and JT exactly as the Saga drew them in "The Plague Comes Tomorrow"
const CHARLTON_O={w:66,sw:150,skin:'#eab08e',skinSh:'#b9775a',hair:'#5a4a3a',hairSh:'#3a2e24',hairHi:'#8a7a6a',eye:'#5a3a1a',eyeHi:'#b08a4a',cloth:'#6a2a5a',clothSh:'#40183a',trim:'#e0b84a',style:'charlton',shade:1,brow:'#2a1a10',
  wart:'#8a6a4a',wartSh:'#5a4430',warts:[[-36,20,6],[40,30,5.4],[22,-14,4.6],[-24,60,4.8],[30,64,4],[-50,4,4.2],[52,8,3.6],[-8,-30,3.8]]};
const JT_O={w:45,female:true,skin:'#f0c8b0',skinSh:'#c0907a',hair:'#7a4428',hairSh:'#552c16',hairHi:'#b8805a',eye:'#3a5a2a',eyeHi:'#9ac080',cloth:'#5a2a6a',clothSh:'#3a1848',trim:'#f0e8d8',style:'jt',shade:-1,brow:'#24140c',warts:[]};
// the statue (and the portrait in the hall): Sir Charlton as he sees himself
const STATUE_O={w:50,sw:112,skin:'#e8c25a',skinSh:'#a8802a',hair:'#d8a83a',hairSh:'#9a7020',hairHi:'#fff0a0',eye:'#6a4a10',eyeHi:'#c8a040',cloth:'#d8b048',clothSh:'#9a7428',trim:'#f0d070',style:'statue',shade:1,brow:'#8a6018',blank:true,warts:[]};
const HERO_O={w:50,sw:112,skin:'#f0c0a0',skinSh:'#c08a6a',hair:'#6a4a2a',hairSh:'#3a2814',hairHi:'#a88050',eye:'#3a5aa0',eyeHi:'#a0c8f0',cloth:'#6a2a5a',clothSh:'#40183a',trim:'#e8d8b0',style:'statue',shade:1,brow:'#3a2814',warts:[]};
function hexPts(cx,cy,r){let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1)+' '}return s}
function hash(a,b,c){const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)}
const T=(p,x,y,txt,a)=>{const t=el('text',Object.assign({x,y,'text-anchor':'middle'},a||{}),p);t.textContent=txt;return t};
const CIN={'font-family':'Cinzel,serif','font-weight':800},COR={'font-family':'Cormorant Garamond,serif','font-style':'italic','font-weight':600};
function sunburst(p,cx,cy,c1,c2){const g=el('g',{},p);for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/24,L=1600;el('path',{d:`M${cx},${cy} L${cx+Math.cos(a)*L},${cy+Math.sin(a)*L} L${cx+Math.cos(b)*L},${cy+Math.sin(b)*L}Z`,fill:i%2?c1:c2},g)}return g}
function bunting(p,x0,x1,y,sag,cols){let d=`M${x0},${y} Q${(x0+x1)/2},${y+sag*2} ${x1},${y}`;el('path',{d,stroke:'#3a2410','stroke-width':2.5,fill:'none'},p);
  const n=Math.round((x1-x0)/46);for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(x0,x1,u),yy=y+sag*2*2*u*(1-u);el('path',{d:`M${x-16},${yy} L${x+16},${yy} L${x},${yy+34}Z`,fill:cols[i%cols.length],stroke:LINE,'stroke-width':1.5},p)}}
function trumpeter(p,x,y,k){const g=el('g',{transform:`translate(${x},${y}) scale(${k},1)`},p);
  el('path',{d:'M-34,170 Q-40,60 -26,30 Q0,14 26,30 Q40,60 34,170Z',fill:'#6a2a5a',stroke:LINE,'stroke-width':3},g);
  el('path',{d:'M-26,30 Q0,60 26,30',stroke:'#e0b84a','stroke-width':5,fill:'none'},g);
  el('circle',{cx:0,cy:0,r:24,fill:'#e8b896',stroke:LINE,'stroke-width':3},g);
  el('path',{d:'M-26,-6 Q-24,-34 0,-36 Q24,-34 26,-6 Q12,-16 0,-14 Q-12,-16 -26,-6Z',fill:'#6a2a5a',stroke:LINE,'stroke-width':2.5},g);
  el('path',{d:'M14,-30 Q40,-56 30,-70',stroke:'#e0b84a','stroke-width':4,fill:'none'},g);
  el('circle',{cx:8,cy:2,r:2.6,fill:LINE},g);el('ellipse',{cx:15,cy:10,rx:7,ry:6,fill:'#e0907a',stroke:LINE,'stroke-width':1.6},g);   // cheeks puffed to blow
  const tr=el('g',{},g);   // the trumpet, raised in frame()
  el('path',{d:'M18,8 L150,-30',stroke:'#e8c050','stroke-width':7,'stroke-linecap':'round'},tr);
  el('path',{d:'M140,-44 L178,-58 L186,-8 L150,-16Z',fill:'#e8c050',stroke:LINE,'stroke-width':2.5},tr);
  el('path',{d:'M70,-14 L130,-31 L134,40 Q102,58 74,50Z',fill:'#6a2a5a',stroke:LINE,'stroke-width':2},tr);
  T(tr,102,24,'1000',Object.assign({'font-size':20,fill:'#f0d070'},CIN));
  el('path',{d:'M74,50 L82,62 M94,54 L98,66 M114,50 L120,62 M130,42 L136,54',stroke:'#e0b84a','stroke-width':3},tr);
  el('circle',{cx:30,cy:40,r:10,fill:'#e8b896',stroke:LINE,'stroke-width':2.5},g);
  return tr}
function gildFrame(p,x,y,w,h){el('rect',{x:x-14,y:y-14,width:w+28,height:h+28,rx:6,fill:'#c89a3a',stroke:LINE,'stroke-width':3},p);el('rect',{x:x-7,y:y-7,width:w+14,height:h+14,fill:'none',stroke:'#f0d070','stroke-width':3},p);
  [[x-14,y-14],[x+w+14,y-14],[x-14,y+h+14],[x+w+14,y+h+14]].forEach(([a,b])=>el('circle',{cx:a,cy:b,r:12,fill:'#e8c050',stroke:LINE,'stroke-width':2},p))}

/* ================= THE HERALD'S SCROLL ================= */
(function(){
  const S=$('scroll');
  el('rect',{x:-300,y:-300,width:1880,height:1320,fill:grad('scBg',[[0,'#5a2060'],[.6,'#2a0c32'],[1,'#0c0410']],false,{cx:'.5',cy:'.45',r:'.7'})},S);
  P.rays=sunburst(S,640,340,'#ffd860','#000');P.rays.setAttribute('opacity',.08);
  // the parchment, unrolled from the middle
  const pc=clip('scClip','M640,60 L640,60 L640,640 L640,640Z');P.scClip=document.querySelector('#scClip path');
  const pg=el('g',{'clip-path':pc},S);
  el('rect',{x:190,y:84,width:900,height:520,fill:grad('parch',[[0,'#f6e8c4'],[.5,'#efdcb0'],[1,'#e2c890']],true,{x1:0,y1:0,x2:0,y2:1}),stroke:'#8a6a3a','stroke-width':3},pg);
  el('rect',{x:210,y:104,width:860,height:480,fill:'none',stroke:'#b08a3a','stroke-width':2},pg);el('rect',{x:218,y:112,width:844,height:464,fill:'none',stroke:'#b08a3a','stroke-width':1},pg);
  for(let i=0;i<18;i++)el('circle',{cx:220+hash(i,1,1)*840,cy:110+hash(i,2,2)*470,r:6+hash(i,3,3)*16,fill:'#c8a060',opacity:.08},pg);
  P.scT=[];
  P.scT.push(T(pg,640,160,'~  HEAR YE, HEAR YE  ~',Object.assign({'font-size':26,'letter-spacing':6,fill:'#7a4a20'},CIN)));
  P.scT.push(T(pg,640,250,'YOU ARE INVITED!',Object.assign({'font-size':76,'letter-spacing':4,fill:'#6a1a5a',stroke:'#3a0a30','stroke-width':1.5},CIN)));
  P.scT.push(T(pg,640,310,'Sir Charlton is celebrating his',Object.assign({'font-size':36,fill:'#4a2a10'},COR)));
  P.scT.push(T(pg,640,380,'MILLE JUBILEE!',Object.assign({'font-size':64,'letter-spacing':6,fill:'#b07818',stroke:'#4a2a08','stroke-width':1.5,style:'filter:drop-shadow(0 0 6px #fff0a0)'},CIN)));
  P.scT.push(T(pg,640,440,'A celebration to honour 1,000 tiles obtained.',Object.assign({'font-size':34,fill:'#4a2a10'},COR)));
  const last=el('text',Object.assign({x:640,y:512,'text-anchor':'middle','font-size':40,'letter-spacing':2,fill:'#4a2a10'},CIN),pg);
  P.scWords=['A ','TRUE',' and ','TRIUMPHANT'].map((w,i)=>{const s=el('tspan',{fill:i%2?'#a01a1a':'#4a2a10','fill-opacity':0},last);s.textContent=w;return s});
  P.scT.push(last);
  P.scAcc=T(pg,640,556,'accomplishment.',Object.assign({'font-size':36,fill:'#4a2a10',opacity:0},COR));
  // the rollers
  P.rollers=[-1,1].map(k=>{const g=el('g',{},S);el('rect',{x:-16,y:70,width:32,height:548,rx:14,fill:grad('roll'+k,[[0,'#8a5a2a'],[.5,'#e8c890'],[1,'#7a4a1a']],true,{x1:0,y1:0,x2:1,y2:0}),stroke:LINE,'stroke-width':3},g);
    [62,626].forEach(y=>el('ellipse',{cx:0,cy:y,rx:20,ry:12,fill:'#e0b84a',stroke:LINE,'stroke-width':2.5},g));return g});
  // the seal
  P.seal=el('g',{opacity:0},S);
  el('path',{d:'M-30,0 Q-36,-26 -14,-34 Q0,-44 16,-34 Q38,-26 32,0 Q40,24 14,34 Q0,42 -16,34 Q-38,26 -30,0Z',fill:'#a01a2a',stroke:'#4a0810','stroke-width':3},P.seal);
  el('circle',{r:22,fill:'none',stroke:'#d8404a','stroke-width':2},P.seal);T(P.seal,0,9,'SC',Object.assign({'font-size':24,fill:'#f0c0b0'},CIN));
  el('path',{d:'M-14,30 L-24,70 L-8,62 L0,76 L6,34 M10,32 L20,68 L28,58 L38,64 L24,28',fill:'#6a2a5a',stroke:LINE,'stroke-width':2},P.seal);
  P.trumps=[trumpeter(S,92,330,1),trumpeter(S,1188,330,-1)];
})();

/* ================= THE GREAT HALL ================= */
(function(){
  const H=$('hall');
  el('rect',{x:-400,y:-300,width:2080,height:1320,fill:grad('hWall',[[0,'#3a0e14'],[.5,'#5a1a20'],[1,'#240608']],true,{x1:0,y1:0,x2:0,y2:1})},H);
  for(let i=-6;i<24;i++)el('path',{d:`M${i*70},-300 L${i*70},620`,stroke:'#6a2028','stroke-width':3,opacity:.5},H);   // damask stripes
  for(let i=-6;i<24;i++)for(let j=0;j<8;j++)el('path',{d:`M${i*70+35},${j*80-10} l8,14 l-8,14 l-8,-14Z`,fill:'#e0a040',opacity:.12},H);
  // pillars
  [80,1200].forEach(x=>{el('rect',{x:x-40,y:-300,width:80,height:920,fill:grad('pil'+x,[[0,'#8a6a2a'],[.45,'#f0d080'],[1,'#7a5a20']],true,{x1:0,y1:0,x2:1,y2:0}),stroke:LINE,'stroke-width':3},H);
    for(let k=0;k<4;k++)el('path',{d:`M${x-24+k*16},-300 L${x-24+k*16},620`,stroke:'#6a4a10','stroke-width':2,opacity:.4},H)});
  // drapes and swags
  [[-60,1],[1340,-1]].forEach(([x,k])=>el('path',{d:`M${x},-300 L${x+k*260},-300 Q${x+k*180},100 ${x+k*230},640 L${x},640Z`,fill:'#8a1020',stroke:LINE,'stroke-width':3},H));
  for(let i=0;i<5;i++)el('path',{d:`M${120+i*208},-10 Q${224+i*208},90 ${328+i*208},-10`,fill:'none',stroke:'#a01828','stroke-width':26},H);
  for(let i=0;i<6;i++)el('circle',{cx:120+i*208,cy:-6,r:12,fill:'#e0b84a',stroke:LINE,'stroke-width':2},H);
  // the portrait: Sir Charlton as he sees himself
  gildFrame(H,170,120,250,300);
  el('rect',{x:170,y:120,width:250,height:300,fill:grad('pBg',[[0,'#2a3a5a'],[1,'#0a1020']],true,{x1:0,y1:0,x2:0,y2:1})},H);
  const pcl=clip('portClip','M170,120 L420,120 L420,420 L170,420Z'),pg=el('g',{'clip-path':pcl},H);
  P.hero=character(pg,HERO_O);P.hero.pose(295,250,.6);P.hero.set('smug');P.hero.look(-3,0);
  el('rect',{x:220,y:438,width:150,height:26,fill:'#c89a3a',stroke:LINE,'stroke-width':2},H);T(H,295,457,'SIR CHARLTON',Object.assign({'font-size':14,fill:'#3a2408'},CIN));
  // a banner of the thousand
  el('path',{d:'M880,210 L1080,210 L1080,530 L980,480 L880,530Z',fill:'#6a2a5a',stroke:LINE,'stroke-width':3},H);
  el('path',{d:'M892,222 L1068,222 L1068,510 L980,468 L892,510Z',fill:'none',stroke:'#e0b84a','stroke-width':3},H);
  T(H,980,330,'1000',Object.assign({'font-size':64,fill:'#f0d070',stroke:LINE,'stroke-width':2},CIN));T(H,980,376,'TILES',Object.assign({'font-size':24,'letter-spacing':6,fill:'#f0d070'},CIN));
  el('polygon',{points:hexPts(980,426,22),fill:'none',stroke:'#f0d070','stroke-width':3},H);
  el('path',{d:'M880,210 L880,60 M1080,210 L1080,60',stroke:'#e0b84a','stroke-width':3},H);
  P.hallGreen=el('path',{d:'M880,210 L1080,210 L1080,530 L980,480 L880,530Z',fill:'#58e070',opacity:0,style:'mix-blend-mode:multiply'},H);
  // the chandelier
  P.chand=el('g',{},H);el('path',{d:'M640,-300 L640,40',stroke:'#3a2a10','stroke-width':4},P.chand);
  el('ellipse',{cx:640,cy:60,rx:160,ry:22,fill:'none',stroke:'#e0b84a','stroke-width':8},P.chand);el('path',{d:'M600,40 Q640,110 680,40',fill:'#e0b84a',stroke:LINE,'stroke-width':2},P.chand);
  P.chandC=[];for(let i=0;i<7;i++){const x=490+i*50,y=62+Math.sin(i/6*Math.PI)*14;el('rect',{x:x-5,y:y-26,width:10,height:26,fill:'#f4ecd8',stroke:LINE,'stroke-width':1.5},P.chand);P.chandC.push([x,y-26])}
  // the floor and the gifts already piling up
  el('rect',{x:-400,y:600,width:2080,height:400,fill:'#2a140a'},H);el('path',{d:'M-400,600 L1680,600',stroke:'#6a4020','stroke-width':6},H);
  [[200,600,'#3a6a9a'],[260,600,'#c03a3a'],[1080,600,'#3a8a4a'],[1150,600,'#e0b84a']].forEach(([x,y,c],i)=>{const s=40+i%2*14;el('rect',{x:x-s/2,y:y-s,width:s,height:s,fill:c,stroke:LINE,'stroke-width':2.5},H);el('path',{d:`M${x},${y-s} L${x},${y} M${x-s/2},${y-s/2} L${x+s/2},${y-s/2}`,stroke:'#f0e0a0','stroke-width':5},H)});
  // JT, for the two of them together
  P.jt=character(H,JT_O);P.jt.pose(420,340,.8);
  // the man himself
  P.ch=character(H,CHARLTON_O);P.ch.warts(1);
  P.sweat=[];
})();

/* ================= THE CAKE: one thousand layers ================= */
(function(){
  const C=$('cake');
  el('rect',{x:-1000,y:-1100,width:3280,height:2200,fill:grad('cBg',[[0,'#0e0614'],[.6,'#3a1440'],[1,'#5a2050']],true,{x1:0,y1:0,x2:0,y2:1})},C);
  for(let i=0;i<40;i++)el('circle',{cx:-700+hash(i,1,4)*2700,cy:-1000+hash(i,2,4)*1500,r:1.5+hash(i,3,4)*2,fill:'#fff6d0',opacity:.5},C);   // stars through the high windows
  bunting(C,-400,1700,40,40,['#e0b84a','#6a2a5a','#f0e8d8','#a01a2a']);bunting(C,-400,1700,-300,40,['#6a2a5a','#e0b84a','#a01a2a']);
  // the table
  el('rect',{x:-600,y:560,width:2500,height:400,fill:'#f0e8d8',stroke:LINE,'stroke-width':3},C);
  for(let i=0;i<30;i++)el('path',{d:`M${-600+i*86},560 Q${-557+i*86},600 ${-514+i*86},560`,fill:'none',stroke:'#c8b898','stroke-width':3},C);
  // the cake, layer upon layer, up past the rafters
  const mk=el('mask',{id:'biteM'},document.querySelector('defs'));el('rect',{x:-2000,y:-2000,width:5000,height:5000,fill:'#fff'},mk);
  let bd='M780,320';for(let i=0;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;bd+=` L${780+Math.cos(a)*-(150+(i%2)*22)},${410+Math.sin(a)*(150+(i%2)*22)}`}
  el('path',{d:bd+'Z',fill:'#000'},mk);
  P.cakeG=el('g',{},C);
  const N=16,LH=46,cols=[['#f4d8e0','#e0a0b8'],['#f8f0d8','#e0d0a0'],['#7a4a2a','#4a2a14']];
  for(let i=0;i<N;i++){const y=560-(i+1)*LH,w=480-i*12,[c,cs]=cols[i%3];
    el('rect',{x:560-w/2,y,width:w,height:LH,fill:c,stroke:LINE,'stroke-width':2.5},P.cakeG);
    el('rect',{x:560+w/2-w*.22,y,width:w*.22,height:LH,fill:cs,opacity:.6},P.cakeG);
    let d=`M${560-w/2},${y}`;for(let k=0;k<=12;k++){const x=560-w/2+k*w/12;d+=` L${x},${y+(k%2?12+hash(i,k,9)*10:4)}`}el('path',{d:d+` L${560+w/2},${y-4} L${560-w/2},${y-4}Z`,fill:'#fffaf0',stroke:LINE,'stroke-width':1.5},P.cakeG);
    for(let k=0;k<5;k++)el('circle',{cx:560-w/2+20+k*(w-40)/4,cy:y+30,r:5,fill:['#e04a4a','#4a9ae0','#e0c04a','#4ae08a'][(i+k)%4]},P.cakeG)}
  P.cakeTop=560-N*LH;
  T(P.cakeG,560,540,'1000',Object.assign({'font-size':40,fill:'#a01a4a',stroke:'#fff','stroke-width':1},CIN));
  // a little golden Sir Charlton on top, much thinner than life
  const tp=el('g',{transform:`translate(560,${P.cakeTop})`},P.cakeG);el('path',{d:'M-10,0 L-8,-44 Q0,-50 8,-44 L10,0Z',fill:'#e8c050',stroke:LINE,'stroke-width':2},tp);el('circle',{cx:0,cy:-56,r:12,fill:'#e8c050',stroke:LINE,'stroke-width':2},tp);
  el('path',{d:'M-10,-64 L-6,-76 L0,-66 L6,-76 L10,-64Z',fill:'#f0d070',stroke:LINE,'stroke-width':1.5},tp);el('path',{d:'M12,-30 L40,-70 M40,-70 L64,-62 L40,-54',stroke:LINE,'stroke-width':2,fill:'#6a2a5a'},tp);
  P.cakeCandles=[];for(let i=0;i<N;i+=1){const y=560-(i+1)*LH,w=480-i*12;[-1,1].forEach(k=>{const x=560+k*(w/2-14);el('rect',{x:x-4,y:y-24,width:8,height:24,fill:['#f0f0ff','#ffe0f0','#e0fff0'][i%3],stroke:LINE,'stroke-width':1.3},P.cakeG);P.cakeCandles.push([x,y-24])})}
  P.crumbs=el('g',{opacity:0},C);for(let i=0;i<26;i++)el('circle',{cx:700+hash(i,1,7)*240,cy:556+hash(i,2,7)*10,r:3+hash(i,3,7)*6,fill:['#f4d8e0','#7a4a2a','#f8f0d8'][i%3],stroke:LINE,'stroke-width':1},P.crumbs);
  // the guilty party
  P.chC=character(C,CHARLTON_O);P.chC.pose(1060,300,.9);P.chC.warts(1);
  P.chCrumbs=el('g',{opacity:0},P.chC.head);
  for(let i=0;i<16;i++)el('circle',{cx:-30+hash(i,4,7)*60,cy:52+hash(i,5,7)*40,r:2.5+hash(i,6,7)*4,fill:['#f4d8e0','#7a4a2a','#fffaf0'][i%3],stroke:LINE,'stroke-width':1},P.chCrumbs);
  el('path',{d:'M-22,48 Q-26,70 -18,84 Q-12,70 -14,52Z',fill:'#fffaf0',stroke:LINE,'stroke-width':1.5},P.chCrumbs);   // a smear of icing
})();

/* ================= HIS LANDS, from above =================
   His real kingdom: every square of his, the ground under it worked out exactly as the game does (world.js), his castles
   and towers, and every square whose sickness shows. It is drawn from the board as it stood when the film was made
   (board.js), and from the live board instead whenever the film can read it (it can when it is watched in the game). */
const GROUND_COL=['#86a552','#3f7230','#a8a296','#74748c','#d2b450','#3f74a8'];
const LAND_R=10,BANNER_T0=50.6,BANNER_SPAN=4.6,SICK_T0=47.0,SICK_SPAN=2.4;
function parseRows(s){const out=[];s.split('|').forEach(row=>{const i=row.indexOf(':'),r=+row.slice(0,i);row.slice(i+1).split(' ').forEach(tok=>{const m=/^(-?\d+)(?:\+(\d+))?(?:f(\d))?$/.exec(tok);if(!m)return;for(let k=0;k<=(+m[2]||0);k++)out.push([+m[1]+k,r,+m[3]||0])})});return out}
function hexPath(c,x,y,r){c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath()}
function mixHex(a,b,k){const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b);return '#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*k).toString(16).padStart(2,'0')).join('')}
function buildLand(mine,others,world){
  WORLD.setWorld({meta:{world:world}});
  const [WQ,WR]=WORLD.size(),R=LAND_R,s3=Math.sqrt(3),TAU=Math.PI*2;
  // the middle of the kingdom, the right way round a world that wraps
  let sq=0,cq=0,sr=0,cr=0;mine.forEach(([q,r])=>{sq+=Math.sin(TAU*q/WQ);cq+=Math.cos(TAU*q/WQ);sr+=Math.sin(TAU*r/WR);cr+=Math.cos(TAU*r/WR)});
  const q0=Math.round(Math.atan2(sq,cq)*WQ/TAU),r0=Math.round(Math.atan2(sr,cr)*WR/TAU);
  const cells=mine.map(([q,r,f])=>{const n=WORLD.nearCopy(q,r,q0,r0),dq=n[0]-q0,dr=n[1]-r0;return {q,r,f,dq,dr,x:s3*R*(dq+dr/2),y:1.5*R*dr}});
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;cells.forEach(c=>{x0=Math.min(x0,c.x);x1=Math.max(x1,c.x);y0=Math.min(y0,c.y);y1=Math.max(y1,c.y)});
  const ox=640-(x0+x1)/2,oy=360-(y0+y1)/2;cells.forEach(c=>{c.x+=ox;c.y+=oy});
  const fit=Math.min(1200/(x1-x0+4*R),570/(y1-y0+4*R)),mineAt={};cells.forEach(c=>mineAt[c.dq+'_'+c.dr]=c);
  // the ground, painted once
  const RX=660/fit+30,RY=380/fit+30,sc=Math.min(2.2,4000/(2*RX),4000/(2*RY)),cv=document.createElement('canvas');cv.width=Math.round(2*RX*sc);cv.height=Math.round(2*RY*sc);
  const c=cv.getContext('2d');c.fillStyle='#0e160c';c.fillRect(0,0,cv.width,cv.height);c.setTransform(sc,0,0,sc,sc*(RX-640),sc*(RY-360));
  const rA=Math.floor((360-RY-oy)/(1.5*R))-1,rB=Math.ceil((360+RY-oy)/(1.5*R))+1;
  for(let dr=Math.max(rA,-WR/2);dr<=Math.min(rB,WR/2-1);dr++){const qa=Math.floor((640-RX-ox)/(s3*R)-dr/2)-1,qb=Math.ceil((640+RX-ox)/(s3*R)-dr/2)+1;
    for(let dq=Math.max(qa,-WQ/2);dq<=Math.min(qb,WQ/2-1);dq++){
      const q=WORLD.wrapQ(q0+dq),r=WORLD.wrapR(r0+dr),x=ox+s3*R*(dq+dr/2),y=oy+1.5*R*dr,g=WORLD.groundAt(q,r),my=mineAt[dq+'_'+dr],base=GROUND_COL[g]||GROUND_COL[0];
      if(my){hexPath(c,x,y,R-.2);c.fillStyle=mixHex(base,'#c070d0',.1);c.fill();c.strokeStyle='#8a4a9a';c.lineWidth=.7;c.stroke();
        if(g===4){c.strokeStyle='#f0dc80';c.lineWidth=.7;c.beginPath();[-3,0,3].forEach(k=>{c.moveTo(x-5,y+k);c.lineTo(x+5,y+k)});c.stroke()}
        if(g===1){c.fillStyle='#234f1c';[[-3,1],[3,3]].forEach(([a,b])=>{c.beginPath();c.moveTo(x+a,y+b-6);c.lineTo(x+a-3,y+b);c.lineTo(x+a+3,y+b);c.fill()})}
        if(g===2||g===3){c.fillStyle=g===3?'#50506a':'#c8c2b6';c.beginPath();c.moveTo(x-4,y+3);c.lineTo(x,y-4);c.lineTo(x+4,y+3);c.fill()}
        if(g===5){c.strokeStyle='#a87a48';c.lineWidth=2.4;c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y);c.stroke()}}
      else{const oth=others.has(q+'_'+r);hexPath(c,x,y,R-.2);c.fillStyle=g===5?'#1c3246':(oth?mixHex(base,'#3a302a',.84):mixHex(base,'#10180e',.84));c.fill();c.strokeStyle=oth?'#221c18':'#0a0f08';c.lineWidth=.5;c.stroke()}
    }}
  // the border of his realm, bright, so it reads from high up
  const NBR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];c.strokeStyle='#f0b8ff';c.lineWidth=1.7;c.lineCap='round';c.beginPath();
  cells.forEach(o=>NBR.forEach(([a,b],i)=>{if(mineAt[(o.dq+a)+'_'+(o.dr+b)])return;const a0=Math.PI/180*(60*i-30),a1=Math.PI/180*(60*i+30);c.moveTo(o.x+R*Math.cos(a0),o.y+R*Math.sin(a0));c.lineTo(o.x+R*Math.cos(a1),o.y+R*Math.sin(a1))}));c.stroke();
  const L=$('land');while(L.firstChild)L.removeChild(L.firstChild);
  el('rect',{x:640-RX-400,y:360-RY-400,width:2*RX+800,height:2*RY+800,fill:'#0e160c'},L);
  const im=el('image',{x:640-RX,y:360-RY,width:2*RX,height:2*RY,preserveAspectRatio:'none'},L);im.setAttribute('href',cv.toDataURL('image/jpeg',.9));
  // his towers and castles
  const keeps=cells.filter(c=>c.f&6).sort((a,b)=>a.y-b.y);let main=null,bd=1e9;P.flag=null;
  keeps.forEach(c=>{const tw=!(c.f&2),K=el('g',{transform:`translate(${c.x},${c.y+2}) scale(${tw?.26:.4})`},L);
    if(tw){el('rect',{x:-9,y:-34,width:18,height:44,fill:'#d8ccb4',stroke:LINE,'stroke-width':3.5},K);el('path',{d:'M-13,-34 L0,-52 L13,-34Z',fill:'#6a2a5a',stroke:LINE,'stroke-width':3},K);return}
    el('rect',{x:-26,y:-20,width:52,height:34,fill:'#d8ccb4',stroke:LINE,'stroke-width':3},K);[-1,1].forEach(s=>{el('rect',{x:s*26-9,y:-36,width:18,height:50,fill:'#d8ccb4',stroke:LINE,'stroke-width':3},K);el('path',{d:`M${s*26-12},-36 L${s*26},-52 L${s*26+12},-36Z`,fill:'#6a2a5a',stroke:LINE,'stroke-width':2.5},K)});
    el('path',{d:'M0,-20 L0,-62',stroke:LINE,'stroke-width':3},K);const f=el('path',{d:'M0,-62 L30,-55 L0,-47Z',fill:'#c080d8',stroke:LINE,'stroke-width':2},K);el('rect',{x:-6,y:-2,width:12,height:16,fill:'#3a2010'},K);
    const d=Math.hypot(c.x-640,c.y-360);if(d<bd){bd=d;main=c;P.flag=f}});
  // the sick squares, and where they are thickest
  const sick=cells.filter(c=>c.f&1);let focus=null,best=-1;
  sick.forEach(a=>{let n=0;sick.forEach(b=>{if(Math.abs(a.x-b.x)<9*R&&Math.abs(a.y-b.y)<6*R)n++});if(n>best){best=n;focus=a}});
  if(!focus)focus=main||{x:640,y:360};
  sick.forEach(c=>c.d=Math.hypot(c.x-focus.x,c.y-focus.y));sick.sort((a,b)=>a.d-b.d);
  const N=sick.length,NB=10;P.sickC=sick;
  P.sickG=[];for(let b=0;b<NB;b++)P.sickG.push(el('g',{opacity:0},L));
  sick.forEach((o,i)=>{const g=P.sickG[Math.min(NB-1,Math.floor(i*NB/Math.max(1,N)))];el('polygon',{points:hexPts(o.x,o.y,R-.6),fill:'#62e878',stroke:'#1c6a2a','stroke-width':1},g);
    const s=el('g',{transform:`translate(${o.x},${o.y+1}) scale(.42)`},g);el('path',{d:'M-11,2 Q-12,-14 0,-14 Q12,-14 11,2 L7,6 L7,11 L-7,11 L-7,6Z',fill:'#eef3d8',stroke:LINE,'stroke-width':2.4},s);el('circle',{cx:-4.5,cy:-3,r:3,fill:LINE},s);el('circle',{cx:4.5,cy:-3,r:3,fill:LINE},s)});
  // a banner for every one of them
  const BG=el('g',{},L),k=.27;
  P.banners=sick.map((o,i)=>{const g=el('g',{style:'display:none'},BG),inner=el('g',{transform:`scale(${k})`},g);
    el('path',{d:'M-42,-44 L42,-44',stroke:'#5a3410','stroke-width':8,'stroke-linecap':'round'},inner);
    el('path',{d:'M-38,-42 L38,-42 L38,42 L0,30 L-38,42Z',fill:i%5===3?'#7a3068':'#6a2a5a',stroke:LINE,'stroke-width':4},inner);
    el('path',{d:'M-31,-35 L31,-35 L31,32 L0,22 L-31,32Z',fill:'none',stroke:'#e0b84a','stroke-width':3},inner);
    T(inner,0,6,'1000',Object.assign({'font-size':25,fill:'#f0d070'},CIN));
    return {g,x:o.x,y:o.y,at:BANNER_T0+BANNER_SPAN*Math.pow(i/Math.max(1,N-1),.8),s:0,rot:(hash(i,3,9)-.5)*10}});
  P.land={fit,cx:640,cy:360,main:main||focus,focus,n:N,tiles:cells.length};
}
(function(){
  const snap=BOARD_SNAP,oth=new Set();parseRows(snap.near).forEach(([q,r])=>oth.add(q+'_'+r));
  buildLand(parseRows(snap.mine),oth,snap.world);
  // the live board, read the way the game reads it (a preview page is not allowed to; it keeps the picture above)
  const DB='https://marchland-352fc-default-rtdb.firebaseio.com/marchland/OCT26/';
  const get=p=>fetch(DB+p+'.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
  Promise.all([get('cells'),get('players'),get('meta/world')]).then(([cells,players,w])=>{
    const pid=Object.keys(players||{}).find(k=>/charlton/i.test((players[k]&&players[k].name)||''));if(!pid||!cells)return;
    const now=Date.now(),mine=[],others=new Set();
    for(const key in cells){const c=cells[key];if(!c||!c.o)continue;if(c.o!==pid){others.add(key);continue}const p=key.split('_');mine.push([+p[0],+p[1],((c.pz>now&&!(c.pi>now))?1:0)|(c.k==='castle'?2:0)|(c.k==='tower'?4:0)])}
    if(mine.length<4)return;
    const rf=w&&w.rifts?(Array.isArray(w.rifts)?w.rifts:Object.keys(w.rifts).sort().map(k=>w.rifts[k])):[];
    const go=()=>{if(typeof CUR!=='undefined'&&CUR>=41.5&&CUR<60){setTimeout(go,1000);return}try{buildLand(mine,others,{rifts:rf})}catch(e){}};go()}).catch(()=>{});
})();

/* ================= THE STATUE ================= */
(function(){
  const S=$('statue');
  el('rect',{x:-400,y:-400,width:2080,height:1100,fill:grad('stSky',[[0,'#3a6ab0'],[.7,'#a0c8e8'],[1,'#f0e0b0']],true,{x1:0,y1:0,x2:0,y2:1})},S);
  for(let i=0;i<5;i++){const x=-100+i*340,y=80+(i%2)*60;[0,40,80].forEach((o,k)=>el('ellipse',{cx:x+o,cy:y-(k===1?16:0),rx:60,ry:30,fill:'#fff',opacity:.85},S))}
  el('path',{d:'M-400,560 Q640,520 1680,560 L1680,1000 L-400,1000Z',fill:'#8ab060'},S);
  el('path',{d:'M-400,600 L1680,600 L1680,1000 L-400,1000Z',fill:'#c8b898'},S);for(let i=-6;i<26;i++)el('path',{d:`M${i*80},600 L${i*80-40},720`,stroke:'#a89878','stroke-width':2},S);
  bunting(S,-200,1500,40,50,['#6a2a5a','#e0b84a','#f0e8d8','#a01a2a']);
  P.stSun=el('g',{},S);
  // the pedestal and the plaque
  el('path',{d:'M340,530 L600,530 L590,560 L350,560Z',fill:'#e8e0d0',stroke:LINE,'stroke-width':3},S);
  el('rect',{x:360,y:560,width:220,height:120,fill:'#d8d0c0',stroke:LINE,'stroke-width':3},S);el('rect',{x:360,y:560,width:60,height:120,fill:'#b8b0a0',opacity:.5},S);
  el('rect',{x:400,y:590,width:140,height:50,fill:'#c89a3a',stroke:LINE,'stroke-width':2},S);
  T(S,470,610,'SIR CHARLTON',Object.assign({'font-size':14,fill:'#3a2408'},CIN));T(S,470,630,'1000 TILES',Object.assign({'font-size':12,fill:'#3a2408'},CIN));
  P.statue=character(S,STATUE_O);P.statue.pose(470,250,.85);P.statue.set('smug');
  el('ellipse',{cx:440,cy:180,rx:30,ry:60,fill:'#fff',opacity:.25,transform:'rotate(-20 440 180)'},S);
  // the veil
  P.veil=el('g',{},S);
  el('path',{d:'M330,90 Q470,40 610,90 L640,540 Q600,520 560,540 Q520,520 470,540 Q420,520 380,540 Q340,520 300,540Z',fill:'#a01a2a',stroke:LINE,'stroke-width':3},P.veil);
  [380,430,500,560].forEach(x=>el('path',{d:`M${x},80 Q${x-10},300 ${x+6},530`,stroke:'#6a0a14','stroke-width':4,fill:'none',opacity:.6},P.veil));
  el('circle',{cx:470,cy:62,r:12,fill:'#e0b84a',stroke:LINE,'stroke-width':2},P.veil);
  // and the original, beside it
  P.chS=character(S,CHARLTON_O);P.chS.pose(960,330,.8);P.chS.warts(1);
})();

/* ================= THE GUEST LIST ================= */
(function(){
  const G=$('guests');
  el('rect',{x:-400,y:-300,width:2080,height:1320,fill:grad('gBg',[[0,'#3a2412'],[1,'#1a0e06']],true,{x1:0,y1:0,x2:0,y2:1})},G);
  for(let i=0;i<14;i++)el('path',{d:`M-400,${-40+i*60} Q640,${-30+i*60} 1680,${-40+i*60}`,stroke:'#2a180a','stroke-width':3,fill:'none',opacity:.6},G);
  const pc=clip('glClip','M300,60 L980,60 L980,60 L300,60Z');P.glClip=document.querySelector('#glClip path');
  const pg=el('g',{'clip-path':pc},G);
  el('rect',{x:330,y:60,width:620,height:600,fill:grad('gParch',[[0,'#f6e8c4'],[1,'#e2c890']],true,{x1:0,y1:0,x2:1,y2:1}),stroke:'#8a6a3a','stroke-width':3},pg);
  T(pg,640,120,'THE GUEST LIST',Object.assign({'font-size':38,'letter-spacing':5,fill:'#6a1a5a'},CIN));
  el('path',{d:'M450,138 L830,138',stroke:'#b08a3a','stroke-width':2},pg);
  const names=['Lady JT, my beloved wife','Pietro','Elisa','Davide','Jack','GG','Fogo','Pudding','Count Unidos (if he ever returns)','Mario 67','Anna','Lina'];
  P.glNames=names.map((n,i)=>T(pg,640,172+i*34,n,Object.assign({'font-size':29,fill:'#3a2210'},COR)));
  P.glNote=T(pg,800,478,'— no 67s!',Object.assign({'font-size':24,fill:'#a01a1a',opacity:0,transform:'rotate(-6 800 478)'},COR));
  P.glStrike=[0,1].map(i=>{const y=172+(10+i)*34-9;return el('path',{d:`M590,${y+4} Q640,${y-4} 694,${y+2}`,stroke:'#c01010','stroke-width':5,fill:'none','stroke-linecap':'round','stroke-dasharray':120,'stroke-dashoffset':120},pg)});
  P.glStamp=el('g',{opacity:0,transform:'translate(830,540) rotate(-10)'},pg);
  el('rect',{x:-110,y:-26,width:220,height:46,rx:4,fill:'none',stroke:'#c01010','stroke-width':4},P.glStamp);T(P.glStamp,0,8,'NOT INVITED',Object.assign({'font-size':24,'letter-spacing':3,fill:'#c01010'},CIN));
  P.glRoll=el('g',{},G);el('rect',{x:300,y:-16,width:680,height:32,rx:14,fill:grad('glr',[[0,'#7a4a1a'],[.5,'#e8c890'],[1,'#7a4a1a']],true,{x1:0,y1:0,x2:0,y2:1}),stroke:LINE,'stroke-width':3},P.glRoll);
  // a quill
  P.quill=el('g',{opacity:0},G);el('path',{d:'M0,0 Q60,-120 150,-170 Q90,-80 10,4Z',fill:'#f0f0f0',stroke:LINE,'stroke-width':2},P.quill);el('path',{d:'M0,0 L-6,10',stroke:LINE,'stroke-width':3},P.quill);
})();

/* ================= THE INVITATION ITSELF ================= */
(function(){
  const C=$('card');
  el('rect',{x:-400,y:-300,width:2080,height:1320,fill:grad('cdBg',[[0,'#5a2060'],[.7,'#24082a'],[1,'#0c0410']],false,{cx:'.35',cy:'.5',r:'.8'})},C);
  P.cRays=sunburst(C,450,360,'#ffd860','#000');P.cRays.setAttribute('opacity',.07);
  const k=el('g',{transform:'translate(36,6) scale(.92)'},C);P.cardG=k;
  el('rect',{x:116,y:66,width:680,height:590,rx:12,fill:'#000',opacity:.5,filter:'url(#b10)'},k);
  el('rect',{x:110,y:58,width:680,height:590,rx:12,fill:'#f8efd8',stroke:'#8a6a3a','stroke-width':3},k);
  el('rect',{x:128,y:76,width:644,height:554,rx:8,fill:'none',stroke:'#c89a3a','stroke-width':3},k);el('rect',{x:136,y:84,width:628,height:538,rx:6,fill:'none',stroke:'#c89a3a','stroke-width':1.2},k);
  [[150,96,1,1],[750,96,-1,1],[150,610,1,-1],[750,610,-1,-1]].forEach(([x,y,a,b])=>el('path',{d:`M${x},${y} q${a*30},0 ${a*40},${b*20} q${a*-20},${b*-4} ${a*-40},${b*-20}Z M${x},${y} q0,${b*30} ${a*20},${b*40} q${a*-4},${b*-20} ${a*-20},${b*-40}Z`,fill:'#c89a3a'},k));
  T(k,450,140,'YOU ARE INVITED',Object.assign({'font-size':46,'letter-spacing':4,fill:'#6a1a5a'},CIN));
  T(k,450,176,'to',Object.assign({'font-size':26,fill:'#5a3a18'},COR));
  T(k,450,222,'SIR CHARLTON’S MILLE JUBILEE',Object.assign({'font-size':33,'letter-spacing':2,fill:'#a06a10'},CIN));
  T(k,450,258,'honouring 1,000 tiles obtained',Object.assign({'font-size':28,fill:'#3a2210'},COR));
  T(k,450,290,'A TRUE AND TRIUMPHANT ACCOMPLISHMENT',Object.assign({'font-size':17,'letter-spacing':3,fill:'#8a5a10'},CIN));
  el('path',{d:'M250,312 L650,312',stroke:'#c89a3a','stroke-width':2},k);el('polygon',{points:hexPts(450,312,9),fill:'#c89a3a'},k);
  [['WHERE','the Great Hall of Sir Charlton'],['DRESS','your finest'],['BRING','a gift worthy of 1,000 tiles'],['DO NOT BRING','the plague']].forEach(([a,b],i)=>{
    T(k,420,356+i*42,a,Object.assign({'font-size':18,'letter-spacing':2,fill:i===3?'#a01a1a':'#6a1a5a','text-anchor':'end'},CIN));
    T(k,436,356+i*42,b,Object.assign({'font-size':27,fill:i===3?'#a01a1a':'#3a2210','text-anchor':'start'},COR))});
  T(k,450,556,'RSVP to Sir Charlton. Attendance is expected.',Object.assign({'font-size':22,fill:'#5a3a18'},COR));
  T(k,450,592,'Guests who cough will be burned, and their land kept by the host.',Object.assign({'font-size':15,fill:'#8a6a4a'},COR));
  P.final=el('g',{opacity:0},C);
  const fs=el('g',{transform:'translate(450,420) rotate(-12)'},P.final);
  el('rect',{x:-330,y:-58,width:660,height:110,rx:8,fill:'#fff8e0',opacity:.9,stroke:'#c01010','stroke-width':6},fs);
  el('rect',{x:-318,y:-46,width:636,height:86,rx:6,fill:'none',stroke:'#c01010','stroke-width':2},fs);
  T(fs,0,-8,'ATTENDANCE IS',Object.assign({'font-size':38,'letter-spacing':8,fill:'#c01010'},CIN));T(fs,0,34,'MANDATORY',Object.assign({'font-size':44,'letter-spacing':10,fill:'#c01010'},CIN));
  P.chK=character(C,CHARLTON_O);P.chK.pose(1040,320,.82);P.chK.warts(1);
})();

/* ================= ON TOP OF IT ALL: the tile counter, a flying button, a cracked lens, a picture-in-picture, the plague count ================= */
(function(){
  const U=$('ui');$('over').insertBefore(U,$('bars'));
  P.cnt=el('g',{opacity:0},U);
  el('rect',{x:960,y:76,width:270,height:110,rx:10,fill:'#000',opacity:.45,filter:'url(#ob10)'},P.cnt);
  el('polygon',{points:hexPts(1010,128,30),fill:'#6a2a5a',stroke:'#f0d070','stroke-width':4},P.cnt);
  P.cntN=el('text',Object.assign({x:1210,y:146,'text-anchor':'end','font-size':62,fill:'#f0d070',style:'filter:drop-shadow(0 2px 6px #000)'},CIN),P.cnt);P.cntN.textContent='997';
  P.cntS=el('text',Object.assign({x:1210,y:176,'text-anchor':'end','font-size':22,fill:'#f0e0c0',style:'filter:drop-shadow(0 2px 4px #000)'},COR),P.cnt);P.cntS.textContent='tiles obtained';
  // a picture-in-picture of the host, narrating
  P.pip=el('g',{opacity:0,transform:'translate(1120,520)'},U);
  el('ellipse',{rx:116,ry:136,fill:'#c89a3a',stroke:LINE,'stroke-width':3},P.pip);el('ellipse',{rx:104,ry:124,fill:'#f0d070'},P.pip);
  const pc=clip('pipC','M-98,0 A98,118 0 1 0 98,0 A98,118 0 1 0 -98,0Z');const pi=el('g',{'clip-path':pc},P.pip);
  el('rect',{x:-120,y:-140,width:240,height:280,fill:grad('pipBg',[[0,'#5a1a20'],[1,'#240608']],true,{x1:0,y1:0,x2:0,y2:1})},pi);
  P.chP=character(pi,CHARLTON_O);P.chP.pose(0,-20,.5);P.chP.warts(1);
  // a gold button, flying at you
  P.btnFly=el('g',{opacity:0},U);el('circle',{r:7,fill:'#d8b04a',stroke:LINE,'stroke-width':2},P.btnFly);el('circle',{cx:-2,cy:-2,r:2.5,fill:'#fff6c0'},P.btnFly);
  [[-2,0],[2,0],[0,-2],[0,2]].forEach(([a,b])=>el('circle',{cx:a*1.2,cy:b*1.2,r:.9,fill:LINE},P.btnFly));
  // the cracked lens
  P.crack=el('g',{opacity:0,stroke:'#fff','stroke-width':2.5,fill:'none','stroke-linecap':'round'},U);
  for(let i=0;i<11;i++){const a=i/11*6.283+hash(i,1,5)*.4;let x=700,y=330,d=`M${x},${y}`;for(let k=0;k<4;k++){const r=40+k*90+hash(i,k,6)*40,b=a+(hash(i,k,8)-.5)*.5;x=700+Math.cos(b)*r;y=330+Math.sin(b)*r;d+=` L${x.toFixed(0)},${y.toFixed(0)}`}el('path',{d},P.crack)}
  [30,70].forEach(r=>el('circle',{cx:700,cy:330,r,'stroke-dasharray':'18 12'},P.crack));
  // the plague count, as the game's ledger shows it
  P.plg=el('g',{opacity:0},U);
  el('rect',{x:44,y:74,width:300,height:104,rx:10,fill:'#000',opacity:.6,filter:'url(#ob10)'},P.plg);
  const sk=el('g',{transform:'translate(92,126) scale(2.3)'},P.plg);el('path',{d:'M-11,2 Q-12,-14 0,-14 Q12,-14 11,2 L7,6 L7,11 L-7,11 L-7,6Z',fill:'#c8ffb0',stroke:LINE,'stroke-width':1.6},sk);el('circle',{cx:-4.5,cy:-3,r:3,fill:LINE},sk);el('circle',{cx:4.5,cy:-3,r:3,fill:LINE},sk);
  P.plgN=el('text',Object.assign({x:134,y:142,'font-size':58,fill:'#c6ffa8',style:'filter:drop-shadow(0 0 10px #1a8a3a) drop-shadow(0 2px 4px #000)'},CIN),P.plg);
  P.plgS=el('text',Object.assign({x:134,y:168,'font-size':21,fill:'#e0f0d0',style:'filter:drop-shadow(0 2px 4px #000)'},COR),P.plg);
})();
