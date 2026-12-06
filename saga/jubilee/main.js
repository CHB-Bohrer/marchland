const LEN=102;
let t0=0,playing=false,done={},nxt={},lastSub='';

/* ---------- the script: [start, who, line, clip, length of the recording] ---------- */
const WHO={h:'The Herald',c:'Sir Charlton',j:'JT',g:'The Gods'};
const LINES=[
 [1.6,'h','Hear ye! Hear ye! You are invited!','h1',2.59],
 [5.0,'h','Sir Charlton is celebrating his Mille Jubilee!','h2',3.24],
 [8.8,'h','A celebration to honour 1,000 tiles obtained.','h3',3.7],
 [12.9,'h','A TRUE… and TRIUMPHANT… accomplishment!','h4',3.29],
 [17.5,'c','Greetings, lesser landholders. It is I. Sir Charlton.','c1',4.06],
 [22.4,'c','Nine hundred and ninety-nine…','c2',2.66],
 [25.6,'c','ONE. THOUSAND!','c3',1.7],
 [29.0,'c','Ahem. Preparations are well under way.','c4',3.02],
 [32.9,'c','The cake. One thousand layers. One for every tile.','c5',3.72],
 [38.6,'c','…Nine hundred and ninety-eight layers.','c6',2.88],
 [42.2,'c','Now. Some of my squares are looking a little… green.','c7',3.14],
 [45.7,'c','A rumour, started by Anna and Lina.','c8',2.74],
 [48.8,'c','We shall simply hang banners over them. No one will ever know.','c9',4.18],
 [53.9,'g','We. See. You.','g1',2.04],
 [56.8,'c','…Lovely weather we’re having.','c10',2.26],
 [60.0,'j','Darling. You counted the burned ones.','j1',1.94],
 [62.6,'c','Ashes are still tiles, my dear.','c11',2.59],
 [67.4,'c','And a statue, in my honour. A perfect likeness.','c12',3.67],
 [73.9,'c','All of Marchland is invited. Except Anna and Lina. They know what they did.','c13',5.4],
 [79.7,'c','And Mario. No sixty-sevens.','c14',2.5],
 [83.2,'c','Bring gifts. Wear your finest. And do not bring the plague.','c15',3.89],
 [90.2,'c','…Nine hundred and ninety-nine.','c16',3.22],
 [94.0,'h','The Jubilee will proceed as planned!','h5',2.47]];
const SHOTS=[ // [start, scene, cx0,cy0,z0, cx1,cy1,z1]
 [0,'scroll',640,360,1,640,356,1.05],
 [17.0,'hall',640,340,1.0,640,330,1.06],
 [22.0,'hall',640,318,1.3,640,312,1.38],
 [25.5,'hall',640,360,.96,640,360,.98],
 [27.9,'hall',640,470,1.6,640,476,1.7],
 [28.6,'hall',640,350,1.0,640,346,1.05],
 [32.4,'cake',560,420,1,560,-80,1],
 [37.0,'cake',740,250,.6,740,250,.63],
 [38.5,'cake',1060,320,1.7,1060,316,1.78],
 [41.7,'land',640,360,.9,640,360,1.0],
 [48.6,'land',640,360,1.0,640,360,1.1],
 [53.2,'land',640,360,1.1,640,360,1.12],
 [56.3,'hall',640,300,1.65,640,300,1.75],
 [59.4,'hall',630,330,1.0,630,330,1.06],
 [66.2,'statue',470,290,1.45,470,280,1.55],
 [69.6,'statue',700,380,1.0,700,380,.97],
 [73.4,'guests',640,360,1.0,640,375,1.06],
 [82.6,'card',640,360,1.0,640,360,1.03],
 [87.6,'card',1040,320,1.6,1040,320,1.66],
 [89.0,'card',640,360,1.0,640,360,1.04]];
const CUTS=[16.8,32.2,41.5,66.0,73.2,82.4];             // a quick dip to black between the sets
const FLASHES=[53.3];
const COUNT=[[0,997],[21.9,998],[23.1,999],[26.6,1000]];
const cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
function shotAt(t){let s=SHOTS[0],e=LEN;for(let i=0;i<SHOTS.length;i++)if(t>=SHOTS[i][0]){s=SHOTS[i];e=SHOTS[i+1]?SHOTS[i+1][0]:LEN}return [s,seg(t,s[0],e)]}
function blinkAt(t,ph){return ((t+ph*1.7)%3.9)<.13}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.3)return L;return null}
/* mouths move with the recordings themselves; without sound, with the line's own timing */
const MOUTH={c:0,j:0,h:0};
function mouth(who,t){if(A&&AN[who]){const a=AN[who],d=a.buf;a.node.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];const v=Math.sqrt(s/d.length);MOUTH[who]=clamp(v*7,0,1);return MOUTH[who]}
  const L=lineAt(t);if(L&&L[1]===who&&t>=L[0]&&t<L[0]+L[4])return .5+.5*Math.sin(t*19)*Math.sin(t*7.3);return 0}

