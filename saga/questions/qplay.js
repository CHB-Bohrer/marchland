/* ---------- sound: one score, one effects track, the voices; all on one clock, so it can also be rendered offline ---------- */
let LIVE=[],loading=null;const CLIPS={},ALL_CLIPS=['music'].concat(LINES.map(L=>L[3]).filter(Boolean),'amb');   // the score first, then the voices in the order they speak, then the effects
/* the files start downloading as soon as the page opens, the whole score first, then the voices a few at a time; a failed one is tried again */
const BYTES={};
let loaded=0,spoken=0;                                             // how much of the score is here, 0 to 1
async function withProgress(r){const n=+r.headers.get('content-length');if(!n||!r.body)return r.arrayBuffer();const rd=r.body.getReader(),parts=[];let k=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);k+=value.length;loaded=Math.min(1,k/n)}return new Blob(parts).arrayBuffer()}
async function grab(id){for(let n=0;n<4;n++){try{const r=await fetch('vo/'+id+'.mp3?v=2');if(r.ok)return await (id==='music'?withProgress(r):r.arrayBuffer())}catch(e){}await new Promise(r=>setTimeout(r,500*(n+1)))}return null}
function fetchAll(){if(BYTES.music)return;const todo=ALL_CLIPS.slice(),done={};ALL_CLIPS.forEach(id=>{BYTES[id]=new Promise(r=>{done[id]=r})});
  const work=async()=>{while(todo.length){const id=todo.shift();done[id](await grab(id))}};const m=todo.shift();grab(m).then(b=>{done[m](b);for(let i=0;i<4;i++)work()})}
function loadClips(ctx,store,got){fetchAll();const each={};ALL_CLIPS.forEach(id=>{each[id]=BYTES[id].then(b=>b&&new Promise((ok,no)=>ctx.decodeAudioData(b.slice(0),ok,no))).then(buf=>{if(buf){store[id]=buf;if(got)got(id)}}).catch(()=>{})});
  const all=Promise.all(Object.values(each));all.first=Promise.all(ALL_CLIPS.filter(id=>id!=='amb').map(id=>each[id].then(()=>{if(id!=='music')spoken++})));return all}   // first: the score and every voice; only the effects may join later
/* a sound that arrives after the film has begun joins in at the right place instead of being left out */
let LATE=[];
function joinLate(id){LATE=LATE.filter(l=>{if(l.id!==id)return true;const s=A.c.createBufferSource(),n=A.c.currentTime+.05;s.buffer=CLIPS[id];s.connect(l.node);if(n<=l.at)s.start(l.at);else if(n-l.at<s.buffer.duration)s.start(n,n-l.at);LIVE.push(s);return false})}
function scheduleAll(ctx,out,t0,clips){const lim=ctx.createDynamicsCompressor();lim.threshold.value=-8;lim.knee.value=6;lim.ratio.value=10;lim.attack.value=.003;lim.release.value=.25;lim.connect(out);
  const src=[],T=x=>t0+x,play=(id,at,node)=>{const buf=clips[id];if(!buf){if(clips===CLIPS)LATE.push({id,at,node});return}const s=ctx.createBufferSource();s.buffer=buf;s.connect(node);s.start(at);src.push(s)},gain=v=>{const g=ctx.createGain();g.gain.value=v;g.connect(lim);return g};
  const mg=gain(1),g=mg.gain,HI=.95;g.setValueAtTime(HI,t0);const V=LINES.filter(L=>L[3]);   // the score ducks under the voices
  V.forEach((L,i)=>{const LO=.26,a=T(L[0]-.25),b=T(L[0]+L[4]+.1),pv=V[i-1],nx=V[i+1];if(!(pv&&L[0]-(pv[0]+pv[4])<.9)){g.setValueAtTime(HI,a);g.linearRampToValueAtTime(LO,a+.22)}if(!(nx&&nx[0]-(L[0]+L[4])<.9)){g.setValueAtTime(LO,b);g.linearRampToValueAtTime(HI,b+.4)}});
  play('music',T(0),mg);const ag=gain(1.3),e=ag.gain,LOUD=['a14','a20','a21','u1','q9','n1','a25'];e.setValueAtTime(1.3,t0);   // so do the effects, most of all under the lines a storm or a beast would drown
  V.forEach(L=>{const lo=LOUD.includes(L[3])?.34:.5,a=T(L[0]);e.setTargetAtTime(lo,Math.max(t0,a-.2),.06);e.setTargetAtTime(1.3,a+L[4]+.05,.18)});play('amb',T(0),ag);const vg=gain(1.4),vl=gain(1.65);V.forEach(L=>play(L[3],T(L[0]),LOUD.includes(L[3])?vl:vg));return src}
