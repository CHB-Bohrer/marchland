/* ================= Pudding vs. Santa: the script, the camera, the acting, the light, the sound ================= */
const LEN=101;
let playing=false,lastSub='',CUR=0;
const WHO={n:'The Herald',p:'Pudding',j:'Jenn',c:'Cuwucca',t:'Santa'};
const LINES=[ // [start, who, line, clip, length]
 [.9,'n','On Christmas Eve, Santa took Jenn and Cuwucca for a ride.','n1',4.24],
 [5.9,'c','Faster!','c1',.82],
 [7.2,'j','Please, <i>not</i> faster.','j1',1.34],
 [9.0,'t','Ho, ho, ho! Faster it is!','t1',2.26],
 [13.0,'n','But on the highest mountain in Marchland, someone was waiting.','n2',4.44],
 [18.7,'p','I asked Santa for toll roads.','p1',2.35],
 [21.9,'p','He brought me <i>socks.</i>','p2',1.8],
 [24.6,'p','So tonight, Santa pays the toll.','p3',2.57],
 [35.3,'j','What was that?','j2',.88],
 [36.7,'c','It’s Pudding!','c2',.89],
 [38.2,'p','Pay the toll!','p5',1.2],
 [46.4,'c','Again! Again!','c3',1.33],
 [48.4,'p','Enough! Time for the <i>big one.</i>','p6',2.04],
 [56.3,'t','We’re going down!','t2',1.19],
 [58.4,'p','Ha, ha, ha! Christmas is <i>mine!</i>','p7',2.34],
 [61.6,'j','Santa, move over.','j3',1.43],
 [63.7,'j','Nobody ruins my son’s Christmas.','j4',2.11],
 [69.6,'c','A lacrosse stick!','c4',1.2],
 [72.0,'p','Why is it coming this way?','p8',1.91],
 [74.6,'p','Wait! Wait! No toll! It’s <i>free!</i>','p9',1.89],
 [77.1,'c','Merry Christmas, Pudding!','c5',1.44],
 [86.1,'p','Socks.','p10',.99],
 [89.0,'p','Oh. They’re warm.','p11',1.59],
 [92.6,'t','Merry Christmas, Marchland!','t4',2.17]];
const SHOTS=[ // [start, scene, x0,y0,zoom0, x1,y1,zoom1]
 [0,'sky',600,350,.95,540,410,1.12],
 [5.4,'sky',276,398,2.7,284,396,2.9],
 [11.35,'sky',520,410,1.15,620,400,1.05],
 [12.6,'peak',720,420,.72,725,360,1.25],
 [17.9,'peak',735,380,1.55,738,350,1.75],
 [21.5,'peak',728,300,2.7,728,296,2.95],
 [24.3,'peak',760,320,1.9,770,300,2.05],
 [27.25,'peak',812,232,3.3,812,226,4.3],
 [28.4,'peak',640,360,1,640,360,1],
 [31.2,'peak',760,270,.86,790,240,.92],
 [33.65,'sky',560,420,1.1,580,410,1.15],
 [34.95,'sky',276,398,2.6,280,396,2.75],
 [37.9,'peak',728,300,2.3,730,292,2.6],
 [39.6,'peak',800,220,.95,830,180,.95],
 [42.2,'sky',560,380,1,590,360,1],
 [46.0,'sky',276,398,2.7,280,396,2.85],
 [48.1,'peak',730,310,2.1,735,300,2.3],
 [50.7,'peak',800,260,1.7,830,230,1.9],
 [52.4,'peak',780,280,1.05,800,250,1.0],
 [54.1,'sky',540,470,1.05,520,430,1.25],
 [55.5,'sky',560,430,1.0,560,430,.98],
 [58.0,'peak',740,300,1.6,738,300,1.9],
 [61.2,'sky',276,398,2.6,284,396,2.8],
 [66.1,'sky',560,430,1.0,580,380,1.05],
 [68.1,'sky',236,404,3.2,232,402,3.6],
 [71.3,'peak',716,310,2.2,712,306,2.4],
 [74.2,'peak',560,270,1.0,580,290,1.08],
 [76.9,'sky',236,400,3.1,230,398,3.7],
 [79.4,'peak',480,270,1.1,640,300,1.3],
 [80.1,'peak',715,310,1.8,715,360,1.6],
 [82.3,'drift',660,450,1.15,680,460,1.25],
 [85.0,'drift',712,532,1.8,712,530,1.95],
 [88.2,'drift',690,506,2.1,688,502,2.35],
 [91.6,'sky',930,200,1.7,930,250,1.15]];