/* ---------- the actors ---------- */
function actCh(c,t,e,lx,ly,tl,ph){c.breathe(t*.7,ph||0);c.blink(e==='cough'?false:blinkAt(t,ph||0));c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2)*2);c.talk(mouth('c',t))}
function hallFrame(t){
  const two=t>=59.4;
  P.jt.g.style.display=two?'':'none';
  if(two){P.ch.pose(830,320,.8)}else P.ch.pose(640,300,.92);
  let e='smug',lx=0,ly=0,tl=Math.sin(t*.8)*2;
  if(t<22)e='smug';
  else if(t<25.6){e='smug';ly=-4;tl+=Math.sin(t*3)*1.5}
  else if(t<27.9){e='laugh';tl=Math.sin(t*14)*4}
  else if(t<28.6){e='fear';ly=6}
  else if(t<32.2){e='smug';ly=t<29.2?6:0}
  else if(t<59.4){e='worry';lx=-6+Math.sin(t*5)*4;tl=Math.sin(t*1.5)*2}          // the gods are watching. lovely weather.
  else if(t<62.4){e='worry';lx=-7}
  else e='smug';
  actCh(P.ch,t,e,lx,ly,tl,0);
  P.ch.btns.forEach((b,i)=>b.setAttribute('opacity',i===1&&t>=28.0?0:1));
  if(two){const roll=t>=65.0;P.jt.breathe(t,2);P.jt.blink(!roll&&blinkAt(t,2.4));P.jt.set(t<62.4?'disgust':(roll?'disgust':'smug'));P.jt.look(roll?0:7,roll?-10:0);P.jt.tilt(roll?-6:2,0);P.jt.talk(mouth('j',t))}
  P.hero.blink(blinkAt(t,4));
}
function cakeFrame(t){
  const bitten=t>=37.0;
  if(bitten)P.cakeG.setAttribute('mask','url(#biteM)');else P.cakeG.removeAttribute('mask');
  P.crumbs.setAttribute('opacity',bitten?1:0);P.chCrumbs.setAttribute('opacity',bitten?1:0);
  P.chC.g.style.display=t>=36.95?'':'none';
  actCh(P.chC,t,t<38.5?'smug':(t<39.6?'smug':'laugh'),-5,0,Math.sin(t)*2,1);
}
function landFrame(t){
  P.sickG.forEach((g,i)=>g.setAttribute('opacity',(seg(t,42.6+i*.25,43.2+i*.25)*(.75+.25*Math.sin(t*4+i))).toFixed(3)));
  P.banners.forEach(b=>{const u=ease(seg(t,b.at,b.at+.45));b.g.setAttribute('opacity',seg(t,b.at,b.at+.1).toFixed(2));
    b.g.setAttribute('transform',`translate(${b.x} ${lerp(b.y-260,b.y,u)}) rotate(${(1-u)*20}) scale(${lerp(1.5,1,u)})`)});
  P.servants.forEach((s,i)=>{const u=seg(t,48.6+i*.7,52.6+i*.7),x=lerp(-60,1340,u),y=600-i*40+Math.abs(Math.sin(t*14+i))*-8;s.setAttribute('transform',`translate(${x} ${y})`)});
  P.flag.setAttribute('d',`M0,-60 L${28+Math.sin(t*8)*3},${-54+Math.sin(t*6)*2} L0,-46Z`);
}
function statueFrame(t){
  const u=ease(seg(t,67.0,67.8));P.veil.setAttribute('transform',`translate(0 ${u*620})`);P.veil.setAttribute('opacity',(1-seg(t,67.6,67.9)).toFixed(2));
  actCh(P.chS,t,t<70.4?'smug':'laugh',t<70?-7:-3,0,Math.sin(t*.9)*2,2);
  P.statue.tilt(0,0);
}
function guestsFrame(t){
  const u=ease(seg(t,73.6,75.4)),y=lerp(60,666,u);P.glClip.setAttribute('d',`M300,40 L980,40 L980,${y} L300,${y}Z`);P.glRoll.setAttribute('transform',`translate(0 ${y})`);
  P.glStrike.forEach((s,i)=>s.setAttribute('stroke-dashoffset',(120*(1-seg(t,76.7+i*.5,77.1+i*.5))).toFixed(1)));
  P.glStamp.setAttribute('opacity',seg(t,77.9,78.0).toFixed(2));
  P.glStamp.setAttribute('transform',`translate(830,540) rotate(-10) scale(${lerp(1.6,1,ease(seg(t,77.9,78.1)))})`);
  P.glNote.setAttribute('opacity',seg(t,80.6,81.0).toFixed(2));
  P.glNames.forEach((n,i)=>n.setAttribute('fill',i===9&&t>=80.4?'#a01a1a':'#3a2210'));
  const q=t>=76.5&&t<81.4;P.quill.setAttribute('opacity',q?1:0);
  if(q){const k=t<78?(t<77.2?seg(t,76.7,77.1):seg(t,77.2,77.6)):seg(t,80.6,81),row=t<77.2?10:(t<78?11:9.3);P.quill.setAttribute('transform',`translate(${t<78?lerp(590,694,k):lerp(760,860,k)} ${172+row*34-8+Math.sin(t*40)*2})`)}
}
function cardFrame(t){
  const coughing=t>=87.8&&t<89.0;
  let e='smug',lx=-6,ly=0,tl=Math.sin(t*.8)*2;
  if(coughing)e='cough';else if(t>=89&&t<94)e='sick';else if(t>=94)e='laugh';
  if(t>=89&&t<94){lx=5;ly=-6;tl=-4}
  actCh(P.chK,t,e,lx,ly,tl,3);
  P.chK.hand(coughing?Math.min(1,(t-87.8)*6):0);
  if(coughing)P.chK.tilt(8+Math.sin(t*30)*3,6);
  P.cardSmudge.setAttribute('opacity',(.45*seg(t,88.0,88.8)).toFixed(3));
  const f=ease(seg(t,94.3,94.55));P.final.setAttribute('opacity',seg(t,94.3,94.35).toFixed(2));P.final.setAttribute('transform',`translate(450 420) scale(${lerp(2.2,1,f)}) translate(-450 -420)`);
  P.cRays.setAttribute('transform',`rotate(${t*4} 450 360)`);
}
function scrollFrame(t){
  const u=ease(seg(t,.4,2.0)),half=lerp(0,470,u);P.scClip.setAttribute('d',`M${640-half},50 L${640+half},50 L${640+half},650 L${640-half},650Z`);
  P.rollers.forEach((r,i)=>r.setAttribute('transform',`translate(${640+(i?1:-1)*(half+6)} 0)`));
  const show=[.9,3.0,5.2,6.2,9.0];P.scT.forEach((x,i)=>{if(i>=5)return;const s=show[i],k=seg(t,s,s+.35);x.setAttribute('opacity',k.toFixed(2));if(i===1||i===3)x.setAttribute('transform',`translate(640 ${x.getAttribute('y')}) scale(${lerp(1.8,1,ease(k))}) translate(-640 ${-x.getAttribute('y')})`)});
  [13.0,13.4,14.3,14.8].forEach((s,i)=>P.scWords[i].setAttribute('fill-opacity',seg(t,s,s+.2).toFixed(2)));
  P.scAcc.setAttribute('opacity',seg(t,15.4,15.8).toFixed(2));
  P.seal.setAttribute('opacity',seg(t,15.9,16.0).toFixed(2));P.seal.setAttribute('transform',`translate(640 606) scale(${lerp(2.4,1,ease(seg(t,15.9,16.15)))})`);
  P.rays.setAttribute('transform',`rotate(${t*6} 640 340)`);
  P.trumps.forEach((tr,i)=>{const up=(t>.5&&t<2.6)||(t>15.9&&t<17)?-14:0;tr.setAttribute('transform',`rotate(${up+Math.sin(t*2+i)*2} 18 8)`)});
}
function uiFrame(t,scene){
  // the counter
  let n=COUNT[0][1];COUNT.forEach(([a,v])=>{if(t>=a)n=v});if(t>=89.3)n=999;
  const shown=(t>=17.6&&t<32.2)||(t>=88.6&&t<99.4);
  P.cnt.setAttribute('opacity',shown?(t>=88.6?seg(t,88.6,88.9):seg(t,17.6,18.1)).toFixed(2):0);
  P.cntN.textContent=n;P.cntN.setAttribute('fill',t>=89.3&&t<94.3?'#ff5a4a':'#f0d070');
  const pop=COUNT.concat([[89.3]]).reduce((m,[a])=>t>=a&&t<a+.3?1-(t-a)/.3:m,0);
  P.cntN.setAttribute('transform',`translate(1210 146) scale(${1+pop*.35}) translate(-1210 -146)`);
  // the button: from his belly, straight at you
  const bf=seg(t,28.0,28.55);P.btnFly.setAttribute('opacity',t>=28.0&&t<28.55?1:0);
  if(bf>0&&bf<1){const sx=640+(640-CAM.cx)*CAM.z,sy=360+(300+214*.92-CAM.cy)*CAM.z,k=bf*bf;P.btnFly.setAttribute('transform',`translate(${lerp(sx,700,k)} ${lerp(sy,330,k)-Math.sin(bf*Math.PI)*120}) rotate(${bf*900}) scale(${lerp(CAM.z*.92,26,k)})`)}
  P.crack.setAttribute('opacity',(t>=28.55?1-seg(t,30.6,31.6):0).toFixed(2));
  // the picture-in-picture
  const pipOn=(t>=42.0&&t<53.1)||(t>=73.8&&t<82.3);P.pip.setAttribute('opacity',(pipOn?Math.min(seg(t,42,42.4)+seg(t,73.8,74.2),1):0).toFixed(2));
  if(pipOn)actCh(P.chP,t,t<45.6?'worry':(t<48.7?'disgust':(t<73?'smug':(t>=76.6&&t<79.3?'disgust':'smug'))),-4,0,Math.sin(t)*3,5);
  // the gods
  const eo=ease(seg(t,53.4,54.2));P.eye.setAttribute('opacity',(seg(t,53.2,53.5)*(1-seg(t,56.0,56.3))).toFixed(3));
  P.lidT.setAttribute('transform',`translate(0 ${-eo*90})`);P.lidB.setAttribute('transform',`translate(0 ${eo*90})`);
  P.iris.setAttribute('transform',`translate(${Math.sin(t*1.1)*40} 0)`);
  P.redT.setAttribute('opacity',(.35*seg(t,53.3,54.4)*(1-seg(t,56.0,56.3))).toFixed(3));
}

