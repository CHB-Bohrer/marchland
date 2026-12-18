const LEN=67;
let playing=false,lastSub='',CUR=0;
/* ---------- the script: [start, who, line, clip, length] ---------- */
const WHO={h:'The Herald',p:'Pietro'};
const LINES=[
 [4.8,'h','Christmas in Marchland. The barns are full. The hearths are warm.','h1',4.14],
 [9.8,'h','And every subject sleeps soundly. Every subject… but one.','h2',4.45],
 [16.4,'p','Double harvests. Gifts for everyone. Ten marches each.','p1',3.24],
 [20.2,'p','<i>Bah!</i> I hate it. I hate every jolly bit of it.','p2',2.86],
 [24.0,'p','So this Christmas… I’m taking it <i>all.</i>','p3',2.23],
 [27.2,'p','Every log of timber. Every block of stone. Every sack of grain.','p4',3.93],
 [31.6,'p','Every last march, from every last purse.','p5',2.37],
 [35.6,'p','Naughty. Naughty. Naughty. Naughty.','p6',1.6],
 [40.2,'p','Oh, <i>all</i> of you. Every single one.','p7',1.9],
 [43.8,'p','And on Christmas morning, Marchland wakes up with… <i>nothing!</i>','p8',3.46],
 [47.5,'p','Ha! Ha ha ha ha ha!','p9',1.45],
 [51.2,'p','Sleep well, Marchland. Enjoy it while it lasts.','p10',2.91],
 [58.4,'h','Lock up your barns, Marchland.','h3',2.65]];
const SHOTS=[ // [start, scene, cx0,cy0,z0, cx1,cy1,z1]  (the map has its own camera)
 [0,'map'],
 [12,'tower',420,90,.8,40,-30,1.5],
 [15,'lair',640,360,1.0,640,352,1.06],
 [19.9,'lair',600,380,1.5,600,374,1.56],
 [23.8,'lair',560,250,2.5,560,240,2.7],
 [26.8,'lair',970,320,1.55,970,330,1.66],
 [34.2,'list',560,240,1.45,560,0,1.45],
 [39.9,'list',700,0,.8,700,0,.76],
 [43.2,'close',640,330,1.0,640,306,1.16],
 [49.6,'tower',2,-36,4.2,430,100,.8],
 [57,'card',640,360,1.0,640,360,1.05]];
const CUTS=[12,15,34.2,43.2,49.6,57];
const T_SLAM=20.25,T_BOLT=25.7,T_X=[27.45,28.75,30.05,31.85],T_UNROLL=34.4,T_STAMP=[35.65,36.05,36.45,36.85],T_ALL=37.3,T_NOTHING=46.6,T_LAUGH=47.5;
const cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
function shotAt(t){let s=SHOTS[0],e=LEN;for(let i=0;i<SHOTS.length;i++)if(t>=SHOTS[i][0]){s=SHOTS[i];e=SHOTS[i+1]?SHOTS[i+1][0]:LEN}return [s,seg(t,s[0],e)]}
const lmix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.exp(lerp(Math.log(a[2]),Math.log(b[2]),k))];
function mapCam(t){const m=P.map.main,B=[m.x,m.y,2.4];if(t<4.6)return [640+t*4,360,.62*(1+t*.01)];return lmix([640+18.4,360,.62*1.046],B,ease(seg(t,4.6,12)))}
function blinkAt(t,ph){return ((t+ph*1.7)%3.9)<.13}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.3)return L;return null}
function mouth(who,t){if(A&&AN[who]&&!muted&&playing){const a=AN[who],d=a.buf;a.node.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];return clamp(Math.sqrt(s/d.length)*8,0,1)}
  const L=lineAt(t);if(L&&L[1]===who&&t>=L[0]&&t<L[0]+L[4])return .5+.5*Math.sin(t*19)*Math.sin(t*7.3);return 0}
