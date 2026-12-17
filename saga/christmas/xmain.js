const LEN=80;
let playing=false,lastSub='',CUR=0;
/* ---------- the script: [start, who, line, clip, length] ---------- */
const WHO={h:'The Herald',k:'King Bohrer',c:'Sir Charlton',j:'JT'};
const LINES=[
 [1.4,'h','Hear ye! Hear ye! Christmas has come to Marchland!','h1',3.44],
 [10.8,'h','The snow has fallen. The castle is trimmed.','h2',3.2],
 [15.2,'h','But the star will not shine. It needs a light brighter than any in the land.','h3',4.33],
 [22.3,'h','Make way! Make way for the king!','h4',2.43],
 [31.4,'k','Good evening, Marchland.','k1',1.84],
 [35.2,'h','Our king. So wise. So just.','h5',2.75],
 [38.6,'h','So <i>unreasonably</i> handsome.','h6',2.81],
 [46.2,'j','Darling… why don’t <i>you</i> look like that?','j1',1.98],
 [48.8,'c','Bah. Humbug.','c1',1.39],
 [51.5,'k','A gift, for every subject in the realm.','k2',2.66],
 [62.8,'k','Merry Christmas, Marchland.','k4',2.1],
 [65.8,'k','May your marches be long, and your harvests be double.','k5',3.52],
 [72.0,'h','Merry Christmas to all!','h7',2.0]];
const SHOTS=[ // [start, scene, cx0,cy0,z0, cx1,cy1,z1]  (the map has its own camera)
 [0,'map'],
 [10,'court',640,380,1.0,660,372,1.04],
 [15,'court',920,560,1.5,920,250,1.5],
 [19.6,'court',920,205,2.6,920,200,2.7],
 [22,'court',360,420,1.6,360,420,1.66],
 [25,'court',360,420,1.66,520,390,1.2],
 [31,'court',560,370,1.9,560,366,2.0],
 [33.4,'court',920,200,2.2,760,350,1.05],
 [38,'close',640,330,1.0,640,318,1.1],
 [42.5,'statue',640,360,1.0,660,360,1.04],
 [46,'statue',930,390,1.3,930,390,1.36],
 [51,'gifts',640,360,1.0,640,360,1.03],
 [59.3,'gifts',660,345,1.04,660,343,1.08],
 [62,'feast',640,360,1.0,640,350,1.06],
 [65.6,'feast',640,340,1.5,640,336,1.6],
 [69.6,'feast',640,360,.98,640,360,1.0],
 [71,'card',640,360,1.0,640,360,1.05]];
const CUTS=[10,38,42.5,51,62,71];
const T_DOOR=23,FZ0=25.3,FZ1=33.3,T_STAR=34.2,T_TING=41.6,T_CRACK=43.6,T_JAW=44.2,T_SLAB=44.8,T_67=59.3,T_CHEER=67.6;
const cam=$('cam'),FX=$('fx'),fx=FX.getContext('2d');
let CAM={cx:640,cy:360,z:1};
function setCam(cx,cy,z){CAM={cx,cy,z};cam.setAttribute('transform',`translate(640,360) scale(${z}) translate(${-cx},${-cy})`)}
function shotAt(t){let s=SHOTS[0],e=LEN;for(let i=0;i<SHOTS.length;i++)if(t>=SHOTS[i][0]){s=SHOTS[i];e=SHOTS[i+1]?SHOTS[i+1][0]:LEN}return [s,seg(t,s[0],e)]}
const lmix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.exp(lerp(Math.log(a[2]),Math.log(b[2]),k))];
function mapCam(t){const m=P.map.main,A=[640,360,.62],B=[m.x,m.y,3.6];if(t<4.6)return [640+t*4,360,.62*(1+t*.01)];return lmix([640+18.4,360,.62*1.046],B,ease(seg(t,4.6,10)))}
function blinkAt(t,ph){return ((t+ph*1.7)%3.9)<.13}
function lineAt(t){for(const L of LINES)if(t>=L[0]-.1&&t<L[0]+L[4]+.3)return L;return null}
function mouth(who,t){if(A&&AN[who]&&!muted&&playing){const a=AN[who],d=a.buf;a.node.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];return clamp(Math.sqrt(s/d.length)*8,0,1)}
  const L=lineAt(t);if(L&&L[1]===who&&t>=L[0]&&t<L[0]+L[4])return .5+.5*Math.sin(t*19)*Math.sin(t*7.3);return 0}