/* ---------- effects, on the canvas ---------- */
const R=Math.random;
let fxP=[],lastT=0;
function fxCam(){const k=FX.width/1280;fx.setTransform(k*CAM.z,0,0,k*CAM.z,k*(640-CAM.cx*CAM.z),k*(360-CAM.cy*CAM.z))}
function fxScreen(){const k=FX.width/1280;fx.setTransform(k,0,0,k,0,0)}
function puff(x,y,r,a,c){const g=fx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);fx.fillStyle=g;fx.beginPath();fx.arc(x,y,r,0,6.284);fx.fill()}
function candle(x,y,t,i,s){s=s||1;const h=(14+4*Math.sin(t*13+i*2))*s;puff(x,y-6*s,34*s,.3,'255,170,80');fx.fillStyle='rgba(255,210,100,.95)';fx.beginPath();fx.moveTo(x-4*s,y);fx.quadraticCurveTo(x-4*s,y-h*.6,x+Math.sin(t*9+i)*2*s,y-h);fx.quadraticCurveTo(x+4*s,y-h*.6,x+4*s,y);fx.fill()}
const CONF=['#f0d070','#b070c0','#e04a5a','#5ac0e0','#7ae070','#ffffff'];
function confetti(n){for(let i=0;i<n;i++)fxP.push({k:'conf',x:R()*1280,y:-20-R()*80,vx:(R()-.5)*80,vy:120+R()*160,r:R()*6.28,vr:(R()-.5)*14,c:CONF[Math.floor(R()*CONF.length)],w:6+R()*6})}
function cannon(x,y,dir,n){for(let i=0;i<n;i++){const a=-Math.PI/2+dir*(.25+R()*.5),v=600+R()*500;fxP.push({k:'conf',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:R()*6.28,vr:(R()-.5)*14,c:CONF[Math.floor(R()*CONF.length)],w:6+R()*6,drag:1})}}
function fly(p,t,dt,s){p.a+=Math.sin(t*3+p.ph)*.3;p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;
  fx.fillStyle='rgba(210,225,235,.5)';fx.beginPath();fx.ellipse(p.x-s*.7,p.y-s*.8,s,s*.45,-.6+Math.sin(t*70+p.ph)*.6,0,6.284);fx.ellipse(p.x+s*.7,p.y-s*.8,s,s*.45,.6-Math.sin(t*70+p.ph)*.6,0,6.284);fx.fill();
  fx.fillStyle='#120e0a';fx.beginPath();fx.ellipse(p.x,p.y,s*.8,s*.6,p.a,0,6.284);fx.fill()}