function act(c,t,who,e,lx,ly,tl,ph){c.breathe(t*.7,ph||0);c.blink(blinkAt(t,ph||0));c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2)*2);c.talk(who?mouth(who,t):0)}
const boltK=t=>{let k=0;[T_BOLT,T_NOTHING].forEach(b=>{const d=t-b;if(d>=0&&d<.7)k=Math.max(k,d<.08||(d>.16&&d<.24)?1:Math.max(0,1-d/.7)*.5)});return k};

/* ---------- the sets, frame by frame ---------- */
function mapFrame(t){}
function towerFrame(t){
  const win=t>=49;
  let e='grump',lx=4,ly=6;if(win){e=t<51||t>54.4?'sneer':'wicked';lx=7;ly=7}
  act(P.pW,t,win?'p':null,e,lx,ly,win?4+Math.sin(t*1.3)*2:Math.sin(t)*2,1);
  P.winGlow.setAttribute('opacity',(.16+.06*Math.sin(t*2.3)).toFixed(3));
  P.twWin.forEach((w,i)=>w.setAttribute('opacity',(.75+.25*Math.sin(t*2+i*1.9)).toFixed(2)));
  P.crows.forEach((c,i)=>{const b=Math.sin(t*3+i*2)>.7?-3:0;c.setAttribute('transform',`translate(${[-50,30,70][i]},${-152+b})`)});
}
function lairFrame(t){
  let e='grump',lx=0,ly=7,tl=Math.sin(t*1.1)*2;
  if(t>=16.3&&t<19.9){e='disgust';ly=4}
  if(t>=19.9&&t<23.6){e='grump';ly=2;lx=-2}
  if(t>=23.6){e=t<25.2?'sneer':'wicked';ly=-2;lx=-3;tl=-4+Math.sin(t*1.5)*2}
  if(t>=26.8){e='wicked';lx=10;ly=-4}
  act(P.pL,t,'p',e,lx,ly,tl,0);
  // the fist comes up and slams
  const fu=seg(t,19.5,T_SLAM-.1),fd=seg(t,T_SLAM-.1,T_SLAM);P.fist.style.display=t>=19.5&&t<23.4?'':'none';
  const fy=lerp(760,500,ease(fu))+fd*70,sq=t>=T_SLAM?1+.18*Math.exp(-(t-T_SLAM)*9):1;P.fist.setAttribute('transform',`translate(700 ${t>=T_SLAM?570:fy}) scale(${sq} ${2-sq})`);
  P.tokens.forEach(o=>{const d=t-T_SLAM-o.k*.05;const hop=d>0&&d<.55?Math.sin(d/.55*Math.PI)*(30+o.k*30):0;o.g.setAttribute('transform',`translate(${o.x+(d>0?Math.min(d,.55)*(o.k-.5)*30:0)} ${o.y-hop}) rotate(${hop?(o.k-.5)*60*Math.sin(d*9):(d>.55?(o.k-.5)*40:0)})`)});
  const b=boltK(t);P.lBolt.setAttribute('opacity',(b>0.6?1:0).toString());P.lSky.setAttribute('fill',b>0?'#8aa0d8':'url(#lwSky)');
  P.planX.forEach((x,i)=>x.setAttribute('stroke-dashoffset',(400*(1-ease(seg(t,T_X[i],T_X[i]+.35)))).toFixed(1)));
  P.lTown.forEach((w,i)=>w.setAttribute('opacity',(.7+.3*Math.sin(t*2+i)).toFixed(2)));
}
function listFrame(t){
  const u=ease(seg(t,T_UNROLL,T_UNROLL+1.1)),H=P.listH;
  P.unroll.setAttribute('y',(150+u*H).toFixed(1));P.rollerB.setAttribute('y',(110+u*(H-80)).toFixed(1));
  const st=stampTimes();
  P.stamps.forEach((s,i)=>{const d=t-st[i];if(d<0){s.g.setAttribute('opacity',0);return}const k=d<.12?d/.12:1,sc=lerp(2.2,1,k);s.g.setAttribute('opacity',k.toFixed(2));s.g.setAttribute('transform',`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${sc}) translate(${-s.x} ${-s.y})`)});
  let cur=0;for(let i=0;i<st.length;i++)if(t>=st[i]-.15)cur=i;const q=P.stamps[cur]||{x:560,y:200};
  const qd=t-st[cur]+.15,lift=qd>0&&qd<.3?Math.sin(qd/.3*Math.PI)*30:0;
  P.quill.setAttribute('transform',`translate(${q.x+70} ${q.y-10-lift}) rotate(-10)`);P.quill.style.display=t>=35.4&&t<39.9?'':'none';
  const wide=t>=39.9;act(P.pList,t,'p',wide?(t>=40.2&&t<42.2?'wicked':'cackle'):'sneer',wide?-12:-14,wide?-2:4,Math.sin(t*1.4)*3,2);
}
function stampTimes(){const n=P.stamps.length,o=[];for(let i=0;i<n;i++)o.push(i<4?T_STAMP[i]:T_ALL+(i-4)*Math.min(.11,2.3/Math.max(1,n-4)));return o}
function closeFrame(t){
  let e='wicked';if(t>=T_NOTHING-.3)e='cackle';
  const sh=t>=T_LAUGH&&t<T_LAUGH+1.5?Math.sin(t*26)*4:0;
  act(P.pC,t,'p',e,0,t>=T_NOTHING?-3:0,Math.sin(t*1.4)*2.5+sh,1);
  P.clRays.setAttribute('transform',`rotate(${t*-6} 640 300)`);P.clRays.setAttribute('opacity',(t>=T_NOTHING?.16:.08).toString());
}
function cardFrame(t){
  const out=1-seg(t,62,62.5);
  P.cardT.setAttribute('opacity',(seg(t,57.6,58.4)*out).toFixed(2));P.cardT.setAttribute('transform',`translate(640 260) scale(${lerp(1.15,1,ease(seg(t,57.6,58.8)))}) translate(-640 -260)`);
  P.cardF.setAttribute('opacity',(seg(t,60.2,61)*out).toFixed(2));P.medal.setAttribute('opacity',(seg(t,61,61.6)*out).toFixed(2));
  P.cRays.setAttribute('transform',`rotate(${t*3} 640 330)`);P.pM.blink(blinkAt(t,2));
}
function uiFrame(t){
  P.title.setAttribute('opacity',(seg(t,.8,1.8)*(1-seg(t,3.9,4.6))).toFixed(2));
  P.credits.setAttribute('opacity',(seg(t,62.6,63.3)*(1-seg(t,65.6,66.3))).toFixed(2));
  const tg=seg(t,16.0,16.6)*(1-seg(t,19.4,19.9));P.tag.setAttribute('opacity',tg.toFixed(2));P.tag.setAttribute('transform',`translate(${(1-ease(seg(t,16.0,16.8)))*-40} 0)`);
}

