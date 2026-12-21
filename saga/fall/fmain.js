/* ================= The Fall of the Charlton Empire: the script, the camera, the acting, the light, the sound ================= */
const LEN=132;
let playing=false,lastSub='',CUR=0;
const WHO={h:'The Herald',c:'Sir Charlton',e:'Elisa',s:'The Soothsayer',g:'Emperor Goatus'};
const LINES=[ // [start, who, line, clip, length]
 [1.4,'h','At its height, it was the greatest empire Marchland had ever seen.','h1',4.66],
 [6.6,'h','One thousand squares of land. And one man to rule them all.','h2',4.48],
 [15.8,'h','He built roads. He built towers. But mostly… he built statues of <i>himself.</i>','h3',5.31],
 [26.4,'s','Beware… the Ides of Marchland.','s1',2.9],
 [29.9,'c','Will there be cake?','c1',1.53],
 [32.0,'s','There will be… a knife.','s2',2.2],
 [34.8,'c','So there <i>is</i> cake!','c2',1.5],
 [41.0,'c','Elisa! You brought the knife! Splendid. Where is the cake?','c3',3.69],
 [45.6,'e','There is no cake.','e1',1.75],
 [51.0,'c','Et tu… Elisa?','c4',2.09],
 [54.3,'c','I die!','c5',1.09],
 [57.6,'c','I am <i>still</i> dying!','c6',1.7],
 [61.2,'c','Tell them… I looked like the statue.','c7',2.51],
 [64.3,'e','I will not.','e2',1.15],
 [66.0,'c','Worth a try.','c8',1.73],
 [69.7,'h','An empire is not built in a day. But it can fall… in about nine seconds.','h5',5.31],
 [85.4,'h','The roads cracked. The fields gave half. And the land forgot its master.','h6',5.03],
 [92.8,'h','For eleven days, the empire was ruled by a goat.','h7',5.78,[3.2,'Most agreed… it was an improvement.']],
 [99.1,'g','Baa.',null,.9],
 [102.4,'h','And when the old world lay in ruins, the bold looked to the sea.','h8',4.32],
 [108.2,'h','For beyond the edge of the map… there is <i>new land.</i>','h9',3.56],
 [125.4,'c','Did someone say… <i>cake?</i>','c9',2.53]];
const SHOTS=[ // [start, scene, x0,y0,zoom0, x1,y1,zoom1]
 [0,'map'],
 [15,'rome',1340,330,1.25,980,300,1.08],
 [18.0,'rome',440,470,2.3,436,-50,1.75],
 [20.5,'rome',436,-40,1.7,560,250,.66],
 [23,'sen',640,330,.92,640,340,1.0],
 [26.2,'sen',318,300,1.9,318,292,2.05],
 [29.7,'sen',672,235,2.0,672,232,2.08],
 [31.8,'sen',318,275,2.3,318,268,2.45],
 [34.5,'sen',672,225,2.2,672,215,2.55],
 [37.2,'sen',640,330,.86,700,350,1.02],
 [40.8,'sen',730,300,1.35,735,296,1.45],
 [45.3,'sen',895,250,2.2,890,244,2.45],
 [47.7,'shadow',650,330,.84,640,340,.92],
 [50.3,'sen',560,220,2.3,560,205,2.9],
 [53.8,'sen',650,390,1.05,630,400,1.08],
 [61.0,'sen',470,480,1.5,480,480,1.6],
 [64.1,'sen',890,250,2.0,890,248,2.05],
 [65.6,'sen',620,430,1.1,650,430,1.05],
 [69,'rome',0,0,1,0,0,1],
 [84,'map'],
 [92,'goat',640,420,.92,640,360,1.12],
 [98.8,'goat',640,270,2.0,640,264,2.1],
 [101,'sea'],
 [121,'crypt',640,380,1.0,640,390,1.16],
 [125.0,'crypt',690,350,1.8,700,342,2.15]];
const CUTS=[15,23,37.2,69,84,92,101,121],HARD=[47.7,50.3];
const T_STAB=49.5,T_POP=53.2,T_FALL1=55.4,T_FALL2=59.3,T_FLOP=67.7,T_TINK=75,T_COL=77.0,T_BANG=78.35,T_CARD=114.6,T_LID=123.2,T_SNAP=128.2;
const BOUNCE=[69.5,70.4,71.2,71.95,72.65,73.3,73.85,74.3,74.65,T_TINK];
const COLT=COLX.map((x,i)=>78.15+i*.36),QUAKES=[[T_STAB,.35,10],[T_FALL1+.42,.35,9],[T_FALL2+.4,.3,8],[T_FLOP+.35,.35,9],[T_BANG,.8,16],[79.6,.6,10],[80.6,1.4,14],[T_LID,1.6,2.5]];
const GR=$('grade'),cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.exp(lerp(Math.log(a[2]),Math.log(b[2]),k))];
const smooth=x=>x*x*(3-2*x),show=(e,v)=>{e.style.display=v?'':'none'},op=(e,v)=>e.setAttribute('opacity',v.toFixed(3));
function shotAt(t){let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i+1][0])i++;return [SHOTS[i],seg(t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:LEN)]}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.35)return L;return null}
function mouth(who,t){const L=lineAt(t);if(!L||L[1]!==who||!L[3]||t<L[0]||t>L[0]+L[4])return 0;const e=ENV[L[3]]||'',i=(t-L[0])*30,a=+e[Math.floor(i)]||0,b=+e[Math.floor(i)+1]||0;return lerp(a,b,i%1)/9}
function act(c,t,who,e,lx,ly,tl,ph){c.breathe(t*.7,ph||0);c.blink(((t+(ph||0)*1.7)%3.9)<.13);c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2+(ph||0))*1.6);c.talk(who?mouth(who,t):0)}
function stand(c,x,y,s,rot,lift){c.g.setAttribute('transform',`translate(${x},${y-(lift||0)}) rotate(${rot||0}) scale(${s}) translate(0,-612)`)}

/* ---------- the camera over the empire ---------- */
function mapCam(t){const m=P.map,A=[m.cap.x,m.cap.y,4.4],W=[640,352,m.fit*1.1];
  if(t<20){const a=mix3(A,W,smooth(seg(t,.2,10.6)));return [a[0],a[1],a[2]*(1-.02*seg(t,10.6,15))]}
  return mix3([m.cap.x,m.cap.y,3.6],[640,356,m.fit*1.14],smooth(seg(t,84.3,91)))}
