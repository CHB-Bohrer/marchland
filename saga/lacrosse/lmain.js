/* ================= The Naughty League: the script, the camera, the acting, the light, the sound ================= */
const LEN=131;
let playing=false,lastSub='',CUR=0;
const WHO={n:'The Herald',p:'Pudding',k:'The Keybler Elf',s:'Stoofy',j:'Jenn',c:'Cuwucca',t:'Santa'};
const LINES=[ // [start, who, line, clip, length]
 [.9,'n','’Twas the night before Christmas, and all through Marchland, not a creature was stirring.','n1',5.52],
 [6.9,'n','Except for these three.','n2',2.23],
 [25.0,'p','Tonight, we shoot down Santa Claus. With our <i>evil lacrosse sticks!</i>','p1',4.11],
 [29.8,'s','What makes them evil?','s1',1.18],
 [31.5,'k','Mine bit me.','k1',.97],
 [33.8,'p','He’s coming! Places!','p2',1.65],
 [36.6,'t','Ho, ho, ho! Merry Christmas, Marchland!','t1',2.78],
 [41.0,'k','Watch this.','k2',.78],
 [47.5,'c','My snowman!','c1',.95],
 [48.8,'j','Just ignore them, sweetheart.','j1',1.67],
 [51.0,'s','My turn! My turn!','s2',1.06],
 [56.7,'s','I want a redo.','s3',1.11],
 [58.3,'p','There is no redo button!','p3',2.02],
 [61.0,'p','Enough! Bring me… <i>the pudding.</i>','p4',1.97],
 [70.7,'t','Ooh! Is that pudding?','t2',1.54],
 [73.7,'t','Mmm! Thank you, boys!','t3',1.98],
 [76.7,'k','He ate it.','k3',.83],
 [78.4,'p','Everything! Throw <i>everything!</i>','p5',1.75],
 [86.8,'p','Ha! And what is he going to do? He is <i>five!</i>','p6',2.7],
 [90.6,'c','Shut it.','c2',.85],
 [99.9,'n','And so, Santa gave everyone exactly what they deserved.','n3',4.28],
 [104.7,'c','My castle!','c3',.99],
 [109.0,'p','Coal.','p7',.97],
 [110.8,'k','Coal.','k4',.6],
 [112.8,'s','A redo button!','s4',1.01],
 [114.5,'k','Stoofy. Do <i>not</i> lick it.','k5',1.36],
 [122.0,'s','Redo?','s5',.75],
 [123.1,'p','No!','p8',.82]];
const SHOTS=[ // [start, scene, x0,y0,zoom0, x1,y1,zoom1]
 [0,'field',900,-190,.95,560,330,.95],
 [6.6,'field',490,420,1.5,490,412,1.62],
 [9.4,'field',640,360,1,640,360,1],
 [12.8,'field',640,350,.92,640,372,1.04],
 [14,'field',650,430,2.0,655,424,2.15],
 [16.5,'field',470,452,2.15,462,448,2.3],
 [19,'field',302,470,2.35,306,466,2.5],
 [21.5,'field',962,382,2.5,966,388,2.75],
 [24.6,'field',600,410,1.3,630,406,1.42],
 [29.5,'field',345,440,2.1,340,438,2.2],
 [31.2,'field',500,415,2.1,496,410,2.25],
 [33.4,'field',640,350,1.0,680,300,1.0],
 [35.6,'sky',600,430,.98,470,410,1.5],
 [40.6,'field',470,425,2.1,474,420,2.2],
 [42.0,'field',600,360,1.12,680,330,1.05],
 [43.7,'sky',640,400,1.25,690,400,1.35],
 [46.0,'field',990,370,2.35,985,374,2.5],
 [50.8,'field',340,440,1.8,350,440,1.75],
 [52.0,'field',560,400,1.2,580,400,1.2],
 [53.85,'field',930,360,2.4,925,362,2.7],
 [56.4,'field',312,452,2.5,314,450,2.65],
 [58.05,'field',668,415,2.3,668,408,2.5],
 [60.8,'field',650,420,1.7,650,410,1.85],
 [63.1,'field',760,300,2.5,752,292,2.75],
 [65.9,'field',600,350,1.05,620,330,1.02],
 [67.9,'sky',420,480,1.0,440,430,1.25],
 [70.4,'sky',352,392,2.6,350,388,2.95],
 [76.1,'field',480,410,1.55,480,408,1.65],
 [78.2,'field',655,410,2.0,655,404,2.15],
 [80.1,'field',620,350,1.1,650,330,1.1],
 [82.5,'sky',640,380,1.0,640,390,1.05],
 [84.4,'field',965,352,2.4,962,368,2.8],
 [86.6,'field',540,412,1.6,560,408,1.75],
 [89.8,'field',962,366,3.2,962,364,4.4],
 [91.8,'field',945,380,2.3,900,384,2.2],
 [92.55,'field',560,410,1.35,470,420,1.3],
 [95.3,'slope',640,400,.98,640,400,1.0],
 [99.6,'sky',560,400,1.1,640,430,1.0],
 [102.3,'field',985,360,2.1,990,364,2.35],
 [107.0,'drift',640,470,1.05,640,474,1.1],
 [108.7,'drift',905,470,1.7,905,466,1.8],
 [110.5,'drift',620,480,1.8,620,476,1.9],
 [112.4,'drift',350,488,1.75,350,486,1.85],
 [114.3,'drift',490,480,1.45,480,482,1.5],
 [116.0,'drift',350,498,2.1,350,506,2.6],
 [121.1,'drift',640,480,1.0,600,490,1.25]];
const CUTS=[6.6,9.4,12.8,107],T_K=43.3,T_HEAD=46.75,T_S=53.6,T_CUP=54.25,T_LIT=64.0,T_P=67.6,T_CATCH=85.25,T_C=92.28,T_BONK=92.9,T_LICK=117.3,T_SNAP=124.0,GULP=[72.45,72.85,73.2];
const QUAKES=[[14,.3,5],[16.5,.3,5],[19,.3,5],[T_HEAD,.3,4],[T_CUP,.25,4],[T_LIT,.5,6],[T_P,.6,12],[T_BONK,.5,16],[93.9,.35,9],[94.5,.35,8],[95.3,3.9,5]];
const GR=$('grade'),cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.exp(lerp(Math.log(a[2]),Math.log(b[2]),k))];
const smooth=x=>x*x*(3-2*x),show=(e,v)=>{e.style.display=v?'':'none'},op=(e,v)=>e.setAttribute('opacity',v.toFixed(3)),tr=(e,s)=>e.setAttribute('transform',s);
function shotAt(t){let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i+1][0])i++;return [SHOTS[i],seg(t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:LEN)]}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.35)return L;return null}
function mouth(who){const t=CUR,L=lineAt(t);if(!L||L[1]!==who||!L[3]||t<L[0]||t>L[0]+L[4])return 0;const e=ENV[L[3]]||'',i=(t-L[0])*30,a=+e[Math.floor(i)]||0,b=+e[Math.floor(i)+1]||0;return lerp(a,b,i%1)/9}
function act(c,t,who,e,lx,ly,tl,ph,dy){c.blink(((t+(ph||0)*1.7)%3.9)<.13);c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2+(ph||0))*1.6+(dy||0));c.talk(who?mouth(who):0)}
const fallIn=(t,a,d)=>{const u=clamp((t-a)/d,0,1);return u*u*u};

