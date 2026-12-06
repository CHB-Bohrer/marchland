const LEN=99;
let playing=false,done={},lastSub='',CUR=0;

/* ---------- the script: [start, who, line, clip, length of the recording] ---------- */
const WHO={h:'The Herald',c:'Sir Charlton',j:'JT'};
const LINES=[
 [1.6,'h','Hear ye! Hear ye! You are invited!','h1',2.71],
 [5.0,'h','Sir Charlton is celebrating his Mille Jubilee!','h2',3.34],
 [8.8,'h','A celebration to honour 1,000 tiles obtained.','h3',3.79],
 [12.9,'h','A TRUE and TRIUMPHANT accomplishment!','h4',3.17],
 [17.5,'c','Greetings, lesser landholders. It is I, Sir Charlton.','c1',3.98],
 [22.4,'c','Nine hundred and ninety-nine…','c2',2.57],
 [25.5,'c','ONE THOUSAND!','c3',1.34],
 [29.2,'c','Now then. Preparations are well under way.','c4',3.36],
 [33.2,'c','The cake! One thousand layers. One for every tile.','c5',3.72],
 [39.0,'c','…Nine hundred and ninety-eight layers.','c6',2.83],
 [42.8,'c','Behold! My kingdom. One thousand tiles.','c7',3.14],
 [46.6,'c','Now, some of them are looking a little green.','c8',2.71],
 [50.0,'c','So I have hung a banner over every single one.','c9',3.12],
 [56.2,'c','Problem solved.','c10',1.37],
 [60.0,'j','Darling. The banners are turning green.','j1',2.06],
 [62.6,'c','Festive!','c11',.98],
 [67.4,'c','And a statue, in my honour. A perfect likeness.','c12',3.65],
 [73.9,'c','All of Marchland is invited. Except Anna and Lina. They know what they did.','c13',5.3],
 [79.7,'c','And Mario. No sixty-sevens.','c14',2.54],
 [83.2,'c','Bring gifts. Wear your finest. And do not bring the plague.','c15',3.86],
 [88.6,'c','We have plenty.','c16',1.44],
 [91.0,'h','You are invited! Attendance is mandatory.','h5',3.38]];
const SHOTS=[ // [start, scene, cx0,cy0,z0, cx1,cy1,z1]   (the land has a camera of its own: landCam)
 [0,'scroll',640,360,1,640,356,1.05],
 [16.8,'hall',640,340,1.0,640,330,1.06],
 [22.0,'hall',640,318,1.3,640,312,1.38],
 [25.4,'hall',640,360,.96,640,360,.98],
 [27.9,'hall',640,470,1.6,640,476,1.7],
 [28.6,'hall',640,350,1.0,640,346,1.05],
 [32.6,'cake',560,420,1,560,-80,1],
 [37.4,'cake',740,250,.6,740,250,.63],
 [38.9,'cake',1060,320,1.7,1060,316,1.78],
 [42.2,'land',640,360,1,640,360,1],
 [59.4,'hall',630,330,1.0,630,330,1.06],
 [66.0,'statue',470,290,1.45,470,280,1.55],
 [69.6,'statue',700,380,1.0,700,380,.97],
 [73.2,'guests',640,360,1.0,640,375,1.06],
 [82.4,'card',640,360,1.0,640,360,1.04],
 [88.3,'card',1040,320,1.6,1040,320,1.7],
 [90.6,'card',640,360,1.0,640,360,1.04]];