function mapFrame(t){const fall=t>20,D=fall?84.6:1e9;
  P.map.keeps.forEach(k=>{const tw=!(k.f&2),d=t-(D+k.u*4.4),b=clamp(d/.5,0,1);k.K.setAttribute('transform',`translate(${k.x},${k.y+3+b*2}) scale(${tw?.3:.5}) rotate(${b*(k.n>.5?24:-24)})`);op(k.K,1-b*.35)});
  const z=CAM.z;P.clouds.setAttribute('transform',`translate(${(640-CAM.cx)*.35+t*3-(fall?250:20)},${(360-CAM.cy)*.35+t*.8}) `);op(P.clouds,clamp(1.0-z*.24,0,fall?.4:.5));
}

/* ---------- Rome ---------- */
const fallIn=(t,a,d)=>{const u=clamp((t-a)/d,0,1);return u*u*u};
const thud=(t,a,k)=>t>a?Math.exp(-(t-a)*7)*Math.sin((t-a)*26)*k:0;
function btnPos(t){const X0=1128,X1=556;let i=0;while(i<BOUNCE.length-1&&t>=BOUNCE[i+1])i++;const a=BOUNCE[i],b=BOUNCE[i+1]||a+1,u=clamp((t-a)/(b-a),0,1),xa=lerp(X0,X1,i/(BOUNCE.length-1)),xb=lerp(X0,X1,Math.min(1,(i+1)/(BOUNCE.length-1))),x=t>=T_TINK?X1:lerp(xa,xb,u);
  const gy=x>1080?512:(x>790?lerp(554,512,clamp((x-770)/40,0,1)):554),h=t>=T_TINK?0:Math.sin(u*Math.PI)*(b-a)*70;return [x,gy-h]}
function romeCam(t,S,k){if(t<69)return null;
  const b=btnPos(t);if(t<T_TINK)return [b[0]-14,lerp(505,524,seg(t,69,75)),lerp(2.3,3.6,ease(seg(t,69.5,74.6)))];
  if(t<76.5)return mix3([542,524,3.6],[470,60,2.1],smooth(seg(t,75.35,76.2)));
  return mix3([470,60,2.1],[800,265,.9],smooth(seg(t,76.5,77.25))).map((v,i)=>i===2?v*(1-.12*seg(t,77.3,84)):v)}
function romeFrame(t){const n=t>40;show(P.romeDay,!n);show(P.romeNight,n);[0,1].forEach(i=>{show(P.temple[i].g,i===(n?1:0));show(P.pedestal[i],i===(n?1:0))});
  const worry=t>75.7&&n;P.colossus.set(worry?(t>76.4?'terror':'worry'):'smug');P.colossus.tilt(worry?Math.sin(t*30)*1.4:0,0);P.mini.set(n&&t>76.6?'terror':'smug');
  P.crackP.setAttribute('stroke-dashoffset',(190*(1-seg(t,75.05,75.6))).toFixed(1));P.crack.setAttribute('stroke-dashoffset',(460*(1-seg(t,75.55,76.4))).toFixed(1));show(P.crack,n);show(P.crackP,n);
  const f=n?fallIn(t,T_COL,T_BANG-T_COL):0,a=f*82+thud(t,T_BANG,5);P.colG.setAttribute('transform',`translate(${f*20},${f*96}) rotate(${a.toFixed(2)} 548 452)`);
  const o=P.temple[n?1:0];o.cols.forEach((g,i)=>{const u=n?fallIn(t,COLT[i],.8):0;g.setAttribute('transform',`translate(0,${u*24}) rotate(${(u*(i===5?86:80)+thud(t,COLT[i]+.8,3)).toFixed(2)} ${COLX[i]+26} 516)`)});
  const wu=n?fallIn(t,79.3,1.3):0;o.wall.setAttribute('transform',`translate(0,${516*wu*.93}) scale(1,${1-wu*.93})`);
  o.ped.forEach((g,i)=>{const u=n?fallIn(t,[78.7,79.75][i],1.0):0;g.setAttribute('transform',`translate(${u*(i?46:-26)},${u*268}) rotate(${u*(i?13:-11)} ${i?1300:940} 200)`)});
  [...P.minis.children].forEach((m,i)=>{const b=m.dataset.b||(m.dataset.b=m.getAttribute('transform')),q=/translate\(([-\d.]+),([-\d.]+)\) scale\(([\d.]+)\)/.exec(b),s=+q[3],x=+q[1],y=+q[2]+860*s,at=78.8+((i*7)%11)*.32,u=n?fallIn(t,at,.7):0,d=i%2?1:-1;m.setAttribute('transform',`rotate(${u*84*d} ${x+d*130*s} ${y}) ${b}`)});
  show(P.btn,n&&t<T_BANG);const b=btnPos(t);P.btn.setAttribute('transform',`translate(${b[0]},${b[1]}) rotate(${-t*400*(t<T_TINK?1:0)}) scale(1 ${t<T_TINK?Math.max(.35,Math.abs(Math.cos(t*9))):1})`)}