/* ---------- throwing ---------- */
const IDLE=[84,150,10],mixA=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const WIND=[8,118,-74],REL=[70,112,46],THRU=[66,176,118];
function swing(t,rel,w,big){const W=w||1.1;if(t<rel-W||t>rel+1.3)return {st:IDLE,rot:0,sq:0};
  if(t<rel-.16){const k=ease(seg(t,rel-W,rel-W*.4)),h=t>rel-W*.4?Math.sin(t*34)*1.3:0;return {st:mixA(IDLE,WIND,k).map((v,i)=>i===2?v+h:v),rot:-9*k,sq:8*k,legs:[-26-10*k,26+14*k]}}
  if(t<rel+.12){const k=seg(t,rel-.16,rel+.12);return {st:k<.57?mixA(WIND,REL,k/.57):mixA(REL,THRU,(k-.57)/.43),rot:lerp(-9,13,k),sq:lerp(8,2,k),legs:[-36,40]}}
  const k=ease(seg(t,rel+.55,rel+1.3));return {st:mixA(THRU,IDLE,k),rot:13*(1-k),sq:2*(1-k),legs:[lerp(-36,-26,k),lerp(40,26,k)]}}
const VOL={s:[80.45,81.15,81.8,82.4],k:[80.3,80.95,81.6,82.3],p:[80.6,81.3,81.95,82.5]};
function volley(id,t){const v=VOL[id];if(t<80||t>83)return null;let b=v[0];v.forEach(x=>{if(Math.abs(t-x)<Math.abs(t-b))b=x});return swing(clamp(t,b-.3,b+.3),b,.4)}
const TIPS={};   // where each ball leaves its stick, worked out once
/* ---------- the hill ---------- */
function snowmanAt(t){let hx=0,hy=-145,r=0;const d=t-T_HEAD;if(d>0&&t<51){const u=Math.min(d,1.15);hx=u*66;hy=-145-120*u+190*u*u;if(hy>-20)hy=-20;r=u*420;hx=Math.min(hx,74)}else if(t>=51){r=13;hx=3}return [hx,hy,r]}
function cuwTip(){return P.cuw.tip(108)}
function fieldFrame(t){
  // far overhead, the sleigh
  const fs=t>33.4&&t<35.7||t>40&&t<46||t>79.9&&t<84||t>12.7&&t<13;show(P.fSl.g,t>33.4&&t<35.7);if(t>33.4&&t<35.7){tr(P.fSl.g,`translate(${lerp(520,900,seg(t,33.4,35.7))},${20-26*seg(t,33.4,35.7)}) scale(.13)`);P.fSl.run(t)}
  op(P.dark,t<9.4&&t>=6.6?.8:0);const hush=t<6.6;[P.sto,P.key,P.pud].forEach(o=>show(o.g,!hush));Object.values(P.shF).forEach(e=>show(e,!hush));
  // --- Pudding
  let q=volley('p',t)||(t>60?swing(t,T_P,1.7):swing(t,0)),e='smug',lx=0,ly=0,tl=0,dy=0;const pl=lineAt(CUR),sp=pl&&pl[1];
  let P_={x:VX.p,y:FRONT(VX.p)+8,s:VS};
  if(t<6.6){}else if(t<12.8){e='wicked'}else if(t<16.5){e=t>14.9?'wicked':'smug';tl=-3+Math.sin(t*2)*2;q={st:mixA(IDLE,[78,176,4],Math.abs(Math.sin((t-14)*3))*.4)}}
  else if(t<29.5){e=t>27.6?'cackle':'wicked';lx=-5;tl=Math.sin(t*3)*3;if(t>27.2)q={st:mixA(IDLE,[78,70,0],ease(seg(t,27.2,27.6))),h:[-10,60]}}
  else if(t<33.4){e='grump';lx=-9}else if(t<40.6){e='wicked';lx=6;ly=-8;tl=6}else if(t<46){e='smug';lx=4;ly=-9;tl=6}
  else if(t<53.4){e='grump';lx=-9}else if(t<58){e='fear';lx=8;q={st:[84,150,10],sq:46*Math.sin(seg(t,53.45,54.1)*Math.PI)}}
  else if(t<60.8){e='grump';lx=-8;tl=Math.sin(t*14)*2.5}else if(t<63.1){e='wicked';tl=-3}
  else if(t<67.9){e=t>66?'cackle':'wicked';lx=5;ly=-6}else if(t<78.2){e=t>77.7?'grump':'terror';ly=-9;lx=2;tl=4}
  else if(t<84){e='cackle';ly=-7;lx=5;tl=Math.sin(t*20)*3}else if(t<89.8){e='laugh';lx=8;tl=Math.sin(t*13)*4;dy=Math.sin(t*13)*4}
  else if(t<T_BONK){e='smug';lx=9;tl=3}
  if(t>63&&t<T_P+.05){const k=ease(seg(t,63,63.05));q=Object.assign({},q);q.sk=1.45;if(t<T_P-1.7)q.st=[104,128,8+Math.sin(t*3)*3]}else if(t>=T_P+.05&&t<70)q=Object.assign({},q,{sk:1.45});
  if(t>=T_BONK){const d=t-T_BONK;e=d<.7?'terror':'sick';tl=Math.sin(d*26)*18*Math.exp(-d*2.2);const tee=Math.sin(d*9)*8*Math.min(1,d*3)*(1-seg(d,.5,.9)),fl=fallIn(t,93.35,.6);q={st:[84,150,10+tee*2],legs:[-30+tee,30+tee]};P_.rot=tee-fl*84;P_.x-=fl*20}
  P.pud.pose(Object.assign(P_,q));act(P.pud.c,t,'p',e,lx,ly,tl,0,dy);P.pud.stick.blink((t%2.7)<.12);
  // --- the Keybler Elf
  q=volley('k',t)||swing(t,T_K);e='smug';lx=0;ly=0;tl=0;let K_={x:VX.k,y:FRONT(VX.k)+8,s:VS},bend=0,bite=.5+.5*Math.sin(t*2);
  if(t<16.5){lx=6}else if(t<19){e='smug';tl=Math.sin(t*2.4)*4;q={st:[84,150,10],sq:Math.abs(Math.sin((t-16.5)*3))*4}}
  else if(t<31.2){lx=t>29.5?-8:8;if(t>27.6&&t<29.5)e='laugh'}
  else if(t<33.4){const s=seg(t,32.45,32.6)*(1-seg(t,32.85,33.05));e=s>.2?'terror':(t<32.4?'worry':'fear');lx=8;q={st:[84,150,10-s*22]};bend=-52*s+Math.sin(t*5)*4;bite=s>.5?1:.3+.3*Math.sin(t*16);tl=-13*s}
  else if(t<40.6){e='wicked';lx=6;ly=-8;tl=6}else if(t<T_K){e='smug';lx=t<42?0:6;ly=t<42?0:-8}else if(t<46){e='laugh';lx=6;ly=-9;tl=8}
  else if(t<53.4){e='laugh';lx=-8}else if(t<56){e='fear';lx=8;q={sq:40*Math.sin(seg(t,53.4,54)*Math.PI)}}
  else if(t<63){e='smug';lx=-8}else if(t<T_P){e='fear';lx=9;q={rot:-6,st:[84,150,10]}}else if(t<78.2){e=t>76.6?'worry':'terror';ly=-9;lx=3;tl=5}
  else if(t<84){e='wicked';ly=-8;lx=5}else if(t<T_BONK){e='laugh';lx=8;tl=Math.sin(t*12+1)*4}
  if(t>=T_BONK){e=t<93.9?'fear':'terror';lx=9;const f=fallIn(t,93.85,.45);K_.rot=-f*82;K_.x-=f*30;q={}}
  P.key.pose(Object.assign(K_,q));act(P.key.c,t,'k',e,lx,ly,tl,1);P.key.stick.bend(bend);P.key.stick.bite(bite);P.key.stick.blink((t%3.3)<.12);
  // --- Stoofy
  q=volley('s',t)||swing(t,T_S,.5);e='neutral';lx=0;ly=0;tl=0;let S_={x:VX.s,y:FRONT(VX.s)+8,s:VS};
  if(t<19){lx=5;e='smug'}else if(t<21.5){e=t<20.3?'charm':'worry';tl=Math.sin(t*3)*4;const d=ease(seg(t,20.2,20.6));q={st:[84,150,10+d*60+(d>=1?Math.sin(t*16)*4*(1-seg(t,20.6,21.1)):0)]}}
  else if(t<33.4){e=t>27.6&&t<29.5?'laugh':(t>29.5?'worry':'neutral');lx=8;tl=t>29.6&&t<31.2?-8:0}
  else if(t<46){e='charm';lx=7;ly=-8;tl=6}else if(t<T_S){e=t<52.1?'laugh':'wicked';dy=0;if(t<52.1){S_.lift=Math.abs(Math.sin((t-50.8)*9))*16}else{const a=(t-52.1)*13,k=1-seg(t,53.0,53.2);if(k>0)q={st:[lerp(8,40,.5+.5*Math.sin(a)),110,-74+Math.sin(a)*60*k],rot:Math.sin(a)*10*k,legs:[-30,30],kick:[Math.max(0,Math.sin(a))*18*k,Math.max(0,-Math.sin(a))*18*k]}}lx=6;ly=-6}
  else if(t<56){e='fear';lx=9}else if(t<60.8){e=t<58?'worry':'grump';lx=t<58?3:8;ly=t<58?-2:-4;tl=t<58?-6:0}
  else if(t<T_P){e='fear';lx=9;q={rot:-9}}else if(t<78.2){e='terror';ly=-9;lx=4;tl=6}else if(t<84){e='wicked';ly=-8;lx=5}else if(t<T_BONK){e='laugh';lx=8;S_.lift=Math.abs(Math.sin(t*8))*9}
  if(t>=T_BONK){e='terror';lx=9;const f=fallIn(t,94.35,.4);S_.rot=-f*80;S_.x-=f*30;q={}}
  P.sto.pose(Object.assign(S_,q));act(P.sto.c,t,'s',e,lx,ly,tl,2);P.sto.stick.blink((t%2.9)<.12);
  if(t>94.8){const u=seg(t,94.8,95.3),X=-u*u*420,Y=u*u*90;[P.pud,P.key,P.sto].forEach(o=>o.g.setAttribute('transform',`translate(${X},${Y}) `+o.g.getAttribute('transform')))}
  // the flaming pudding, riding in the net of the captain's own stick
  show(P.plum,t>63.05&&t<67.9);if(t>63.05&&t<67.9){let p=P.pud.tip(166),r=0,s=.62;if(t>T_P){const d=t-T_P;if(!TIPS.p){TIPS.p=1}p=[790+d*900,250-d*1300];r=d*300}tr(P.plum,`translate(${p[0]},${p[1]}) rotate(${r}) scale(${s})`);P.plumAt=p}
  // --- in the back: Jenn, Cuwucca, the snowman
  const cup=t<T_CUP||t>103.4;show(P.cup,cup);let hr=[48,172-34*Math.max(0,Math.sin(t*.9))**6],hl=[-46,196],je='neutral',jx=5,jy=5,jt=3;
  if(t<14)je='charm';if(t>21.5&&t<24.6){je='charm';jt=5+Math.sin(t*2)*2}if(t>T_HEAD&&t<50.8){je=t<47.6?'fear':(t<48.7?'worry':'charm');jx=t<48?9:6}
  if(t>53.8&&t<58){je=t<T_CUP?'charm':(t<54.9?'fear':'grump');jx=t<T_CUP?5:(t<55.2?0:-9);jy=t<55.2?6:0;jt=t<55.2?0:-5;if(t>T_CUP)hr=[56,176]}
  if(t>58&&t<84.4){je='disgust';jx=-8;jy=0}if(t>=84.4&&t<99){je=t>85.6?'smug':'fear';jx=t>85.6?6:4;jy=t<85.3?-9:5;hr=[72,212];hl=[-40,180];if(t>90)je='smug'}if(t>=102){je=t>104?'laugh':'charm';jx=6;jy=3;jt=Math.sin(t*3)*3}
  P.jenn.pose({x:JX,y:BY,s:.4,hands:[hl,hr]});tr(P.cup,`translate(${hr[0]},${hr[1]-4})`);act(P.jenn.c,t,'j',je,jx,jy,jt,1.5);
  const cd=t-T_CUP;show(P.cup2,cd>0&&cd<1.6);if(cd>0&&cd<1.6)tr(P.cup2,`translate(${JX+24+cd*70},${Math.min(BY,BY-104-cd*150+cd*cd*250)}) rotate(${Math.min(cd,1.1)*430}) scale(.4)`);
  let ce='charm',cx=-5,cy=0,ct=0,C_={x:CX,y:BY+3,s:.46,f:-1},cq={st:[58,160,12],h:[4,40]};
  if(t<14||t>21.5&&t<24.6){ct=Math.sin(t*2.6)*5;C_.lift=Math.max(0,Math.sin(t*6))*5}
  if(t>T_HEAD&&t<53.8){ce=t<47.4?'fear':'grump';cx=t<48.4?-9:8}if(t>=53.8&&t<58){ce=t<T_CUP?'grump':'fear';cx=t<T_CUP?-8:8;cy=t<T_CUP?0:-3}
  if(t>=58&&t<84.4){ce='grump';cx=8}
  if(t>=84.4&&t<99.2){ce=t<T_CATCH?'worry':(t<86.7?'neutral':'grump');cy=t<T_CATCH?-9:(t<86.7?-4:0);cx=t<86.7?6:8;ct=t<T_CATCH?6:0;const up=ease(seg(t,84.4,84.9)),dn=ease(seg(t,86,86.6));cq={st:mixA(mixA([58,160,12],[70,104,14],up),[62,140,16],dn),h:[4,40],sq:t>T_CATCH?14*Math.exp(-(t-T_CATCH)*6)*Math.cos((t-T_CATCH)*20):0};if(t>89.8){ce='grump';cx=6;ct=-4*seg(t,89.8,91.6)}
    if(t>91.75){const s=swing(t,T_C,.5);cq={st:[s.st[0]*.8,s.st[1]+14,s.st[2]],h:[4,40],rot:s.rot,sq:s.sq,legs:s.legs&&s.legs.map(v=>v*.9)};C_.lift=t>T_C&&t<T_C+.3?Math.sin((t-T_C)/.3*Math.PI)*12:0;ce=t>T_C+.1?'smug':'grump'}}
  if(t>=102){ce=t<104.3?'fear':'laugh';cx=-9;cy=-3;if(t>104.3){C_.lift=Math.abs(Math.sin((t-104.3)*7.5))*20;cq={st:[72,92,18],h:[4,40]}}}
  P.cuw.pose(Object.assign(C_,cq));act(P.cuw.c,t,'c',ce,cx,cy,ct,2.6);
  const sm=snowmanAt(t),xm=t>=102.3;show(P.sm.g,!xm);tr(P.sm.g,`translate(${SX},${BY+6}) scale(.82)`);tr(P.sm.h,`translate(${sm[0]},${sm[1]}) rotate(${sm[2]})`);
  // his castle comes home
  show(P.boxG,xm);const ld=seg(t,102.3,103.3),by=lerp(BY-230,BY+6,ld),opn=t>103.9;show(P.boxC,t<103.45);tr(P.boxG,`translate(${SX+Math.sin(t*3)*8*(1-ld)},${by}) rotate(${Math.sin(t*3)*6*(1-ld)}) scale(${.95+(t>103.5&&!opn?Math.sin(t*50)*.05:0)})`);tr(P.box.lid,opn?`translate(${(t-103.9)*190},${-(t-103.9)*330+(t-103.9)**2*420}) rotate(${(t-103.9)*400})`:'');op(P.box.lid,1-seg(t,104.6,105));
  show(P.castleG,opn);if(opn){const u=t-103.9,s=1-Math.exp(-u*7)*Math.cos(u*17);tr(P.castleG,`translate(${SX+4},${BY+6}) scale(${1.0*s},${1.06*s})`)}if(t>104.4)show(P.boxG,false);
}
/* ---------- the sky ---------- */
const SS=.6;let SLP=[330,470];
function skyFrame(t){const o=-((t*70)%2400);tr(P.far,`translate(${o},0)`);tr(P.cl[0],`translate(${-((t*110)%2400)},0)`);tr(P.cl[1],`translate(${-((t*190+700)%2400)},0)`);tr(P.near,`translate(${-((t*420)%2400)},0)`);
  let x=330,y=470,s=SS;if(t<41)x=lerp(-620,300,ease(seg(t,34.7,38.0)))+Math.max(0,t-36.4)*46;else if(t<46){x=lerp(230,330,seg(t,43.7,46))}else if(t<76.5)x=330;else if(t<85)x=lerp(280,340,seg(t,82.5,84.4));else{x=lerp(120,820,seg(t,99.4,102.6));y=300;s=.46}
  SLP=[x,y,s];const duck=t>43.7&&t<46?Math.sin(seg(t,44.35,45.2)*Math.PI):0;tr(P.sSl.g,`translate(${x},${y}) scale(${s})`);P.sSl.run(t,duck*1.5);
  const S=P.sSl.sa;let e='charm',lx=5,ly=0,tl=Math.sin(t*1.7)*4,h=[[-20,236,0],[96,238,0]];if(t<41){const w=t>36.4&&t<40;if(w)h[1]=[150,40+Math.sin(t*9)*16,Math.sin(t*9)*18];if(CUR>36.6&&CUR<39.4){tl=Math.sin(t*11)*4;e='laugh'}}
  if(t>43.7&&t<46){e='charm';lx=-4}if(t>67.9&&t<70.4){e='charm';lx=5}
  show(P.sPlum,t>67.9&&t<GULP[2]);
  if(t>=68&&t<70.4){const u=seg(t,67.9,70.5),px=lerp(-260,x-30,u),py=lerp(900,y-90,Math.sin(u*Math.PI/2));P.spA=[px,py];tr(P.sPlum,`translate(${px},${py}) rotate(${u*500}) scale(.52)`)}
  if(t>=70.4&&t<76.5){const u=ease(seg(t,70.4,70.85)),b=GULP.filter(g=>t>g).length,up=ease(seg(t,72.0,72.35)),L=[lerp(-330,4,u),lerp(260,lerp(196,112,up),u)];h=[[L[0]<-60?-90:-46,L[0]<-60?190:L[1]+20,30],[L[0]<-60?60:52,L[0]<-60?190:L[1]+20,-30]];e=t<72.1?'laugh':'charm';lx=u<1?-9:0;ly=u<1?0:7;tl=t<72?-5:Math.sin(t*3)*4;
    const near=GULP.some(g=>t>g-.16&&t<g+.05);if(near)e='terror';const k=.62*.62*SS/.6*[1.5,1.15,.75,0][b],X=x+SS*(14+.62*L[0]),Y=y+SS*(-150+.62*L[1]);P.spA=[X,Y];tr(P.sPlum,`translate(${X},${Y}) scale(${Math.max(.01,k)})`);
    if(b===3){h=[[-60,250,0],[40+Math.sin(t*3)*8,236,0]];e='charm';lx=3;ly=2;if(t>73.6&&t<75.8)e='laugh'}}
  S.hands(h);act(S.c,t,'t',e,lx,ly,tl,0);S.g.insertBefore(S.ar,t>70.3&&t<GULP[2]?null:S.c.g);
  P.drops.forEach(({g,i})=>{const d=t-(99.7+i*.36);show(g,t>99&&d>0);if(t>99&&d>0){const X=lerp(120,820,seg(99.7+i*.36,99.4,102.6))-70+Math.sin(t*2+i)*16-d*18,Y=280+Math.min(d,.25)*200+d*120;tr(g,`translate(${X},${Y}) rotate(${Math.sin(t*2.4+i*2)*9}) scale(.62)`)}});
}
/* ---------- the slope ---------- */
function slopeFrame(t){tr($('slope'),'rotate(-15 640 360)');const d=t-95.3,v=d*520+d*d*110,w=(k)=>((v*k+1400)%2400+2400)%2400-1400;tr(P.slB,`translate(${w(.35)},0)`);tr(P.slF,`translate(${w(1)},0)`);
  const s=lerp(.75,1.75,seg(t,95.3,99.2)),h=Math.abs(Math.sin(d*5.2))*34*s,y=552-98*s-h;P.slAt=[640,y,s];tr(P.ball,`translate(640,${y}) scale(${s}) rotate(${-d*330})`);P.bh.forEach((c,i)=>{c.set(i%2?'terror':'cough');c.look(0,Math.sin(t*20+i)*5)})}