const CUTS=[12.6,28.4,31.2,91.6],T_BOLT=17.9,T1=33.4,VOL=[39.95,40.55,41.15,41.75],T2=53.8,T_LIT=51.2,T_HIT=55.5,T_OPEN=69.0,T3=79.1,T_BONK=80.1;
const QUAKES=[[T_BOLT,.6,9],[27.3,1.0,7],[28.4,.3,6],[T_LIT,.5,7],[T2,.5,12],[T_HIT,.9,20],[T_BONK,.6,18],[81.2,1.1,14],[84.35,.25,5]];
const GR=$('grade'),cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.exp(lerp(Math.log(a[2]),Math.log(b[2]),k))];
const smooth=x=>x*x*(3-2*x),show=(e,v)=>{e.style.display=v?'':'none'},op=(e,v)=>e.setAttribute('opacity',v.toFixed(3)),tr=(e,s)=>e.setAttribute('transform',s);
function shotAt(t){let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i+1][0])i++;return [SHOTS[i],seg(t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:LEN)]}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.35)return L;return null}
function mouth(who){const t=CUR,L=lineAt(t);if(!L||L[1]!==who||!L[3]||t<L[0]||t>L[0]+L[4])return 0;const e=ENV[L[3]]||'',i=(t-L[0])*30,a=+e[Math.floor(i)]||0,b=+e[Math.floor(i)+1]||0;return lerp(a,b,i%1)/9}
function act(c,t,who,e,lx,ly,tl,ph,dy){c.blink(((t+(ph||0)*1.7)%3.9)<.13);c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2+(ph||0))*1.6+(dy||0));c.talk(who?mouth(who):0)}

/* ---------- throwing ---------- */
const IDLE=[84,150,10],mixA=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const WIND=[8,118,-74],REL=[70,112,46],THRU=[66,176,118];
function swing(t,rel,w,big){const W=w||1.1;if(t<rel-W||t>rel+1.3)return {st:IDLE,rot:0,sq:0};
  if(t<rel-.16){const k=ease(seg(t,rel-W,rel-W*.4)),h=t>rel-W*.4?Math.sin(t*34)*1.3:0;return {st:mixA(IDLE,WIND,k).map((v,i)=>i===2?v+h:v),rot:-9*k,sq:8*k,legs:[-26-10*k,26+14*k]}}
  if(t<rel+.12){const k=seg(t,rel-.16,rel+.12);return {st:k<.57?mixA(WIND,REL,k/.57):mixA(REL,THRU,(k-.57)/.43),rot:lerp(-9,13,k),sq:lerp(8,2,k),legs:[-36,40]}}
  const k=ease(seg(t,rel+.55,rel+1.3));return {st:mixA(THRU,IDLE,k),rot:13*(1-k),sq:2*(1-k),legs:[lerp(-36,-26,k),lerp(40,26,k)]}}