/* ---------- the senate ---------- */
const CHX=560,ELX=905,FY=652;
function senFrame(t){const n=t>=37;show(P.senDay,!n);show(P.senNight,n);show(P.shaft,!n);show(P.shaftN,n);op(P.shaft,.75+.1*Math.sin(t*.9));op(P.shaftN,.7+.08*Math.sin(t*.7));
  show(P.seer.g,!n);show(P.eli.g,n);show(P.shE,n);
  const E=P.emp;show(E.laurel,t<T_FLOP);
  if(!n){const cx=672;stand(P.seer,318,FY,.7,0);
    act(P.seer,t,'s',t>=33.9?'worry':(t>31.8?'wicked':'neutral'),9,t>34?2:-1,t>26.4&&t<34?Math.sin(t*1.6)*5:-2,2);if(t>36.1)P.seer.blink(true);
    stand(E,cx,FY,.74,0);P.shC.setAttribute('cx',cx);
    let e='smug',lx=-3,ly=0,tl=-3;if(t>26.2){lx=-9;e='disgust'}if(t>29.4){e='charm';ly=1}if(t>31.8){e='worry'}if(t>34.4){e='laugh';lx=-6;tl=Math.sin(t*9)*4}
    act(E,t,'c',e,lx,ly,tl,0);E.btns.forEach(b=>show(b,true));return}
  // the night
  P.shC.setAttribute('cx',CHX);P.wreath.style.display=t>=T_FLOP?'':'none';
  const k=ease(seg(t,38.0,40.6)),ex=lerp(1120,ELX,k),walk=t>38&&t<40.6;stand(P.eli,ex,FY,.68,0,walk?Math.abs(Math.sin(t*7))*7:0);op(P.eli.g,seg(t,38,39.3));P.shE.setAttribute('cx',ex);op(P.shE,.4*seg(t,38,39.3));
  let ee='smug',elx=-9,ely=0,et=-3;if(t>44.8)ee='sneer';if(t>=45.3&&t<47.7){ee='wicked';et=3}if(t>=50.3)ee='disgust';if(t>54.2){ely=t>56?7:0}if(t>57.4){ee='neutral'}if(t>59.8)ee='disgust';if(t>64){ee='smug';elx=-6;ely=7}if(t>67.9){ee='smug';ely=8}
  act(P.eli,t,'e',ee,elx,ely,et,3);if(t>59.9&&t<60.7){P.eli.look(3,-9)}   // she rolls her eyes
  const bent=t>50;show(P.kGood,!bent);show(P.kBent,bent);const up=seg(t,45.4,46.3);P.arm.setAttribute('transform',`translate(${-104},${lerp(236,bent?210:150,bent?1:ease(up))}) rotate(${bent?-6+Math.sin(t*1.7)*3:-14+up*10}) scale(1.12)`);
  // His Majesty
  let e='smug',lx=9,ly=0,tl=0,rot=0,lift=0;
  if(t<38.6){lx=-4+Math.sin(t*2)*6;e='neutral'}if(t>=40.2)e='charm';if(t>=41&&t<45)tl=Math.sin(t*5)*4;if(t>=45.4){e='worry';lx=10}if(t>=50.3){e='fear';tl=-3;lx=11}if(t>=53.2){e='terror';lx=0;ly=9}
  const dn=t>54.2;if(dn){e=t<55.2?'worry':'fear';tl=t<55.4?-9:0;lx=0;ly=-8}
  const D=-86,u1=fallIn(t,T_FALL1-.05,.5),r1=ease(seg(t,56.5,57.3)),u2=fallIn(t,T_FALL2-.05,.45);
  if(t<54.3){}else if(t<T_FALL1)rot=-6*ease(seg(t,54.3,55.2))+Math.sin(t*9)*2;else if(t<56.5)rot=-6+u1*(D+6)+thud(t,T_FALL1+.45,4);else if(t<T_FALL2)rot=D+r1*(-D-20)+(r1>=1?Math.sin(t*8)*2.5:0);else rot=-20+u2*(D+20)+thud(t,T_FALL2+.4,3);
  if(t>=57.3&&t<T_FALL2){e='terror';lx=4}
  if(t>=T_FALL2+.4){e=t<60.7?'sick':'charm';lx=6;ly=-2;const h=ease(seg(t,60.6,61.1))*(1-fallIn(t,T_FLOP,.35));tl=34*h;if(t>64&&t<65.9){e='worry'}if(t>=66){e='smug'}if(t>=T_FLOP){e='sick'}}
  lift=Math.sin(Math.abs(rot)*Math.PI/180)*112;stand(E,CHX+(dn?Math.sin(Math.abs(rot)*Math.PI/180)*215:0),FY,.74,rot,lift);
  act(E,t,'c',e,lx,ly,tl,0);if(t>=T_FLOP+.2||(t>T_FALL1+.5&&t<56.4)||(t>T_FALL2+.4&&t<60.5))E.blink(true);
  P.shC.setAttribute('rx',130+lift*1.5);P.shC.setAttribute('cx',CHX+(lift>40?-40:0));
  // the one button that held the empire together
  E.btns.forEach((b,i)=>show(b,!(i===1&&t>=T_POP)));
  const w=t-T_POP;show(P.sBtn,w>0&&w<2.4);if(w>0&&w<2.4){const pts=[[CHX,370],[985,150],[300,60],[1190,300],[90,470],[-240,560]],q=clamp(w/.42,0,4.999),i=Math.floor(q),f=q-i;P.sBtn.setAttribute('transform',`translate(${lerp(pts[i][0],pts[i+1][0],f)},${lerp(pts[i][1],pts[i+1][1],f)}) scale(${w<.42?1+3*Math.sin(f*Math.PI):1})`)}
  const r=seg(t,T_FLOP,T_FLOP+1.2);if(t>=T_FLOP)P.wreath.setAttribute('transform',`translate(${lerp(330,740,ease(r))},${lerp(560,636,Math.min(1,r*3))}) scale(1 ${1-.68*ease(seg(t,T_FLOP+.8,T_FLOP+1.3))}) rotate(${r*560})`)}
function shadowFrame(t){const s=1+.012*Math.sin(t*23)+.01*Math.sin(t*11),sx=Math.sin(t*17)*2;P.ink.setAttribute('transform',`translate(${640+sx},720) scale(${s}) translate(-640,-720)`);
  const up=ease(seg(t,47.9,48.8)),st=fallIn(t,T_STAB-.22,.22);P.inkA.setAttribute('transform',`translate(${lerp(828,790,st)},${lerp(560,520,up)+st*40}) rotate(${lerp(-46,-12,up)-st*66}) scale(.9)`);
  P.inkE.set('wicked');P.inkE.tilt(-6*up-st*8,0);P.inkE.pose(960-st*70,300,1.15);P.inkC.pose(400-Math.max(0,thud(t,T_STAB,30)),330,1.05);P.inkC.tilt(4+st*-14,0)}

/* ---------- the goat ---------- */
function goatFrame(t){const baa=t>=99.1&&t<100,j=baa?16+Math.sin(t*50)*3:Math.max(0,Math.sin(t*7))*8;
  P.goatJ.setAttribute('transform',`translate(${baa?0:Math.sin(t*7+1)*5},${j})`);P.goatH.setAttribute('transform',`rotate(${baa?-5:Math.sin(t*.9)*4} 0 -170) translate(0,${baa?-6:Math.sin(t*1.4)*2})`);
  P.goatE.forEach((o,i)=>{const b=((t+.6)%3.3)<.14;o.l.setAttribute('transform',b?'translate(0,10)':(baa?'translate(0,-4)':'translate(0,3)'))});show(P.gLeaf,t<98.8);
  P.court.forEach((c,i)=>{const b=ease((Math.sin(t*1.5+i*2.6)+1)/2);c.pose(i?1010:270,440+b*56,.62);act(c,t,null,i?'disgust':'worry',i?-9:9,-3-b*3,(i?-1:1)*(4+b*20),i+1)})}