/* ---------- the drift ---------- */
function driftFrame(t){const dn=t>120;show(P.dUp,!dn);show(P.dDn,dn);show(P.dHand,dn);P.dg.forEach(o=>show(o.g,!dn));
  if(dn){P.dl.forEach((q,i)=>tr(q,`rotate(${Math.sin(t*(i<2?7:9)+i*2)*13})`));const u=ease(seg(t,121.3,121.8));tr(P.dHand,`translate(350,${lerp(760,470,u)}) rotate(${Math.sin(t*4)*4})`);return}
  const E={p:['sick',0,3,0],k:['sick',0,3,0],s:['sick',0,3,0]};if(t>107.8){E.p[0]='charm';E.p[2]=7;E.k[0]='charm';E.k[2]=7;E.s[0]='charm';E.s[2]=7}
  if(t>108.6){E.p=['disgust',0,CUR>109?0:5,0]}if(t>109.9)E.p=['grump',0,0,0];if(t>110.6)E.k=['disgust',0,t>110.8?0:6,0];if(t>111.6)E.k=['grump',-7,0,0];if(t>112.6)E.s=['laugh',0,t>113.8?8:0,Math.sin(t*9)*4];
  if(t>114){E.k=['fear',-9,2,-5];E.p=['fear',-9,2,-4];E.s=[t<115.9?'charm':'smug',t<115.9?6:0,t<115.9?0:9,0]}if(t>116){E.s=['charm',0,9,Math.sin(t*2)*3]}
  const lick=ease(seg(t,116.3,117.2));for(const k in P.d){const o=P.d[k];tr(o.g,`translate(${o.x},${o.y+(k==='s'?-20+lick*14:0)}) scale(${o.s})`);act(o.c,t,k,E[k][0],E[k][1],E[k][2],E[k][3],k==='p'?0:(k==='k'?1:2))}
  show(P.tongue,t>116.2);tr(P.tongue,`translate(0,0) scale(1 ${1})`);if(t>116.2){const l=lick;P.tongue.setAttribute('d',`M-8,52 Q-11,${62+l*16} 0,${66+l*18} Q11,${62+l*16} 8,52Z`)}
  P.dg.forEach((o,i)=>{const l=seg(t,107.0+i*.12,108.1+i*.12),op_=[108.8,110.6,112.5][i],u=seg(t,op_,op_+.25),d=t-op_;show(o.ch,l<1);tr(o.g,`translate(${o.x+Math.sin(t*2.6+i)*22*(1-l)},${lerp(180,640,l)}) rotate(${Math.sin(t*2.6+i)*7*(1-l)})`);tr(o.lid,d>0?`translate(${d*260},${-d*330+d*d*500}) rotate(${d*420})`:'');show(o.lid,d<.9);
    show(o.inn,d>0);const up=1-Math.exp(-Math.max(0,d)*8)*Math.cos(Math.max(0,d)*14);tr(o.inn,`translate(0,${lerp(-40,i===2?-64:-92,up)})`)});
  tr(P.redo,t>T_LICK-.05?'translate(0,8)':'')}