function drawFx(t,scene){
  const dt=Math.min(.05,Math.max(0,t-lastT));lastT=t;
  fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);
  fxCam();
  if(scene==='scroll'){for(let i=0;i<14;i++){const u=(t*.08+i/14)%1;puff(100+((i*211)%1080),720-u*800,4+(i%3)*2,.9*(1-u),'255,220,120')}}
  if(scene==='hall'){
    P.chandC.forEach(([x,y],i)=>candle(x,y,t,i));
    if(t>=56.3&&t<59.4){for(let k=0;k<3;k++){const u=((t-56.3)*.9+k/3)%1;const x=640+[-70,64,-40][k],y=250+[0,10,-30][k]+u*90;fx.fillStyle=`rgba(190,230,255,${.9*(1-u*.6)})`;fx.beginPath();fx.moveTo(x,y-10);fx.quadraticCurveTo(x+7,y+2,x,y+6);fx.quadraticCurveTo(x-7,y+2,x,y-10);fx.fill()}}
  }
  if(scene==='cake'){
    P.cakeCandles.forEach(([x,y],i)=>candle(x,y,t,i,.9));
    if(t>=36.95&&t<37.4)for(let i=0;i<4;i++)puff(800+R()*80,400+R()*80,40,.4,'255,240,230');
  }
  if(scene==='land'){
    P.sickC.forEach((o,i)=>{const on=seg(t,42.6+i*.25,43.2+i*.25),cov=P.banners[i]&&t>=P.banners[i].at+.4;for(let k=0;k<3;k++){const u=(t*.35+k/3+i*.17)%1;
      const x=o.x+(cov?[-40,40,0][k]:Math.sin(t+k)*14),y=o.y+(cov?36:0)-u*(cov?40:70);puff(x,y,(cov?14:24)+u*30,(cov?.32:.45)*on*(1-u),'110,240,130')}});
    if(t>42.6&&t<53.3&&R()<.35){const o=P.sickC[Math.floor(R()*6)];fxP.push({k:'fly',x:o.x,y:o.y,a:R()*6.28,v:60+R()*60,ph:R()*6,born:t})}
  }
  if(scene==='statue'&&t>=67.0&&R()<.6)fxP.push({k:'spark',x:470+(R()-.5)*300,y:280+(R()-.5)*360,vy:-20-R()*40,born:t});
  if(scene==='guests'){candle(1100,620,t,1,1.4);candle(180,640,t,3,1.4)}
  if(scene==='card'&&t>=87.9&&t<91){const u=seg(t,87.9,90.5);for(let k=0;k<8;k++)puff(1000-u*320+Math.sin(t*2+k)*30-k*20,340+Math.cos(t*1.7+k)*30+k*8,50+u*70,.32*(1-seg(t,89.8,91)),'110,230,110')}
  // confetti and fireworks, on the screen itself
  fxScreen();
  if(at2('conf1',3.1))confetti(80);
  if(at2('conf2',26.6)){cannon(60,700,1,120);cannon(1220,700,-1,120);confetti(60)}
  if(scene==='hall'&&t>26.6&&t<31&&R()<.5)confetti(2);
  if(at2('conf3',67.1))confetti(70);
  if(at2('conf4',94.4)){cannon(60,700,1,110);cannon(1220,700,-1,110)}
  if(at2('sadconf',89.4))fxP.push({k:'conf',x:1100,y:200,vx:0,vy:40,r:0,vr:2,c:'#f0d070',w:9,sad:1});   // a single, sad piece of confetti
  if(scene==='hall'||scene==='scroll'||scene==='card'){}
  fxP=fxP.filter(p=>{
    if(p.k==='conf'){if(p.drag){p.vx*=Math.pow(.2,dt);p.vy=p.vy*Math.pow(.25,dt)+380*dt}p.x+=p.vx*dt+(p.drag?0:Math.sin(t*3+p.r)*20*dt);p.y+=p.vy*dt;p.r+=p.vr*dt;
      fx.save();fx.translate(p.x,p.y);fx.rotate(p.r);fx.scale(1,Math.cos(t*8+p.r));fx.fillStyle=p.c;fx.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);fx.restore();return p.y<780&&t<LEN}
    if(p.k==='fly'){fxCam();fly(p,t,dt,4);fxScreen();return t-p.born<4&&scene==='land'}
    if(p.k==='spark'){fxCam();p.y+=p.vy*dt;const a=Math.max(0,1-(t-p.born)/2);fx.fillStyle=`rgba(255,240,160,${a})`;fx.beginPath();const s=3+Math.sin(t*20+p.x)*2;fx.moveTo(p.x,p.y-s*2);fx.lineTo(p.x+s*.5,p.y);fx.lineTo(p.x,p.y+s*2);fx.lineTo(p.x-s*.5,p.y);fx.fill();fxScreen();return a>0&&scene==='statue'}
    return false});
}
const fxDone={};function at2(k,s){const t=CUR;if(t>=s&&t<s+.5&&!fxDone[k]){fxDone[k]=1;return true}return false}
let CUR=0;