/* ---------- the sleigh and the three in it ---------- */
const SK={x:330,y:470,s:.6,r:0},SW=(lx,ly)=>{const a=SK.r*Math.PI/180,X=lx*SK.s,Y=ly*SK.s;return [SK.x+X*Math.cos(a)-Y*Math.sin(a),SK.y+X*Math.sin(a)+Y*Math.cos(a)]};
const put=(s,r,lx,ly,wx,wy)=>{const a=r*Math.PI/180;SK.s=s;SK.r=r;SK.x=wx-(lx*Math.cos(a)-ly*Math.sin(a))*s;SK.y=wy-(lx*Math.sin(a)+ly*Math.cos(a))*s};
const bump=(t,a,b)=>Math.sin(seg(t,a,b)*Math.PI);
function ride(o,t){
  const sw=t>=66.1&&t<91.6,fall=t>T_HIT&&t<66.1,L=lineAt(CUR),sp=L&&L[1];
  // Santa
  const S=o.sa;let e='charm',lx=4,ly=0,tl=Math.sin(t*1.7)*3,h=[[-10,232,0],[104,232,0]],wx=sw?SEAT[1]:SEAT[0],dy=0;
  if(t>9&&t<11.35){e='laugh';tl=Math.sin(t*11)*4;dy=Math.abs(Math.sin(t*11))*5}
  if(t>33.6&&t<38){e=t<36.4?'worry':'fear';lx=t<34.4?0:t<36.4?-8:-6;ly=t<34.5?5:-4}
  if(t>42.2&&t<48){e=t<46?'fear':'worry';h=t<46?[[-104,40,-10],[120,40,10]]:h}
  if(t>54&&t<=T_HIT){e='fear';ly=6}
  if(fall){e='terror';lx=t>61.2?-6:3;h=[[-116,44+Math.sin(t*21)*14,-16],[128,40+Math.cos(t*19)*14,16]];tl=Math.sin(t*15)*5;if(t>65.0)h=[[-60,232,0],[60,232,0]]}
  if(sw){e=t<71.3?'worry':'fear';h=[[-104,200,0],[96,205,0]];lx=6;tl=-3}
  if(t>=91.6){e='laugh';h=[[-10,232,0],[150,40+Math.sin(t*9)*16,Math.sin(t*9)*18]]}
  S.g.setAttribute('transform',`translate(${wx},${-150-dy}) scale(.62)`);S.hands(h);act(S.c,t,'t',e,lx,ly,tl,0);
  // Jenn
  let je='charm',jx=4,jy=0,jt=2,J={x:sw?SEAT[0]:SEAT[1],y:62,s:.5,hands:[[-46,214],[46,214]]};
  if(t>5.4&&t<7.1){je='worry';jx=-9;jy=2}if(t>=7.1&&t<9){je='grump';jx=t>8.4?8:-3;jt=-3}if(t>=9&&t<12.6){je=t<10.2?'worry':'terror';jx=8;if(t>10.4)J.hands=[[-70,150],[74,150]]}
  if(t>33.6&&t<38){je=t<34.35?'charm':t<36.7?'worry':'grump';jx=t<36.5?6:-9;jy=t<34.35?0:-5;J.lift=bump(t,34.3,34.6)*14}
  if(t>42.2&&t<48){je=t<45.8?'terror':'sick';J.hands=t<45.8?[[-96,30],[96,30]]:J.hands;jt=t<45.8?Math.sin(t*14)*5:Math.sin(t*2.4)*13;jx=0}
  if(t>54&&t<=T_HIT){je='fear';jy=6}
  if(fall){je=t<61.2?'terror':t<63.4?'grump':'wicked';jx=t<61.2?2:9;jt=t<61.2?Math.sin(t*15)*5:-2;J.hands=t<61.2?[[-92,40],[92,44]]:[[-46,206],[lerp(46,104,ease(seg(t,61.5,62))),lerp(214,150,ease(seg(t,61.5,62)))]];if(t>63.4&&t<65){je='grump';jx=lerp(9,0,seg(t,63.4,63.7));jt=3}else if(t>=65)je='wicked'}
  if(sw){je=t<68.1?'wicked':t<71.3?'charm':'wicked';jx=t>68.1&&t<71.3?-8:7;const a=Math.sin(t*8)*6;J.hands=[[62,146+a],[112,134-a]];jt=4}
  if(t>=91.6)je='laugh';
  o.jenn.pose(J);act(o.jenn.c,t,'j',je,jx,jy,jt,1.5);
  // Cuwucca
  let ce='charm',cx=5,cy=0,ct=Math.sin(t*2.6)*4,C={x:SEAT[2],y:14,s:.6,hands:[[-46,176],[50,176]]};const got=t>=T_OPEN&&t<91.6;
  if(t<12.6){const up=t>5.7&&t<7||t>9.4;if(up){ce='laugh';C.hands=[[-84,24+Math.sin(t*17)*12],[84,24-Math.sin(t*17)*12]];C.lift=Math.abs(Math.sin(t*9))*12}else if(t>7.1&&t<9){ce='grump';cx=9}}
  if(t>33.6&&t<38){ce=t<34.35?'charm':t<36.4?'neutral':'fear';cx=t<36?7:3;cy=t<34.35?0:-6;if(t>36.4){cy=8;C.hands=[[-46,176],[92,168]]}C.lift=bump(t,34.35,34.65)*14}
  if(t>42.2&&t<48.1){ce='laugh';C.hands=[[-84,20+Math.sin(t*15)*12],[84,20-Math.sin(t*15)*12]];if(t>46)C.lift=Math.abs(Math.sin(t*8))*14}
  if(t>54&&t<=T_HIT){ce='fear';cy=7}
  if(fall){ce=t<63.6?'fear':'charm';cx=t>61.2?9:3;C.hands=[[-50,150],[58,150]];ct=Math.sin(t*12)*3}
  if(sw&&!got){ce=t<68.1?'charm':'smug';cx=t<68.1?6:4;cy=t<68.1?0:9;if(t>68.1)C.hands=[[-6,204],[86,200]]}
  if(got){C.hands=null;C.st=[-66,120,-12];C.h=[4,44];if(t<71.3){const u=1-Math.exp(-(t-T_OPEN)*7)*Math.cos((t-T_OPEN)*15);C.st=[-66,lerp(230,104,u),-12+Math.sin(t*5)*5];ce='laugh';cx=5;cy=-6;C.lift=Math.abs(Math.sin((t-T_OPEN)*7))*10}
    else{const s=swing(t,T3,1.05);C.st=t<T3-.16?mixA([-66,112,-12],[2,122,-74],ease(seg(t,T3-1.05,T3-.45))):[s.st[0]*.8,s.st[1]+4,s.st[2]];C.sq=s.sq;ce=t<78.7?'smug':'wicked';cx=8;cy=3;if(t>T3)ce='laugh'}}
  if(t>=91.6){ce='laugh';C.hands=[[-84,20+Math.sin(t*9)*12],[84,20-Math.sin(t*9)*12]]}
  show(o.cuw.stG,got);o.cuw.pose(C);act(o.cuw.c,t,'c',ce,cx,cy,ct,2.6);
  const bx=o.cuw.box,on=t>=68.1&&t<71.3;show(bx,on);if(on){tr(bx,`translate(${SEAT[2]+26+(t>68.6&&t<T_OPEN?Math.sin(t*50)*2:0)},-40) scale(1.05)`);const d=t-T_OPEN;tr(o.cuw.lid,d>0?`translate(${-d*150},${-d*260+d*d*430}) rotate(${-d*400})`:'')}
}
function skyFrame(t){
  let x=330,y=470,s=.6,r=0,gy=0,wild=0,sp=1;
  if(t<5.4)x=lerp(-250,330,1-(1-seg(t,0,5.4))**1.7);
  else if(t<11.35){}
  else if(t<12.6){const u=seg(t,11.35,12.6);x=330+u*u*1500-60*Math.sin(u*3.14);r=-4*Math.sin(u*3.14);wild=.4;sp=3}
  else if(t<34.95){y=470+(-20)*bump(t,34.2,34.9);r=-3*bump(t,34.2,34.9)}
  else if(t<38){}
  else if(t<46){const cxx=600,cyy=330,R=150;s=.4;if(t<43.3){const u=seg(t,42.2,43.3);x=lerp(120,cxx,u);y=cyy+R+Math.sin(u*9)*26*(1-u);r=Math.cos(u*9)*5*(1-u)}else if(t<45.7){const u=seg(t,43.3,45.7),a=(u*u*(3-2*u)*.5+u*.5)*6.2832;x=cxx+Math.sin(a)*R;y=cyy+Math.cos(a)*R;r=-a*57.2958}else{x=cxx+(t-45.7)*700;y=cyy+R}wild=.5}
  else if(t<48.1){wild=.3}
  else if(t<=T_HIT){x=330;y=440}
  else if(t<61.2){const u=seg(t,T_HIT,58.2);x=330+u*60;y=440-40*Math.sin(Math.min(1,u*2)*3.14)+u*70;r=lerp(0,17,ease(Math.min(1,u*1.6)))+Math.sin(t*9)*2;gy=-u*300;wild=1}
  else if(t<66.1){wild=.8;gy=-330-seg(t,61.2,66.1)*120;put(.6,13+Math.sin(t*8)*1.6,-90,-130,276,392);x=SK.x;y=SK.y;r=SK.r}
  else if(t<68.1){const u=ease(seg(t,66.1,67.7));x=330+u*60;y=lerp(560,400,u);r=lerp(17,-13,Math.sin(u*2.4)/.68*.7+.0);gy=lerp(-460,-60,u);wild=.3}
  else if(t<71.3){}
  else if(t<79.4){wild=.4;gy=-220;put(.6,12+Math.sin(t*5)*1.4,-150,-130,240,392);x=SK.x;y=SK.y;r=SK.r;sp=2.4}
  else{const u=seg(t,91.6,99.5);s=.24;x=lerp(560,1180,u);y=lerp(270,205,u);r=-6}
  Object.assign(SK,{x,y,s,r});const w=v=>-((t*v*sp)%2400);tr(P.far,`translate(${w(80)},${gy})`);tr(P.cl[0],`translate(${w(120)},${gy*.6})`);tr(P.cl[1],`translate(${-((t*210*sp+700)%2400)},${gy*1.2})`);tr(P.near,`translate(${w(460)},${gy*1.6})`);
  tr(P.sSl.g,`translate(${x},${y}) rotate(${r}) scale(${s})`);P.sSl.run(t,wild);ride(P.sSl,t);
  // the flaming pudding, on its way up
  show(P.sPlum,t>54.1&&t<T_HIT);if(t>54.1&&t<T_HIT){const u=seg(t,54.1,T_HIT),px=lerp(-140,x-10,u),py=lerp(1040,y+10,Math.sin(u*1.5708));P.spA=[px,py];tr(P.sPlum,`translate(${px},${py}) rotate(${u*600}) scale(.8)`)}
}
/* ---------- the mountain ---------- */
const R0=[873,242],RB=[930,196],HEAD=[PX,PY-400*PS];
function dive(t){const u=seg(t,73.2,79.6);return [lerp(10,150,u),lerp(22,125,u*u*.4+u*.6),lerp(.13,.36,u*u*.5+u*.5),14]}
function peakFrame(t){
  const f=P.fSl;let on=true,q0=[0,0,.1,0];
  if(t>31.2&&t<33.7)q0=[lerp(560,980,seg(t,31.2,33.7)),0,.13,-2];else if(t>39.6&&t<42.3)q0=[lerp(820,1150,seg(t,39.6,42.3)),-20+Math.sin(t*5)*34,.13,Math.cos(t*5)*9];else if(t>52.4&&t<54.1)q0=[lerp(950,1080,seg(t,52.4,54.1)),30,.12,0];
  else if(t>58&&t<61.2)q0=[lerp(960,1010,seg(t,58,61)),lerp(60,300,seg(t,58,61)),.09,22];else if(t>=73&&t<79.4)q0=dive(t);else if(t>=79.4&&t<80.6){const u=seg(t,79.6,80.6);q0=[145+(t-79.4)*420,118-u*u*420,.36,lerp(14,-26,ease(u))]}else on=false;
  show(f.g,on);if(on){tr(f.g,`translate(${q0[0]},${q0[1]}) rotate(${q0[3]}) scale(${q0[2]})`);f.run(t,t>58&&t<61.2?1:.2);ride(f,t);Object.assign(SK,{x:q0[0],y:q0[1],s:q0[2],r:q0[3]})}
  op(P.dark,t<T_BOLT?lerp(.86,.7,seg(t,12.6,T_BOLT)):0);
  const wob=t>T_BONK?Math.sin((t-T_BONK)*20)*14*Math.exp(-(t-T_BONK)*2.5):0;tr(P.sign,`translate(505,${566}) rotate(${wob-3})`);
  // Pudding
  let e='wicked',lx=0,ly=0,tl=0,dy=0,q={},B={x:PX,y:PY,s:PS},bite=0,gust=.15+.1*Math.sin(t*1.3);
  if(t<T_BOLT){lx=4;ly=-5}
  else if(t<21.5){e=t<18.7?'smug':'grump';lx=t<20?0:5;ly=t<20?0:-4;tl=Math.sin(t*2)*2;gust=.5}
  else if(t<24.3){e=t<22.8?'grump':t<23.9?'disgust':'grump';tl=-4;lx=t<22.8?0:-3;ly=t<22.8?0:4}
  else if(t<28.4){e=t<27.2?'wicked':'cackle';lx=3;ly=-3;const u=ease(seg(t,24.3,25));q={st:mixA([84,150,10],[96,112,10],u)};bite=t>27.25?.5+.5*Math.sin(t*22):.2+.2*Math.sin(t*4);if(t>27.25)q.sk=1.2;gust=.6}
  else if(t<33.7){q=swing(t,T1,1.7);lx=6;ly=-7;e=t>T1?'cackle':'wicked'}
  else if(t<39.6){e=t<39.4?'cackle':'wicked';tl=Math.sin(t*14)*3;q={st:mixA([84,150,10],[84,96,4+Math.sin(t*9)*8],seg(t,37.9,38.2))};gust=.6}
  else if(t<42.3){let b=VOL[0];VOL.forEach(v=>{if(Math.abs(t-v)<Math.abs(t-b))b=v});q=swing(clamp(t,b-.29,b+.3),b,.4);e='cackle';lx=6;ly=-7}
  else if(t<50.7){e=t<50.4?'grump':'wicked';tl=Math.sin(t*16)*2.4;q={st:[84,150,10+Math.sin(t*16)*2]}}
  else if(t<54.1){const w=T2-1.7;q=t<w?{st:mixA([84,150,10],[104,124,12+Math.sin(t*3)*3],ease(seg(t,50.7,51.1)))}:swing(t,T2,1.7);q.sk=lerp(1,1.4,ease(seg(t,50.8,51.2)));e=t>52?'cackle':'wicked';lx=6;ly=-6;bite=t<T_LIT?.6+.4*Math.sin(t*20):0;gust=.7}
  else if(t<61.2){e='laugh';ly=-3;tl=Math.sin(t*11)*5;dy=Math.abs(Math.sin(t*11))*5;q={st:[84,128,8+Math.sin(t*11)*7]};gust=.5}
  else if(t<T_BONK){B.f=-1;e=t<71.9?'smug':t<74.2?'worry':'terror';lx=8;ly=-7;gust=.4;if(t>74.4){q={st:[96,128,24+Math.sin(t*24)*4],rot:4,legs:[-34,30]};tl=Math.sin(t*26)*3}if(t>79.4)lx=9}
  else{B.f=-1;const d=t-T_BONK;e=d<.8?'terror':'sick';tl=Math.sin(d*24)*18*Math.exp(-d*2);const te=Math.sin(d*9)*9*Math.min(1,d*3),fl=Math.pow(seg(t,81.0,81.55),2);q={st:[84,150,10+te*2],legs:[-30+te,30+te]};B.rot=te*(1-fl)+fl*82;B.x+=fl*40;B.y+=fl*30;gust=.2}
  P.pud.pose(Object.assign(B,q));act(P.pud.c,t,'p',e,lx,ly,tl,0,dy);P.pud.stick.blink((t%2.7)<.12);P.pud.stick.bite(Math.max(0,bite));P.cape(t,gust);
  show(P.plum,t>T_LIT-.15&&t<54.1);if(t>T_LIT-.15&&t<54.1){let p=P.pud.tip(166),r=0;const g=1-Math.exp(-Math.max(0,t-T_LIT+.15)*9);if(t>T2){const d=t-T2;p=[RB[0]+d*620,RB[1]-d*1150];r=d*300}tr(P.plum,`translate(${p[0]},${p[1]}) rotate(${r}) scale(${.86*g})`);P.plumAt=p}
}
/* ---------- the drift ---------- */
function driftFrame(t){
  let e='sick',lx=0,ly=0,tl=Math.sin(t*2)*4;if(t>83){e='worry';lx=8;ly=lerp(-9,6,seg(t,83.0,84.4));tl=0}if(t>85){e=t<85.5?'fear':t<86?'neutral':t<88.2?'grump':'worry';lx=t<86.1?9:t<87.2?0:9;ly=t<86.1?5:t<87.2?0:5;if(t>=87&&t<88.2)tl=-4}
  const hug=ease(seg(t,88.3,88.9));if(hug>0){e=t<88.9?'worry':'charm';lx=4;ly=3;tl=9*hug+Math.sin(t*1.6)*2}
  tr(P.dp.g,`translate(640,474) scale(1.28)`);act(P.dp.c,t,'p',e,lx,ly,tl,0);if(t>89.9)P.dp.c.blink(true);P.dSt.blink(Math.sin(t*3)>.3);
  const l=seg(t,82.6,84.4),op_=85,d=t-op_;show(P.dg.g,t<87.9);show(P.dg.ch,l<1);tr(P.dg.g,`translate(${812+Math.sin(t*2.6)*26*(1-l)},${lerp(130,668,l*l*.35+l*.65)}) rotate(${Math.sin(t*2.6)*8*(1-l)})`);tr(P.dg.lid,d>0?`translate(${d*300},${-d*360+d*d*560}) rotate(${d*420})`:'');show(P.dg.lid,d<.9);op(P.dg.g,1-seg(t,87.6,87.9));
  show(P.dSock,d>0);const up=1-Math.exp(-Math.max(0,d)*7)*Math.cos(Math.max(0,d)*13);tr(P.dSock,`translate(${lerp(812,756,hug)},${lerp(lerp(650,566,up),516,hug)}) rotate(${lerp(Math.sin(t*2)*3,14,hug)}) scale(${lerp(.95,1.0,hug)})`)}