/* ---------- words on the screen ---------- */
function uiFrame(t,tv,rw){const a=seg(t,9.4,9.5)*(1-seg(t,12.5,12.8));show(P.title,a>0);if(a>0){op(P.title,1-seg(t,12.6,12.8)*0);const k=1-Math.exp(-(t-9.4)*9),z=lerp(2.2,1,k)+.03*seg(t,9.8,12.8);tr(P.tTx,`translate(640 335) scale(${z}) translate(-640 -335)`);op(P.tTx,seg(t,9.4,9.6));op(P.tSub,seg(t,10.4,10.9));P.tSt.forEach((g,i)=>{const s=i?1:-1,u=ease(seg(t,9.75,10.05));tr(g,`translate(${640+s*lerp(900,0,u)},${lerp(100,400,u)}) rotate(${s*lerp(130,56,u)}) scale(1.9)`)})}
  P.tags.forEach(([x,y,g])=>op(g,seg(t,x+.25,x+.6)*(1-seg(t,y-.35,y-.05))));
  show(P.vhs,rw);if(rw)P.vL.forEach((r,i)=>{r.setAttribute('y',((t*(300+i*170)+i*190)%760)-20);r.setAttribute('height',4+i*5);op(r,.12+.2*hash(i,Math.floor(t*20),3))});
  P.black.setAttribute('opacity',t>=T_SNAP?1:0);op(P.end,seg(t,T_SNAP+.7,T_SNAP+1.3)*(1-seg(t,130.1,130.9)));op(P.e2,seg(t,125.9,126.5));op(P.e3,seg(t,127.6,128.0))}