let aT0=0;
function startSound(){LATE=[];LIVE.forEach(s=>{try{s.stop()}catch(e){}});try{A.lp.disconnect()}catch(e){}try{A.sub.disconnect()}catch(e){}A.wind.gain.value=0;aT0=A.c.currentTime+.08;LIVE=scheduleAll(A.c,A.master,aT0,CLIPS)}
/* the whole soundtrack as a WAV, for exporting the film as a video */
window.renderAudio=async function(){const ctx=new OfflineAudioContext(2,48000*LEN,48000),cl={};await loadClips(ctx,cl);const m=ctx.createGain();m.gain.value=.72;m.connect(ctx.destination);scheduleAll(ctx,m,0,cl);
  const b=await ctx.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,buf=new DataView(new ArrayBuffer(44+n*4)),w=(o,s)=>{for(let i=0;i<s.length;i++)buf.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');buf.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');buf.setUint32(16,16,true);buf.setUint16(20,1,true);buf.setUint16(22,2,true);buf.setUint32(24,48000,true);buf.setUint32(28,192000,true);buf.setUint16(32,4,true);buf.setUint16(34,16,true);w(36,'data');buf.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){buf.setInt16(44+i*4,clamp(L[i],-1,1)*32767,true);buf.setInt16(46+i*4,clamp(R[i],-1,1)*32767,true)}
  const by=new Uint8Array(buf.buffer);let s='';for(let i=0;i<by.length;i+=32768)s+=String.fromCharCode.apply(null,by.subarray(i,i+32768));return btoa(s)};

/* ---------- run ---------- */
let pT0=0;
/* wireless speakers play a little behind the clock, so the picture waits for them and lips and words stay together */
let lag=0;
function clock(){if(!(A&&A.c.state==='running'))return (performance.now()-pT0)/1000;const l=Math.min(.6,A.c.outputLatency||0);lag+=(l-lag)*(Math.abs(l-lag)>.1?.2:.02);return A.c.currentTime-aT0-lag}
function loop(){if(!playing)return;const t=Math.max(0,clock());frame(Math.min(t,LEN));if(t<LEN)requestAnimationFrame(loop);else playing=false}
function unlockAudio(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const a=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');a.play().catch(()=>{})}catch(e){}
  if(A){try{const b=A.c.createBuffer(1,1,22050),s=A.c.createBufferSource();s.buffer=b;s.connect(A.c.destination);s.start(0)}catch(e){}}}
function begin(){if(A)startSound();pT0=performance.now()+80;$('start').style.display='none';playing=true;loop()}
function start(){playing=false;if(!A){try{initAudio()}catch(e){A=null}}unlockAudio();if(A&&A.c.state==='suspended')A.c.resume();if(!A){begin();return}
  const p=$('start').querySelector('p'),was=p.textContent;p.textContent='HOISTING THE SAILS…';if(!loading)loading=loadClips(A.c,CLIPS,joinLate);
  const tick=setInterval(()=>{p.textContent='HOISTING THE SAILS… '+Math.round(loaded*62+spoken/(ALL_CLIPS.length-2)*38)+'%'},250);   // the film never starts without its music and its voices, unless two minutes have passed
  Promise.race([Promise.all([loading.first,warmUp]),new Promise(r=>setTimeout(r,120000))]).then(()=>{clearInterval(tick);p.textContent=was;begin()})}
window.sagaSeek=function(t){playing=false;$('start').style.display='none';$('ctl').style.display='none';$('sub').style.transition='none';frame(t)};
$('start').addEventListener('click',start);
$('rep').addEventListener('click',()=>{LIVE.forEach(s=>{try{s.stop()}catch(e){}});LIVE=[];start()});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');if(A)A.master.gain.value=muted?0:.8});
if(!matchMedia('(min-width:1000px)').matches){FX.width=BG.width=1280;FX.height=BG.height=720}   // phones: a lighter canvas
fetchAll();
let warmed;const warmUp=new Promise(r=>{warmed=r});
/* every backdrop is painted once behind the title card, so the picture never freezes and falls behind the voices when a new scene opens */
function warm(){const at=SHOTS.map(s=>s[0]+.4);for(let t=.5;t<LEN;t++)at.push(t);const step=()=>{const a=performance.now();while(at.length&&performance.now()-a<30)if(!playing)frame(Math.min(LEN,at.shift()));else at.length=0;if(at.length)setTimeout(step,0);else{if(!playing)frame(0);window.sagaWarm=true;warmed()}};step()}
frame(0);   // the names on the roll are painted on canvas, so their fonts must be here first
Promise.race([Promise.all(['600 26px "Cormorant Garamond"','800 38px Cinzel'].map(f=>document.fonts.load(f,'Áé’a'))),new Promise(r=>setTimeout(r,8000))]).catch(()=>{}).then(()=>{window.sagaReady=true;warm()});