/* ---------- frame ---------- */
const SCENES=['scroll','hall','cake','land','statue','guests','card'];
function frame(t){
  CUR=t;
  let f=0;if(t<.5)f=1-seg(t,0,.5);
  CUTS.forEach(c=>{if(t>=c-.2&&t<c)f=seg(t,c-.2,c);else if(t>=c&&t<c+.3)f=1-seg(t,c,c+.3)});
  if(t>=99.4)f=seg(t,99.4,101.4);
  $('fade').setAttribute('opacity',f.toFixed(3));
  const fl=FLASHES.reduce((m,a)=>{const d=t-a;return d>=0&&d<.4?Math.max(m,d<.08?1:.4*(1-d/.4)):m},0);$('flash').setAttribute('opacity',(fl*.6).toFixed(3));
  const [S,k]=shotAt(t),ke=ease(k);
  SCENES.forEach(id=>$(id).style.display=S[1]===id?'':'none');
  let jx=0,jy=0;if((t>28.55&&t<29.1)||(t>53.3&&t<54.4)||(t>89.3&&t<89.7)){jx=Math.sin(t*41)*3;jy=Math.cos(t*37)*3}
  setCam(lerp(S[2],S[5],ke)+jx,lerp(S[3],S[6],ke)+jy,lerp(S[4],S[7],ke));
  ({scroll:scrollFrame,hall:hallFrame,cake:cakeFrame,land:landFrame,statue:statueFrame,guests:guestsFrame,card:cardFrame})[S[1]](t);
  uiFrame(t,S[1]);
  drawFx(t,S[1]);
  const L=S[1]==='scroll'?null:lineAt(t);let sub='';if(L)sub=L[1]==='g'?L[2]:`<b class="${L[1]}">${WHO[L[1]].toUpperCase()}</b>${L[2]}`;
  if(sub!==lastSub){$('sub').innerHTML=sub;$('sub').style.opacity=sub?1:0;$('sub').classList.toggle('god',!!L&&L[1]==='g');lastSub=sub}
  $('sub').classList.toggle('top',S[1]==='land'||S[1]==='scroll');
}