/* ---------- light, snow and rubber, on the canvas ---------- */
const FK=()=>FX.width/1280;
function fxCam(){const k=FK();fx.setTransform(k*CAM.z,0,0,k*CAM.z,k*(640-CAM.cx*CAM.z),k*(360-CAM.cy*CAM.z))}
function fxScreen(){const k=FK();fx.setTransform(k,0,0,k,0,0)}
const PUFFS={};
function puff(x,y,r,a,c){if(a<=.004||r<=0)return;let s=PUFFS[c];if(!s){s=PUFFS[c]=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.35,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);q.fillStyle=g;q.fillRect(0,0,128,128)}fx.globalAlpha=Math.min(1,a);fx.drawImage(s,x-r,y-r,2*r,2*r);fx.globalAlpha=1}
function twinkle(x,y,s,a,c){fx.fillStyle=`rgba(${c||'255,250,220'},${a})`;fx.beginPath();fx.moveTo(x,y-s);fx.lineTo(x+s*.12,y-s*.12);fx.lineTo(x+s,y);fx.lineTo(x+s*.12,y+s*.12);fx.lineTo(x,y+s);fx.lineTo(x-s*.12,y+s*.12);fx.lineTo(x-s,y);fx.lineTo(x-s*.12,y-s*.12);fx.fill()}
function flame(x,y,s,t,i,b){puff(x,y-12*s,70*s,.4+.08*Math.sin(t*11+i),b?'90,140,255':'255,140,50');[['255,90,30',1,.85],['255,170,60',.66,.95],['255,240,180',.34,1]].forEach(([c,k,a],j)=>{const w=11*s*k,h=(38+7*Math.sin(t*12+i*3+j))*s*k,sw=Math.sin(t*7+i*2)*5*s;fx.fillStyle=`rgba(${c},${a})`;fx.beginPath();fx.moveTo(x-w,y);fx.bezierCurveTo(x-w*1.3,y-h*.5,x-w*.2+sw*.4,y-h*.6,x+sw,y-h);fx.bezierCurveTo(x+w*.5+sw*.4,y-h*.5,x+w*1.3,y-h*.5,x+w,y);fx.fill()})}
function pow(t,t0,x,y,s,c){const d=t-t0;if(d<0||d>.45)return;const k=1-d/.45,R=s*(.6+d*2.2);fx.save();fx.translate(x,y);fx.rotate(d*2);[[1.25,'#1b100b'],[1,c||'#ffd84a'],[.55,'#fffbe8']].forEach(([m,f])=>{fx.globalAlpha=Math.min(1,k*2);fx.fillStyle=f;fx.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283,r=R*m*(i%2?.52:1+.25*hash(i,s,1));fx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}fx.closePath();fx.fill()});fx.restore();fx.globalAlpha=1}
function spray(t,t0,x,y,n,s,seed,life){const d=t-t0,Lf=life||1.1;if(d<0||d>Lf)return;for(let i=0;i<n;i++){const a=-Math.PI*hash(i,seed,1),v=(90+hash(i,seed,2)*260)*s,px=x+Math.cos(a)*v*d,py=y+Math.sin(a)*v*d+320*s*d*d;puff(px,py,(4+hash(i,seed,3)*10)*s*(1+d),.95*(1-d/Lf),'246,250,255')}}
function ball(x,y,r,px,py){if(px!=null){fx.lineCap='round';for(let i=8;i>0;i--){const u=i/8;puff(lerp(x,px,u),lerp(y,py,u),r*(2.4-u*1.2),.42*(1-u)+.05,'255,70,40')}}puff(x,y,r*3.4,.5,'255,60,30');fx.fillStyle='#1b100b';fx.beginPath();fx.arc(x,y,r*1.22,0,7);fx.fill();fx.fillStyle='#ff5a3a';fx.beginPath();fx.arc(x,y,r,0,7);fx.fill();fx.fillStyle='#ffd0a0';fx.beginPath();fx.arc(x-r*.3,y-r*.35,r*.36,0,7);fx.fill()}
/* follow a path f(time)->[x,y], with its trail */
function flying(t,a,b,f,r){if(t<a||t>b)return;const p=f(t),q=f(Math.max(a,t-.09));ball(p[0],p[1],r,q[0],q[1])}
function snowfall(t,k,wind){fxScreen();for(let i=0;i<190;i++){const n=i%5===0,z=n?1:.35+hash(i,1,61)*.4,x=(((hash(i,2,61)*1400+t*wind*z+Math.sin(t*.8+i)*22)%1400)+1400)%1400-60,y=((hash(i,3,61)*780+t*(n?105:52)*z)%780)-30;puff(x,y,(n?7:3.8)*(.6+hash(i,4,61)*.7),(n?.6:.8)*k,'250,252,255')}}
function eyes(t){[P.sto,P.key,P.pud].forEach((o,i)=>{const col=['255,150,50','110,240,80','255,60,50'][i];for(const k of [-1,1]){const S=o.tip(108);puff(S[0]+k*7,S[1],16,.9+.1*Math.sin(t*9+i),col);fx.fillStyle=`rgb(${col})`;fx.beginPath();fx.ellipse(S[0]+k*8,S[1],5.4,2.8,k*-.5,0,7);fx.fill();const hy=o.at(0,4);if(((t+i*.7)%2.2)>.14){fx.fillStyle='#fff';fx.beginPath();fx.ellipse(hy[0]+k*15,hy[1],7.5,4.4,k*-.12,0,7);fx.fill();fx.fillStyle='#0a0a14';fx.beginPath();fx.arc(hy[0]+k*15,hy[1],2.6,0,7);fx.fill()}}})}
function fieldFx(t){fxCam();
  [[-339,455],[134,440],[421,455],[562,462]].forEach(([x,y],i)=>{for(let k=0;k<6;k++){const u=(t*.13+k/6+i*.3)%1;puff(x+Math.sin(u*5+i)*10+u*30,y-u*110,6+u*20,.28*Math.sin(u*Math.PI),'200,212,244')}});
  if(t>=6.6&&t<9.4)eyes(t);
  if(t>12.8&&t<33.4)[[P.sto,'255,140,40'],[P.key,'90,220,70'],[P.pud,'255,50,40']].forEach(([o,c])=>{const p=o.tip();puff(p[0],p[1],56,.32+.08*Math.sin(t*4),c)});
  // shot one: the elf's
  if(t>T_K-1.4&&t<T_K){const p=P.key.tip();ball(p[0],p[1],7)}if(!TIPS.k||t<T_K)TIPS.k=[520,330];flying(t,T_K,43.7,u=>[TIPS.k[0]+(u-T_K)*1300,TIPS.k[1]-(u-T_K)*1300],7);
  if(t>T_K&&t<T_K+.3)twinkle(TIPS.k[0],TIPS.k[1],60*(1-(t-T_K)/.3),.9);
  const hx=SX+4,hy=BY+6-.82*145;flying(t,46.3,T_HEAD,u=>[hx-(T_HEAD-u)*120,hy-(T_HEAD-u)*800],6);flying(t,T_HEAD,47.6,u=>{const d=u-T_HEAD;return [hx+d*260,hy-d*60+d*d*300]},6);pow(t,T_HEAD,hx,hy,34);spray(t,T_HEAD,hx,hy,26,.6,2);
  // shot two: Stoofy's, the wrong way
  if(t>50.8&&t<T_S){const p=P.sto.tip();ball(p[0],p[1],7)}const c0=[JX+20,BY-104],s0=[352,398];flying(t,T_S,T_CUP,u=>{const k=(u-T_S)/(T_CUP-T_S);return [lerp(s0[0],c0[0],k),lerp(s0[1],c0[1],k)-Math.sin(k*Math.PI)*40]},7);pow(t,T_CUP,c0[0],c0[1],26,'#d8a060');flying(t,T_CUP,55,u=>{const d=u-T_CUP;return [c0[0]+d*420,c0[1]-d*200+d*d*300]},6);
  {const d=t-T_CUP;if(d>0&&d<1.1)for(let i=0;i<22;i++){const x=c0[0]+(hash(i,1,62)-.3)*150*d,y=c0[1]-(60+hash(i,2,62)*150)*d+330*d*d;fx.fillStyle=`rgba(110,64,30,${1-d*.8})`;fx.beginPath();fx.arc(x,y,1.6+hash(i,3,62)*2.6,0,7);fx.fill()}}
  // the pudding
  if(t>T_LIT&&t<67.9&&P.plumAt){const [x,y]=P.plumAt;if(t<T_LIT+.4)twinkle(x,y-14,90*(1-(t-T_LIT)/.4),1,'255,220,120');const g=Math.min(1,(t-T_LIT)*4);puff(x,y,130,.5*g,'255,110,40');if(t<T_P){[-17,-6,6,17].forEach((o,i)=>flame(x+o,y-10-Math.cos(o/14)*10,1.0*g+.0,t,i));}else for(let i=0;i<14;i++)puff(x-i*13,y+i*19,34-i*2,.6*(1-i/14),i%2?'255,90,30':'255,190,80')}
  if(t>T_P-.02&&t<T_P+.35)twinkle(790,250,120*(1-(t-T_P)/.37),1,'255,200,110');
  // everything
  if(t>80.1&&t<84)for(const id in VOL)VOL[id].forEach((r,i)=>{const o={s:P.sto,k:P.key,p:P.pud}[id],X=VX[id]+44,Y={s:372,k:345,p:305}[id];if(t<r&&t>r-.35){const p=o.tip();ball(p[0],p[1],6.5)}flying(t,r,r+.9,u=>[X+(u-r)*(700+i*130),Y-(u-r)*(900+i*90)],7);if(t>r&&t<r+.2)twinkle(X,Y,44*(1-(t-r)/.2),.9)});
  // and the one that came back
  if(t>84.4&&t<T_C){const p=cuwTip();if(t<T_CATCH){flying(t,84.55,T_CATCH,u=>[p[0]+(T_CATCH-u)*20,p[1]-(T_CATCH-u)*620],5.6)}else ball(p[0],p[1]+1,5.6);if(t>T_CATCH&&t<T_CATCH+.35)twinkle(p[0],p[1],34*(1-(t-T_CATCH)/.35),1)}
  const pH=[VX.p+24,FRONT(VX.p)+8-400*VS-12];flying(t,T_C,T_BONK,u=>{const k=(u-T_C)/(T_BONK-T_C);return [lerp(CX-34,pH[0],k),lerp(BY-98,pH[1],k)-Math.sin(k*Math.PI)*16]},6.4);flying(t,T_BONK,93.8,u=>{const d=u-T_BONK;return [pH[0]+d*150,pH[1]-d*560+d*d*500]},6.4);pow(t,T_BONK,pH[0],pH[1],74,'#ffe04a');
  if(t>T_BONK+.1&&t<94.9){const o=P.pud.at(0,-60);for(let i=0;i<5;i++){const a=t*6+i*1.256;twinkle(o[0]+Math.cos(a)*52,o[1]-6+Math.sin(a)*13,11,.95,'255,226,90')}}
  [[93.95,600],[94.3,420],[94.75,250]].forEach(([a,x],i)=>spray(t,a,x,640,30,1,i+4));if(t>94.8&&t<95.5)spray(t,94.8,240,650,50,1.6,9);
  if(t>89.8&&t<91.8)for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;puff(CX-6-u*22,BY-102-u*8,2+u*9,.35*(1-u),'235,242,255')}
  if(t>103.8&&t<105.2){pow(t,103.88,SX,BY-40,30,'#ffd84a');for(let i=0;i<40;i++){const d=t-103.9,x=SX+(hash(i,1,63)-.5)*260*d,y=BY-60-(120+hash(i,2,63)*170)*d+190*d*d;if(d>0){fx.fillStyle=['#ffd84a','#ff5a4a','#5ab8ff','#8ee08a'][i%4];fx.globalAlpha=1-d*.7;fx.fillRect(x,y,4,3);fx.globalAlpha=1}}}
  snowfall(t,t>=89.8&&t<91.8?1.2:.85,t>=89.8&&t<91.8?-260:-24)}