/* ---------- words on the screen ---------- */
function uiFrame(t){const on=t>=28.4&&t<31.2;show(P.title,on);if(on)P.tW.forEach((g,i)=>{const a=28.45+i*.42,k=1-Math.exp(-Math.max(0,t-a)*11),z=lerp(2.4,1,k)+.025*seg(t,29,31.2);op(g,seg(t,a,a+.08));tr(g,`translate(640 360) scale(${z}) translate(-640 -360)`)});if(on)tr(P.tSt,`translate(640,420) rotate(${lerp(-60,38,ease(seg(t,28.4,29.2)))}) scale(2.5)`),op(P.tSt,.55);
  op(P.tag,seg(t,18.1,18.4)*(1-seg(t,21.1,21.4)));op(P.end,seg(t,95.2,96)*(1-seg(t,100,100.8)));op(P.e2,seg(t,96.6,97.2))}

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
function wind(t,k,ang){fxScreen();fx.save();fx.translate(640,360);fx.rotate(ang*Math.PI/180);for(let i=0;i<34;i++){const y=(hash(i,1,71)-.5)*900,L=120+hash(i,2,71)*300,x=1000-((t*(1500+hash(i,3,71)*1300)+hash(i,4,71)*2400)%2400);const g=fx.createLinearGradient(x,0,x+L,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.3,`rgba(235,242,255,${.34*k})`);g.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=g;fx.fillRect(x,y,L,1.5+hash(i,5,71)*2)}fx.restore()}
function smoke(n,x,y,t,sc,dx,dy){for(let i=0;i<n;i++){const u=(t*1.1+i/n)%1;puff(x+dx*u+Math.sin(i*3+t*4)*12*u*sc,y+dy*u,(16+u*62)*sc,.5*(1-u),i%3?'46,42,58':'92,86,104');if(u<.22)puff(x+dx*u,y+dy*u,20*sc,.8*(1-u*4),'255,130,50')}}
function blast(t,t0,x,y,s){const d=t-t0;if(d<0||d>1.3)return;const k=1-d/1.3;puff(x,y,(120+d*420)*s,.9*k,'255,150,60');puff(x,y,(70+d*200)*s,k,'255,245,200');pow(t,t0,x,y,95*s,'#ffb03a');for(let i=0;i<34;i++){const a=hash(i,1,72)*6.283,v=(140+hash(i,2,72)*420)*s,X=x+Math.cos(a)*v*d,Y=y+Math.sin(a)*v*d+260*s*d*d;fx.globalAlpha=k;fx.fillStyle=['#ffd84a','#ff6a3a','#5a2e18','#fff0dc'][i%4];fx.beginPath();fx.arc(X,Y,(2+hash(i,3,72)*6)*s,0,7);fx.fill()}fx.globalAlpha=1}
function bolt(t,t0,x0,y0,x1,y1,seed){const d=t-t0;if(d<0||d>.42)return;const a=d<.08?1:(Math.sin(d*70)>0?.9:.3)*(1-d/.42);const P0=[];for(let i=0;i<=11;i++){const u=i/11;P0.push([lerp(x0,x1,u)+(i&&i<11?(hash(i,seed,1)-.5)*90:0),lerp(y0,y1,u)])}[[16,`rgba(150,120,255,${a*.4})`],[6,`rgba(210,200,255,${a})`],[2.6,`rgba(255,255,255,${a})`]].forEach(([w,c])=>{fx.strokeStyle=c;fx.lineWidth=w;fx.lineJoin='round';fx.beginPath();P0.forEach(([x,y],i)=>fx[i?'lineTo':'moveTo'](x,y));fx.stroke();[3,6,8].forEach((j,k)=>{fx.lineWidth=w*.5;fx.beginPath();fx.moveTo(...P0[j]);fx.lineTo(P0[j][0]+(k%2?-70:80),P0[j][1]+60);fx.lineTo(P0[j][0]+(k%2?-90:130),P0[j][1]+130);fx.stroke()})})}
function sparks(t,x,y){const s=SK.s;for(let i=0;i<40;i++){const u=(t*.9+hash(i,1,64))%1,p=SW(-300-u*330,30+(hash(i,2,64)-.5)*(30+u*110));twinkle(p[0],p[1],(8+hash(i,3,64)*13)*s*1.0*(1-u),(1-u)*.95,i%3?'255,226,130':'255,255,255')}}
function skyFx(t){fxCam();if(t<54||t>66)sparks(t);
  if(t>33.65&&t<34.95){const f=u=>{const k=(u-33.8)/.95;return [lerp(120,900,k),lerp(960,-60,k)]};flying(t,33.8,34.9,f,13)}
  if(t>42.2&&t<46){for(let i=0;i<9;i++){const a=42.25+i*.36,x0=hash(i,1,67)*900+60;flying(t,a,a+.95,u=>{const k=(u-a)/.95;return [x0+k*260,900-k*1150]},9)}}
  if(P.spA&&t>54.1&&t<T_HIT){const [a,b]=P.spA;for(let i=0;i<20;i++)puff(a-i*12,b+i*22,(50-i*2),.65*(1-i/20),i%2?'255,90,30':'255,200,90');[-20,0,20].forEach((o,i)=>flame(a+o,b-20,1.25,t,i))}
  if(t>=T_HIT&&t<66.1){const p=SW(-10,40);if(t<57)blast(t,T_HIT,SW(0,20)[0],SW(0,20)[1],1.15);smoke(t<61.2?16:14,...SW(-120,30),t,t<61.2?1.1:.75,-300,-150);if(t>56)wind(t,.8,t<61.2?17:13)}
  if(t>66.1&&t<68.1){fxCam();smoke(10,...SW(-120,30),t,.8*(1-seg(t,66.4,67.8)),-300,60);sparks(t)}
  if(t>T_OPEN&&t<71.3){fxCam();const p=SW(SEAT[2]+26,-90);if(t<T_OPEN+.4)twinkle(p[0],p[1],90*(1-(t-T_OPEN)/.4),1);for(let i=0;i<26;i++){const d=t-T_OPEN,x=p[0]+(hash(i,1,63)-.5)*170*d,y=p[1]-(60+hash(i,2,63)*110)*d+120*d*d;if(d<1.3){fx.fillStyle=['#ffd84a','#ff5a4a','#5ab8ff','#8ee08a'][i%4];fx.globalAlpha=1-d*.75;fx.fillRect(x,y,3.4,2.4);fx.globalAlpha=1}}}
  if(t>76.9&&t<79.4){wind(t,1,12);fxCam();if(t<T3){const o=P.sSl.cuw,a=o.tip(108),q=SW(...a),g=.6+.4*Math.sin(t*11);puff(q[0],q[1],38,.7*g,'255,190,90');fx.fillStyle='#fff';fx.beginPath();fx.arc(q[0],q[1],5.4,0,7);fx.fill();fx.strokeStyle='#1b100b';fx.lineWidth=1.6;fx.stroke()}else{const k=(t-T3)/.3;snowball(262+k*330,388+k*52,8)}}
  if(t>11.4&&t<12.6)wind(t,.9,-3);snowfall(t,.8,t>42&&t<79.4?-420:-240)}