/* ---------- the score: pomp, bar by bar, scheduled ahead on the audio clock ---------- */
const BAR=2.0;                                       // a brisk 120, a march
const SECTIONS=[ // [from, chords, loudness, melody density, style]
 [0,    [[50,'M'],[55,'M'],[57,'M'],[50,'M']],.75,.6,'march'],     // D G A D: the herald
 [17,   [[50,'M'],[47,'m'],[55,'M'],[57,'M']],.5,.35,'pomp'],      // D Bm G A: his hall
 [41.5, [[50,'m'],[46,'M'],[43,'m'],[45,'M']],.45,.7,'sneak'],     // Dm Bb Gm A: tiptoeing round the green squares
 [53,   [[50,'m']],0,0,'rest'],                                    // the gods
 [56.3, [[50,'M'],[47,'m'],[52,'m'],[45,'M']],.3,.2,'pomp'],       // awkward
 [66,   [[50,'M'],[54,'m'],[55,'M'],[57,'M']],.75,.5,'march'],     // the statue: glory
 [73.2, [[50,'M'],[55,'M'],[57,'M'],[50,'M']],.5,.45,'pomp'],      // the list
 [87.6, [[50,'M']],0,0,'rest'],                                    // the cough
 [94,   [[50,'M'],[55,'M'],[57,'M'],[50,'M']],.85,.6,'march'],     // as planned
 [100,  [[50,'M']],.7,0,'end']];
let MUS=null;
function musInit(){
  try{A.lp.disconnect()}catch(e){} try{A.sub.disconnect()}catch(e){}   // the Saga's drifting drone is not wanted at a party
  const bus=A.c.createGain();bus.gain.value=.9;const lp=A.c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;lp.Q.value=.5;
  const rev=A.c.createConvolver(),len=A.c.sampleRate*1.8,ir=A.c.createBuffer(2,len,A.c.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  rev.buffer=ir;const wet=A.c.createGain();wet.gain.value=.25;
  bus.connect(lp);lp.connect(A.music);lp.connect(rev);rev.connect(wet);wet.connect(A.music);
  A.music.gain.value=.55;A.wind.gain.value=0;MUS={bus,next:0,t0:A.c.currentTime};
}
function tone(f,at,dur,vol,type,att,rel,dest){const o=A.c.createOscillator(),g=A.c.createGain();o.type=type||'triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+(att||.02));g.gain.setValueAtTime(vol,at+Math.max(att||.02,dur-(rel||.3)));g.gain.linearRampToValueAtTime(0,at+dur);
  o.connect(g);g.connect(dest||MUS.bus);o.start(at);o.stop(at+dur+.05)}
function brass(f,at,dur,vol,vib){const g=A.c.createGain(),lp=A.c.createBiquadFilter();lp.type='lowpass';lp.Q.value=2;
  lp.frequency.setValueAtTime(300,at);lp.frequency.linearRampToValueAtTime(f*6,at+.06);lp.frequency.linearRampToValueAtTime(f*3.5,at+dur);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.03);g.gain.setValueAtTime(vol*.85,at+Math.max(.04,dur-.08));g.gain.linearRampToValueAtTime(0,at+dur);
  [0,7].forEach(dt=>{const o=A.c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;
    if(vib){const v=A.c.createOscillator(),vg=A.c.createGain();v.frequency.value=vib;vg.gain.setValueAtTime(0,at);vg.gain.linearRampToValueAtTime(f*.04,at+dur*.6);v.connect(vg);vg.connect(o.frequency);v.start(at);v.stop(at+dur+.05)}
    o.connect(lp);o.start(at);o.stop(at+dur+.05)});
  lp.connect(g);g.connect(MUS.bus)}
function snare(at,vol){const s=A.c.createBufferSource();s.buffer=A.noise;const f=A.c.createBiquadFilter();f.type='highpass';f.frequency.value=1800;const g=A.c.createGain();
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+.14);s.connect(f);f.connect(g);g.connect(MUS.bus);s.start(at,Math.random());s.stop(at+.16)}
function kick(at,vol){const o=A.c.createOscillator(),g=A.c.createGain();o.frequency.setValueAtTime(110,at);o.frequency.exponentialRampToValueAtTime(45,at+.18);g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+.3);o.connect(g);g.connect(MUS.bus);o.start(at);o.stop(at+.32)}
function chordNotes(root,q){return [root,root+(q==='m'?3:4),root+7]}
function score(t){
  if(!MUS)musInit();
  while(MUS.next*BAR<t+1.0&&MUS.next*BAR<LEN-1){
    const b=MUS.next++,bt=b*BAR,at=MUS.t0+bt;let S=SECTIONS[0];SECTIONS.forEach(s=>{if(bt>=s[0]-.01)S=s});
    const st=S[4];if(st==='rest')continue;
    const ci=Math.floor((bt-S[0]+.01)/BAR)%S[1].length,[root,q]=S[1][ci],cn=chordNotes(root,q),L=S[2];const B=BAR/4;
    if(st==='end'){cn.forEach(n=>{brass(hz(n+12),at,3.2,.05*L);tone(hz(n),at,3.4,.04*L,'triangle',.05,1.2)});kick(at,.4);continue}
    if(st==='march'){
      cn.forEach(n=>tone(hz(n+12),at,BAR*1.05,.03*L,'sawtooth',.1,.3));
      [0,2].forEach(k=>tone(hz(root-12),at+k*B,B*1.6,.14*L,'triangle',.01,.15));[1,3].forEach(k=>tone(hz(root-5),at+k*B,B*.9,.1*L,'triangle',.01,.1));
      [0,2].forEach(k=>kick(at+k*B,.32*L));[1,3].forEach(k=>snare(at+k*B,.16*L));if(b%2)snare(at+3.5*B,.1*L);
      const pat=[[2,0],[1,.5],[2,1],[0,1.5],[1,2],[2,2.5],[1,3]];pat.forEach(([n,k],j)=>{if(((b*5+j*3)%10)/10<S[3])brass(hz(cn[n]+12),at+k*B,B*.45,.035*L)})
    }else if(st==='pomp'){
      cn.forEach(n=>tone(hz(n+12),at,BAR*1.1,.03*L,'triangle',.3,.5));
      tone(hz(root-12),at,B*1.8,.13*L,'sine',.02,.2);tone(hz(root-5),at+2*B,B*1.8,.1*L,'sine',.02,.2);
      [0,1,2,3].forEach(k=>{if(((b*7+k*3)%10)/10<S[3])tone(hz(cn[[0,2,1,2][k]]+24),at+k*B,B*.7,.045*L,'triangle',.01,.2)})
    }else if(st==='sneak'){                                        // pizzicato on tiptoe
      [0,1,2,3,4,5,6,7].forEach(k=>{const n=[0,2,1,2,0,2,1,2][k];if(k%2===0||((b*3+k)%10)/10<S[3])tone(hz(cn[n]+(k%4===0?0:12)),at+k*B/2,.16,.09*L,'triangle',.005,.12)});
      tone(hz(root-12),at,.2,.16*L,'sine',.005,.15);tone(hz(root-12),at+2*B,.2,.14*L,'sine',.005,.15)
    }
  }
}
function fanfare(at,v){const s=[[62,0,.14],[62,.16,.14],[62,.32,.14],[69,.48,.5],[66,1.0,.16],[69,1.18,.9]];s.forEach(([n,o,d])=>{brass(hz(n+12),at+o,d,.07*v);brass(hz(n),at+o,d,.04*v)});
  [0,.48,1.18].forEach(o=>kick(at+o,.4*v))}