/* ---------- the crypt ---------- */
function cryptFrame(t){const u=smooth(seg(t,T_LID,T_LID+1.7)),j=t>T_LID&&t<T_LID+1.7?Math.sin(t*60)*1.4:0;const L=u*112,an=u*7*Math.PI/180;P.lid.setAttribute('transform',`translate(${j},${-L}) rotate(${-u*7} 940 470)`);
  const yb=x=>470-L+(940-x)*Math.tan(an);P.cryClip.setAttribute('d',`M352,471 L352,${yb(352)} L928,${yb(928)} L928,471Z`);
  const r=ease(seg(t,124.7,125.3));P.cryCh.pose(710,lerp(560,434,r),.92);act(P.cryCh,t,'c',t<127.4?'charm':'evil',t<126.4?Math.sin((t-124.7)*3.4)*10:3,t<127?1:0,-3,1);if(t<125.0)P.cryCh.blink(true);show(P.cryCh.g,t>124.6);
  const f=ease(seg(t,126.5,126.9));P.fork.setAttribute('transform',`translate(866,${lerp(600,408,f)}) rotate(${8+Math.sin(t*7)*4}) scale(.9)`);show(P.fork,f>0)}

/* ---------- words on the screen ---------- */
function uiFrame(t){op(P.title,seg(t,11.3,12.2)*(1-seg(t,14.3,14.9)));P.title.setAttribute('transform',`translate(640 360) scale(${1+.02*seg(t,11.3,15)}) translate(-640 -360)`);
  op(P.tagC,seg(t,23.5,24.1)*(1-seg(t,25.7,26.1)));op(P.tagG,seg(t,94.2,94.8)*(1-seg(t,98.2,98.7)));P.tagG.setAttribute('transform','translate(18,-214) scale(.64)');
  const c=1-seg(t,120.2,120.9);op(P.card,seg(t,T_CARD,T_CARD+.9)*c);P.card.setAttribute('transform',`translate(640 280) scale(${lerp(1.12,1,ease(seg(t,T_CARD,T_CARD+1.4)))}) translate(-640 -280)`);op(P.card2,seg(t,116.6,117.5)*c);
  P.black.setAttribute('opacity',t>=T_SNAP?1:0);op(P.end,seg(t,T_SNAP+.5,T_SNAP+1)*(1-seg(t,131.2,131.9)));P.end.lastChild.setAttribute('opacity',seg(t,T_SNAP+1.5,T_SNAP+1.8))}

/* ---------- light, dust, fire and water, on the canvas ---------- */
const FK=()=>FX.width/1280;
function fxCam(){const k=FK();fx.setTransform(k*CAM.z,0,0,k*CAM.z,k*(640-CAM.cx*CAM.z),k*(360-CAM.cy*CAM.z))}
function fxScreen(){const k=FK();fx.setTransform(k,0,0,k,0,0)}
const PUFFS={};
function puff(x,y,r,a,c){if(a<=.004||r<=0)return;let s=PUFFS[c];if(!s){s=PUFFS[c]=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.35,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);q.fillStyle=g;q.fillRect(0,0,128,128)}fx.globalAlpha=Math.min(1,a);fx.drawImage(s,x-r,y-r,2*r,2*r);fx.globalAlpha=1}
function twinkle(x,y,s,a,c){fx.fillStyle=`rgba(${c||'255,250,220'},${a})`;fx.beginPath();fx.moveTo(x,y-s);fx.lineTo(x+s*.12,y-s*.12);fx.lineTo(x+s,y);fx.lineTo(x+s*.12,y+s*.12);fx.lineTo(x,y+s);fx.lineTo(x-s*.12,y+s*.12);fx.lineTo(x-s,y);fx.lineTo(x-s*.12,y-s*.12);fx.fill()}
function flame(x,y,s,t,i){puff(x,y-12*s,70*s,.4+.08*Math.sin(t*11+i),'255,140,50');[['255,90,30',1,.85],['255,170,60',.66,.95],['255,240,180',.34,1]].forEach(([c,k,a],j)=>{const w=11*s*k,h=(38+7*Math.sin(t*12+i*3+j))*s*k,sw=Math.sin(t*7+i*2)*5*s;fx.fillStyle=`rgba(${c},${a})`;fx.beginPath();fx.moveTo(x-w,y);fx.bezierCurveTo(x-w*1.3,y-h*.5,x-w*.2+sw*.4,y-h*.6,x+sw,y-h);fx.bezierCurveTo(x+w*.5+sw*.4,y-h*.5,x+w*1.3,y-h*.5,x+w,y);fx.fill()})}
function motes(t,n,c,a,rise){fxScreen();for(let i=0;i<n;i++){const z=.4+hash(i,1,63),x=((hash(i,2,63)*1400+t*(8+z*9)+Math.sin(t*.6+i)*20)%1400)-60,y=(((hash(i,3,63)*800-t*rise*z)%800)+800)%800-40;puff(x,y,1.6+z*2.6,a*(.4+.6*Math.sin(t*1.4+i*2)**2),c)}}
function smoke(x,y,t,i,s,a){for(let k=0;k<7;k++){const u=((t*.16+k/7+i*.37)%1);puff(x+u*60*s+Math.sin(u*6+i)*14*s,y-u*190*s,(14+u*52)*s,a*Math.sin(u*Math.PI),'52,38,50')}}
function burst(t,t0,x,y,w,n,s,seed){const d=t-t0;if(d<0||d>4.5)return;for(let i=0;i<n;i++){const v=hash(i,seed,1),u=d*(.9+v*.8),px=x+(hash(i,seed,2)-.5)*w*(1+u*.6),py=y-Math.sqrt(Math.max(0,u))*70*s*hash(i,seed,3)-u*14;puff(px,py,(34+70*v+u*46)*s,.62*Math.exp(-d*.75)*Math.min(1,d*9),i%3?'214,160,136':'140,96,98')}
  for(let i=0;i<n*.7;i++){const vx=(hash(i,seed,4)-.5)*560*s,vy=-(160+hash(i,seed,5)*420)*s,px=x+(hash(i,seed,6)-.5)*w+vx*d,py=y+vy*d+420*d*d;if(py>y+90)continue;const r=(3+hash(i,seed,7)*9)*s;fx.save();fx.translate(px,py);fx.rotate(d*(hash(i,seed,8)-.5)*16);fx.fillStyle=i%2?'#c89880':'#6a4450';fx.strokeStyle='#170c18';fx.lineWidth=1.5;fx.beginPath();fx.moveTo(-r,r*.5);fx.lineTo(-r*.4,-r);fx.lineTo(r,-r*.4);fx.lineTo(r*.6,r*.8);fx.closePath();fx.fill();fx.stroke();fx.restore()}}