/* ---------- effects, on the canvas ---------- */
function fxCam(){const k=FX.width/1280;fx.setTransform(k*CAM.z,0,0,k*CAM.z,k*(640-CAM.cx*CAM.z),k*(360-CAM.cy*CAM.z))}
function fxScreen(){const k=FX.width/1280;fx.setTransform(k,0,0,k,0,0)}
function puff(x,y,r,a,c){const g=fx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);fx.fillStyle=g;fx.beginPath();fx.arc(x,y,r,0,6.284);fx.fill()}
function twinkle(x,y,s,a,c){fx.fillStyle=`rgba(${c||'255,250,220'},${a})`;fx.beginPath();fx.moveTo(x,y-s);fx.lineTo(x+s*.18,y-s*.18);fx.lineTo(x+s,y);fx.lineTo(x+s*.18,y+s*.18);fx.lineTo(x,y+s);fx.lineTo(x-s*.18,y+s*.18);fx.lineTo(x-s,y);fx.lineTo(x-s*.18,y-s*.18);fx.fill()}
function candle(x,y,t,i,s){s=s||1;const h=(14+4*Math.sin(t*13+i*2))*s;puff(x,y-6*s,40*s,.32,'255,170,80');fx.fillStyle='rgba(255,210,100,.95)';fx.beginPath();fx.moveTo(x-4*s,y);fx.quadraticCurveTo(x-4*s,y-h*.6,x+Math.sin(t*9+i)*2*s,y-h);fx.quadraticCurveTo(x+4*s,y-h*.6,x+4*s,y);fx.fill()}
function snow(t,n,a,wind){fxScreen();wind=wind||12;for(let i=0;i<n;i++){const z=.4+hash(i,1,21)*.8,x=((hash(i,2,21)*1400+t*wind*z+Math.sin(t*.8*z+i)*26)%1400+1400)%1400-60,y=((hash(i,3,21)*800+t*48*z)%800)-40;
  fx.fillStyle=`rgba(255,255,255,${(a||.85)*(.5+z*.5)})`;fx.beginPath();fx.arc(x,y,1.2+z*2.4,0,6.284);fx.fill()}}