function sadTrombone(at){[[58,0,.42],[57,.45,.42],[56,.9,.42],[55,1.35,1.6]].forEach(([n,o,d],i)=>brass(hz(n-12),at+o,d,.11,i===3?6:0))}

/* ---------- sound effects ---------- */
function sfxThunder(v){if(!A)return;burst(140,.7,2.4,.9*v,'lowpass');burst(2400,.6,.35,.45*v,'highpass');thump(.6*v)}
function sfxChime(f){if(!A)return;const n=A.c.currentTime;[f,f*1.5,f*2].forEach((x,i)=>{const o=A.c.createOscillator(),g=A.c.createGain();o.type='sine';o.frequency.value=x;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.09-i*.025,n+.01);g.gain.exponentialRampToValueAtTime(.0005,n+1.2);o.connect(g);g.connect(A.sfx);o.start(n);o.stop(n+1.3)})}
function sfxPop(){if(!A)return;const n=A.c.currentTime,o=A.c.createOscillator(),g=A.c.createGain();o.type='sine';o.frequency.setValueAtTime(500,n);o.frequency.exponentialRampToValueAtTime(1600,n+.08);g.gain.setValueAtTime(.4,n);g.gain.exponentialRampToValueAtTime(.001,n+.12);o.connect(g);g.connect(A.sfx);o.start(n);o.stop(n+.14);
  const w=A.c.createOscillator(),wg=A.c.createGain();w.type='sine';w.frequency.setValueAtTime(1800,n+.05);w.frequency.exponentialRampToValueAtTime(400,n+.5);wg.gain.setValueAtTime(.12,n+.05);wg.gain.exponentialRampToValueAtTime(.001,n+.5);w.connect(wg);wg.connect(A.sfx);w.start(n+.05);w.stop(n+.52)}
function sfxCrack(){if(!A)return;thump(.9);burst(5000,.8,.25,.5,'highpass');setTimeout(()=>{if(A)burst(3500,1,.4,.25,'highpass')},90);setTimeout(()=>{if(A)burst(6000,2,.2,.18,'highpass')},230)}
function sfxWhoosh(){if(!A)return;const s=A.c.createBufferSource();s.buffer=A.noise;const f=A.c.createBiquadFilter();f.type='bandpass';f.Q.value=2;const n=A.c.currentTime;f.frequency.setValueAtTime(400,n);f.frequency.exponentialRampToValueAtTime(2400,n+.35);
  const g=A.c.createGain();g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.3,n+.2);g.gain.linearRampToValueAtTime(0,n+.4);s.connect(f);f.connect(g);g.connect(A.sfx);s.start(n,Math.random());s.stop(n+.45);setTimeout(()=>{if(A)thump(.35)},420)}