function mapFx(t){fxCam();const m=P.map;
  if(t<20){const g=.5+.5*Math.sin(t*1.1);puff(m.cap.x,m.cap.y,60,.28+.1*g,'255,220,130');
    for(let i=0;i<m.cells.length;i+=9){const c=m.cells[i],a=Math.max(0,Math.sin(t*1.7+c.n*40)-.72)*3;if(a>0)twinkle(c.x,c.y,7*a,a*.9)}
    // carts and couriers on every road
    m.roads.forEach((p,j)=>{for(let q=0;q<2;q++){const u=((t*.09+hash(j,q,9))%1)*(p.length-1),i=Math.floor(u),f=u-i,a=p[i],b=p[i+1]||a;puff(lerp(a[0],b[0],f),lerp(a[1],b[1],f),4.5,.95,'255,250,210')}});
    fxScreen();puff(200,40,620,.34,'255,200,110');return}
  const D=84.6;m.cells.forEach(c=>{const d=t-(D+c.u*4.4+c.n*.35);if(d<=0)return;const a=Math.min(1,d*2.4);hexPath(fx,c.x,c.y+a*1.6,MR+.2);fx.globalAlpha=a*.93;fx.fillStyle=['#a0949a','#867c84','#b4a8a6','#6e6670'][Math.floor(c.n*4)];fx.fill();fx.globalAlpha=1;
    if(c.n>.6&&a>.5){fx.strokeStyle='rgba(18,10,16,.85)';fx.lineWidth=.9;fx.beginPath();const r=c.n*50;fx.moveTo(c.x-6,c.y+Math.sin(r)*5);fx.lineTo(c.x-1,c.y+Math.cos(r)*3);fx.lineTo(c.x+2,c.y-Math.sin(r)*3);fx.lineTo(c.x+7,c.y+Math.cos(r*2)*5);fx.stroke()}
    if(d<.7)puff(c.x,c.y,22,(1-d/.7),'255,130,50')});
  m.roads.forEach((p,j)=>{for(let i=0;i<p.length-1;i++){const [x,y]=p[i],[X,Y]=p[i+1],u=Math.hypot(x-m.cap.x,y-m.cap.y)/m.far;if(t<D+u*4.4)continue;fx.lineCap='butt';fx.strokeStyle='#2a2026';fx.lineWidth=4.8;fx.beginPath();fx.moveTo(x,y);fx.lineTo(X,Y);fx.stroke();if((i+j)%3===0)continue;const s=(i%2?1:-1)*1.8;fx.strokeStyle='#a89484';fx.lineWidth=2.6;fx.beginPath();fx.moveTo(lerp(x,X,.12),lerp(y,Y,.12)+s);fx.lineTo(lerp(x,X,.78),lerp(y,Y,.78)-s);fx.stroke()}});
  m.keeps.forEach((k,i)=>{const d=t-(D+k.u*4.4);if(d>0&&!(i%2)){flame(k.x,k.y,.3,t,i);smoke(k.x,k.y-6,t,i,.34,.5*Math.min(1,d))}});motes(t,60,'255,150,70',.7,60)}
function romeFx(t){if(t<40){fxScreen();fx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=-.5+i*.2+Math.sin(t*.2+i)*.03;fx.fillStyle=`rgba(255,224,160,${.035+.012*Math.sin(t+i)})`;fx.beginPath();fx.moveTo(-60,420);fx.lineTo(1500*Math.cos(a),420+1500*Math.sin(a));fx.lineTo(1500*Math.cos(a+.09),420+1500*Math.sin(a+.09));fx.fill()}fx.globalCompositeOperation='source-over';
    fxCam();for(let i=0;i<9;i++){const x=1700-((t*46+i*210)%2100),y=70+i%4*34+Math.sin(t+i)*12,f=Math.sin(t*9+i*2)*7;fx.strokeStyle='rgba(60,30,40,.8)';fx.lineWidth=2.4;fx.beginPath();fx.moveTo(x-12,y-f);fx.quadraticCurveTo(x-5,y-5,x,y);fx.quadraticCurveTo(x+5,y-5,x+12,y-f);fx.stroke()}
    // the legions, marching along the forum
    for(let i=0;i<26;i++){const x=1680-i*27-((t-15)*34),y=596+(i%2)*13+Math.abs(Math.sin(t*6+i*.9))*-3;fx.fillStyle='#3a1a28';fx.fillRect(x-5,y-20,10,22);fx.fillStyle=i%2?'#8a1838':'#a83058';fx.fillRect(x-7,y-17,9,15);fx.fillStyle='#e8b060';fx.beginPath();fx.arc(x,y-25,5.6,0,7);fx.fill();fx.fillStyle='#c02848';fx.fillRect(x-1.5,y-35,3,8);fx.strokeStyle='#5a3418';fx.lineWidth=1.8;fx.beginPath();fx.moveTo(x+7,y+2);fx.lineTo(x+7,y-48);fx.stroke();fx.fillStyle='#e8e8f0';fx.fillRect(x+5.6,y-55,2.8,9)}
    if(t>18.5&&t<20.6){twinkle(395,-70,46*Math.max(0,Math.sin((t-19)*2.6)),.95);twinkle(482,20,28*Math.max(0,Math.sin((t-19.4)*2.6)),.9)}motes(t,40,'255,240,190',.5,12);return}
  fxCam();for(let i=0;i<7;i++){const x=-300+i*330;smoke(x,470,t,i,1.3,.4);puff(x,480,80,.35+.1*Math.sin(t*7+i),'255,110,40')}
  if(t<T_TINK)BOUNCE.forEach((b,i)=>{const d=t-b;if(d>=0&&d<.3&&i<9){const p=btnPos(b);twinkle(p[0],p[1]+5,13*(1-d/.3),1-d/.3)}});
  if(t>=T_TINK&&t<T_TINK+.5){const d=t-T_TINK;twinkle(550,554,34*(1-d*2),1-d*2)}
  if(t>75.1&&t<77.4)for(let i=0;i<14;i++){const u=((t*1.6+hash(i,1,66))%1);puff(400+hash(i,2,66)*150,lerp(260,540,hash(i,3,66))+u*70,4+u*5,.6*(1-u),'214,180,150')}
  burst(t,T_BANG,820,556,420,34,1.25,1);burst(t,79.0,900,550,360,20,1,2);burst(t,79.8,1120,550,420,26,1.15,3);burst(t,80.6,1300,552,480,30,1.3,4);[79.5,80.3,81.1].forEach((a,i)=>burst(t,a,[-250,1720,200][i],560,260,12,.8,5+i));
  motes(t,70,'255,150,70',.75,70);
  if(t>81){fxScreen();const u=seg(t,81.2,83.7);for(let i=0;i<46;i++){const a=hash(i,1,67),b=hash(i,2,67);puff(a*1500-110+Math.sin(t+i)*20,900-u*(520+b*620)+a*60,170+b*190,.75*u,i%3?'196,144,122':'122,80,86')}}}