const CUTS=[16.8,32.6,42.2,59.4,66.0,73.2,82.4];         // a quick dip to black between the sets
const COUNT=[[0,997],[21.9,998],[23.1,999],[26.4,1000]];
const T_POP=28.0,T_CRACK=28.55,T_BITE=37.4,T_SOLVED=56.2,T_TADA=57.9,T_VEIL=67.0,T_FLY0=87.2,T_FLY1=90.5,T_STAMP=92.7;
const cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
function shotAt(t){let s=SHOTS[0],e=LEN;for(let i=0;i<SHOTS.length;i++)if(t>=SHOTS[i][0]){s=SHOTS[i];e=SHOTS[i+1]?SHOTS[i+1][0]:LEN}return [s,seg(t,s[0],e)]}
function landCam(t){                                    // from his keep, out to the whole kingdom; in to watch the banners land; out again
  const L=P.land,f=L.fit,A=[L.main.x,L.main.y,2.6],W=[L.cx,L.cy,f],F=[lerp(L.cx,L.focus.x,.8),lerp(L.cy,L.focus.y,.8),2.1];
  const mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.exp(lerp(Math.log(a[2]),Math.log(b[2]),k))];
  if(t<43.0)return A;
  if(t<46.4)return mix(A,W,ease(seg(t,43.0,46.4)));
  if(t<50.3)return [W[0],W[1],f*(1+.03*seg(t,46.4,50.3))];
  if(t<52.2)return mix([W[0],W[1],f*1.03],F,ease(seg(t,50.3,52.2)));
  if(t<53.2)return F;
  if(t<55.8)return mix(F,W,ease(seg(t,53.2,55.8)));
  return [W[0],W[1],f*(1+.04*seg(t,55.8,59.4))];
}
function blinkAt(t,ph){return ((t+ph*1.7)%3.9)<.13}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.3)return L;return null}
/* mouths move with the recordings themselves; without sound, with the line's own timing */
function mouth(who,t){if(A&&AN[who]&&!muted){const a=AN[who],d=a.buf;a.node.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];return clamp(Math.sqrt(s/d.length)*8,0,1)}
  const L=lineAt(t);if(L&&L[1]===who&&t>=L[0]&&t<L[0]+L[4])return .5+.5*Math.sin(t*19)*Math.sin(t*7.3);return 0}