function sfxChomp(){if(!A)return;burst(700,1.2,.12,.6,'lowpass');thump(.5);setTimeout(()=>{if(A){burst(900,1,.1,.5,'lowpass');thump(.4)}},180)}
function sfxScratch(){if(!A)return;for(let i=0;i<5;i++)setTimeout(()=>{if(A)burst(3000+Math.random()*2000,6,.06,.18)},i*70)}
function sfxCrowd(){if(!A)return;for(let i=0;i<14;i++)setTimeout(()=>{if(A)voice(160+Math.random()*180,.5+Math.random()*.4,.05)},i*60)}
function sfxRoll(a,b){for(let s=a;s<b;s+=.05){const at=MUS.t0+s;snare(at,.05+.1*(s-a)/(b-a))}}
function sfxCough(){if(!A)return;const n=A.c.currentTime;burst(380,1.4,.22,.7,'bandpass');voice(95,.28,.08);setTimeout(()=>{if(A){burst(320,1.2,.26,.65,'bandpass');voice(88,.3,.08)}},300);setTimeout(()=>{if(A)burst(300,1,.32,.55,'bandpass')},640)}
let BZ=null;
function buzzInit(){const o=A.c.createOscillator(),lf=A.c.createOscillator(),lg=A.c.createGain(),bp=A.c.createBiquadFilter(),g=A.c.createGain();
  o.type='sawtooth';o.frequency.value=230;lf.frequency.value=23;lg.gain.value=14;lf.connect(lg);lg.connect(o.frequency);bp.type='bandpass';bp.frequency.value=520;bp.Q.value=2;g.gain.value=0;
  o.connect(bp);bp.connect(g);g.connect(A.sfx);o.start();lf.start();BZ=g}
function sounds(t){
  if(!A)return;
  score(t);
  const at=(key,time)=>{if(t>=time&&!done[key]){done[key]=1;return t<time+.5}return false};
  if(!BZ)buzzInit();BZ.gain.value=t>42.6&&t<53.2?.045:0;
  if(at('f1',.55))fanfare(MUS.t0+.6,1);
  if(at('st1',2.95))sfxChime(880);if(at('st2',6.15))sfxChime(988);
  [[13.0,659],[13.4,784],[14.3,880],[14.8,1175]].forEach(([s,f],i)=>{if(at('w'+i,s))sfxChime(f)});
  if(at('seal',15.9))thump(.8);
  if(at('fan2',15.95))fanfare(MUS.t0+16.0,.6);
  COUNT.forEach(([a],i)=>{if(i&&at('cn'+i,a))sfxChime(i===3?1318:1046)});
  if(at('k1000',26.55)){fanfare(MUS.t0+26.6,1.1);sfxCrowd();thump(.9)}
  if(at('pop',28.0))sfxPop();if(at('crack',28.55))sfxCrack();
  if(at('chomp',36.9))sfxChomp();
  P.banners.forEach((b,i)=>{if(at('bn'+i,b.at))sfxWhoosh()});
  if(at('thunder',53.3))sfxThunder(1);
  if(at('gulp',59.0))voice(140,.25,.12);
  if(at('roll',66.2))sfxRoll(66.2,67.0);
  if(at('crash',67.0)){burst(4000,.4,1.6,.4,'highpass');thump(.8);sfxCrowd()}
  if(at('scr1',76.7))sfxScratch();if(at('scr2',77.2))sfxScratch();if(at('stamp',77.9))thump(.9);if(at('scr3',80.6))sfxScratch();
  if(at('cough',87.8))sfxCough();
  if(at('flip',89.3)){thump(.8);sadTrombone(MUS.t0+89.4)}
  if(at('stamp2',94.3)){thump(1);fanfare(MUS.t0+94.4,1.1);sfxCrowd()}
  LINES.forEach((L,i)=>{if(at('L'+i,L[0]))say(L)});
}
const CLIPS={},AN={};
function loadClips(){LINES.forEach(L=>{const id=L[3];if(CLIPS[id]!==undefined)return;CLIPS[id]=null;
  fetch('vo/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>A.c.decodeAudioData(b)).then(buf=>{CLIPS[id]=buf}).catch(()=>{})})}
function say(L){const buf=CLIPS[L[3]];if(!buf)return;const s=A.c.createBufferSource();s.buffer=buf;const g=A.c.createGain();g.gain.value=L[1]==='g'?1.35:1.5;
  const who=L[1];if(!AN[who]){const a=A.c.createAnalyser();a.fftSize=1024;AN[who]={node:a,buf:new Float32Array(1024)}}
  s.connect(AN[who].node);s.connect(g);g.connect(A.master);s.start()}

/* ---------- run ---------- */
function loop(){if(!playing)return;const t=(performance.now()-t0)/1000;frame(Math.min(t,LEN));sounds(t);if(t<LEN)requestAnimationFrame(loop);else playing=false}
function unlockAudio(){                              // iPhones keep Web Audio silent on the ring/silent switch unless the page asks for media playback
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const a=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');a.play().catch(()=>{})}catch(e){}
  if(A){try{const b=A.c.createBuffer(1,1,22050),s=A.c.createBufferSource();s.buffer=b;s.connect(A.c.destination);s.start(0)}catch(e){}}
}
function start(){
  if(!A){try{initAudio()}catch(e){A=null}}
  unlockAudio();
  if(A&&A.c.state==='suspended')A.c.resume();
  if(A)loadClips();
  done={};nxt={};fxP=[];lastT=0;for(const k in fxDone)delete fxDone[k];if(A){if(!MUS)musInit();MUS.next=0;MUS.t0=A.c.currentTime+.05}
  t0=performance.now();playing=true;loop();
}
window.sagaSeek=function(t){playing=false;lastT=t-.016;frame(t)};
$('start').addEventListener('click',()=>{$('start').style.display='none';start()});
$('rep').addEventListener('click',()=>{$('start').style.display='none';start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
frame(0);