function drawFx(t,scene){
  fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);
  fxCam();
  if(scene==='map'){const L=P.map.lights,st=Math.max(1,Math.ceil(L.length/700));for(let i=0;i<L.length;i+=st){const l=L[i],a=.55+.45*Math.sin(t*3+l.ph);puff(l.x,l.y,5,a*.9,l.c)}snow(t,140,.8)}
  if(scene==='tower'){P.twLights.forEach(([x,y,c],i)=>puff(x,y,10,.6+.3*Math.sin(t*4+i),c));
    P.twWin.forEach((w,i)=>{});snow(t,170,.85,40)}
  if(scene==='lair'){candle(P.lCandle[0],P.lCandle[1],t,0,1.3);puff(P.lCandle[0],P.lCandle[1],260,.12,'255,160,70');
    const b=boltK(t);if(b>0){fxScreen();fx.fillStyle=`rgba(200,220,255,${b*.25})`;fx.fillRect(0,0,1280,720)}
    if(t>=T_SLAM&&t<T_SLAM+.5){fxCam();const u=(t-T_SLAM)/.5;for(let i=0;i<10;i++)puff(700+(hash(i,1,61)-.5)*260*u,575-hash(i,2,61)*40*u,20+30*u,.35*(1-u),'200,180,150')}
    T_X.forEach(x0=>{if(t>=x0&&t<x0+.5){fxCam();const u=(t-x0)/.5;for(let i=0;i<6;i++)puff(760+120+hash(i,1,62)*280,120+70+T_X.indexOf(x0)*76+(hash(i,2,62)-.5)*30,10+20*u,.3*(1-u),'240,240,230')}})}
  if(scene==='list'){candle(300,620,t,1,1.1);candle(840,640,t,2,1.1);
    const st=stampTimes();st.forEach((s,i)=>{if(t>=s&&t<s+.3){const q=P.stamps[i],u=(t-s)/.3;for(let k=0;k<6;k++)twinkle(q.x+Math.cos(k*1.05)*u*60,q.y+Math.sin(k*1.05)*u*30,8*(1-u),1-u,'255,90,90')}})}
  if(scene==='close'){for(let i=0;i<30;i++){const ph=hash(i,1,51)*6.28,a=Math.max(0,Math.sin(t*2.6+ph));twinkle(640+(hash(i,2,51)-.5)*1000,300+(hash(i,3,51)-.5)*600,(8+12*hash(i,4,51))*a,.8*a,'190,235,255')}
    const gl=t>=T_NOTHING?1:.5;[-1,1].forEach(k=>puff(640+k*22*1.25,300+4*1.25,26+10*gl,.35*gl,'120,220,255'));
    snow(t,120,.7,90)}
  if(scene==='card'){fxScreen();snow(t,160,.8,30)}
}