/* ---------- the actors ---------- */
function actCh(c,t,e,lx,ly,tl,ph){c.breathe(t*.7,ph||0);c.blink(blinkAt(t,ph||0));c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2)*2);c.talk(mouth('c',t))}
function hallFrame(t){
  const two=t>=59.4;
  P.jt.g.style.display=two?'':'none';
  if(two)P.ch.pose(790,320,.8);else P.ch.pose(640,300,.92);
  let e='smug',lx=0,ly=0,tl=Math.sin(t*.8)*2;
  if(t<22)e='smug';
  else if(t<25.5){e='smug';ly=-4;tl+=Math.sin(t*3)*1.5}
  else if(t<T_POP){e='laugh';tl=Math.sin(t*14)*4}
  else if(t<28.6){e='fear';ly=6}
  else if(t<33){e='smug';ly=t<29.2?6:0}
  else if(t<62.5){e='worry';lx=7;ly=-2}                                  // he looks at the banner too
  else if(t<64.6){e='laugh';tl=Math.sin(t*14)*3}
  else e='smug';
  actCh(P.ch,t,e,lx,ly,tl,0);
  P.ch.btns.forEach((b,i)=>b.setAttribute('opacity',i===1&&t>=T_POP?0:1));
  P.hallGreen.setAttribute('opacity',two?(.6*seg(t,59.4,60.4)*(.85+.15*Math.sin(t*3))).toFixed(3):0);
  if(two){const roll=t>=64.2;P.jt.breathe(t,2);P.jt.blink(!roll&&blinkAt(t,2.4));P.jt.set('disgust');P.jt.look(roll?0:7,roll?-10:-2);P.jt.tilt(roll?-6:3,0);P.jt.talk(mouth('j',t))}
  P.hero.blink(blinkAt(t,4));
}
function cakeFrame(t){
  const bitten=t>=T_BITE;
  if(bitten)P.cakeG.setAttribute('mask','url(#biteM)');else P.cakeG.removeAttribute('mask');
  P.crumbs.setAttribute('opacity',bitten?1:0);P.chCrumbs.setAttribute('opacity',bitten?1:0);
  P.chC.g.style.display=bitten?'':'none';
  actCh(P.chC,t,'smug',t<38.9?-5:0,0,Math.sin(t)*2,1);
}
function landFrame(t){
  const NB=P.sickG.length;
  P.sickG.forEach((g,i)=>{const s=SICK_T0+SICK_SPAN*i/NB;g.setAttribute('opacity',(seg(t,s,s+.35)*(.82+.18*Math.sin(t*5+i))).toFixed(3))});
  P.banners.forEach(b=>{const u=seg(t,b.at,b.at+.4),st=u<=0?0:(u>=1?2:1);if(st===b.s&&st!==1)return;b.s=st;
    if(!st){b.g.style.display='none';return}b.g.style.display='';const e=1-Math.pow(1-u,3);
    b.g.setAttribute('transform',`translate(${b.x} ${lerp(b.y-90,b.y,e)}) rotate(${lerp(30,b.rot,e)}) scale(${lerp(2.2,1,e)})`)});
  if(P.flag)P.flag.setAttribute('d',`M0,-62 L${28+Math.sin(t*8)*3},${-55+Math.sin(t*6)*2} L0,-47Z`);
}
function statueFrame(t){
  const u=ease(seg(t,T_VEIL,T_VEIL+.8));P.veil.setAttribute('transform',`translate(0 ${u*620})`);P.veil.setAttribute('opacity',(1-seg(t,T_VEIL+.6,T_VEIL+.9)).toFixed(2));
  actCh(P.chS,t,t<71.2?'smug':'laugh',t<70?-7:-3,0,Math.sin(t*.9)*2,2);
}
function guestsFrame(t){
  const u=ease(seg(t,73.4,75.2)),y=lerp(60,666,u);P.glClip.setAttribute('d',`M300,40 L980,40 L980,${y} L300,${y}Z`);P.glRoll.setAttribute('transform',`translate(0 ${y})`);
  P.glStrike.forEach((s,i)=>s.setAttribute('stroke-dashoffset',(120*(1-seg(t,76.7+i*.5,77.1+i*.5))).toFixed(1)));
  P.glStamp.setAttribute('opacity',seg(t,77.9,78.0).toFixed(2));
  P.glStamp.setAttribute('transform',`translate(830,540) rotate(-10) scale(${lerp(1.6,1,ease(seg(t,77.9,78.1)))})`);
  P.glNote.setAttribute('opacity',seg(t,80.6,81.0).toFixed(2));
  P.glNames.forEach((n,i)=>n.setAttribute('fill',i===9&&t>=80.4?'#a01a1a':'#3a2210'));
  const q=t>=76.5&&t<81.4;P.quill.setAttribute('opacity',q?1:0);
  if(q){const k=t<78?(t<77.2?seg(t,76.7,77.1):seg(t,77.2,77.6)):seg(t,80.6,81),row=t<77.2?10:(t<78?11:9.3);P.quill.setAttribute('transform',`translate(${t<78?lerp(590,694,k):lerp(760,860,k)} ${172+row*34-8+Math.sin(t*40)*2})`)}
}
function flyPos(t){return [1040+Math.cos(t*4.3)*120+Math.sin(t*9)*14,235+Math.sin(t*5.7)*42]}
function cardFrame(t){
  let e='smug',lx=-6,ly=0,tl=Math.sin(t*.8)*2;
  if(t>=T_FLY0&&t<88.5){const p=flyPos(t);e='disgust';lx=clamp((p[0]-1040)/14,-8,8);ly=-6}   // something is buzzing round his head
  else if(t>=88.5&&t<T_FLY1){e='smug';lx=0;tl=-5}
  else if(t>=T_FLY1)e='laugh';
  actCh(P.chK,t,e,lx,ly,tl,3);
  const f=ease(seg(t,T_STAMP,T_STAMP+.25));P.final.setAttribute('opacity',seg(t,T_STAMP,T_STAMP+.05).toFixed(2));P.final.setAttribute('transform',`translate(450 420) scale(${lerp(2.2,1,f)}) translate(-450 -420)`);
  P.cRays.setAttribute('transform',`rotate(${t*4} 450 360)`);
}
function scrollFrame(t){
  const u=ease(seg(t,.4,2.0)),half=lerp(0,470,u);P.scClip.setAttribute('d',`M${640-half},50 L${640+half},50 L${640+half},650 L${640-half},650Z`);
  P.rollers.forEach((r,i)=>r.setAttribute('transform',`translate(${640+(i?1:-1)*(half+6)} 0)`));
  const show=[.9,3.0,5.2,6.2,9.0];P.scT.forEach((x,i)=>{if(i>=5)return;const s=show[i],k=seg(t,s,s+.35);x.setAttribute('opacity',k.toFixed(2));if(i===1||i===3)x.setAttribute('transform',`translate(640 ${x.getAttribute('y')}) scale(${lerp(1.8,1,ease(k))}) translate(-640 ${-x.getAttribute('y')})`)});
  [12.95,13.2,13.75,14.0].forEach((s,i)=>P.scWords[i].setAttribute('fill-opacity',seg(t,s,s+.2).toFixed(2)));
  P.scAcc.setAttribute('opacity',seg(t,14.9,15.3).toFixed(2));
  P.seal.setAttribute('opacity',seg(t,15.95,16.05).toFixed(2));P.seal.setAttribute('transform',`translate(640 606) scale(${lerp(2.4,1,ease(seg(t,15.95,16.2)))})`);
  P.rays.setAttribute('transform',`rotate(${t*6} 640 340)`);
  P.trumps.forEach((tr,i)=>{const up=(t>.1&&t<1.7)||(t>15.4&&t<17)?-14:0;tr.setAttribute('transform',`rotate(${up+Math.sin(t*2+i)*2} 18 8)`)});
}
function uiFrame(t,scene){
  // the tile counter
  let n=COUNT[0][1];COUNT.forEach(([a,v])=>{if(t>=a)n=v});
  const shown=(t>=17.6&&t<32.6)||t>=T_STAMP;
  P.cnt.setAttribute('opacity',shown?(t>=T_STAMP?seg(t,T_STAMP,T_STAMP+.3):seg(t,17.6,18.1)).toFixed(2):0);
  P.cntN.textContent=n;
  const pop=COUNT.reduce((m,[a])=>t>=a&&t<a+.3?1-(t-a)/.3:m,0);
  P.cntN.setAttribute('transform',`translate(1210 146) scale(${1+pop*.35}) translate(-1210 -146)`);
  // the button: from his belly, straight at you
  const bf=seg(t,T_POP,T_CRACK);P.btnFly.setAttribute('opacity',t>=T_POP&&t<T_CRACK?1:0);
  if(bf>0&&bf<1){const sx=640+(640-CAM.cx)*CAM.z,sy=360+(300+214*.92-CAM.cy)*CAM.z,k=bf*bf;P.btnFly.setAttribute('transform',`translate(${lerp(sx,700,k)} ${lerp(sy,330,k)-Math.sin(bf*Math.PI)*120}) rotate(${bf*900}) scale(${lerp(CAM.z*.92,26,k)})`)}
  P.crack.setAttribute('opacity',(t>=T_CRACK?1-seg(t,30.8,31.8):0).toFixed(2));
  // the host, in the corner, while the map and the list are on
  const land=t>=42.6&&t<59.3,list=t>=73.6&&t<82.3,pipOn=land||list;
  P.pip.setAttribute('opacity',(pipOn?Math.min(seg(t,42.6,43.0)+seg(t,73.6,74.0),1):0).toFixed(2));
  if(pipOn)actCh(P.chP,t,land?(t<46.5?'smug':(t<50?'worry':(t<T_SOLVED?'smug':'laugh'))):(t>=76.6&&t<79.3?'disgust':'smug'),-4,0,Math.sin(t)*3,5);
  // the plague count
  const pOn=t>=SICK_T0-.2&&t<59.3;P.plg.setAttribute('opacity',pOn?seg(t,SICK_T0-.2,SICK_T0+.2).toFixed(2):0);
  if(pOn){const N=P.land.n,up=Math.round(N*seg(t,SICK_T0,SICK_T0+SICK_SPAN+.3));let cov=0;P.banners.forEach(b=>{if(t>=b.at+.3)cov++});
    const v=Math.max(0,up-cov),zero=cov>=N&&N>0;P.plgN.textContent=v;P.plgN.setAttribute('fill',zero?'#f0d070':'#c6ffa8');
    P.plgS.textContent=zero&&t>=T_SOLVED+.2?'sick squares (that anyone can see)':'sick squares'}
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
function drawFly(x,y,t,s){fx.fillStyle='rgba(210,225,235,.6)';fx.beginPath();fx.ellipse(x-s*.7,y-s*.8,s,s*.45,-.6+Math.sin(t*70)*.6,0,6.284);fx.ellipse(x+s*.7,y-s*.8,s,s*.45,.6-Math.sin(t*70)*.6,0,6.284);fx.fill();
  fx.fillStyle='#120e0a';fx.beginPath();fx.ellipse(x,y,s*.8,s*.6,0,0,6.284);fx.fill()}
const fxDone={};function once(k,s){if(CUR>=s&&CUR<s+.5&&!fxDone[k]){fxDone[k]=1;return true}return false}
function drawFx(t,scene){
  const dt=Math.min(.05,Math.max(0,t-lastT));lastT=t;
  fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);
  fxCam();
  if(scene==='scroll'){for(let i=0;i<14;i++){const u=(t*.08+i/14)%1;puff(100+((i*211)%1080),720-u*800,4+(i%3)*2,.9*(1-u),'255,220,120')}}
  if(scene==='hall'){
    P.chandC.forEach(([x,y],i)=>candle(x,y,t,i));
    if(t>=59.4){const a=seg(t,59.6,60.6);for(let k=0;k<7;k++){const u=(t*.22+k/7)%1;puff(900+((k*53)%160)+Math.sin(t+k)*10,500-u*240,26+u*46,.34*a*(1-u),'110,235,125')}
      [0,1].forEach(i=>drawFly(980+Math.cos(t*(3+i)+i*2)*70,330+Math.sin(t*(4.4+i))*60,t,4))}
  }
  if(scene==='cake'){
    P.cakeCandles.forEach(([x,y],i)=>candle(x,y,t,i,.9));
    if(t>=T_BITE&&t<T_BITE+.4)for(let i=0;i<4;i++)puff(800+R()*80,400+R()*80,40,.4,'255,240,230');
  }
  if(scene==='land'){                                     // the green rises off the sick squares, and goes on rising from under the banners
    const S=P.sickC,N=S.length,st=Math.max(1,Math.round(N/70));
    for(let i=0;i<N;i+=st){const o=S[i],s0=SICK_T0+SICK_SPAN*i/N,on=seg(t,s0,s0+.5);if(!on)continue;const cov=t>=P.banners[i].at+.3,u=(t*.3+i*.137)%1;
      puff(o.x+Math.sin(t*1.3+i)*4+(cov?(i%2?9:-9):0),o.y-u*(cov?16:30),(cov?7:11)+u*14,(cov?.3:.42)*on*(1-u),'120,245,140')}
  }
  if(scene==='statue'&&t>=T_VEIL&&R()<.6)fxP.push({k:'spark',x:470+(R()-.5)*300,y:280+(R()-.5)*360,vy:-20-R()*40,born:t});
  if(scene==='guests'){candle(1100,620,t,1,1.4);candle(180,640,t,3,1.4)}
  if(scene==='card'&&t>=T_FLY0&&t<T_FLY1){const p=flyPos(t);drawFly(p[0],p[1],t,5)}
  // confetti, on the screen itself
  fxScreen();
  if(once('conf1',3.1))confetti(80);
  if(once('conf2',26.4)){cannon(60,700,1,120);cannon(1220,700,-1,120);confetti(60)}
  if(scene==='hall'&&t>26.4&&t<31&&R()<.5)confetti(2);
  if(once('conf3',T_TADA)){confetti(90);cannon(60,700,1,60);cannon(1220,700,-1,60)}
  if(once('conf4',T_VEIL+.1))confetti(70);
  if(once('conf5',T_STAMP)){cannon(60,700,1,130);cannon(1220,700,-1,130)}
  if(t>T_STAMP&&t<97&&R()<.6)confetti(2);
  fxP=fxP.filter(p=>{
    if(p.k==='conf'){if(p.drag){p.vx*=Math.pow(.2,dt);p.vy=p.vy*Math.pow(.25,dt)+380*dt}p.x+=p.vx*dt+(p.drag?0:Math.sin(t*3+p.r)*20*dt);p.y+=p.vy*dt;p.r+=p.vr*dt;
      fx.save();fx.translate(p.x,p.y);fx.rotate(p.r);fx.scale(1,Math.cos(t*8+p.r));fx.fillStyle=p.c;fx.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);fx.restore();return p.y<780}
    if(p.k==='spark'){fxCam();p.y+=p.vy*dt;const a=Math.max(0,1-(t-p.born)/2);fx.fillStyle=`rgba(255,240,160,${a})`;fx.beginPath();const s=3+Math.sin(t*20+p.x)*2;fx.moveTo(p.x,p.y-s*2);fx.lineTo(p.x+s*.5,p.y);fx.lineTo(p.x,p.y+s*2);fx.lineTo(p.x-s*.5,p.y);fx.fill();fxScreen();return a>0&&scene==='statue'}
    return false});
}