function senFx(t){fxCam();if(t<37){for(let i=0;i<60;i++){const u=hash(i,1,68),y=40+((hash(i,2,68)*620+t*9)%620),x=640+(u-.5)*(110+y*.85);puff(x,y,2.4,.5+.4*Math.sin(t*2+i),'255,246,206')}return}
  P.brazier.forEach(([x,y],i)=>{flame(x-9,y+4,1.1,t,i);flame(x+10,y+4,.95,t,i+4);flame(x,y+2,1.4,t,i+7)});
  for(let i=0;i<40;i++){const y=40+((hash(i,2,68)*620+t*8)%620);puff(640+(hash(i,1,68)-.5)*(90+y*.7),y,2.2,.4+.3*Math.sin(t*2+i),'196,216,255')}
  if(t>46.1&&t<47.6){const d=(t-46.1)/1.5,s=Math.sin(d*Math.PI);twinkle(ELX-104*.68-6,FY-612*.68+42*.68-20+d*20,58*s,s)}
  if(t>=T_POP&&t<T_POP+.4){const u=(t-T_POP)/.4;twinkle(CHX,372,90*(1-u),1-u,'255,230,140')}
  [1,2,3,4].forEach(i=>{const d=t-(T_POP+.42*i);if(d>=0&&d<.25){const p=[[985,150],[300,60],[1190,300],[90,470]][i-1];twinkle(p[0],p[1],44*(1-d*4),1-d*4)}});
  [T_FALL1+.42,T_FALL2+.38,T_FLOP+.33].forEach((a,j)=>{const d=t-a;if(d>=0&&d<1)for(let i=0;i<14;i++)puff(120+hash(i,j,69)*620+(hash(i,j,70)-.5)*200*d,656-d*36*hash(i,j,71),22+50*d,.4*(1-d),'200,206,240')})}
function shadowFx(t){fxScreen();fx.fillStyle=`rgba(20,0,8,${.08+.07*Math.sin(t*19)+.05*Math.sin(t*31)})`;fx.fillRect(0,0,1280,720);motes(t,40,'255,170,80',.8,90)}
function goatFx(t){fxCam();[[60,640,1.3],[1240,630,1.5],[1110,575,.9],[200,590,.8]].forEach(([x,y,s],i)=>{smoke(x,y-20,t,i,1.2,.45);flame(x,y,s,t,i)});if(t<98.9)for(let i=0;i<4;i++){const u=((t*1.1+i/4)%1);fx.fillStyle=`rgba(240,200,80,${1-u})`;fx.fillRect(650+Math.sin(i*4)*30+u*(i-1.5)*24,312+u*u*150,5,4)}motes(t,50,'255,170,90',.6,40)}
function cryptFx(t){fxCam();P.cryC.forEach(([x,y],i)=>flame(x,y,.8,t,i));if(t>T_LID)for(let i=0;i<22;i++){const u=clamp((t-T_LID-hash(i,1,72))/1.8,0,1);if(u>0&&u<1)puff(350+hash(i,2,72)*580,472+u*120,8+u*26,.4*(1-u),'150,160,200')}for(let i=0;i<4;i++)puff(640+Math.sin(t*.25+i*2)*520,640,260,.13,'130,150,220')}