function act(c,t,who,e,lx,ly,tl,ph){c.breathe(t*.7,ph||0);c.blink(blinkAt(t,ph||0));c.set(e);c.look(lx||0,ly||0);c.tilt(tl||0,Math.sin(t*2.2)*2);c.talk(who?mouth(who,t):0)}
function snowT(t){if(t<FZ0)return t;if(t<FZ1)return FZ0+.35*(1-Math.exp(-(t-FZ0)/.35));return FZ0+.35+(t-FZ1)}

/* ---------- the sets, frame by frame ---------- */
function mapFrame(t){}
function kingWalk(t){const u=ease(seg(t,25,31));return [lerp(360,560,u),lerp(415,370,u)+Math.sin(seg(t,25,31)*Math.PI*6)*3,lerp(.2,.62,u)]}
function courtFrame(t){
  const u=ease(seg(t,T_DOOR,T_DOOR+2));
  P.doors.forEach(d=>{const h=d.k<0?262:458;d.g.setAttribute('transform',`translate(${h} 0) scale(${1-u*.86} 1) translate(${-h} 0)`)});
  P.doorLight.setAttribute('opacity',(u*(.9+.1*Math.sin(t*3))).toFixed(3));
  const kOn=t>=24.4;P.king.g.style.display=kOn?'':'none';
  if(kOn){const [x,y,s]=kingWalk(t);P.king.pose(x,y,s);
    let e='smug',lx=0,ly=0;if(t>=33.4&&t<35){e='smug';lx=8;ly=-8}else if(t>=35)e='charm';
    act(P.king,t,'k',e,lx,ly,Math.sin(t*1.3)*2,0)}
  const awe=t>=25.5;P.vil.forEach((v,i)=>{act(v,t,null,awe?(t>=T_STAR?'laugh':'fear'):'smug',awe?(i===1?8:-8):0,awe?-2:0,Math.sin(t*1.1+i)*2,i+1)});
  const lit=t>=T_STAR;P.star.setAttribute('fill',lit?'#fff0a0':(t>20.2&&t<20.9&&Math.sin(t*40)>0?'#a89a70':'#7a7058'));
  P.starGlow.setAttribute('opacity',lit?(.8+.2*Math.sin(t*4)).toFixed(2):0);
  P.treeLights.forEach((l,i)=>{const on=t>=T_STAR+.2+i*.022;l.e.setAttribute('fill',on?l.c:'#2a6a34')});
  P.brazF.forEach((fl,i)=>{const [x,y]=P.braz[i];fl.forEach((f,k)=>{const cx=x-12+k*12,h=(k===1?40:28)+6*Math.sin(t*11+k*2+i),w=k===1?9:11;f.setAttribute('d',`M${cx-w},${y-50} Q${cx-w},${y-50-h*.6} ${cx+Math.sin(t*8+k+i)*4},${y-50-h} Q${cx+w},${y-50-h*.6} ${cx+w},${y-50}Z`)})});
  P.ctWin.forEach((w,i)=>w.setAttribute('opacity',(.85+.15*Math.sin(t*2+i*1.7)).toFixed(2)));
}
function closeFrame(t){
  act(P.kingC,t,null,'charm',-2,-1,Math.sin(t*1.4)*2.5,1);
  P.clRays.setAttribute('transform',`rotate(${t*5} 640 300)`);
}
function statueFrame(t){
  P.stCrack.setAttribute('opacity',t>=T_CRACK?1:0);
  const jf=seg(t,T_JAW,T_JAW+.45);P.stJaw.setAttribute('opacity',t>=T_JAW&&t<T_JAW+1.4?1:0);P.stJaw.setAttribute('transform',`translate(0 ${jf*jf*230}) rotate(${jf*40} 320 308)`);
  const sf=seg(t,T_SLAB,T_SLAB+.42),heap=t>=T_SLAB+.42;
  P.slab.setAttribute('transform',`translate(${sf*120} ${sf*sf*330})`);P.slab.style.display=heap?'none':'';
  P.heap.setAttribute('opacity',heap?1:0);
  const sq=heap?1+.12*Math.exp(-(t-T_SLAB-.42)*6)*Math.cos((t-T_SLAB-.42)*30):1,talk=mouth('c',t);
  P.heap.setAttribute('transform',`translate(1110 700) scale(${2-sq} ${sq}) translate(${-1110+Math.sin(t*50)*talk*3} -700)`);
  P.heapEyes.setAttribute('opacity',blinkAt(t,3)?0:1);
  P.chS.g.style.display=heap?'none':'';
  act(P.chS,t,'c',t<T_CRACK?'smug':'fear',-8,t<T_CRACK?0:-6,Math.sin(t)*2,2);
  act(P.jtS,t,'j','smug',-8,-5,-5+Math.sin(t*1.5)*2,3);
}
function giftsFrame(t){
  P.gifts.forEach((o,i)=>{const u=seg(t,o.at,o.at+.5);if(u<=0){o.g.style.display='none';return}o.g.style.display='';
    const e=1-Math.pow(1-u,2),x=lerp(190,o.x,e),y=lerp(300,o.y,e)-Math.sin(u*Math.PI)*160,r=(1-u)*360;
    o.g.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${lerp(.4,1,e)})`)});
  const b=0;
  if(false){const sq=1+.15*Math.exp(-(t-T_67-.4)*7)*Math.cos((t-T_67-.4)*28)*(b>=1?1:0);P.box67.setAttribute('transform',`translate(640 ${lerp(-200,262,b*b)}) scale(${2-sq} ${sq})`)}
  act(P.kingG,t,'k','charm',-6,0,Math.sin(t*1.1)*2,2);
}
function feastFrame(t){
  P.fGuests.forEach((c,i)=>act(c,t,null,'laugh',i<2?6:-6,-2,Math.sin(t*3+i)*3,i));
  act(P.kingF,t,'k',t>=69.3?'laugh':'charm',0,0,Math.sin(t*1.2)*2,5);
  const up=ease(seg(t,T_CHEER-.3,T_CHEER+.3));
  P.goblets.forEach(o=>{const c=t-T_CHEER,hop=c>0&&c<.7?Math.sin(c/.7*Math.PI)*14:0;o.g.setAttribute('transform',`translate(${o.x} ${o.y-hop}) rotate(${hop?Math.sin(c*20+o.k)*5:0})`)});
}
function cardFrame(t){
  P.cardT.setAttribute('opacity',seg(t,71.3,72.3).toFixed(2));P.cardT.setAttribute('transform',`translate(640 260) scale(${lerp(1.15,1,ease(seg(t,71.3,72.6)))}) translate(-640 -260)`);
  P.cardF.setAttribute('opacity',seg(t,73.6,74.4).toFixed(2));P.medal.setAttribute('opacity',seg(t,74.6,75.3).toFixed(2));
  const out=1-seg(t,75.9,76.5);P.cardT.setAttribute('opacity',(seg(t,71.3,72.3)*out).toFixed(2));P.cardF.setAttribute('opacity',(seg(t,73.6,74.4)*out).toFixed(2));P.medal.setAttribute('opacity',(seg(t,74.6,75.3)*out).toFixed(2));
  P.cRays.setAttribute('transform',`rotate(${t*3} 640 330)`);P.kingM.blink(blinkAt(t,2));
}
function uiFrame(t){
  P.title.setAttribute('opacity',(seg(t,4.6,5.6)*(1-seg(t,8.8,9.6))).toFixed(2));
  P.credits.setAttribute('opacity',(seg(t,76.4,77.2)*(1-seg(t,78.6,79.6))).toFixed(2));
  const tg=seg(t,27.4,28.0)*(1-seg(t,30.8,31.3));P.tag.setAttribute('opacity',tg.toFixed(2));P.tag.setAttribute('transform',`translate(${(1-ease(seg(t,27.4,28.2)))*-40} 0)`);
}

/* ---------- effects, on the canvas ---------- */
function fxCam(){const k=FX.width/1280;fx.setTransform(k*CAM.z,0,0,k*CAM.z,k*(640-CAM.cx*CAM.z),k*(360-CAM.cy*CAM.z))}
function fxScreen(){const k=FX.width/1280;fx.setTransform(k,0,0,k,0,0)}
function puff(x,y,r,a,c){const g=fx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);fx.fillStyle=g;fx.beginPath();fx.arc(x,y,r,0,6.284);fx.fill()}
function twinkle(x,y,s,a){fx.fillStyle=`rgba(255,250,220,${a})`;fx.beginPath();fx.moveTo(x,y-s);fx.lineTo(x+s*.18,y-s*.18);fx.lineTo(x+s,y);fx.lineTo(x+s*.18,y+s*.18);fx.lineTo(x,y+s);fx.lineTo(x-s*.18,y+s*.18);fx.lineTo(x-s,y);fx.lineTo(x-s*.18,y-s*.18);fx.fill()}
function candle(x,y,t,i,s){s=s||1;const h=(14+4*Math.sin(t*13+i*2))*s;puff(x,y-6*s,34*s,.3,'255,170,80');fx.fillStyle='rgba(255,210,100,.95)';fx.beginPath();fx.moveTo(x-4*s,y);fx.quadraticCurveTo(x-4*s,y-h*.6,x+Math.sin(t*9+i)*2*s,y-h);fx.quadraticCurveTo(x+4*s,y-h*.6,x+4*s,y);fx.fill()}
function snow(t,n,a){const st=snowT(t);fxScreen();for(let i=0;i<n;i++){const z=.4+hash(i,1,21)*.8,x=((hash(i,2,21)*1400+st*12*z+Math.sin(st*.8*z+i)*26)%1400+1400)%1400-60,y=((hash(i,3,21)*800+st*48*z)%800)-40;
  fx.fillStyle=`rgba(255,255,255,${(a||.85)*(.5+z*.5)})`;fx.beginPath();fx.arc(x,y,1.2+z*2.4,0,6.284);fx.fill()}}
const FWC=['255,90,90','255,220,110','120,200,255','140,255,150','255,140,240','255,255,255'];
function fireworks(t,t0,t1,area,n,seed){            // deterministic bursts: [x0,y0,w,h] in whatever space is set
  for(let k=0;k<n;k++){const at=t0+(t1-t0)*hash(k,seed,31),age=t-at;if(age<0||age>2.2)continue;
    const bx=area[0]+area[2]*hash(k,seed,32),by=area[1]+area[3]*(.2+.5*hash(k,seed,33)),c=FWC[k%FWC.length],R=60+60*hash(k,seed,34);
    if(age<.35){const u=age/.35;fx.fillStyle=`rgba(255,240,200,.9)`;fx.beginPath();fx.arc(bx,area[1]+area[3]-(area[1]+area[3]-by)*u,3,0,6.284);fx.fill();continue}
    const a=age-.35,f=1-a/1.85,rr=R*(1-Math.exp(-a*3));puff(bx,by,rr*.9,.18*f,c);
    for(let j=0;j<26;j++){const an=j/26*6.284,x=bx+Math.cos(an)*rr,y=by+Math.sin(an)*rr+a*a*30;fx.fillStyle=`rgba(${c},${f})`;fx.beginPath();fx.arc(x,y,2.4,0,6.284);fx.fill()}}}
function drawFx(t,scene){
  fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FX.width,FX.height);
  fxCam();
  if(scene==='map'){const L=P.map.lights,st=Math.max(1,Math.ceil(L.length/700));for(let i=0;i<L.length;i+=st){const l=L[i],a=.55+.45*Math.sin(t*3+l.ph);puff(l.x,l.y,5,a*.9,l.c)}snow(t,140,.8)}
  if(scene==='court'){
    if(t>=T_STAR)P.treeLights.forEach((l,i)=>{if(t>=T_STAR+.2+i*.022){const c=l.c==='#ff5050'?'255,80,80':l.c==='#50e080'?'80,224,128':l.c==='#ffd060'?'255,208,96':l.c==='#70a8ff'?'112,168,255':'255,255,255';puff(l.x,l.y,14,.55+.3*Math.sin(t*4+i),c)}});
    if(t>=24.4){const [x,y,s]=kingWalk(t);const gl=seg(t,24.4,25.5);puff(x,y+120*s,300*s*1.4,.22*gl,'255,210,120');
      for(let i=0;i<18;i++){const ph=hash(i,1,41)*6.28,a=Math.max(0,Math.sin(t*2.2+ph));twinkle(x+(hash(i,2,41)-.5)*420*s,y+(hash(i,3,41)-.3)*600*s,(8+10*hash(i,4,41))*s*2*a,.9*a*gl)}}
    if(t>=T_STAR&&t<T_STAR+.8){const u=(t-T_STAR)/.8;puff(P.tree.x,P.tree.y-400,60+u*500,.9*(1-u),'255,240,190')}
    snow(t,170,.85);
  }
  if(scene==='close'){for(let i=0;i<26;i++){const ph=hash(i,1,51)*6.28,a=Math.max(0,Math.sin(t*2.6+ph));twinkle(640+(hash(i,2,51)-.5)*900,300+(hash(i,3,51)-.5)*560,(10+14*hash(i,4,51))*a,.9*a)}
    if(t>=T_TING&&t<T_TING+.6){const u=(t-T_TING)/.6,s=Math.sin(u*Math.PI);twinkle(652,365,70*s,1);twinkle(652,365,26*s,1);puff(652,365,50*s,.7*s,'255,255,240')}}
  if(scene==='statue'){if(t>=46&&t<49){for(let i=0;i<5;i++){const age=(t-46-i*.5);if(age<0||age>2)continue;heart(760+Math.sin(age*3+i)*30+(i%2?40:-40)*.5,300-age*90,10+age*4,1-age/2)}}
    if(t>=T_SLAB+.4&&t<T_SLAB+1.6){const a=1-(t-T_SLAB-.4)/1.2;for(let i=0;i<12;i++)puff(960+hash(i,1,61)*300,560+hash(i,2,61)*120-(1-a)*60,40+60*(1-a),.5*a,'240,246,255')}
    snow(t,120,.8)}
  if(scene==='gifts'){P.gifts.forEach((o,i)=>{if(t>=o.at+.5&&t<o.at+1.1){const u=(t-o.at-.5)/.6;twinkle(o.x,o.y-30,30*Math.sin(u*Math.PI),.9)}});
    if(false){const u=(t-T_67-.4)/.8;for(let i=0;i<8;i++)twinkle(640+Math.cos(i*.785)*u*160,212+Math.sin(i*.785)*u*120,16*(1-u),1-u)}}
  if(scene==='feast'){
    P.fWin.forEach(([x,y,w,h],wi)=>{fx.save();fx.beginPath();fx.moveTo(x+3,y+h-3);fx.lineTo(x+3,y+w/2);fx.quadraticCurveTo(x+w/2,y-w*.2,x+w-3,y+w/2);fx.lineTo(x+w-3,y+h-3);fx.closePath();fx.clip();fireworks(t,62,79,[x,y,w,h],9,wi+1);fx.restore()});
    P.fCandles.forEach(([x,y],i)=>candle(x,y,t,i,1.2));
    const c=t-T_CHEER-.3;if(c>0&&c<.6)P.goblets.forEach(o=>twinkle(o.x,o.y-50,26*Math.sin(c/.6*Math.PI),.95))}
  if(scene==='card'){fxScreen();fireworks(t,71.2,80,[80,40,1120,420],16,9);snow(t,130,.8)}
}
function heart(x,y,s,a){fx.fillStyle=`rgba(255,90,130,${a})`;fx.beginPath();fx.moveTo(x,y+s);fx.bezierCurveTo(x-s*1.6,y,x-s*.8,y-s*1.2,x,y-s*.4);fx.bezierCurveTo(x+s*.8,y-s*1.2,x+s*1.6,y,x,y+s);fx.fill()}

/* ---------- frame ---------- */
const SCENES=['map','court','close','statue','gifts','feast','card'];
const FRAMES={map:mapFrame,court:courtFrame,close:closeFrame,statue:statueFrame,gifts:giftsFrame,feast:feastFrame,card:cardFrame};
function frame(t){
  CUR=t;
  let f=0;if(t<.6)f=1-seg(t,0,.6);
  CUTS.forEach(c=>{if(t>=c-.3&&t<c)f=seg(t,c-.3,c);else if(t>=c&&t<c+.4)f=1-seg(t,c,c+.4)});
  if(t>=78.8)f=seg(t,78.8,79.9);
  $('fade').setAttribute('opacity',f.toFixed(3));
  const flash=t>=T_STAR&&t<T_STAR+.5?(1-seg(t,T_STAR,T_STAR+.5))*.75:0;$('flash').setAttribute('opacity',flash.toFixed(3));
  const [S,k]=shotAt(t),ke=ease(k);
  SCENES.forEach(id=>$(id).style.display=S[1]===id?'':'none');
  if(S[1]==='map'){const c=mapCam(t);setCam(c[0],c[1],c[2])}
  else{let jx=0,jy=0;if(t>T_SLAB+.4&&t<T_SLAB+.8){jx=Math.sin(t*41)*5;jy=Math.cos(t*37)*5}setCam(lerp(S[2],S[5],ke)+jx,lerp(S[3],S[6],ke)+jy,lerp(S[4],S[7],ke))}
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
  const nb=(at,freq,q,dur,vol,type)=>{const s=ctx.createBufferSource();s.buffer=NZ;const f=ctx.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;const g=ctx.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+dur*.2);g.gain.linearRampToValueAtTime(0,at+dur);s.connect(f);f.connect(g);g.connect(out);s.start(at,Math.random());s.stop(at+dur+.05);src.push(s)};
  const tone=(at,f0,f1,dur,vol,type)=>{const o=ctx.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f0,at);if(f1)o.frequency.exponentialRampToValueAtTime(f1,at+dur);const g=ctx.createGain();g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0008,at+dur);o.connect(g);g.connect(out);o.start(at);o.stop(at+dur+.02);src.push(o)};
  const thump=(at,v)=>tone(at,70,32,.35,v);
  const ting=(at,v)=>{tone(at,2637,0,.9,v*.25);tone(at,3951,0,.6,v*.15);tone(at+.06,5274,0,.4,v*.1)};
  const shimmer=(at,n,v)=>{for(let i=0;i<n;i++)tone(at+i*.045,1800+Math.random()*2400,0,.35,v*.08)};
  const applause=(at,dur,v)=>{const N=Math.round(dur*90);for(let i=0;i<N;i++){const u=Math.pow(Math.random(),.7);nb(at+u*dur,900+Math.random()*1900,1.2,.06,v*(.05+.07*Math.random())*(1-u*.75))}};
  const pop=(at,v)=>{thump(at,v*.5);nb(at,1500,.8,.25,v*.3);for(let i=0;i<10;i++)nb(at+.1+Math.random()*.7,4000+Math.random()*3000,3,.04,v*.12*Math.random())};
  const T=x=>t0+x;
  // the score, ducked under the voices
  const mg=ctx.createGain();mg.connect(out);const g=mg.gain,HI=.7,LO=.32;g.setValueAtTime(HI,t0);
  LINES.forEach((L,i)=>{const a=T(L[0]-.25),b=T(L[0]+L[4]+.15),pv=LINES[i-1],nx=LINES[i+1];
    if(!(pv&&L[0]-(pv[0]+pv[4])<.9)){g.setValueAtTime(HI,a);g.linearRampToValueAtTime(LO,a+.2)}
    if(!(nx&&nx[0]-(L[0]+L[4])<.9)){g.setValueAtTime(LO,b);g.linearRampToValueAtTime(HI,b+.35)}});
  if(clips.music){const s=ctx.createBufferSource();s.buffer=clips.music;s.connect(mg);s.start(T(0));src.push(s)}
  LINES.forEach(L=>{const buf=clips[L[3]];if(!buf)return;const vg=ctx.createGain();vg.gain.value=1.3;vg.connect(out);const s=ctx.createBufferSource();s.buffer=buf;s.connect(vg);s.start(T(L[0]));src.push(s);
    if(live){const who=L[1];if(!AN[who]){const a=ctx.createAnalyser();a.fftSize=1024;AN[who]={node:a,buf:new Float32Array(1024)}}s.connect(AN[who].node)}});
  // effects
  for(let i=0;i<5;i++)nb(T(T_DOOR+i*.32),120+i*30,6,.4,.18,'bandpass');thump(T(T_DOOR+1.95),.7);   // the doors groan open
  shimmer(T(25),14,1);shimmer(T(28),10,.8);
  ting(T(T_STAR),1.2);shimmer(T(T_STAR+.1),30,1.2);applause(T(T_STAR+.3),2.6,.9);
  shimmer(T(38.1),12,.9);ting(T(T_TING),1.4);
  nb(T(T_CRACK),5000,.8,.25,.5,'highpass');nb(T(T_CRACK+.09),3500,1,.4,.25,'highpass');nb(T(T_JAW+.45),800,1,.15,.4,'lowpass');thump(T(T_JAW+.45),.3);
  nb(T(T_SLAB),600,1,.45,.25,'bandpass');thump(T(T_SLAB+.42),1);nb(T(T_SLAB+.42),400,.7,.6,.5,'lowpass');
  for(let i=0;i<30;i++){if(54.3+i*.36>59)break;tone(T(54.8+i*.36),1568*Math.pow(2,(i%5)/12),0,.3,.06)}
  applause(T(T_CHEER),3,1.1);
  for(let k=0;k<9;k++)[1,2,3].forEach(w=>{const at=62+17*hash(k,w,31)+.35;if(at<70.8)pop(T(at),.35)});
  for(let k=0;k<16;k++){const at=71.2+8.8*hash(k,9,31)+.35;if(at<79.5)pop(T(at),.5)}
  applause(T(72.2),3.2,1);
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
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='LIGHTING THE CANDLES…';
  if(!loading)loading=loadClips(A.c,CLIPS);
  Promise.race([loading,new Promise(r=>setTimeout(r,12000))]).then(()=>{p.textContent=was;begin()});
}
window.sagaSeek=function(t){playing=false;frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
frame(0);