/* ---------- frame ---------- */
const SCENES=['scroll','hall','cake','land','statue','guests','card'];
const FRAMES={scroll:scrollFrame,hall:hallFrame,cake:cakeFrame,land:landFrame,statue:statueFrame,guests:guestsFrame,card:cardFrame};
function frame(t){
  CUR=t;
  let f=0;if(t<.5)f=1-seg(t,0,.5);
  CUTS.forEach(c=>{if(t>=c-.25&&t<c)f=seg(t,c-.25,c);else if(t>=c&&t<c+.35)f=1-seg(t,c,c+.35)});
  if(t>=97)f=seg(t,97,98.8);
  $('fade').setAttribute('opacity',f.toFixed(3));
  const [S,k]=shotAt(t),ke=ease(k);
  SCENES.forEach(id=>$(id).style.display=S[1]===id?'':'none');
  let jx=0,jy=0;if(t>T_CRACK&&t<29.1){jx=Math.sin(t*41)*3;jy=Math.cos(t*37)*3}
  if(S[1]==='land'){const c=landCam(t);setCam(c[0],c[1],c[2])}
  else setCam(lerp(S[2],S[5],ke)+jx,lerp(S[3],S[6],ke)+jy,lerp(S[4],S[7],ke));
  FRAMES[S[1]](t);
  uiFrame(t,S[1]);
  drawFx(t,S[1]);
  const L=S[1]==='scroll'?null:lineAt(t);let sub='';if(L)sub=`<b class="${L[1]}">${WHO[L[1]].toUpperCase()}</b>${L[2]}`;
  if(sub!==lastSub){$('sub').innerHTML=sub;$('sub').style.opacity=sub?1:0;lastSub=sub}
}