/* what Cuwucca throws: a plain, cold, well-aimed snowball */
function snowball(x,y,r){for(let i=8;i>0;i--)puff(x-i*r*1.5,y-i*r*.25,r*(2.2-i*.16),.4*(1-i/9),'235,244,255');fx.fillStyle='#1b100b';fx.beginPath();fx.arc(x,y,r*1.16,0,7);fx.fill();fx.fillStyle='#fdfeff';fx.beginPath();fx.arc(x,y,r,0,7);fx.fill();fx.fillStyle='rgba(150,170,220,.6)';fx.beginPath();fx.arc(x+r*.3,y+r*.32,r*.55,0,7);fx.fill()}
function peakFx(t){fxCam();const pd=P.pud;
  if(t<T_BOLT){const S=pd.tip(108),hy=pd.at(0,4);for(const k of [-1,1]){puff(S[0]+k*10,S[1],24,.95,'255,60,50');fx.fillStyle='#ff5040';fx.beginPath();fx.ellipse(S[0]+k*10,S[1],8,4,k*-.5,0,7);fx.fill();if((t%2.6)>.13){puff(hy[0]+k*20,hy[1],22,.5,'255,120,80');fx.fillStyle='#fff0d8';fx.beginPath();fx.ellipse(hy[0]+k*20,hy[1],10,5,k*.32,0,7);fx.fill()}}}
  else if(t<61.2){const p=pd.tip();puff(p[0],p[1],82,.4+.1*Math.sin(t*4),'255,50,40')}
  bolt(t,T_BOLT,1080,-420,1010,560,3);bolt(t,T_BOLT+.12,330,-420,410,580,5);bolt(t,27.4,1160,-300,1080,560,7);bolt(t,T_LIT,860,-460,...(P.plumAt&&t>T_LIT?P.plumAt:[910,160]),9);bolt(t,58.05,360,-300,420,560,11);
  if(t>31.4&&t<T1){const p=pd.tip();ball(p[0],p[1],9)}flying(t,T1,33.7,u=>[R0[0]+(u-T1)*900,R0[1]-(u-T1)*1500],9);if(t>T1&&t<T1+.25)twinkle(R0[0],R0[1],80*(1-(t-T1)/.25),.9);
  if(t>39.6&&t<42.3)VOL.forEach((r,i)=>{if(t<r&&t>r-.32){const p=pd.tip();ball(p[0],p[1],9)}flying(t,r,r+.8,u=>[R0[0]+(u-r)*(380+i*70),R0[1]-(u-r)*(760+i*40)],9);if(t>r&&t<r+.2)twinkle(R0[0],R0[1],60*(1-(t-r)/.2),.9)});
  if(t>T_LIT&&t<54.1&&P.plumAt){const [x,y]=P.plumAt;if(t<T_LIT+.4)twinkle(x,y-14,150*(1-(t-T_LIT)/.4),1,'255,220,120');puff(x,y,190,.5*Math.min(1,(t-T_LIT)*4),'255,110,40');if(t<T2)[-25,-9,9,25].forEach((o,i)=>flame(x+o,y-14-Math.cos(o/20)*14,1.45,t,i));else for(let i=0;i<16;i++)puff(x-i*10,y+i*22,46-i*2,.65*(1-i/16),i%2?'255,90,30':'255,190,80')}
  if(t>58&&t<61.2)smoke(9,SK.x,SK.y,t,.35,-70,-90);
  if(t>=73&&t<80.6){sparks(t)}
  if(t>79.4&&t<T_BONK){const k=seg(t,79.4,T_BONK),a=[86,62];snowball(lerp(a[0],HEAD[0]-50,k),lerp(a[1],HEAD[1]-6,k)-Math.sin(k*3.14)*60,10)}
  pow(t,T_BONK,HEAD[0]-30,HEAD[1]-6,72,'#eaf4ff');spray(t,T_BONK,HEAD[0]-30,HEAD[1],34,1.1,14);
  if(t>T_BONK+.15&&t<81.6){const o=pd.at(0,-70);for(let i=0;i<6;i++){const a=t*6+i*1.047;twinkle(o[0]+Math.cos(a)*74,o[1]-4+Math.sin(a)*17,15,.95,'255,226,90')}}
  if(t>81.0&&t<82.4){const d=t-81;for(let i=0;i<60;i++){const u=clamp(d*1.5-hash(i,1,73)*.5,0,1);puff(PX-420+i*15+Math.sin(i*7)*30,PY+60-u*(260+hash(i,2,73)*300)*Math.sin(Math.min(1,u*1.2)*1.57),70+u*110,.75*Math.min(1,u*4),'246,250,255')}}
  if(t>=74.2&&t<79.4)wind(t,.35,10);snowfall(t,.8,t<T_BOLT?-60:-160)}