/* ---------- frame ---------- */
const SCENES=['map','tower','lair','list','close','card'];
const FRAMES={map:mapFrame,tower:towerFrame,lair:lairFrame,list:listFrame,close:closeFrame,card:cardFrame};
function frame(t){
  CUR=t;
  let f=0;if(t<.6)f=1-seg(t,0,.6);
  CUTS.forEach(c=>{if(t>=c-.3&&t<c)f=seg(t,c-.3,c);else if(t>=c&&t<c+.4)f=1-seg(t,c,c+.4)});
  if(t>=66)f=seg(t,66,66.9);
  $('fade').setAttribute('opacity',f.toFixed(3));
  const b=boltK(t);$('flash').setAttribute('opacity',(b*.7).toFixed(3));
  const [S,k]=shotAt(t),ke=ease(k);
  SCENES.forEach(id=>$(id).style.display=S[1]===id?'':'none');
  if(S[1]==='map'){const c=mapCam(t);setCam(c[0],c[1],c[2])}
  else{let jx=0,jy=0;if((t>T_SLAM&&t<T_SLAM+.35)||(t>T_NOTHING&&t<T_NOTHING+.4)){jx=Math.sin(t*41)*6;jy=Math.cos(t*37)*6}
    let cy0=S[3],cy1=S[6];if(S[1]==='list'){const H=P.listH;if(S[0]<39)cy1=Math.max(240,H-260);else{cy0=cy1=H/2+60}}
    setCam(lerp(S[2],S[5],ke)+jx,lerp(cy0,cy1,ke)+jy,lerp(S[4],S[7],ke))}
  FRAMES[S[1]](t);uiFrame(t);drawFx(t,S[1]);
  const L=lineAt(t);let sub='';if(L)sub=`<b class="${L[1]}">${WHO[L[1]].toUpperCase()}</b>${L[2]}`;
  if(sub!==lastSub){$('sub').innerHTML=sub;$('sub').style.opacity=sub?1:0;lastSub=sub}
}