/* ---------- sound: a recorded score (vo/music.mp3) and the voices, on one clock; the gags are made here ---------- */
const CLIPS={},AN={};let LIVE=[],MUSG=null,aT0=0,BZ=null,loading=null;
const ALL_CLIPS=LINES.map(L=>L[3]).concat(['music']);
function loadClips(){if(loading)return loading;
  loading=Promise.all(ALL_CLIPS.map(id=>fetch('vo/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>A.c.decodeAudioData(b,ok,no))).then(buf=>{CLIPS[id]=buf}).catch(()=>{})));
  return loading}
function play(buf,dest,at,off){const s=A.c.createBufferSource();s.buffer=buf;s.connect(dest);s.start(at,off||0);LIVE.push(s);return s}
function startSound(){
  LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];
  try{A.lp.disconnect()}catch(e){} try{A.sub.disconnect()}catch(e){} A.wind.gain.value=0;   // the Saga's wind and drone are not wanted at a party
  if(!MUSG){MUSG=A.c.createGain();MUSG.connect(A.master)}
  aT0=A.c.currentTime+.08;
  const g=MUSG.gain,HI=.62,LO=.3;g.cancelScheduledValues(0);g.setValueAtTime(HI,aT0);
  LINES.forEach((L,i)=>{const a=aT0+L[0]-.25,b=aT0+L[0]+L[4]+.15,pv=LINES[i-1],nx=LINES[i+1];   // the band plays under whoever is speaking
    if(!(pv&&L[0]-(pv[0]+pv[4])<.9)){g.setValueAtTime(HI,a);g.linearRampToValueAtTime(LO,a+.2)}
    if(!(nx&&nx[0]-(L[0]+L[4])<.9)){g.setValueAtTime(LO,b);g.linearRampToValueAtTime(HI,b+.35)}});
  if(CLIPS.music)play(CLIPS.music,MUSG,aT0);
  LINES.forEach(L=>{const buf=CLIPS[L[3]];if(!buf)return;const who=L[1];
    if(!AN[who]){const a=A.c.createAnalyser();a.fftSize=1024;AN[who]={node:a,buf:new Float32Array(1024)}}
    const vg=A.c.createGain();vg.gain.value=1.3;vg.connect(A.master);const s=play(buf,vg,aT0+L[0]);s.connect(AN[who].node)});
}
function sfxPop(){const n=A.c.currentTime,o=A.c.createOscillator(),g=A.c.createGain();o.type='sine';o.frequency.setValueAtTime(500,n);o.frequency.exponentialRampToValueAtTime(1600,n+.08);g.gain.setValueAtTime(.4,n);g.gain.exponentialRampToValueAtTime(.001,n+.12);o.connect(g);g.connect(A.sfx);o.start(n);o.stop(n+.14);
  const w=A.c.createOscillator(),wg=A.c.createGain();w.type='sine';w.frequency.setValueAtTime(1800,n+.05);w.frequency.exponentialRampToValueAtTime(400,n+.5);wg.gain.setValueAtTime(.12,n+.05);wg.gain.exponentialRampToValueAtTime(.001,n+.5);w.connect(wg);wg.connect(A.sfx);w.start(n+.05);w.stop(n+.52)}
function sfxCrack(){thump(.9);burst(5000,.8,.25,.5,'highpass');setTimeout(()=>{if(A)burst(3500,1,.4,.25,'highpass')},90);setTimeout(()=>{if(A)burst(6000,2,.2,.18,'highpass')},230)}
function sfxWhoosh(v){const s=A.c.createBufferSource();s.buffer=A.noise;const f=A.c.createBiquadFilter();f.type='bandpass';f.Q.value=2;const n=A.c.currentTime;f.frequency.setValueAtTime(500,n);f.frequency.exponentialRampToValueAtTime(2600,n+.25);
  const g=A.c.createGain();g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.2*v,n+.15);g.gain.linearRampToValueAtTime(0,n+.3);s.connect(f);f.connect(g);g.connect(A.sfx);s.start(n,Math.random());s.stop(n+.35);setTimeout(()=>{if(A)thump(.22*v)},300)}
function sfxChomp(){burst(700,1.2,.12,.6,'lowpass');thump(.5);setTimeout(()=>{if(A){burst(900,1,.1,.5,'lowpass');thump(.4)}},180)}
function sfxScratch(){for(let i=0;i<5;i++)setTimeout(()=>{if(A)burst(3000+Math.random()*2000,6,.06,.16)},i*70)}
function sfxApplause(dur,v){const n=A.c.currentTime,N=Math.round(dur*90);                          // a crowd clapping: many small claps, thinning out
  for(let i=0;i<N;i++){const u=Math.pow(Math.random(),.7),at=n+u*dur,s=A.c.createBufferSource();s.buffer=A.noise;const f=A.c.createBiquadFilter();f.type='bandpass';f.frequency.value=900+Math.random()*1900;f.Q.value=1.2;
    const g=A.c.createGain(),a=v*(.05+.07*Math.random())*(1-u*.75);g.gain.setValueAtTime(a,at);g.gain.exponentialRampToValueAtTime(.0008,at+.05);s.connect(f);f.connect(g);g.connect(A.sfx);s.start(at,Math.random()*1.8);s.stop(at+.07)}}
function buzzInit(){const o=A.c.createOscillator(),lf=A.c.createOscillator(),lg=A.c.createGain(),bp=A.c.createBiquadFilter(),g=A.c.createGain();
  o.type='sawtooth';o.frequency.value=230;lf.frequency.value=23;lg.gain.value=14;lf.connect(lg);lg.connect(o.frequency);bp.type='bandpass';bp.frequency.value=520;bp.Q.value=2;g.gain.value=0;
  o.connect(bp);bp.connect(g);g.connect(A.sfx);o.start();lf.start();BZ=g}
function sounds(t){
  if(!A)return;
  const at=(key,time)=>{if(t>=time&&!done[key]){done[key]=1;return t<time+.5}return false};
  if(!BZ)buzzInit();BZ.gain.value=t>T_FLY0&&t<T_FLY1?.03+.02*Math.sin(t*4.3):0;
  if(at('seal',15.95))thump(.7);
  if(at('k1000',26.45))sfxApplause(2.2,1);
  if(at('pop',T_POP))sfxPop();if(at('crack',T_CRACK))sfxCrack();
  if(at('chomp',T_BITE-.1))sfxChomp();
  const bst=Math.max(1,Math.ceil(P.banners.length/16));P.banners.forEach((b,i)=>{if(i%bst===0&&at('bn'+i,b.at))sfxWhoosh(.8)});
  if(at('tada',T_TADA))sfxApplause(1.8,.8);
  if(at('veil',T_VEIL+.1))sfxApplause(2.4,.9);
  if(at('scr1',76.7))sfxScratch();if(at('scr2',77.2))sfxScratch();if(at('stamp',77.9))thump(.8);if(at('scr3',80.6))sfxScratch();
  if(at('stamp2',T_STAMP)){thump(1);sfxApplause(3.6,1)}
}

/* ---------- run ---------- */
let pT0=0;
function clock(){return A&&A.c.state==='running'?A.c.currentTime-aT0:(performance.now()-pT0)/1000}
function loop(){if(!playing)return;const t=Math.max(0,clock());frame(Math.min(t,LEN));sounds(t);if(t<LEN)requestAnimationFrame(loop);else playing=false}
function unlockAudio(){                              // iPhones keep Web Audio silent on the ring/silent switch unless the page asks for media playback
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const a=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');a.play().catch(()=>{})}catch(e){}
  if(A){try{const b=A.c.createBuffer(1,1,22050),s=A.c.createBufferSource();s.buffer=b;s.connect(A.c.destination);s.start(0)}catch(e){}}
}
function begin(){
  done={};fxP=[];lastT=0;for(const k in fxDone)delete fxDone[k];P.banners.forEach(b=>b.s=-1);
  if(A)startSound();pT0=performance.now()+80;
  $('start').style.display='none';playing=true;loop();
}
function start(){
  playing=false;
  if(!A){try{initAudio()}catch(e){A=null}}
  unlockAudio();
  if(A&&A.c.state==='suspended')A.c.resume();
  if(!A){begin();return}
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='TUNING THE TRUMPETS…';
  Promise.race([loadClips(),new Promise(r=>setTimeout(r,12000))]).then(()=>{p.textContent=was;begin()});   // nothing starts until every voice and the band are ready
}
window.sagaSeek=function(t){playing=false;lastT=t-.016;P.banners.forEach(b=>b.s=-1);frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
frame(0);