/* ---------- the sea, painted live ---------- */
const SEA={};
function seaSetup(){
  SEA.sky=canvasOf(1500,520,1.3,-110,0,c=>{c.fillStyle=vgrad(c,0,430,[[0,'#1a2c5c'],[.35,'#5a5a90'],[.62,'#d8847a'],[.82,'#ffc27a'],[1,'#fff0b8']]);c.fillRect(-110,0,1500,520);glow(c,760,420,560,'255,236,170',.95);for(let i=0;i<13;i++)cloud(c,-60+i*122,70+hash(i,1,81)*210,.9+hash(i,2,81)*1.1,i%2?'255,206,160':'255,170,150','90,60,110',.32,i+90)});
  SEA.land=canvasOf(700,150,2,0,0,c=>{[['#a87a94',0],['#7a5a80',26]].forEach(([col,o],k)=>{c.beginPath();c.moveTo(0,150);for(let x=0;x<=700;x+=8){const e=Math.sin(x/700*Math.PI);c.lineTo(x,146-e*(40+k*-8+34*Math.abs(Math.sin(x*.021+k*2))+20*Math.abs(Math.sin(x*.05+k))))}c.lineTo(700,150);c.fillStyle=col;c.fill()});c.fillStyle=vgrad(c,60,150,[[0,'rgba(255,230,170,0)'],[1,'rgba(255,230,170,.75)']]);c.fillRect(0,60,700,90)});
  const ship=(sail,mark)=>canvasOf(460,470,2,-230,-400,c=>{const ln='#1a0e14';
    [-92,8,104].forEach((x,i)=>{const h=[270,350,250][i];c.fillStyle='#5a3420';c.fillRect(x-5,-h-26,10,h+30);c.strokeStyle=ln;c.lineWidth=2;c.strokeRect(x-5,-h-26,10,h+30);
      const w=[62,88,56][i];[[.30,.60,1],[.64,.92,.72]].forEach(([a,b,k])=>{const y0=-h*b,y1=-h*a+6,W=w*k;c.beginPath();c.moveTo(x-W*.86,y0);c.lineTo(x+W*.86,y0);c.quadraticCurveTo(x+W*1.36,(y0+y1)/2,x+W,y1);c.quadraticCurveTo(x+W*.1,y1-16,x-W*.9,y1);c.quadraticCurveTo(x-W*.5,(y0+y1)/2,x-W*.86,y0);c.closePath();c.fillStyle=hgrad(c,x-W,x+W*1.3,[[0,mixHex(sail,'#3a2030',.45)],[.5,sail],[1,'#fff6e0']]);c.fill();c.strokeStyle=ln;c.lineWidth=2.6;c.stroke();
        if(k===1){c.save();c.clip();c.fillStyle=mark;c.globalAlpha=.85;c.fillRect(x-W,y0+(y1-y0)*.36,W*2.6,(y1-y0)*.26);c.restore()}});
      poly(c,[[x,-h-26],[x+44,-h-16],[x,-h-6]],mark,ln,2)});
    c.strokeStyle='rgba(30,16,20,.75)';c.lineWidth=1.4;[[-92,-290,-196,-40],[8,-370,-92,-40],[8,-370,104,-36],[104,-270,214,-62],[8,-370,214,-62]].forEach(([a,b,x,y])=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()});
    c.beginPath();c.moveTo(-212,-74);c.lineTo(-150,-70);c.lineTo(-140,-34);c.lineTo(130,-30);c.lineTo(150,-52);c.lineTo(226,-66);c.quadraticCurveTo(196,-10,150,52);c.lineTo(-160,52);c.quadraticCurveTo(-206,0,-212,-74);c.closePath();c.fillStyle=vgrad(c,-74,52,[[0,'#b0703c'],[.4,'#7a4424'],[1,'#3a1c14']]);c.fill();c.strokeStyle=ln;c.lineWidth=3.4;c.stroke();
    c.strokeStyle='rgba(30,14,14,.55)';c.lineWidth=2;[-14,4,22].forEach(y=>{c.beginPath();c.moveTo(-200,y-6);c.quadraticCurveTo(0,y+8,176,y-6);c.stroke()});c.fillStyle='#e8b850';c.fillRect(-206,-52,62,7);for(let i=0;i<7;i++){c.fillStyle='#1a0c10';c.fillRect(-120+i*38,-8,13,13)}for(let i=0;i<3;i++){c.fillStyle='#ffd878';c.fillRect(-196+i*17,-40,10,12)}});
  SEA.ships=[ship('#f4e4c4','#a02838'),ship('#e8dcc8','#2a5a9a'),ship('#f0e0b8','#3a7a4a'),ship('#ecdcc4','#8a3a8a')];
  // the ruined harbour they are leaving
  SEA.ruin=canvasOf(760,560,1.6,0,0,c=>{const p={hi:'#5a4058',mid:'#33233e',sh:'#1e1428',dk:'#120a1a',ln:'#08040c'};column(c,110,470,78,400,p);column(c,250,482,66,230,p,true);column(c,520,500,50,120,p,true);c.fillStyle=p.mid;c.save();c.translate(70,72);c.rotate(-.06);c.fillRect(-90,-34,210,34);c.restore();for(let i=0;i<34;i++){const x=hash(i,1,83)*740,s=12+hash(i,2,83)*30;poly(c,[[x-s,500],[x-s*.6,500-s],[x+s*.4,500-s*1.1],[x+s,500]],i%2?p.mid:p.sh,p.ln,2)}c.fillStyle=p.dk;c.beginPath();c.moveTo(0,486);c.lineTo(560,494);c.lineTo(740,560);c.lineTo(0,560);c.fill()});
}
function wave(x,l,t){return Math.sin(x*(.017-l*.0016)+t*(1.1+l*.12)+l*1.9)*(3+l*2.6)+Math.sin(x*(.041-l*.004)-t*(.9+l*.1)+l*3.1)*(1.2+l*1.1)}
function seaFx(t){if(!SEA.sky)seaSetup();fxScreen();const b=t>=107,HZ=b?lerp(372,404,smooth(seg(t,107,114))):388,close=b?1:0,LY=l=>HZ+6+l*l*(b?7.4:6.2)+l*8;
  fx.drawImage(SEA.sky,-110,HZ-425,1500,520);
  // light fanning out from the sun
  fx.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=Math.PI+.15+i*.21+Math.sin(t*.15+i)*.03;fx.fillStyle=`rgba(255,214,150,${.05+.02*Math.sin(t*.8+i*2)})`;fx.beginPath();fx.moveTo(760,HZ-6);fx.lineTo(760+Math.cos(a)*1300,HZ+Math.sin(a)*1300);fx.lineTo(760+Math.cos(a+.08)*1300,HZ+Math.sin(a+.08)*1300);fx.fill()}fx.globalCompositeOperation='source-over';
  const rev=b?smooth(seg(t,108.8,112)):0;if(rev>0){const lw=700+130*seg(t,109,121);fx.globalAlpha=rev;fx.drawImage(SEA.land,900-lw/2,HZ-lw*.2+3,lw,lw*.214);fx.globalAlpha=1}
  puff(760,HZ-14,200,.85,'255,240,190');fx.fillStyle='#fffbe0';fx.beginPath();fx.arc(760,HZ-14,rev?30:34,Math.PI,0);fx.fill();
  const F=b?[[1,330,2,.24],[2,1010,2,.2],[3,470,3,.32],[0,lerp(330,470,seg(t,107,121)),5,.8]]:[[1,820,2,.24],[2,980,3,.3],[3,610,4,.4],[0,lerp(560,900,ease(seg(t,101,107.2))),5,.68]];
  for(let l=0;l<9;l++){const y0=LY(l),k=l/8;
    F.forEach(([s,x,at,z],i)=>{if(at!==l)return;const X=x+(l<6?(t-101)*(3+l):0),y=y0+wave(X,l,t)+4*z,r=(wave(X+40,l,t)-wave(X-40,l,t))/80*.7+Math.sin(t*.9+i)*.022;fx.save();fx.translate(X,y);fx.rotate(r);fx.scale(z,z);fx.drawImage(SEA.ships[s],-230,-400,460,470);fx.restore();
      if(z>.6)for(let q=0;q<16;q++){const u=(t*1.3+hash(q,1,84))%1;puff(X+z*(150+hash(q,2,84)*70+u*50),y+z*(34-Math.sin(u*Math.PI)*54*hash(q,3,84)),(5+14*u)*z,.75*(1-u),'255,246,232')}});
    if(b&&l===4){fx.save();fx.translate(900,y0);fx.scale(1.45,1.45);fx.translate(-900,-y0);serpent(t,y0);fx.restore()}
    fx.beginPath();fx.moveTo(-10,730);for(let x=-10;x<=1290;x+=14)fx.lineTo(x,y0+wave(x,l,t));fx.lineTo(1290,730);fx.closePath();const g=fx.createLinearGradient(0,y0-14,0,y0+80+l*10);g.addColorStop(0,mixHex('#f0a878','#2a7a92',Math.min(1,k*1.35)));g.addColorStop(.3,mixHex('#a8688a','#1a4a74',Math.min(1,k*1.2)));g.addColorStop(1,mixHex('#54467a','#0a1c40',k));fx.fillStyle=g;fx.fill();
    fx.strokeStyle=`rgba(255,236,206,${.5-.25*k})`;fx.lineWidth=1+l*.28;fx.beginPath();for(let x=-10;x<=1290;x+=14){const y=y0+wave(x,l,t);x<0?fx.moveTo(x,y):fx.lineTo(x,y)}fx.stroke();
    for(let i=0;i<26;i++){const u=hash(i,l,85),x=760+(u-.5)*(170+l*120),a=Math.max(0,Math.sin(t*3+i*2.3+l));fx.fillStyle=`rgba(255,240,190,${a*.75*(1-k*.45)})`;const w=(10+hash(i,l,86)*26)*(.5+k);fx.fillRect(x-w/2,y0+wave(x,l,t)+5+hash(i,l,87)*(10+l*4),w,1.3+l*.35)}}
  if(!b){const d=ease(seg(t,101,107));fx.drawImage(SEA.ruin,-60-d*170,190+d*30,760,560);flame(150-d*170,672,1.1,t,1);smoke(150-d*170,640,t,1,1.5,.5)}
  for(let i=0;i<7;i++){const x=(200+i*170+t*28)%1500-100,y=150+Math.sin(t*.7+i*2)*36+i%3*40,f=Math.sin(t*7+i)*9;fx.strokeStyle='rgba(50,30,60,.8)';fx.lineWidth=2.4;fx.beginPath();fx.moveTo(x-15,y-f);fx.quadraticCurveTo(x-6,y-6,x,y);fx.quadraticCurveTo(x+6,y-6,x+15,y-f);fx.stroke()}
  motes(t,26,'255,240,200',.5,10)}