function driftFx(t){fxCam();if(t<83.4)for(let i=0;i<5;i++){const a=t*4+i*1.256;twinkle(640+Math.cos(a)*100,338+Math.sin(a)*20,15*(1-seg(t,82.9,83.4)),.95,'255,226,90')}spray(t,84.35,812,660,22,.8,20);if(t>85&&t<85.5)twinkle(812,570,130*(1-(t-85)/.5),.9);if(t>88.9)for(let i=0;i<4;i++){const u=(t*.4+i/4)%1;fx.globalAlpha=Math.sin(u*3.14)*.9;fx.fillStyle='#ff7a8a';const x=800+i*13+Math.sin(u*6+i)*10,y=430-u*110,s=6;fx.beginPath();fx.moveTo(x,y+s);fx.bezierCurveTo(x-2*s,y-s*.4,x-s*.8,y-1.7*s,x,y-s*.5);fx.bezierCurveTo(x+s*.8,y-1.7*s,x+2*s,y-s*.4,x,y+s);fx.fill();fx.globalAlpha=1}snowfall(t,.85,-20)}

/* ---------- a frame ---------- */
const SCENES={peak:[peakFrame,peakFx],sky:[skyFrame,skyFx],drift:[driftFrame,driftFx]};
function frame(t){CUR=t;const [S,k]=shotAt(t),id=S[1];
  let f=t<1.4?1-seg(t,.1,1.4):0;CUTS.forEach(c=>{const q=.3;if(t>=c-.2&&t<c)f=Math.max(f,seg(t,c-.2,c));else if(t>=c&&t<c+q)f=Math.max(f,1-seg(t,c,c+q))});if(t>100)f=Math.max(f,seg(t,100,100.8));
  const wf=t<82.3?seg(t,81.7,82.2):t<83.2?1-seg(t,82.3,83.1):0;$('fade').setAttribute('opacity',Math.max(f,wf).toFixed(3));$('fade').setAttribute('fill',wf>0?'#eef4ff':'#000');
  let fl=0;[[T_BOLT,.9],[27.4,.6],[28.45,.5],[28.87,.4],[29.29,.5],[T_LIT,.8],[T_HIT,1],[58.05,.4],[T_BONK,.9]].forEach(([b,m])=>{const d=t-b;if(d>=0&&d<.25)fl=Math.max(fl,m*(1-d/.25))});$('flash').setAttribute('opacity',fl.toFixed(3));
  for(const n in SCENES)show($(n),n===id);
  let c=mix3(S.slice(2,5),S.slice(5,8),S[0]===0||S[0]===12.6?smooth(k):ease(k)),jx=0,jy=0;QUAKES.forEach(([a,d,m])=>{const q=t-a;if(q>=0&&q<d){const u=(1-q/d*.8)*m;jx+=Math.sin(t*61)*u;jy+=Math.cos(t*53)*u}});
  if(t>T_HIT&&t<66){jx+=Math.sin(t*31)*3;jy+=Math.cos(t*27)*3}jx+=Math.sin(t*.61)*3+Math.sin(t*1.37)*1.5;jy+=Math.cos(t*.53)*2.5;setCam(c[0]+jx/c[2],c[1]+jy/c[2],c[2]);
  const g=id==='peak'?'fire':'night';if(GR.className!==g)GR.className=g;
  SCENES[id][0](t);uiFrame(t);fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);if(!(t>=28.4&&t<31.2))SCENES[id][1](t);
  const L=lineAt(t);let sub='';if(L)sub=`<b class="${L[1]}">${WHO[L[1]].toUpperCase()}</b>${L[2]}`;if(sub!==lastSub){if(sub)$('sub').innerHTML=sub;$('sub').style.opacity=sub?1:0;lastSub=sub}}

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
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='LOADING THE SLEIGH…';if(!loading)loading=loadClips(A.c,CLIPS);
  Promise.race([loading,new Promise(r=>setTimeout(r,12000))]).then(()=>{p.textContent=was;begin()})}
window.sagaSeek=function(t){playing=false;$('start').style.display='none';$('ctl').style.display='none';$('sub').style.transition='none';frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
if(!matchMedia('(min-width:1000px)').matches){FX.width=1280;FX.height=720}   // phones: a lighter canvas
frame(0);window.sagaReady=true;