function skyFx(t){fxCam();const [x,y,s]=SLP;for(let i=0;i<46;i++){const u=(t*.9+hash(i,1,64))%1;const X=x-150*s-u*330,Y=y+30*s+(hash(i,2,64)-.5)*(20+u*70)+Math.sin(t*3+i)*5;twinkle(X,Y,(5+hash(i,3,64)*8)*(1-u),(1-u)*.95,i%3?'255,226,130':'255,255,255')}
  const L=[x+s*(250+3*158+122),y+s*-88];puff(L[0],L[1],40,.35+.15*Math.sin(t*6),'255,190,90');
  const f=u=>{const k=(u-43.7)/2.1;return [lerp(120,1210,k),lerp(860,150,Math.sin(Math.min(1,k*1.25)*Math.PI/2))+Math.max(0,k-.62)**2*1500]};flying(t,43.75,46,f,8);
  if(P.spA&&t>68&&t<70.95){const [a,b]=P.spA;for(let i=0;i<16;i++)puff(a-i*(t<70.4?9:3),b+i*(t<70.4?13:2)-10,(30-i)*(t<70.4?1:.6),.6*(1-i/16)*(1-seg(t,70.6,70.95)),i%2?'255,90,30':'255,200,90');if(t<70.7)[-14,0,14].forEach((o,i)=>flame(a+o,b-12,.8,t,i))}
  GULP.forEach((g,j)=>{const d=t-g;if(d>0&&d<.5)for(let i=0;i<12;i++){fx.fillStyle=i%2?'#5a2e18':'#fff0dc';fx.globalAlpha=1-d*2;fx.beginPath();fx.arc(x+SS*14+(hash(i,j,65)-.5)*170*d,y-62-hash(i,j,66)*40*d+260*d*d,2.2,0,7);fx.fill();fx.globalAlpha=1}});
  if(t>82.5&&t<84.5){for(let i=0;i<9;i++){const a=82.5+i*.11,hit=a+.55,H=[[930,150],[x+s*560,y-90],[x+s*100,y-10],[x+s*730,y-60],[880,240],[x-60,y-30],[1010,210],[x+s*400,y-80],[700,130]][i],o=[hash(i,1,67)*500+60,900];flying(t,a,hit,u=>{const k=(u-a)/.55;return [lerp(o[0],H[0],k),lerp(o[1],H[1],k)]},6.5);flying(t,hit,84.6,u=>{const d=u-hit;return [H[0]+(hash(i,2,67)-.3)*300*d,H[1]-80*d+620*d*d]},6.5);pow(t,hit,H[0],H[1],26);}}
  snowfall(t,.8,-240)}