/* something very large, following the fleet */
function serpent(t,y0){const u=seg(t,110.6,119.6);if(u<=0||u>=1)return;const x0=lerp(1420,560,u);fx.lineJoin='round';for(let i=5;i>=0;i--){const x=x0+92+i*86,h=Math.sin(t*1.7-i*.9)*22+(26-i*3.6),r=33-i*4;if(h<-r)continue;fx.beginPath();fx.ellipse(x,y0+24,r*1.35,h+r,0,Math.PI,0);fx.fillStyle='#1d4a52';fx.fill();fx.strokeStyle='#0a1a26';fx.lineWidth=3;fx.stroke();fx.fillStyle='#4a9a86';for(let q=-1;q<=1;q++){const a=q*.55-Math.PI/2,X=x+Math.cos(a)*r*1.35,Y=y0+24+Math.sin(a)*(h+r);fx.beginPath();fx.moveTo(X-7,Y+3);fx.lineTo(X+3,Y-13);fx.lineTo(X+8,Y+4);fx.fill()}}
  const hy=y0-64+Math.sin(t*1.7)*12;fx.beginPath();fx.moveTo(x0+34,y0+40);fx.bezierCurveTo(x0+52,y0-20,x0+34,hy-4,x0+2,hy-24);fx.lineTo(x0-46,hy-10);fx.quadraticCurveTo(x0-62,hy-2,x0-46,hy+6);fx.lineTo(x0-14,hy+10);fx.bezierCurveTo(x0+4,hy+24,x0+6,y0-6,x0-12,y0+40);fx.closePath();fx.fillStyle='#1d4a52';fx.fill();fx.strokeStyle='#0a1a26';fx.lineWidth=3.4;fx.stroke();[[4,-24,0],[22,-8,.5],[33,14,.9]].forEach(([a,c,q])=>{fx.fillStyle='#4a9a86';fx.beginPath();fx.moveTo(x0+a-6,hy+c);fx.lineTo(x0+a+16,hy+c-17+q*8);fx.lineTo(x0+a+9,hy+c+11);fx.closePath();fx.fill();fx.stroke()});
  fx.fillStyle='#ffd860';fx.beginPath();fx.ellipse(x0-12,hy-11,6,5,0,0,7);fx.fill();fx.stroke();fx.fillStyle='#0a1a26';fx.fillRect(x0-13.5,hy-15,2.6,8)}

/* ---------- a frame ---------- */
const SCENES={map:[mapFrame,mapFx],rome:[romeFrame,romeFx],sen:[senFrame,senFx],shadow:[shadowFrame,shadowFx],goat:[goatFrame,goatFx],sea:[()=>{},seaFx],crypt:[cryptFrame,cryptFx]};
function frame(t){CUR=t;const [S,k]=shotAt(t),id=S[1];
  let f=t<1.2?1-seg(t,.1,1.2):0;CUTS.forEach(c=>{const d=c===84?.0:.28,q=c===84?.9:(c===121?.9:.4);if(d&&t>=c-d&&t<c)f=Math.max(f,seg(t,c-d,c));else if(t>=c&&t<c+q)f=Math.max(f,1-seg(t,c,c+q))});if(t>131.3)f=1;
  $('fade').setAttribute('opacity',f.toFixed(3));$('fade').setAttribute('fill',t>83.9&&t<85?'#b08274':'#000');
  let fl=0;[47.7,T_STAB].forEach((b,i)=>{const d=t-b;if(d>=0&&d<.6)fl=Math.max(fl,(d<.07||(d>.14&&d<.2)?1:Math.max(0,1-d/.6)*.5)*(i?1:.6))});$('flash').setAttribute('opacity',(fl*.85).toFixed(3));
  for(const n in SCENES)show($(n),n===id);
  let c=id==='map'?mapCam(t):(id==='rome'?romeCam(t):null)||(id==='sea'?[640,360,1]:mix3(S.slice(2,5),S.slice(5,8),ease(k)));
  let jx=0,jy=0;QUAKES.forEach(([a,d,m])=>{const q=t-a;if(q>=0&&q<d){const u=(1-q/d)*m;jx+=Math.sin(t*61)*u;jy+=Math.cos(t*53)*u}});
  if(id!=='map'&&id!=='sea'){jx+=Math.sin(t*.61)*3+Math.sin(t*1.37)*1.5;jy+=Math.cos(t*.53)*2.5}
  setCam(c[0]+jx/c[2],c[1]+jy/c[2],c[2]);
  const g={map:t<20?'gold':'ash',rome:t<40?'gold':'ember',sen:t<37?'gold':'night',shadow:'clear',goat:'ember',sea:'clear',crypt:'night'}[id];if(GR.className!==g)GR.className=g;
  SCENES[id][0](t);uiFrame(t);fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);SCENES[id][1](t);
  const L=lineAt(t);let sub='';if(L&&t<T_SNAP)sub=`<b class="${L[1]}">${WHO[L[1]].toUpperCase()}</b>${L[5]&&t>=L[0]+L[5][0]?L[5][1]:L[2]}`;if(sub!==lastSub){if(sub)$('sub').innerHTML=sub;$('sub').style.opacity=sub?1:0;lastSub=sub}}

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
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='POLISHING THE STATUES…';if(!loading)loading=loadClips(A.c,CLIPS);
  Promise.race([loading,new Promise(r=>setTimeout(r,12000))]).then(()=>{p.textContent=was;begin()})}
window.sagaSeek=function(t){playing=false;$('start').style.display='none';$('ctl').style.display='none';$('sub').style.transition='none';frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
if(!matchMedia('(min-width:1000px)').matches){FX.width=1280;FX.height=720}   // phones: a lighter canvas
frame(0);window.sagaReady=true;