/* ---------- sound: the score and the voices and every effect, scheduled on one clock (so it can also be rendered offline) ---------- */
const AN={};let LIVE=[],loading=null;const CLIPS={};
const ALL_CLIPS=LINES.map(L=>L[3]).concat(['music']);
function loadClips(ctx,store){return Promise.all(ALL_CLIPS.map(id=>fetch('vo/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(buf=>{store[id]=buf}).catch(()=>{})))}
function noiseBuf(ctx){const n=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return n}
function scheduleAll(ctx,out,t0,clips,live){
  const NZ=noiseBuf(ctx),src=[];
  const nb=(at,freq,q,dur,vol,type)=>{const s=ctx.createBufferSource();s.buffer=NZ;s.loop=true;const f=ctx.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;const g=ctx.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+dur*.2);g.gain.linearRampToValueAtTime(0,at+dur);s.connect(f);f.connect(g);g.connect(out);s.start(at,Math.random());s.stop(at+dur+.05);src.push(s)};
  const tone=(at,f0,f1,dur,vol,type)=>{const o=ctx.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f0,at);if(f1)o.frequency.exponentialRampToValueAtTime(f1,at+dur);const g=ctx.createGain();g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0008,at+dur);o.connect(g);g.connect(out);o.start(at);o.stop(at+dur+.02);src.push(o)};
  const thump=(at,v)=>tone(at,70,32,.35,v);
  const thunder=(at,v)=>{nb(at,3000,.5,.25,v*.6,'highpass');nb(at,180,.6,3.2,v,'lowpass');nb(at+.3,90,.8,2.6,v*.8,'lowpass');thump(at,v*.8)};
  const caw=(at,v)=>{[0,.32].forEach(d=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(900,at+d);o.frequency.exponentialRampToValueAtTime(520,at+d+.22);const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=3;const g=ctx.createGain();g.gain.setValueAtTime(0,at+d);g.gain.linearRampToValueAtTime(v,at+d+.03);g.gain.exponentialRampToValueAtTime(.001,at+d+.24);o.connect(f);f.connect(g);g.connect(out);o.start(at+d);o.stop(at+d+.26);src.push(o)})};
  const chalk=(at,dur,v)=>{for(let i=0;i<Math.round(dur/.05);i++)nb(at+i*.05,5200+Math.random()*2000,6,.05,v*(.6+.4*Math.random()),'bandpass')};
  const stamp=(at,v)=>{thump(at,v);nb(at,700,1,.08,v*.5,'lowpass')};
  const clatter=(at,v)=>{for(let i=0;i<14;i++){const a=at+.05+Math.random()*.6;tone(a,1200+Math.random()*1800,0,.08,v*.12,'triangle');nb(a,3000,4,.03,v*.15)}};
  const T=x=>t0+x;
  // a cold wind under everything
  const wg=ctx.createGain();wg.gain.value=1;wg.connect(out);
  for(let i=0;i<14;i++)nb(T(i*4.8),300+Math.random()*250,.7,6,i>=3&&i<7?.05:.09,'bandpass');
  // the score, ducked under the voices
  const mg=ctx.createGain();mg.connect(out);const g=mg.gain,HI=.75,LO=.3;g.setValueAtTime(HI,t0);
  LINES.forEach((L,i)=>{const a=T(L[0]-.25),b=T(L[0]+L[4]+.15),pv=LINES[i-1],nx=LINES[i+1];
    if(!(pv&&L[0]-(pv[0]+pv[4])<.9)){g.setValueAtTime(HI,a);g.linearRampToValueAtTime(LO,a+.2)}
    if(!(nx&&nx[0]-(L[0]+L[4])<.9)){g.setValueAtTime(LO,b);g.linearRampToValueAtTime(HI,b+.35)}});
  if(clips.music){const s=ctx.createBufferSource();s.buffer=clips.music;s.connect(mg);s.start(T(0));src.push(s)}
  LINES.forEach(L=>{const buf=clips[L[3]];if(!buf)return;const vg=ctx.createGain();vg.gain.value=1.3;vg.connect(out);const s=ctx.createBufferSource();s.buffer=buf;s.connect(vg);s.start(T(L[0]));src.push(s);
    if(live){const who=L[1];if(!AN[who]){const a=ctx.createAnalyser();a.fftSize=1024;AN[who]={node:a,buf:new Float32Array(1024)}}s.connect(AN[who].node)}});
  // effects
  caw(T(12.6),.12);caw(T(13.9),.09);
  thump(T(T_SLAM),1.1);nb(T(T_SLAM),300,.7,.4,.5,'lowpass');clatter(T(T_SLAM),1);
  thunder(T(T_BOLT),.65);
  T_X.forEach(x=>chalk(T(x),.35,.25));
  nb(T(T_UNROLL),900,.6,1.1,.18,'bandpass');
  const n=P.stamps.length;for(let i=0;i<n;i++)stamp(T(i<4?T_STAMP[i]:T_ALL+(i-4)*Math.min(.11,2.3/Math.max(1,n-4))),i<4?.62:.38);
  thunder(T(T_NOTHING),.7);
  return src;
}
function startSound(){
  LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];
  try{A.lp.disconnect()}catch(e){} try{A.sub.disconnect()}catch(e){} A.wind.gain.value=0;
  aT0=A.c.currentTime+.08;LIVE=scheduleAll(A.c,A.master,aT0,CLIPS,true);
}
let aT0=0;
/* render the whole soundtrack offline (for exporting the film as a video) */
window.renderAudio=async function(){const ctx=new OfflineAudioContext(2,48000*LEN,48000),cl={};await loadClips(ctx,cl);const m=ctx.createGain();m.gain.value=.8;m.connect(ctx.destination);scheduleAll(ctx,m,0,cl,false);
  const b=await ctx.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,buf=new DataView(new ArrayBuffer(44+n*4));
  const w=(o,s)=>{for(let i=0;i<s.length;i++)buf.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');buf.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');buf.setUint32(16,16,true);buf.setUint16(20,1,true);buf.setUint16(22,2,true);buf.setUint32(24,48000,true);buf.setUint32(28,192000,true);buf.setUint16(32,4,true);buf.setUint16(34,16,true);w(36,'data');buf.setUint32(40,n*4,true);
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
function start(){
  playing=false;
  if(!A){try{initAudio()}catch(e){A=null}}
  unlockAudio();if(A&&A.c.state==='suspended')A.c.resume();
  if(!A){begin();return}
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='SHARPENING THE ICICLES…';
  if(!loading)loading=loadClips(A.c,CLIPS);
  Promise.race([loading,new Promise(r=>setTimeout(r,12000))]).then(()=>{p.textContent=was;begin()});
}
window.sagaSeek=function(t){playing=false;frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
frame(0);