function slopeFx(t){fxCam();const [x,y,s]=P.slAt,d=t-95.3,a=-15*Math.PI/180,R=(X,Y)=>[640+(X-640)*Math.cos(a)-(Y-360)*Math.sin(a),360+(X-640)*Math.sin(a)+(Y-360)*Math.cos(a)],g=R(x+40*s,552);for(let i=0;i<44;i++){const u=(t*1.9+hash(i,1,68))%1,q=[g[0]+u*(220+hash(i,2,68)*260)*s,g[1]-Math.sin(u*Math.PI)*(40+hash(i,3,68)*120)*s-u*60];puff(q[0],q[1],(10+u*34)*s*.8,.8*(1-u),'246,250,255')}
  snowfall(t,.9,560)}
function driftFx(t){fxCam();if(t<120){[109.0,110.8,112.7].forEach((a,i)=>{const x=[905,620,350][i];if(i<2){const d=t-(a-.15);if(d>0&&d<1.2)for(let k=0;k<8;k++)puff(x+(hash(k,i,69)-.5)*90*(1+d),540-d*60*hash(k,i,70),18+d*40,.4*(1-d/1.2),'30,28,40')}else if(t>112.5)puff(x,545,90,.35+.1*Math.sin(t*5),'255,60,50')})
    ;[0,1,2].forEach(i=>spray(t,108.1+i*.12,[905,620,350][i],640,16,.7,i+20));if(t>T_LICK)twinkle(350,545,80,1,'255,90,70')}else{spray(t,121.35,350,560,24,.8,30);puff(350,470,80,.35,'255,60,50')}
  snowfall(t,.8,-20)}

/* ---------- a frame ---------- */
const SCENES={field:[fieldFrame,fieldFx],sky:[skyFrame,skyFx],slope:[slopeFrame,slopeFx],drift:[driftFrame,driftFx]};
function frame(t){CUR=t;let tv=t,rw=false;if(t>=117.4&&t<119.8){tv=lerp(99.0,91.9,seg(t,117.4,119.8));rw=true}else if(t>=119.8&&t<121.1)tv=91.9+(t-119.8);
  const [S,k]=shotAt(tv),id=S[1];
  let f=t<1.4?1-seg(t,.1,1.4):0;CUTS.forEach(c=>{const q=.3;if(t>=c-.2&&t<c)f=Math.max(f,seg(t,c-.2,c));else if(t>=c&&t<c+q)f=Math.max(f,1-seg(t,c,c+q))});let wf=0;if(!rw&&t<117){wf=t<99.6?seg(t,98.95,99.3):1-seg(t,99.6,100.3);if(t<98.9)wf=0}
  $('fade').setAttribute('opacity',Math.max(f,wf).toFixed(3));$('fade').setAttribute('fill',wf>0?'#eef4ff':'#000');
  let fl=0;[14,16.5,19,T_BONK].forEach(b=>{const d=tv-b;if(!rw&&d>=0&&d<.22)fl=Math.max(fl,.6*(1-d/.22))});if(t>=T_LICK&&t<117.55)fl=1-(t-T_LICK)*4;if(t>=119.8&&t<120)fl=.5;$('flash').setAttribute('opacity',Math.max(0,fl).toFixed(3));
  for(const n in SCENES)show($(n),n===id);
  let c=mix3(S.slice(2,5),S.slice(5,8),S[0]===0?smooth(k):ease(k)),jx=0,jy=0;QUAKES.forEach(([a,d,m])=>{const q=tv-a;if(q>=0&&q<d){const u=(1-q/d*.8)*m;jx+=Math.sin(tv*61)*u;jy+=Math.cos(tv*53)*u}});if(rw)jx+=Math.sin(t*90)*4;
  jx+=Math.sin(t*.61)*3+Math.sin(t*1.37)*1.5;jy+=Math.cos(t*.53)*2.5;setCam(c[0]+jx/c[2],c[1]+jy/c[2],c[2]);
  const g=(t>=61&&t<67.9)?'evil':'night';if(GR.className!==g)GR.className=g;
  SCENES[id][0](tv);uiFrame(t,tv,rw);fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);if(!(t>=9.5&&t<12.6))SCENES[id][1](tv);
  const L=lineAt(t);let sub='';if(L&&t<T_SNAP)sub=`<b class="${L[1]}">${WHO[L[1]].toUpperCase()}</b>${L[2]}`;if(sub!==lastSub){if(sub)$('sub').innerHTML=sub;$('sub').style.opacity=sub?1:0;lastSub=sub}}

/* ---------- sound: one score, one effects track, the voices; all on one clock, so it can also be rendered offline ---------- */
let LIVE=[],loading=null;const CLIPS={},ALL_CLIPS=LINES.map(L=>L[3]).filter(Boolean).concat(['music','amb']);
function loadClips(ctx,store){return Promise.all(ALL_CLIPS.map(id=>fetch('vo/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(buf=>{store[id]=buf}).catch(()=>{})))}
function scheduleAll(ctx,out,t0,clips){const lim=ctx.createDynamicsCompressor();lim.threshold.value=-8;lim.knee.value=6;lim.ratio.value=10;lim.attack.value=.003;lim.release.value=.25;lim.connect(out);
  const src=[],T=x=>t0+x,play=(buf,at,node)=>{if(!buf)return;const s=ctx.createBufferSource();s.buffer=buf;s.connect(node);s.start(at);src.push(s)},gain=v=>{const g=ctx.createGain();g.gain.value=v;g.connect(lim);return g};
  const mg=gain(1),g=mg.gain,HI=.95,LO=.42;g.setValueAtTime(HI,t0);const V=LINES.filter(L=>L[3]);   // the score ducks under the voices
  V.forEach((L,i)=>{const a=T(L[0]-.25),b=T(L[0]+L[4]+.1),pv=V[i-1],nx=V[i+1];if(!(pv&&L[0]-(pv[0]+pv[4])<.9)){g.setValueAtTime(HI,a);g.linearRampToValueAtTime(LO,a+.22)}if(!(nx&&nx[0]-(L[0]+L[4])<.9)){g.setValueAtTime(LO,b);g.linearRampToValueAtTime(HI,b+.4)}});
  play(clips.music,T(0),mg);play(clips.amb,T(0),gain(1.3));const vg=gain(1.25);V.forEach(L=>play(clips[L[3]],T(L[0]),vg));return src}
let aT0=0;
function startSound(){LIVE.forEach(s=>{try{s.stop()}catch(e){}});try{A.lp.disconnect()}catch(e){}try{A.sub.disconnect()}catch(e){}A.wind.gain.value=0;aT0=A.c.currentTime+.08;LIVE=scheduleAll(A.c,A.master,aT0,CLIPS)}
/* the whole soundtrack as a WAV, for exporting the film as a video */
window.renderAudio=async function(){const ctx=new OfflineAudioContext(2,48000*LEN,48000),cl={};await loadClips(ctx,cl);const m=ctx.createGain();m.gain.value=.72;m.connect(ctx.destination);scheduleAll(ctx,m,0,cl);
  const b=await ctx.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,buf=new DataView(new ArrayBuffer(44+n*4)),w=(o,s)=>{for(let i=0;i<s.length;i++)buf.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');buf.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');buf.setUint32(16,16,true);buf.setUint16(20,1,true);buf.setUint16(22,2,true);buf.setUint32(24,48000,true);buf.setUint32(28,192000,true);buf.setUint16(32,4,true);buf.setUint16(34,16,true);w(36,'data');buf.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){buf.setInt16(44+i*4,clamp(L[i],-1,1)*32767,true);buf.setInt16(46+i*4,clamp(R[i],-1,1)*32767,true)}
  const by=new Uint8Array(buf.buffer);let s='';for(let i=0;i<by.length;i+=32768)s+=String.fromCharCode.apply(null,by.subarray(i,i+32768));return btoa(s)};

/* ---------- run ---------- */
let pT0=0;
function clock(){return A&&A.c.state==='running'?A.c.currentTime-aT0:(performance.now()-pT0)/1000}
function loop(){if(!playing)return;const t=Math.max(0,clock());frame(Math.min(t,LEN));if(t<LEN)requestAnimationFrame(loop);else playing=false}
function unlockAudio(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const a=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');a.play().catch(()=>{})}catch(e){}
  if(A){try{const b=A.c.createBuffer(1,1,22050),s=A.c.createBufferSource();s.buffer=b;s.connect(A.c.destination);s.start(0)}catch(e){}}}
function begin(){if(A)startSound();pT0=performance.now()+80;$('start').style.display='none';playing=true;loop()}
function start(){playing=false;if(!A){try{initAudio()}catch(e){A=null}}unlockAudio();if(A&&A.c.state==='suspended')A.c.resume();if(!A){begin();return}
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='STRINGING THE STICKS…';if(!loading)loading=loadClips(A.c,CLIPS);
  Promise.race([loading,new Promise(r=>setTimeout(r,12000))]).then(()=>{p.textContent=was;begin()})}
window.sagaSeek=function(t){playing=false;$('start').style.display='none';$('ctl').style.display='none';$('sub').style.transition='none';frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
if(!matchMedia('(min-width:1000px)').matches){FX.width=1280;FX.height=720}   // phones: a lighter canvas
frame(0);window.sagaReady=true;
