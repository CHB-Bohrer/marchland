/* ═══ the voyage: the shared sea on screen ═══ the rules are in rules.js; this file draws them, takes orders and saves them.
   The whole sea is one record, /marchland/voyage_2027/sea. An order reads it fresh, brings it up to the present, changes it and
   writes it back only if nobody else wrote in between (ETag); if somebody did, it starts again. Between orders every screen
   works out the passing hours for itself, from the same record and the same rules, so nothing has to run on a server. */
(function(){
"use strict";
var V=Voyage, R=V.R, COLS=V.COLS, ROWS=V.ROWS, G=V.G, h2=V.h2, idx=V.idx, R3=Math.sqrt(3), $=function(i){ return document.getElementById(i); };
var DEMO=window.VOYAGE_DEMO||null, DBU='https://marchland-352fc-default-rtdb.firebaseio.com', GAME='OCT26', ROLL='voyage_2027';
try{ var tm=/[?&]game=(test[A-Za-z0-9_-]{0,20})/i.exec(location.search); if(tm){ GAME=tm[1]; ROLL='voyage_'+tm[1]; } }catch(e){}
var GIFTS={clean:['Clean ship','Your crew never falls sick at sea.'],fleet:['Great fleet','You have one extra ship, free. Sea monsters do not count it.'],passage:['Hidden passage','Once, one of your fleets gets a whole extra day of moves. It does not come back.'],plunder:['Plunder','The first sea monster you beat leaves you a chest of '+R.chest+' goods.'],
 few:['Few against many','A fleet of three ships or fewer hits more often. A lone ship hits best.'],rescue:['No one left behind','If a ship of yours goes down, everyone aboard is saved.'],wind:['Fair winds','You get '+R.windMove+' moves a day in place of '+R.move+'.'],sight:['Far sight','You see '+R.farSight+' squares through the fog in place of '+R.sight+'.'],
 friends:['Friends ashore','Your first trades in the new land will cost nothing to send.'],hold:['Full hold','You will land with extra cargo.'],dread:['Dreaded name','The first sea monster to find you turns and flees.'],charts:['Master charts','The sea monsters are marked on your map.']};
var cv=$('map'), ctx=cv.getContext('2d'), W=0, H=0, D=1, S=34, camX=0, camY=0, look=null, T=0, REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
var FOG=[], SEEN=[], G0=null, ME=null, me=null, crew=null, sel=null, vis={}, acts=[], fx=[], log=[], wait=0, night=0, sound=true, shake=0, lit=null, saving=false, rev=-1, lastLog=0, off=0, trouble='';
function sea(q,r){ return V.sea(q,r); }
function pos(p){ return [R3*(p.q+p.r/2),1.5*p.r]; }
function near(x,y){ var r=y/1.5,q=x/R3-r/2,s=-q-r,a=Math.round(q),b=Math.round(r),c=Math.round(s),da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-s); if(da>db&&da>dc) a=-b-c; else if(db>dc) b=-a-c; return {q:a,r:b}; }
function esc(s){ return String(s).replace(/[<>&"]/g,function(c){ return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]; }); }
function plural(n,w){ return n+' '+w+(n===1?'':'s'); }
function num(n){ return Math.floor(n).toLocaleString('en-US'); }
function colOf(o){ return G0&&G0.P[o]&&G0.P[o].c||'#8aa0a8'; }
function mine(){ return G0&&ME?V.fleetsOf(G0,ME):[]; }
function gift(){ return G0&&ME?V.gift(G0,ME):''; }
function sees(p){ return V.sees(G0,ME,p); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; }
function now(){ return DEMO?DEMO.now():Date.now()+off; }

/* ── the database ── */
function url(p){ return DBU+'/marchland/'+p+'.json'; }
function read(p){ if(DEMO) return DEMO.read(p); return fetch(url(p),{cache:'no-store',headers:{'X-Firebase-ETag':'true'}}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); var t=r.headers.get('ETag'); return r.json().then(function(v){ return {v:v,tag:t}; }); }); }
function writeIf(p,v,tag){ if(DEMO) return DEMO.writeIf(p,v,tag); return fetch(url(p),{method:'PUT',body:JSON.stringify(v),headers:{'Content-Type':'application/json','if-match':tag}}).then(function(r){ if(r.status===412) return false; if(!r.ok) throw new Error('HTTP '+r.status); return true; }); }
function serverClock(){ if(DEMO||!ME) return Promise.resolve(); var a=Date.now(); return fetch(url(ROLL+'/clock/'+ME),{method:'PUT',body:'{".sv":"timestamp"}'}).then(function(r){ return r.ok?r.json():null; }).then(function(t){ var b=Date.now(); if(t>1e12) off=t-(a+b)/2; }).catch(function(){}); }   // the sea runs on the database's clock, not on this device's
function pidFor(name){ var s=(name||'').toLowerCase().trim(), h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return 'p'+(h>>>0).toString(36); }
function pinHash(pid,pin){ var s=pid+'|'+pin+'|marchland', h=2166136261, g=5381; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); g=Math.imul(g,33)^s.charCodeAt(i); } return 'k'+(h>>>0).toString(36)+(g>>>0).toString(36); }
var PAL=['#41BC97','#E2705B','#7FA5CE','#D2A544','#EE8BDB','#F0934A','#A97BE0','#93C948','#45C7C4','#6E7CF0','#D9577F','#CDBEF9','#B3784F','#F6A9B4','#D8D772','#8EEB98','#E363E3','#EBC68E','#4040DD','#C9DB9F','#869AEA','#9FDBBD','#46D863','#DD409F','#DD4050','#DBB19F','#EA86AE','#CD827A','#B063E3','#C15CB7','#86EAB8','#C2EA86','#C1995C','#5CADC1','#8046D8','#40DD9F','#EAA486','#89E363'];   // the game's own seat colours, in their bright version
var OWNCOL={p1rurnrd:'#FFFF1F',p16vnclj:'#4FD8FF'};
function whoAmI(){                                         // signed in here means signed in to the game on this device: the same name and PIN
  if(DEMO){ me=DEMO.me; ME=me.pid; return Promise.resolve(); }
  var n=store('marchland.name'), p=store('marchland.pin'); if(!n||!p) return Promise.resolve();
  var pid=pidFor(n), at=GAME+'/players/'+pid+'/'; return Promise.all(['name','pin','seat'].map(function(f){ return read(at+f); })).then(function(a){ if(a[0].v&&a[1].v===pinHash(pid,p)){ ME=pid; me={pid:pid,name:a[0].v,col:OWNCOL[pid]||PAL[(a[2].v|0)%PAL.length]}; } });
}
function myCaptain(){ if(DEMO) return Promise.resolve(DEMO.captain); return read(ROLL+'/crew').then(function(x){ for(var k in x.v||{}) if(x.v[k]&&x.v[k].pid===ME) return k; return ''; }); }
function capName(k){ return String(k||'').split('-').map(function(w){ return /^(ibn|da|de|van)$/.test(w)?w:w.charAt(0).toUpperCase()+w.slice(1); }).join(' '); }

/* ── orders ── */
function save(what,args){                                  // -> {S, E} once it is saved, or words saying why not
  function go(tries){ return read(ROLL+'/sea').then(function(x){
    var S0=V.fix(x.v)||V.create((now()/1000)|0), before=JSON.parse(JSON.stringify(S0)), E=V.sync(S0,now()), res=V.act(S0,ME,what,args); if(typeof res==='string') return res;
    S0.rev=(S0.rev||0)+1; var out=JSON.parse(JSON.stringify(S0)); delete out.now;
    return writeIf(ROLL+'/sea',out,x.tag).then(function(ok){ if(ok) return {S:S0,E:res,skipped:E.length?before:null}; if(tries<8) return new Promise(function(r){ setTimeout(r,120+Math.random()*400*tries); }).then(function(){ return go(tries+1); }); return 'The sea is crowded. Try again in a moment.'; }); }); }
  return go(1);
}
function order(what,args,quiet){
  if(saving||busy()) return Promise.resolve(false); saving=true; trouble=''; log=[]; lit=null; paint();
  return save(what,args).then(function(r){ saving=false; if(typeof r==='string'){ log=[r]; pull(true); paint(); return false; } var same=r.S.rev===rev+1&&!r.skipped; if(!same) snap(r.S,true); else G0=r.S; rev=r.S.rev; lastLog=r.S.li; r.E.forEach(function(e){ acts.push(e); }); acts.push({t:'snap'}); paint(); return true; })
    .catch(function(){ saving=false; log=['That could not be saved, so nothing happened. Check your connection and try again.']; paint(); return false; });
}
function pull(force){                                      // has anybody done anything?
  if(saving||!ME&&!DEMO) return Promise.resolve(); return read(ROLL+'/sea/rev').then(function(x){ var v=x.v||0; if(!force&&v===rev) return; return read(ROLL+'/sea').then(function(y){ if(saving) return; var S1=V.fix(y.v); if(!S1) return; V.sync(S1,now()); var news=G0?S1.log.filter(function(l){ return l.i>=lastLog&&l.w.indexOf(ME)>=0; }):[]; rev=S1.rev||0; lastLog=S1.li;
    if(!G0){ G0=S1; snap(S1); return; } G0=S1; news.forEach(function(l){ if(l.e){ var e={}; for(var k in l.e) e[k]=l.e[k]; e.text=l.x; acts.push(e); } else acts.push({t:'note',text:l.x}); }); acts.push({t:'snap'}); if(news.length&&!busyOwn()) log=[]; paint(); }); }).then(function(){ trouble=''; }).catch(function(){ trouble='Cannot reach the sea just now. Trying again.'; clock(); });
}
function passHours(){ if(!G0||saving||busy()) return; if(V.due(now())>G0.tick){ var E=V.sync(G0,now()); lastLog=G0.li; log=[]; E.forEach(function(e){ if(e.t==='move'||e.t==='dawn'||!e.text||relevant(e)) acts.push(e); }); acts.push({t:'snap'}); lit=null; paint(); } else G0.now=now(); }
function relevant(e){ var L=G0.log.filter(function(l){ return l.x===e.text&&l.t>=G0.tick-1; })[0]; return L&&(L.w.indexOf(ME)>=0||L.w.indexOf('*')>=0); }

/* ── paying for ships ── the timber leaves the kingdom's store first, then the ships appear. If the second step fails the timber goes back;
   if this page is closed in between, the slip kept on this device finishes the job next time */
var SLIP='marchland.voyage.slip.'+ROLL;
function timber(){ return read(GAME+'/players/'+ME+'/res/timber'); }
function changeTimber(d,tries){ return timber().then(function(x){ var v=+x.v||0; if(d<0&&v+d<0) return 'short'; return writeIf(GAME+'/players/'+ME+'/res/timber',Math.round((v+d)*100)/100,x.tag).then(function(ok){ return ok?'ok':(tries||0)<8?changeTimber(d,(tries||0)+1):'busy'; }); }); }
function stores(){ return read(GAME+'/players/'+ME+'/res'); }
function changeStores(L,way,tries){ return stores().then(function(x){ var v=Object.assign({},x.v||{}), short=false; V.GOODS.forEach(function(g,i){ if(!L[i]) return; var n=(+v[g]||0)+way*L[i]; if(n<0) short=true; v[g]=Math.round(n*100)/100; }); if(short) return 'short'; return writeIf(GAME+'/players/'+ME+'/res',v,x.tag).then(function(ok){ return ok?'ok':(tries||0)<8?changeStores(L,way,(tries||0)+1):'busy'; }); }); }
function finish(slip){ var L=slip.load; return (L?save('load',[slip.f,L,slip.id]):save('build',[slip.k,slip.from,slip.id])).then(function(r){ if(typeof r!=='string'){ store(SLIP,null); return r; } return read(ROLL+'/sea/P/'+ME+(L?'/lc':'/rc')).then(function(x){ if(x.v===slip.id){ store(SLIP,null); return r; } return (L?changeStores(L,1):slip.cost?changeTimber(slip.cost):Promise.resolve('ok')).then(function(a){ if(a==='ok') store(SLIP,null); return r+(L?' Your goods are back in your store.':slip.cost?' Your timber is back in your store.':''); }); }); }); }
function buy(k){
  var P=G0.P[ME], from=P.built, cost=V.cost(from,k); pay({k:k,from:from,cost:cost},function(){ return cost?changeTimber(-cost):Promise.resolve('ok'); },'You do not have enough timber.');
}
function loadUp(f,L){ pay({f:f.id,load:L},function(){ return changeStores(L,-1); },'You do not have that much in your stores.'); }
function pay(slip,take,short){
  if(saving) return; slip.id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); saving=true; log=[]; paint();
  take().then(function(a){ if(a!=='ok') return a==='short'?short:'Your store is busy. Try again in a moment.'; store(SLIP,JSON.stringify(slip)); return finish(slip); })
    .then(function(r){ saving=false; if(typeof r==='string'){ log=[r]; return pull(true).then(paint); } snap(r.S,true); rev=r.S.rev; lastLog=r.S.li; r.E.forEach(function(e){ acts.push(e); }); acts.push({t:'snap'}); paint(); })
    .catch(function(){ saving=false; log=['The harbour could not be reached. If anything left your stores, the job will be finished when you open this page again.']; paint(); });
}
function oldSlip(){ var s=null; try{ s=JSON.parse(store(SLIP)||'null'); }catch(e){} return s?finish(s).catch(function(){}):Promise.resolve(); }

/* ── the water, painted by one shader ── */
var gl, gc=document.createElement('canvas'), U={}, tex, buf=new Uint8Array(COLS*ROWS*4), scale=1, slow=0;
var FS=['#version 300 es','precision highp float; precision highp int; uniform sampler2D M; uniform vec2 R,O; uniform float S,T,N,X; out vec4 o; const float R3=1.7320508;',
'uint ih(uvec2 v){ v=v*uvec2(1597334677u,3812015801u); uint n=(v.x^v.y)*1597334677u; return n^(n>>15u); } float h2(vec2 p){ return float(ih(uvec2(ivec2(floor(p))+ivec2(40000)))>>8u)/16777216.; }',
'float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); } const mat2 A=mat2(.8,.6,-.6,.8); float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=A*p*2.03+7.1; a*=.5; } return s/.9375; } float f2(vec2 p){ return .64*vn(p)+.36*vn(A*p*2.1+3.7); }',
'vec4 at(ivec2 h){ int c=h.x+(h.y>>1); return texelFetch(M,ivec2(clamp(c,0,'+(COLS-1)+'),clamp(h.y,0,'+(ROWS-1)+')),0); } vec2 ctr(ivec2 h){ return vec2(R3*(float(h.x)+float(h.y)*.5),1.5*float(h.y)); }',
'ivec2 near(vec2 p){ float r=p.y/1.5,q=p.x/R3-r*.5,s=-q-r; float a=round(q),b=round(r),c=round(s); float da=abs(a-q),db=abs(b-r),dc=abs(c-s); if(da>db&&da>dc)a=-b-c; else if(db>dc)b=-a-c; return ivec2(int(a),int(b)); }',
'const ivec2 K[7]=ivec2[7](ivec2(0),ivec2(1,0),ivec2(1,-1),ivec2(0,-1),ivec2(-1,0),ivec2(-1,1),ivec2(0,1));',
'void main(){ vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*X, p=(px-O)/S; vec2 w=p+.55*(vec2(f2(p*.95),f2(p*.95+31.7))-.5)+.13*(vec2(vn(p*3.9),vn(p*3.9+9.2))-.5);',
' ivec2 h=near(w); float t=0.,land=0.,shal=0.,rock=0.,wood=0.,farm=0.,fog=0.; for(int i=0;i<7;i++){ ivec2 c=h+K[i]; vec2 d=w-ctr(c); float g=exp(-2.6*dot(d,d)); vec4 m=at(c); int k=int(m.r*255.+.5); t+=g; fog+=g*m.g; if(k>=2)land+=g; if(k==1)shal+=g; if(k==4||k==5)rock+=g; if(k==3)wood+=g; if(k==6)farm+=g; } land/=t; shal/=t; rock/=t; wood/=t; farm/=t; fog/=t;',
' float big=fb(p*.18+vec2(T*.006,0.)), a=vn(p*7.), b=vn(p*19.); vec2 fl=p*vec2(1.1,1.7);',
/* swell: long waves lit from the upper left, with a finer chop riding on them */
' float e=.07; vec2 q1=fl+vec2(-T*.22,T*.12); float s0=f2(q1+1.2*vn(p*.7+T*.05)), sx=f2(q1+vec2(e,0)+1.2*vn(p*.7+T*.05)), sy=f2(q1+vec2(0,e)+1.2*vn(p*.7+T*.05)); float li=((s0-sx)+(s0-sy))/e; float c2=vn(p*5.5+vec2(-T*.8,T*.45))-.5;',
' float sh=smoothstep(.0,.85,shal+land*1.6); vec3 sea=mix(vec3(.045,.235,.36),vec3(.075,.33,.46),big); sea=mix(sea,vec3(.17,.60,.66),sh*.85); sea=mix(sea,vec3(.52,.84,.78),smoothstep(.20,.46,land)*.85); sea+=vec3(.05,.085,.09)*li*.62+vec3(.03,.05,.05)*c2;',
' float cr=smoothstep(.72,.80,s0+.10*c2)*smoothstep(.45,.75,big); sea=mix(sea,vec3(.90,.96,.96),cr*.55*step(.35,a)); float gl=smoothstep(.93,.985,vn(p*vec2(9.,15.)+vec2(T*.9,-T*.6)))*smoothstep(.2,.9,li+.4); sea+=vec3(1.,.93,.75)*gl*.5;',
' float lap=abs(land-.415-.025*sin(T*.9+p.x*2.+p.y*1.3)); sea=mix(sea,vec3(.95,.99,.97),smoothstep(.040,.008,lap)*(.4+.6*a)); lap=abs(land-.31-.03*sin(T*.7+p.x-p.y)); sea=mix(sea,vec3(.95,.99,.97),smoothstep(.022,.004,lap)*.4*step(.4,a));',
' vec3 gr=mix(vec3(.50,.67,.34),vec3(.66,.78,.44),smoothstep(.25,.75,fb(p*1.3)))*(1.+.13*(a-.5)+.13*(b-.5)); gr=mix(gr,vec3(.30,.47,.26)*(1.+.3*(a-.5)),smoothstep(.2,.7,wood)); gr=mix(gr,vec3(.72,.69,.61)*(1.+.3*(a-.5)),smoothstep(.25,.8,rock)*.8); gr=mix(gr,vec3(.86,.72,.35)*(1.+.12*sin(p.x*20.+p.y*12.)),smoothstep(.3,.8,farm));',
' vec3 sand=mix(vec3(.88,.80,.58),vec3(.96,.90,.71),a); gr=mix(sand,gr,smoothstep(.52,.62,land+.05*(a-.5))); vec3 c=mix(sea,gr,smoothstep(.445,.462,land));',
' float l=dot(c,vec3(.3,.59,.11)); c=mix(c,mix(vec3(l),c,.7)*vec3(.26,.36,.52),N);',
' float f=fog+.42*(fb(p*.55+vec2(T*.03,T*.012))-.5); f=smoothstep(.30,.72,f); float cl=fb(p*.42+vec2(-T*.022,T*.01)), c3=fb(p*1.2+vec2(T*.03,0.)); vec3 fc=mix(vec3(.60,.70,.74),vec3(.90,.92,.89),smoothstep(.30,.70,.6*cl+.4*c3)); fc*=mix(vec3(1.),vec3(.32,.40,.54),N); c=mix(c,fc,f*(.93+.07*c3)); o=vec4(clamp(c,0.,1.),1.); }'].join('\n');
function boot(){
  gl=gc.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true}); if(!gl) return;
  function sh(t,s){ var x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  var P=gl.createProgram(); gl.attachShader(P,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }')); gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); var a=gl.getAttribLocation(P,'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  ['R','O','S','T','N','X'].forEach(function(n){ U[n]=gl.getUniformLocation(P,n); }); gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
}
try{ boot(); }catch(e){ gl=null; console.warn(e.message); }
function water(ox,oy){
  if(!gl){ ctx.fillStyle='#17586f'; ctx.fillRect(0,0,W,H); return; }
  for(var i=0;i<G.length;i++){ buf[i*4]=G[i]; buf[i*4+1]=FOG[i]*255; }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,COLS,ROWS,0,gl.RGBA,gl.UNSIGNED_BYTE,buf);
  var w=Math.max(1,W*scale|0), h=Math.max(1,H*scale|0); if(gc.width!==w||gc.height!==h){ gc.width=w; gc.height=h; } gl.viewport(0,0,w,h);
  gl.uniform2f(U.R,w,h); gl.uniform2f(U.O,ox,oy); gl.uniform1f(U.S,S); gl.uniform1f(U.T,T); gl.uniform1f(U.N,dark()); gl.uniform1f(U.X,W/w); gl.drawArrays(gl.TRIANGLES,0,3); ctx.drawImage(gc,0,0,W,H);
}
/* ── ships, beasts and flags ── */
function ship(x,y,s,col,dir,ph,big){
  var g=ctx, a=REDUCE?0:Math.sin(T*1.5+ph)*0.05, bob=REDUCE?0:Math.sin(T*1.9+ph)*s*0.03;
  g.save(); g.translate(x,y+bob); g.scale(dir,1);
  g.fillStyle='rgba(4,24,36,.30)'; g.beginPath(); g.ellipse(s*0.05,s*0.27,s*0.62,s*0.13,0,0,7); g.fill();
  g.strokeStyle='rgba(235,250,250,.75)'; g.lineWidth=s*0.04; g.lineCap='round'; g.beginPath(); g.moveTo(-s*0.58,s*0.25); g.quadraticCurveTo(0,s*0.37,s*0.62,s*0.22); g.stroke();
  g.rotate(a);
  g.strokeStyle='#3a2416'; g.lineWidth=s*0.045; g.beginPath(); [[-0.30,-0.52],[0.02,-0.80],[0.32,-0.55]].forEach(function(m){ g.moveTo(m[0]*s,s*0.08); g.lineTo(m[0]*s,m[1]*s); }); g.moveTo(s*0.46,s*0.02); g.lineTo(s*0.76,-s*0.16); g.stroke();
  function sailAt(cx,yt,yb,w){ var b=s*0.09; g.beginPath(); g.moveTo((cx-w)*s,yt*s); g.lineTo((cx+w*0.86)*s,yt*s); g.quadraticCurveTo((cx+w*0.9)*s+b*1.4,(yt+yb)/2*s,(cx+w)*s,yb*s); g.quadraticCurveTo(cx*s,yb*s-b*0.7,(cx-w)*s,yb*s); g.quadraticCurveTo((cx-w)*s+b,(yt+yb)/2*s,(cx-w)*s,yt*s); var l=g.createLinearGradient((cx-w)*s,0,(cx+w)*s+b,0); l.addColorStop(0,'#cbb287'); l.addColorStop(0.45,'#fbf3dc'); l.addColorStop(1,'#fffdf4'); g.fillStyle=l; g.fill(); g.strokeStyle='rgba(70,46,22,.6)'; g.lineWidth=s*0.014; g.stroke(); }
  sailAt(-0.32,-0.48,-0.29,0.12); sailAt(-0.32,-0.26,0.00,0.16); sailAt(0.00,-0.74,-0.49,0.15); sailAt(0.00,-0.46,-0.01,0.20); sailAt(0.32,-0.50,-0.30,0.11); sailAt(0.32,-0.27,0.00,0.14);
  g.fillStyle='#f6ead0'; g.beginPath(); g.moveTo(s*0.74,-s*0.15); g.lineTo(s*0.40,-s*0.46); g.quadraticCurveTo(s*0.50,-s*0.18,s*0.50,-s*0.02); g.fill();
  g.fillStyle=col; g.beginPath(); g.arc(s*0.03,-s*0.24,s*0.075,0,7); g.fill();
  [[-0.30,-0.52],[0.02,-0.80],[0.32,-0.55]].forEach(function(m,i){ var w=Math.sin(T*5+i+ph)*s*0.02; g.beginPath(); g.moveTo(m[0]*s,m[1]*s); g.quadraticCurveTo((m[0]+0.10)*s,m[1]*s-s*0.05+w,(m[0]+0.24)*s,(m[1]+0.03)*s+w); g.lineTo((m[0]+0.0)*s,(m[1]+0.10)*s); g.fill(); });
  g.beginPath(); g.moveTo(-s*0.60,-s*0.13); g.lineTo(-s*0.40,-s*0.11); g.lineTo(-s*0.35,s*0.03); g.lineTo(s*0.36,s*0.03); g.lineTo(s*0.62,-s*0.04); g.quadraticCurveTo(s*0.52,s*0.22,s*0.34,s*0.28); g.lineTo(-s*0.38,s*0.28); g.quadraticCurveTo(-s*0.54,s*0.20,-s*0.60,-s*0.13); var hg=g.createLinearGradient(0,-s*0.1,0,s*0.28); hg.addColorStop(0,'#8a5a34'); hg.addColorStop(1,'#3a2014'); g.fillStyle=hg; g.fill();
  g.strokeStyle='#e0b14e'; g.lineWidth=s*0.028; g.beginPath(); g.moveTo(-s*0.56,-s*0.05); g.lineTo(-s*0.40,-s*0.03); g.lineTo(-s*0.35,s*0.09); g.lineTo(s*0.38,s*0.09); g.lineTo(s*0.58,s*0.03); g.stroke();
  g.fillStyle='#1d0f08'; for(var i=0;i<5;i++) g.fillRect((-0.27+i*0.13)*s,s*0.14,s*0.05,s*0.05);
  var n=dark(); g.fillStyle='#ffcf73'; g.fillRect(-s*0.54,-s*0.01,s*0.05,s*0.06); g.fillRect(-s*0.46,0,s*0.05,s*0.06);
  g.restore();
  if(n>0.1){ var lg=g.createRadialGradient(x-dir*s*0.5,y,0,x-dir*s*0.5,y,s*1.0); lg.addColorStop(0,'rgba(255,196,96,'+0.75*n+')'); lg.addColorStop(1,'rgba(255,170,60,0)'); g.fillStyle=lg; g.fillRect(x-s*1.6,y-s*1.1,s*3.2,s*2.2); }
}
function wake(P,s){ var g=ctx; g.save(); g.lineCap='round'; for(var i=1;i<P.length;i++){ var k=i/P.length; g.strokeStyle='rgba(232,248,248,'+0.42*k*k+')'; g.lineWidth=s*(0.42-0.26*k); g.beginPath(); g.moveTo(P[i-1][0],P[i-1][1]); g.lineTo(P[i][0],P[i][1]); g.stroke(); } g.restore(); }
function arm(x,y,L,lean,w,ph){                           // one tentacle, thick at the water, curling at the tip
  var g=ctx, n=20, A=[], a=-Math.PI/2+lean*0.4, px=x, py=y; for(var i=0;i<=n;i++){ var u=i/n; A.push([px,py,w*(1-u*0.88),a]); a+=lean*(0.02+u*u*0.30)+Math.sin(T*2.1+ph+u*4)*0.055; px+=Math.cos(a)*L/n; py+=Math.sin(a)*L/n; }
  function side(k,f){ g.beginPath(); A.forEach(function(p,i){ var nx=-Math.sin(p[3]),ny=Math.cos(p[3]); i?g.lineTo(p[0]+nx*p[2]*k,p[1]+ny*p[2]*k):g.moveTo(p[0]+nx*p[2]*k,p[1]+ny*p[2]*k); }); A.slice().reverse().forEach(function(p){ var nx=-Math.sin(p[3]),ny=Math.cos(p[3]); g.lineTo(p[0]-nx*p[2]*f,p[1]-ny*p[2]*f); }); g.closePath(); }
  side(1,1); g.fillStyle='#6f2238'; g.fill(); side(-0.1,1); g.fillStyle='#a63d4e'; g.fill();
  g.fillStyle='#f0b9a4'; A.forEach(function(p,i){ if(i%2||i>n-3) return; var nx=-Math.sin(p[3]),ny=Math.cos(p[3]), k=lean>0?0.55:-0.55; g.beginPath(); g.ellipse(p[0]+nx*p[2]*k,p[1]+ny*p[2]*k,p[2]*0.26,p[2]*0.20,p[3],0,7); g.fill(); });
  g.strokeStyle='rgba(235,250,250,.85)'; g.lineWidth=w*0.32; g.beginPath(); g.ellipse(x,y+w*0.2,w*1.7,w*0.6,0,0,7); g.stroke();
}
function kraken(x,y,s,k){
  var g=ctx; g.save(); g.fillStyle='rgba(6,24,40,'+0.5*k+')'; g.beginPath(); g.ellipse(x,y+s*0.1,s*2.0*k,s*0.85*k,0,0,7); g.fill();
  [[-1.25,-0.30,1.9,0.8,1],[1.25,-0.25,2.0,-0.8,2],[-0.62,-0.45,2.3,-0.5,3],[0.66,-0.42,2.2,0.55,4]].forEach(function(t){ arm(x+t[0]*s,y+t[1]*s,t[2]*s*k,t[3],s*0.17,t[4]); });
  var hy=y+s*0.25-s*1.0*k; g.beginPath(); g.moveTo(x-s*0.62,y+s*0.12); g.bezierCurveTo(x-s*0.85,hy-s*0.25,x-s*0.30,hy-s*0.62,x,hy-s*0.62); g.bezierCurveTo(x+s*0.30,hy-s*0.62,x+s*0.85,hy-s*0.25,x+s*0.62,y+s*0.12); g.closePath(); var l=g.createLinearGradient(x-s*0.6,0,x+s*0.6,0); l.addColorStop(0,'#b74a57'); l.addColorStop(1,'#5a1a30'); g.fillStyle=l; g.fill();
  if(k>0.5) [-1,1].forEach(function(d){ g.fillStyle='#ffd35c'; g.beginPath(); g.ellipse(x+d*s*0.27,hy+s*0.18,s*0.15,s*0.11,d*0.3,0,7); g.fill(); g.fillStyle='#17070d'; g.beginPath(); g.ellipse(x+d*s*0.25,hy+s*0.18,s*0.035,s*0.10,0,0,7); g.fill(); g.strokeStyle='#4a1426'; g.lineWidth=s*0.06; g.beginPath(); g.moveTo(x+d*s*0.46,hy-s*0.02); g.lineTo(x+d*s*0.10,hy+s*0.10); g.stroke(); });
  g.strokeStyle='rgba(235,250,250,.85)'; g.lineWidth=s*0.07; g.beginPath(); g.ellipse(x,y+s*0.12,s*0.80,s*0.20,0,0,7); g.stroke();
  [[-1.55,0.42,1.5,0.7,5],[1.55,0.46,1.5,-0.7,6]].forEach(function(t){ arm(x+t[0]*s,y+t[1]*s,t[2]*s*k,t[3],s*0.15,t[4]); }); g.restore();
}
function whale(x,y,s,ph){ var u=(T*0.16+ph)%1; if(u>0.55) return; var k=Math.sin(u/0.55*Math.PI), g=ctx; g.save(); g.fillStyle='#22404f'; g.beginPath(); g.ellipse(x,y+s*0.1,s*0.62,s*0.24*k,0,Math.PI,0); g.fill(); g.fillStyle='rgba(235,250,250,.8)'; g.beginPath(); g.ellipse(x,y+s*0.12,s*0.72,s*0.05,0,0,7); g.fill(); if(u>0.15&&u<0.42){ g.strokeStyle='rgba(240,252,252,.85)'; g.lineWidth=s*0.05; g.lineCap='round'; g.beginPath(); [-1,1].forEach(function(d){ g.moveTo(x+s*0.25,y-s*0.12); g.quadraticCurveTo(x+s*0.25+d*s*0.05,y-s*0.55,x+s*0.25+d*s*0.22,y-s*0.42); }); g.stroke(); } g.restore(); }
function hexPath(x,y,s){ ctx.beginPath(); for(var i=0;i<6;i++){ var a=(60*i-30)*Math.PI/180; i?ctx.lineTo(x+s*Math.cos(a),y+s*Math.sin(a)):ctx.moveTo(x+s*Math.cos(a),y+s*Math.sin(a)); } ctx.closePath(); }
function label(t,x,y,c){ ctx.font='600 '+Math.max(13,S*0.38)+'px Archivo,Arial,sans-serif'; ctx.textAlign='center'; ctx.lineWidth=4; ctx.strokeStyle='rgba(6,22,32,.75)'; ctx.strokeText(t,x,y); ctx.fillStyle=c; ctx.fillText(t,x,y); }

var OFF=[[-0.72,0.30],[0.70,0.34],[-0.50,-0.44],[0.60,-0.40],[0.02,0.66],[-1.0,-0.08]];
function fleetArt(v,x,y,big){ var n=Math.min(7,v.n), z=0.76, L=[[0,0,big?1.18:1.02]]; for(var i=1;i<n;i++) L.push([OFF[i-1][0],OFF[i-1][1],0.72]); L.sort(function(a,b){ return a[1]-b[1]; }).forEach(function(o,i){ ship(x+o[0]*S*z*v.dir,y+o[1]*S*z,S*z*o[2],colOf(v.own),v.dir,i*1.7+x*0); }); }
function serpent(x,y,s,k){ var g=ctx,i; g.save(); g.fillStyle='rgba(6,24,40,'+0.45*k+')'; g.beginPath(); g.ellipse(x,y+s*0.1,s*1.9*k,s*0.6*k,0,0,7); g.fill(); g.lineCap='round';
  for(i=0;i<3;i++){ var cx=x-s*1.25+i*s*0.85, h=s*(0.62-0.10*(2-i))*k*(1+0.10*Math.sin(T*2.2+i)), w=s*(0.24+0.05*i); [[w*1.35,'#17382f'],[w,'#2f7a5c'],[w*0.35,'#7fc08c']].forEach(function(c,j){ g.beginPath(); g.ellipse(cx,y+s*0.12-(j===2?w*0.18:0),s*0.34,h,0,Math.PI,0); g.strokeStyle=c[1]; g.lineWidth=c[0]; g.stroke(); }); g.strokeStyle='rgba(235,250,250,.85)'; g.lineWidth=s*0.05; [-1,1].forEach(function(d){ g.beginPath(); g.ellipse(cx+d*s*0.34,y+s*0.14,s*0.20,s*0.06,0,0,7); g.stroke(); }); }
  var hx=x+s*1.15, top=y-s*1.25*k+Math.sin(T*1.8)*s*0.06; [[0.42,'#17382f'],[0.32,'#2f7a5c'],[0.12,'#7fc08c']].forEach(function(c){ g.beginPath(); g.moveTo(hx-s*0.05,y+s*0.12); g.quadraticCurveTo(hx+s*0.42,y-s*0.55*k,hx,top); g.strokeStyle=c[1]; g.lineWidth=s*c[0]; g.stroke(); });
  if(k>0.4){ g.fillStyle='#2f7a5c'; g.strokeStyle='#17382f'; g.lineWidth=s*0.05; g.beginPath(); g.ellipse(hx-s*0.20,top,s*0.40,s*0.22,-0.15,0,7); g.fill(); g.stroke(); g.fillStyle='#8c1f24'; g.beginPath(); g.moveTo(hx-s*0.60,top+s*0.05); g.lineTo(hx-s*0.18,top+s*0.10); g.lineTo(hx-s*0.52,top+s*0.20); g.fill(); g.fillStyle='#fff'; for(i=0;i<3;i++){ g.beginPath(); g.moveTo(hx-s*(0.54-i*0.12),top+s*0.05); g.lineTo(hx-s*(0.50-i*0.12),top+s*0.13); g.lineTo(hx-s*(0.46-i*0.12),top+s*0.06); g.fill(); } g.fillStyle='#ffd35c'; g.beginPath(); g.arc(hx-s*0.22,top-s*0.08,s*0.075,0,7); g.fill(); g.fillStyle='#17070d'; g.fillRect(hx-s*0.24,top-s*0.14,s*0.03,s*0.12); g.fillStyle='#d9803a'; for(i=0;i<4;i++){ g.beginPath(); g.moveTo(hx+s*(0.02+i*0.07),top-s*0.16+i*s*0.12); g.lineTo(hx+s*(0.26+i*0.06),top-s*0.30+i*s*0.16); g.lineTo(hx+s*(0.12+i*0.06),top+s*0.00+i*s*0.13); g.fill(); } }
  g.strokeStyle='rgba(235,250,250,.85)'; g.lineWidth=s*0.05; g.beginPath(); g.ellipse(hx-s*0.02,y+s*0.14,s*0.28,s*0.08,0,0,7); g.stroke(); g.restore(); }
function storm(x,y){ var g=ctx, i; g.save(); for(i=0;i<16;i++){ var a=i*0.9+T*0.35*(i%2?1:0.6), d=S*(0.35+1.25*h2(i,4)), px=x+Math.cos(a)*d, py=y-S*0.35+Math.sin(a)*d*0.55, rr=S*(0.55+0.4*h2(i,6)); var c=g.createRadialGradient(px,py,0,px,py,rr); c.addColorStop(0,'rgba(38,50,64,.55)'); c.addColorStop(1,'rgba(38,50,64,0)'); g.fillStyle=c; g.fillRect(px-rr,py-rr,rr*2,rr*2); }
  g.strokeStyle='rgba(205,225,240,.5)'; g.lineWidth=1.2; g.beginPath(); for(i=0;i<34;i++){ var u=(T*1.7+h2(i,8))%1, rx=x+(h2(i,1)-0.5)*S*3, ry=y-S*0.9+u*S*2; g.moveTo(rx,ry); g.lineTo(rx-S*0.08,ry+S*0.26); } g.stroke();
  if((T*0.37)%1<0.05){ g.strokeStyle='#fff6d0'; g.lineWidth=2; g.beginPath(); g.moveTo(x+S*0.2,y-S*0.7); g.lineTo(x-S*0.1,y-S*0.1); g.lineTo(x+S*0.12,y-S*0.05); g.lineTo(x-S*0.15,y+S*0.6); g.stroke(); } g.restore(); }
function puff(x,y,r,a,c){ ctx.globalAlpha=a; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.globalAlpha=1; }
function effect(f,ox,oy){
  var x=f.x*S+ox, y=f.y*S+oy, i, u=f.a/f.d, g=ctx;
  if(f.k==='word'){ g.globalAlpha=Math.min(1,(1-u)*3); label(f.t,x,y-u*S*0.8,f.c); g.globalAlpha=1; return; }
  if(f.k==='bolt'){ g.globalAlpha=1-u; g.strokeStyle='#fffbe0'; g.lineWidth=3; g.beginPath(); g.moveTo(x+S*0.5,y-S*2.4); g.lineTo(x-S*0.1,y-S*1.3); g.lineTo(x+S*0.25,y-S*1.2); g.lineTo(x,y-S*0.2); g.stroke(); g.globalAlpha=0.25*(1-u); g.fillStyle='#fff'; g.fillRect(0,0,W,H); g.globalAlpha=1; return; }
  if(f.k==='sink'){ g.save(); g.beginPath(); g.rect(x-S*2,y-S*3,S*4,S*3+S*0.28); g.clip(); g.globalAlpha=1-u*0.4; g.translate(x,y+u*S*1.1); g.rotate(f.dir*u*0.9); ship(0,0,S*0.85,f.c,f.dir,0); g.restore(); for(i=0;i<6;i++){ var b=(u*2+h2(i,2))%1; puff(x+(h2(i,3)-0.5)*S,y+S*0.3-b*S*0.15,S*0.07*(1-b),0.7*(1-u),'#eafafa'); } if(u<0.5) for(i=0;i<5;i++) puff(x+(h2(i,5)-0.5)*S*0.5,y-S*0.2-u*S*(1+h2(i,6)),S*(0.14+u*0.4),0.45*(1-u*2),'#3b3a3a'); return; }
  if(f.a<0) return; var X=f.x1*S+ox, Y=f.y1*S+oy, a=Math.atan2(Y-y,X-x);
  if(f.a<0.12){ g.save(); g.translate(x+Math.cos(a)*S*0.35,y+Math.sin(a)*S*0.35); g.rotate(a); g.fillStyle='#fff1b0'; g.beginPath(); g.moveTo(0,-S*0.09); g.lineTo(S*0.5,0); g.lineTo(0,S*0.09); g.fill(); g.fillStyle='#ff9a3a'; g.beginPath(); g.arc(0,0,S*0.13,0,7); g.fill(); g.restore(); }
  var sm=f.a/(f.d+0.9); for(i=0;i<4;i++) puff(x+Math.cos(a)*S*(0.4+0.25*i*sm+0.25*sm)+(h2(i,2)-0.5)*S*0.2,y+Math.sin(a)*S*0.35-sm*S*(0.3+0.3*h2(i,4)),S*(0.12+0.28*sm),0.62*(1-sm),i%2?'#dfe3e2':'#c3c9c9');
  if(u<1){ var bx=x+(X-x)*u, by=y+(Y-y)*u, z=Math.sin(u*Math.PI)*S*0.9; puff(bx,by,S*0.05,0.3,'#04121a'); puff(bx,by-z,S*0.12,1,'#1a1a1c'); puff(bx-S*0.02,by-z-S*0.025,S*0.04,0.9,'#a8b0b4'); return; }
  var e=(f.a-f.d)/0.9;
  if(f.hit){ puff(X,Y-S*0.15,S*(0.18+0.45*e),0.9*(1-e),e<0.25?'#fff0b0':e<0.55?'#ff9a3a':'#5a4a42'); for(i=0;i<7;i++){ var q=h2(i,11)*6.28, dd=S*e*(0.6+h2(i,12)*0.6); g.globalAlpha=1-e; g.fillStyle=i%2?'#7a4a28':'#caa06a'; g.save(); g.translate(X+Math.cos(q)*dd,Y-S*0.2+Math.sin(q)*dd*0.7-Math.sin(e*Math.PI)*S*0.35); g.rotate(q+e*9); g.fillRect(-S*0.08,-S*0.02,S*0.16,S*0.045); g.restore(); } g.globalAlpha=1; }
  else { g.globalAlpha=1-e; g.fillStyle='#eafafa'; for(i=-2;i<=2;i++){ var hh=S*(0.75-0.18*Math.abs(i))*Math.sin(Math.min(1,e*1.3)*Math.PI); g.beginPath(); g.moveTo(X+i*S*0.07-S*0.04,Y); g.quadraticCurveTo(X+i*S*0.11,Y-hh,X+i*S*0.13,Y-hh*0.92); g.lineTo(X+i*S*0.07+S*0.04,Y); g.fill(); } g.strokeStyle='#eafafa'; g.lineWidth=2; g.beginPath(); g.ellipse(X,Y,S*(0.15+0.4*e),S*(0.06+0.15*e),0,0,7); g.stroke(); g.globalAlpha=1; }
}

function dark(){ return night; }
/* ── what is on screen ── the rules settle an order at once; the picture catches up, so each ship and beast has a place of its own here */
function put(o){ var p=pos(o); return vis[o.id]={x:p[0],y:p[1],n:o.ships||0,way:[],dir:o.kind?-1:1,up:o.up?1:0,trail:[],kind:o.kind,own:o.own,name:o.name}; }
function snap(S1,jump){                                    // bring the picture into line with the record
  G0=S1; var ids={}; G0.fleets.concat(G0.monsters).forEach(function(o){ ids[o.id]=1; var v=vis[o.id], p=pos(o); if(!v){ put(o); return; } v.n=o.ships||0; v.name=o.name; if(v.want!==undefined&&!v.gone) delete v.want;
    var end=v.way.length?v.way[v.way.length-1]:near(v.x,v.y); if(end.q!==o.q||end.r!==o.r){ var P=!jump&&V.dist(end,o)<30&&V.path(end,o); if(P&&P.length<40) P.forEach(function(q){ v.way.push(q); }); else { v.x=p[0]; v.y=p[1]; v.way=[]; } } });
  for(var k in vis) if(!ids[k]&&!vis[k].gone) delete vis[k]; seeAll(); lit=null;
}
function seeAll(){ if(!ME) return; var k=V.sight(G0,ME); mine().forEach(function(p){ reveal(p,k); }); var h=G0.P[ME]&&V.port(G0,ME); if(h) reveal(h,4); keepFog(); }
function reveal(p,k){ for(var r=p.r-k;r<=p.r+k;r++) for(var q=p.q-k;q<=p.q+k;q++){ var i=idx(q,r); if(i>=0&&V.dist({q:q,r:r},p)<=k) SEEN[i]=1; } }
function keepFog(){ var s='',i,b; for(i=0;i<SEEN.length;i+=6){ b=0; for(var j=0;j<6;j++) b=b*2+(SEEN[i+j]?1:0); s+=String.fromCharCode(48+b); } if(s!==keepFog.s){ keepFog.s=s; store('marchland.voyage.fog2.'+ROLL+'.'+ME,s); } }
function loadFog(){ var s=store('marchland.voyage.fog2.'+ROLL+'.'+ME)||'', i, j; for(i=0;i<G.length;i++){ SEEN[i]=0; FOG[i]=1; } for(i=0;i<s.length;i++) for(j=0;j<6;j++) if((s.charCodeAt(i)-48)>>(5-j)&1&&i*6+j<G.length){ SEEN[i*6+j]=1; FOG[i*6+j]=0; } }
function busyOwn(){ return acts.some(function(e){ return e.t!=='snap'; }); }
function busy(){ return acts.length>0; }
function cur(){ var f=sel&&G0&&V.get(G0,sel); if(!f||f.own!==ME){ f=mine()[0]||null; sel=f?f.id:null; } return f; }
function sailing(){ return now()>=R.start; }

/* ── words and buttons ── */
function local(t){ return new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}); }
function span(ms){ var m=Math.max(1,Math.ceil(ms/60000)), h=Math.floor(m/60), d=Math.floor(h/24); return d?plural(d,'day')+(h%24?' '+h%24+' h':''):h?h+' h'+(m%60?' '+m%60+' min':''):m+' min'; }
function clock(){ var t=now(), w, u; if(t<R.start){ w='In harbour'; u=(W<700?'Leave in ':'Ships leave in ')+span(R.start-t); } else { var k=V.due(t), nx=R.start+(k+1)*R.tickMs, dawn=R.start+(Math.floor(k/R.day)+1)*R.day*R.tickMs; w='Day '+(Math.floor(k/R.day)+1)+' at sea'; u=(W<700?'Moves in ':'New moves at '+local(dawn)+', in ')+span(dawn-t); $('until').title='The next four hours pass at '+local(nx); } $('when').textContent=w; $('until').textContent=trouble||u; }
function chips(){
  $('fleets').innerHTML=mine().map(function(f){ return '<button data-f="'+f.id+'" class="'+(f.id===sel?'on':'')+'" aria-pressed="'+(f.id===sel)+'"><b>'+esc(f.name)+'</b>'+plural(f.ships,'ship')+(sailing()?', '+plural(f.left,'move')+' left':'')+'<br>'+f.crew+' crew'+(f.sick?', <span class="ill">'+f.sick+' sick</span>':'')+'<br>'+(f.food?'Fresh food for '+(f.food*4)+' h':'<span class="bad">No fresh food</span>')+'</button>'; }).join('');
}
function btns(list){ return '<div class="row">'+list.map(function(b,i){ return '<button data-b="'+i+'" class="'+(b[2]||'')+'"'+(b[3]?' disabled':'')+'>'+b[0]+'</button>'; }).join('')+'</div>'; }
function wire(el,B){ el.querySelectorAll('[data-b]').forEach(function(b){ b.onclick=function(){ B[+b.dataset.b][1](); }; }); }
function panel(h,p,B,note){ $('panel').innerHTML='<h1>'+h+'</h1>'+(log.length?'<ul class="log" aria-live="polite">'+log.slice(-3).map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ul>':'<p>'+p+'</p>')+(note?'<p>'+note+'</p>':'')+(B.length?btns(B):''); wire($('panel'),B); }
function link(u){ return function(){ location.href=u; }; }
function paint(){
  clock(); if(!G0&&ME===null) return panel('Sign in first','Open Marchland on this device and enter your name and PIN. Then come back to the harbour.',[['Go to Marchland',link('../')]]);
  if(!G0) return panel('Looking out to sea','One moment.',[]);
  chips(); var f=cur(), B=[], P=G0.P[ME], no=busy()||saving, p, h;
  if(!P){ if(!crew&&!DEMO) return panel('First choose your captain','Every fleet needs a captain. Look them up, choose one, and then come back here to build your ships.',[['Choose a captain',link('./')]]); return panel('Welcome to the harbour',DEMO?'This is a private sample with pretend rivals. <label for="gf">Try a captain’s advantage</label><select id="gf"><option value="">None</option>'+V.GIFTS.map(function(k){ return '<option value="'+k+'"'+(DEMO.want===k?' selected':'')+'>'+GIFTS[k][0]+': '+GIFTS[k][1]+'</option>'; }).join('')+'</select>':esc(capName(crew))+' is ready to sail with you.',[['Open my shipyard',function(){ order('join_sea',[{n:me.name,c:me.col,cap:crew}]).then(function(ok){ if(ok) harbour(); }); },'',no]]); }
  if(!f) return panel('Your harbour',P.cap?esc(capName(P.cap))+' is waiting. Build your first ship to join the voyage.':'Build your first ship to join the voyage.',[['Build ships',harbour,'',no]]);
  var out=sailing(), X=out?V.targets(G0,f).filter(function(t){ return t.kind||sees(t); }):[], m=G0.monsters.filter(function(m){ return m.up&&V.dist(m,f)<=R.range; })[0], J=V.joinable(G0,f)[0], safe=V.calm(f);
  h=esc(f.name); p=saving?'Saving…':!out?'Your ships leave on January 1 at '+local(R.start)+'. Until then you can build more ships and load them. '+hold(f):m?'A '+m.kind+' is up! Fire, sail away, or reach the pale shallows, where it cannot follow.':f.food<=2&&gift()!=='clean'&&!(safe&&V.landBy(f))?'Fresh food is '+(f.food?'nearly gone':'gone')+'. Stop at an island before scurvy takes hold.':f.left?'Tap a lit square to sail. '+hold(f)+' '+(safe?'You are safe in the pale shallows.':'You are in open water, so finish the day in pale shallows if you can.'):'No moves left until '+local(R.start+(Math.floor(V.due(now())/R.day)+1)*R.day*R.tickMs)+'. '+(safe?'You are safe here in the shallows.':'You are in open water.');
  if(out&&V.around(f).some(function(q){ return V.isNew(q.q,q.r); })&&!m) p='You have reached the new land! It is not open yet, so drop anchor here. Your crew stays fed and well in the shallows. '+hold(f);
  X.forEach(function(t){ B.push(['Fire on '+(t.kind?'the '+t.kind:esc(V.name(G0,t.own))),function(){ aimAt(f,t); },'w',no]); });
  if(m&&V.aboard(f)>=R.bait) B.push(['Throw the '+m.kind+' '+R.bait+' goods',function(){ order('bait',[f.id,m.id]); },'q',no]);
  if(out&&V.shoreBy(f)&&(f.sick||f.food<R.food||f.hull<f.ships*R.hull)) B.push(['Go ashore ('+R.shore+' moves)',function(){ ashoreBox(f); },'q',no||f.left<R.shore]);
  if(out&&gift()==='passage'&&!P.used.passage) B.push(['Take the hidden passage',function(){ passageBox(f); },'q',no]);
  if(out&&f.ships>1&&mine().length<R.fleets) B.push(['Split the fleet',function(){ splitBox(f); },'q',no]);
  if(out&&J) B.push(['Join '+esc(J.name.toLowerCase()),function(){ order('join',[f.id,J.id]); },'q',no]);
  if(V.inPort(G0,ME)===f&&V.room(f)) B.push(['Load goods',function(){ loadBox(f); },out||V.aboard(f)?'q':'',no]);
  B.push(['Build ships',harbour,out?'q':'',no]);
  B.push(['Ship’s log',logBox,'q']);
  if(DEMO) B.push(['Skip 4 hours',function(){ DEMO.skip(); passHours(); },'end',no]);
  panel(h,p,B,out?gunNote(f,X):'');
}
/* why a fleet can or cannot fire, said whenever it has fired or someone is near (1 Jan 2027: Pietro's second fleet had no Fire button and nothing said why) */
function gunNote(f,X){
  var near=G0.fleets.filter(function(e){ return e.own!==ME&&sees(e)&&V.dist(e,f)<=R.sight; }).concat(G0.monsters.filter(function(m){ return m.up&&sees(m)&&V.dist(m,f)<=R.sight; }));
  if(f.fired) return '<b>Cannons:</b> this fleet has fired. It can fire again at '+local(R.start+(V.due(now())+1)*R.tickMs)+'.';
  if(!near.length||X.length) return '';
  if(!V.gunsOf(f)) return '<b>Cannons:</b> too few healthy crew to fire.';
  if(V.calm(f)) return '<b>Cannons:</b> nobody can fire from the pale shallows. Sail into dark water first.';
  if(near.some(function(e){ return !e.kind&&V.dist(e,f)<=R.range; })) return '<b>Cannons:</b> ready, but a ship in the pale shallows cannot be hit.';
  return '<b>Cannons:</b> ready. They reach '+R.range+' squares, and nobody is that close.';
}
function ashoreBox(f){ box('<h2>Go ashore?</h2><p>It takes '+R.shore+' of your moves. The crew brings back fresh food for '+(R.food+1)*4+' hours, half of the sick get well, and some of the damage to the ships is mended.</p>',[['Go ashore',function(){ shut(); order('ashore',[f.id]); }],['Not now',shut,'q']]); }
function passageBox(f){ box('<h2>Take the hidden passage?</h2><p>This fleet gets '+R.passage+' extra moves right now. It works once in the whole voyage and does not come back.</p>',[['Take it',function(){ shut(); order('passage',[f.id]); }],['Save it for later',shut,'q']]); }
function hold(f){ var n=V.aboard(f); return n?'Aboard: '+V.list(f.c)+'.':'Nothing is loaded yet.'; }
function aimAt(f,t){ if(t.kind) return order('fire',[f.id,t.id]); var n=esc(V.name(G0,t.own)); box('<h2>Fire on '+n+'?</h2><p>'+n+' will fire back if they can, and everyone will hear about any ship that sinks.</p>',[['Fire',function(){ shut(); order('fire',[f.id,t.id]); },'w'],['Hold fire',shut,'q']]); }
function box(html,B){ var d=$('dlg'); d.innerHTML=html+btns(B); wire(d,B); if(!d.open) d.showModal(); }
function shut(){ $('dlg').close(); }
function harbour(){
  var P=G0.P[ME], n=1, have=null, most=0;
  function show(){
    var c=V.cost(P.built,n);
    box('<h2>Your shipyard</h2><p>'+(P.built?'You have built '+plural(P.built,'ship')+'. ':'')+'How many '+(P.built?'more ':'ships ')+'will you build? '+(P.built?'':'Your first ship is free. ')+'There is no limit, but the price triples every time.</p><div class="num step"><button class="q" data-s="-1" aria-label="One less"'+(n<2?' disabled':'')+'>&minus;</button><b aria-live="polite">'+n+'</b><button class="q" data-s="1" aria-label="One more"'+(have===null||n>=most?' disabled':'')+'>+</button></div><p>'+plural(n,'ship')+' cost'+(n===1?'s':'')+' <b>'+(c?num(c)+' timber':'nothing')+'</b>. '+(have===null?'Counting your timber…':'You have '+num(have)+'.'+(most?'':' That is not enough yet.'))+'</p><p>Each ship carries '+R.crew+' people and holds '+num(R.hold)+' goods. A big fleet is noticed by sea monsters from further away, and they hit it harder.</p>',
      [['Build '+plural(n,'ship'),function(){ shut(); buy(n); },'',have===null||have<c],['Not now',shut,'q']]);
    $('dlg').querySelectorAll('[data-s]').forEach(function(b){ b.onclick=function(){ var d=b.dataset.s; n+=+d; show(); var k=$('dlg').querySelector('[data-s="'+d+'"]'); if(k&&!k.disabled) k.focus(); }; });
  }
  show(); timber().then(function(x){ have=+x.v||0; while(V.cost(P.built,most+1)<=have) most++; if($('dlg').open) show(); }).catch(function(){ shut(); log=['Your timber could not be counted. Check your connection.']; paint(); });
}
function loadBox(f){
  box('<h2>Load your ships</h2><p>Counting your stores…</p>',[['Not now',shut,'q']]);
  stores().then(function(x){ if(!$('dlg').open) return; var have=V.GOODS.map(function(g){ return Math.max(0,Math.floor(+(x.v||{})[g]||0)); }), free=V.room(f), L=[0,0,0,0], d=$('dlg');
    function sum(){ return L.reduce(function(a,b){ return a+b; },0); }
    box('<h2>Load your ships</h2><p>'+esc(f.name)+' has room for <b>'+num(free)+'</b> more. Fill it with any mix from your stores.</p>'+V.GOODS.map(function(g,i){ return '<div class="good"><label for="g'+i+'">'+g.charAt(0).toUpperCase()+g.slice(1)+'<small>You have '+num(have[i])+'</small></label><input id="g'+i+'" type="number" inputmode="numeric" min="0" step="1" placeholder="0"><button class="q" data-m="'+i+'">Fill</button></div>'; }).join('')+'<p id="lsum" aria-live="polite"></p><p>Once it is aboard, it stays aboard. If a ship sinks, its goods go down with it.</p>',[['Load',function(){ shut(); loadUp(f,L); }],['Not now',shut,'q']]);
    function count(){ var n=sum(), over=n>free, few=L.some(function(v,i){ return v>have[i]; }); $('lsum').innerHTML=few?'You do not have that much.':over?'That is '+num(n-free)+' too many.':'<b>'+num(n)+'</b> of '+num(free)+' filled.'; d.querySelector('[data-b="0"]').disabled=!n||over||few; }
    V.GOODS.forEach(function(g,i){ $('g'+i).oninput=function(){ L[i]=Math.max(0,Math.floor(+this.value||0)); count(); }; });
    d.querySelectorAll('[data-m]').forEach(function(b){ b.onclick=function(){ var i=+b.dataset.m; L[i]=Math.min(have[i],Math.max(0,free-sum()+L[i])); $('g'+i).value=L[i]||''; count(); }; }); count();
  }).catch(function(){ shut(); log=['Your stores could not be counted. Check your connection.']; paint(); });
}
function logBox(){ var L=G0.log.filter(function(l){ return l.w.indexOf(ME)>=0||l.w.indexOf('*')>=0; }).slice(-16).reverse(), g=gift(), P=G0.P[ME]; box('<h2>Ship’s log</h2><p><b>'+esc(capName(P.cap))+'</b>. '+(g?GIFTS[g][0]+': '+GIFTS[g][1]:'You will soon find out what your captain can do.')+'</p>'+(L.length?'<ul>'+L.map(function(l){ return '<li><b>Day '+(Math.floor(l.t/R.day)+1)+'</b>: '+esc(l.x)+'</li>'; }).join('')+'</ul>':'<p>Nothing has happened yet.</p>'),[['Close',shut]]); }
var TIP='<p class="tip"><b>Tip:</b> you don’t have to use all your moves at one sitting. Keep a few back, and you can still slip away from a monster, a storm or a rival later in the day.</p>';
function rules(){ return '<ul><li><b>Moves:</b> every fleet gets '+R.move+' a day, big or small, and they come back at '+local(R.start)+'. They cost no marches.</li><li><b>Pale water is safe.</b> In the shallows beside land nobody can fire on you, and no monster or storm can reach you. A crew resting there gets fresh food and gets well, so stop there before you close the game.</li><li><b>Goods:</b> each ship holds '+num(R.hold)+'. Load grain, timber, stone and iron in your own harbour. If a ship sinks, its goods sink too, but a player who sinks it can fish out up to half.</li><li><b>Cannons:</b> each fleet can fire once every 4 hours at anything within '+R.range+' squares. Whoever you fire on fires back if they can, and that uses their shot. If you split a fleet after it has fired, both halves have to wait. Nobody can fire from the pale shallows or into them. Sick crew cannot man the guns.</li><li><b>Sea monsters:</b> a big fleet is noticed from further away and hit harder, so splitting up is safer. A monster rises first and bites 4 hours later. When it has sunk a ship it leaves for a day.</li><li><b>Sickness:</b> fever can break out, and scurvy comes when fresh food runs out. Go ashore at an island to restock and heal: it takes '+R.shore+' moves, and brings fresh food for '+(R.food+1)*4+' hours.</li><li><b>Fleets:</b> you can have up to '+R.fleets+'. Split and join them when you like.</li><li><b>If you lose every ship,</b> one last ship is waiting in your harbour, so nobody is knocked out.</li><li><b>The new land</b> is in the east. It opens a few days after the ships leave.</li></ul>'; }
function splitBox(f){
  var k=Math.floor(f.ships/2), sick=false;
  function show(){ var n=''; for(var i=1;i<f.ships;i++) n+='<button data-n="'+i+'" class="'+(i===k?'':'q')+'" aria-pressed="'+(i===k)+'">'+i+'</button>';
    box('<h2>Split '+esc(f.name.toLowerCase())+'</h2><p>How many of its '+f.ships+' ships should sail on their own? Crew and cargo are shared out by ship.</p><div class="num">'+n+'</div>'+(f.sick?'<label class="chk"><input type="checkbox" id="st"'+(sick?' checked':'')+'>Put the sick ('+f.sick+') on the new fleet</label>':''),[['Split',function(){ shut(); order('split',[f.id,k,sick]); }],['Cancel',shut,'q']]);
    $('dlg').querySelectorAll('[data-n]').forEach(function(b){ b.onclick=function(){ k=+b.dataset.n; show(); }; }); if($('st')) $('st').onchange=function(){ sick=this.checked; }; }
  show();
}
/* ── sound: a gun is a burst of noise with the top taken off ── */
var ac=null;
function boom(v,f){ if(!sound||!ac||ac.state!=='running') return; var n=ac.createBufferSource(), b=ac.createBuffer(1,ac.sampleRate*0.7,ac.sampleRate), d=b.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.5); n.buffer=b; var l=ac.createBiquadFilter(); l.type='lowpass'; l.frequency.value=f||420; var g=ac.createGain(); g.gain.value=v; n.connect(l); l.connect(g); g.connect(ac.destination); n.start(); }
addEventListener('pointerdown',function(){ try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume(); }catch(e){} });
/* ── the events, one after another ── */
function rise(x,y,t,c){ fx.push({k:'word',x:x,y:y-0.9,t:t,c:c,a:0,d:1.9}); }
function begin(e){                                         // returns how long to hold the next event back
  var v=vis[e.id], my=v&&v.own===ME, i, a, b, p; if(e.t==='snap'){ snap(G0); return 0; }
  if(e.t==='move'){ if(!v) return 0; e.path.forEach(function(p){ v.way.push(p); }); return my?-1:0; }
  if(e.t==='volley'){
    a=vis[e.from]; b=vis[e.to]; var own=a&&a.own===ME||b&&b.own===ME; if(!a||!b||!(own||sees(e))){ if(own) tell(e); return 0; } if(own){ tell(e); look=a.own===ME?e.from:e.to; } a.dir=b.x>=a.x?1:-1;
    for(i=0;i<e.shots;i++) fx.push({k:'shot',x:a.x+(h2(i,3)-0.5)*1.1,y:a.y+(h2(i,5)-0.5)*0.5,x1:b.x+(h2(i,7)-0.5)*(i<e.hits?0.7:2.4),y1:b.y+(h2(i,9)-0.5)*(i<e.hits?0.4:1.7),hit:i<e.hits,a:-i*0.10,d:0.55});
    acts.unshift({t:'after',e:e}); return 0.75+e.shots*0.10;
  }
  if(e.t==='after'){ e=e.e; b=vis[e.to]; if(b){ rise(b.x,b.y,e.hits?plural(e.hits,'hit'):'Missed','#ffe2a0'); hurt(e,e.to); } return 0.8; }
  if(e.t==='rise'){ if(v){ p=pos(e); v.x=p[0]; v.y=p[1]; v.way=[]; v.want=1; if(sees(e)){ if(near1(e)) tell(e); boom(0.35,160); return 0.9; } } return 0; }
  if(e.t==='dive'){ if(v) v.want=0; tell(e); return 0.9; }
  if(e.t==='flee'){ if(v){ v.want=1; v.flee=1.6; v.gone=2.2; } tell(e); return 1.6; }
  if(e.t==='bite'){ b=vis[e.to]; my=b&&b.own===ME; if(my){ tell(e); look=e.to; if(v) v.lunge=1; shake=1; boom(0.5,200); rise(b.x,b.y,'-'+R.bite+' hull','#ffb09a'); } hurt(e,e.to); return my?1:0; }
  if(e.t==='gale'){ if(my){ tell(e); fx.push({k:'bolt',x:v.x,y:v.y,a:0,d:0.7}); boom(0.5,260); shake=0.6; } hurt(e,e.id); return my?0.9:0; }
  if(e.t==='sick'){ if(!my) return 0; tell(e); rise(v.x,v.y,(e.ill?'+'+e.ill+' sick':'')+(e.ill&&e.dead?', ':'')+(e.dead?e.dead+' died':''),'#d9ef8a'); return 0.5; }
  if(e.t==='new'){ var f=V.get(G0,e.id); if(f&&!v){ put(f); var o=vis[e.from]; if(o){ vis[f.id].x=o.x; vis[f.id].y=o.y; vis[f.id].way=[{q:f.q,r:f.r}]; o.n=e.n; } } if(f&&f.own===ME){ if(!e.from) sel=look=f.id; tell(e); } return 0.4; }
  if(e.t==='join'||e.t==='grow'){ if(v) v.n=e.n; if(e.gone) delete vis[e.gone]; if(my) tell(e); return 0.4; }
  if(e.text) tell(e); if(e.t==='ashore'&&v) rise(v.x,v.y,'Fresh food','#e9f7c0'); return e.t==='dawn'?0.1:0.3;
}
function near1(e){ return mine().some(function(f){ return V.dist(f,e)<=R.range+1; }); }
function hurt(e,id){ var v=vis[id]; if(!v) return; if(e.sunk) for(var i=0;i<e.sunk;i++) fx.push({k:'sink',x:v.x+(i-0.5*(e.sunk-1))*0.6,y:v.y+0.2,c:v.own?colOf(v.own):'#777',dir:v.dir,a:0,d:2.4}); if(v.kind){ if(e.gone){ v.want=0; v.gone=1.2; } } else { v.n=e.n; if(e.gone) delete vis[id]; } }
function tell(e){ if(e.text){ log.push(e.text); if(log.length>3) log.shift(); } }
function step(dt){
  T+=dt; if(!G0) return; var k, v, moving=false;
  for(k in vis){ v=vis[k]; if(v.way.length){ if(v.own===ME) moving=true; var g=pos(v.way[0]), dx=g[0]-v.x, dy=g[1]-v.y, d=Math.hypot(dx,dy), sp=dt*(v.own===ME?6:v.way.length>8?9:4); if(Math.abs(dx)>0.05) v.dir=dx>0?1:-1; if(d<=sp){ v.x=g[0]; v.y=g[1]; if(v.own===ME) reveal(v.way[0],V.sight(G0,ME)); v.way.shift(); } else { v.x+=dx/d*sp; v.y+=dy/d*sp; } v.trail.push([v.x,v.y]); if(v.trail.length>50) v.trail.shift(); } else if(v.trail.length) v.trail.shift();
    if(v.kind){ var m=V.get(G0,k), w=v.want!==undefined?v.want:(m&&m.up?1:0); if(v.flee>0){ v.flee-=dt; if(v.flee<1){ v.want=0; v.x+=dt*2; } } v.up+=(w-v.up)*Math.min(1,dt*3); if(v.gone){ v.gone-=dt; if(v.gone<=0) delete vis[k]; } if(v.lunge) v.lunge=Math.max(0,v.lunge-dt*1.6); } }
  if(wait>0) wait-=dt;
  if(wait<=0&&acts.length&&!moving){ var n=0; do{ var e=acts.shift(), t=begin(e); wait=t<0?0:t; }while(!wait&&t>=0&&acts.length&&n++<400); if(!acts.length) seeAll(); paint(); }
  fx=fx.filter(function(f){ var a0=f.a; f.a+=dt; if(f.k==='shot'&&a0<=0&&f.a>0) boom(0.30,380); if(f.k==='shot'&&a0<f.d&&f.a>=f.d&&f.hit) shake=Math.max(shake,0.5); return f.a<(f.k==='shot'?f.d+0.9:f.d); });
  for(var i=0;i<FOG.length;i++) if(SEEN[i]&&FOG[i]>0) FOG[i]=Math.max(0,FOG[i]-dt*1.6);
  var hr=(8+G0.tick*4)%24, nt=!sailing()?0:hr===20?0.5:hr===0?0.85:hr===4?0.55:0; night+=(nt-night)*Math.min(1,dt*1.5); shake=Math.max(0,shake-dt*1.6);
  if(look){ var L=Array.isArray(look)?look:vis[look]&&[vis[look].x,vis[look].y]; if(L){ var z=1-Math.exp(-dt*2.6); camX+=(L[0]+(W>700?1:0)-camX)*z; camY+=(L[1]+(W>700?0.09:0.05)*H/S-camY)*z; } }
}
function draw(){
  ctx.setTransform(D,0,0,D,0,0); var jx=REDUCE?0:Math.sin(T*47)*S*0.07*shake, ox=W/2-camX*S+jx, oy=H/2-camY*S, q, r, p, f=G0&&cur(), X=[]; NewLand.dark=dark()>0.45; water(ox,oy); if(!G0) return;
  var r0=Math.max(0,Math.floor((-oy)/S/1.5)-1), r1=Math.min(ROWS-1,Math.ceil((H-oy)/S/1.5)+1);
  function scr(o){ var p=pos(o); return [p[0]*S+ox,p[1]*S+oy]; }
  function each(fn){ for(r=r0;r<=r1;r++) for(var c=0;c<COLS;c++){ q=c-(r>>1); p=pos({q:q,r:r}); var x=p[0]*S+ox,y=p[1]*S+oy; if(x<-S*2||x>W+S*2) continue; fn(q,r,x,y,r*COLS+c); } }
  each(function(q,r,x,y,i){ if(FOG[i]>0.5) return; ctx.globalAlpha=(G[i]>1?0.10:0.13)*(1-FOG[i]); ctx.strokeStyle=G[i]>1?'#1d2b22':'#dff3f2'; ctx.lineWidth=1; hexPath(x,y,S*0.97); ctx.stroke(); ctx.globalAlpha=1; });
  var n=0.5+0.5*Math.sin(T*3), rest=f&&!busy()&&!saving&&sailing();
  if(rest){ if(!lit||lit.id!==f.id||lit.at!==f.q+','+f.r+','+f.left) lit={id:f.id,at:f.q+','+f.r+','+f.left,P:f.left?V.reach(G0,f):[]};
    lit.P.forEach(function(o){ if(FOG[idx(o.q,o.r)]>0.5) return; var a=scr(o); if(a[0]<-S||a[0]>W+S||a[1]<-S||a[1]>H+S) return; var c=V.calm(o); ctx.fillStyle=c?'rgba(190,255,205,'+(0.16+0.08*n)+')':'rgba(255,224,150,'+(0.10+0.06*n)+')'; ctx.strokeStyle=c?'rgba(205,255,215,.75)':'rgba(255,232,170,.62)'; ctx.lineWidth=1.3; hexPath(a[0],a[1],S*0.84); ctx.fill(); ctx.stroke(); }); }
  each(function(q,r,x,y,i){ if(G[i]<2||FOG[i]>0.6) return; ctx.globalAlpha=1-FOG[i]; NewLand.stamp(ctx,[0,0,0,1,2,3,4][G[i]],x,y,S,h2(q+7,r+3)); ctx.globalAlpha=1; });
  [[13,15,0.1],[29,17,0.55],[39,8,0.3],[31,37,0.8],[46,33,0.45]].forEach(function(w){ var a=V.at(w[0],w[1]); if(V.cell(a.q,a.r)||FOG[idx(a.q,a.r)]>0.4) return; a=scr(a); whale(a[0],a[1],S,w[2]); });
  var L=[], k, P=G0.P[ME]; if(P){ var h=V.port(G0,ME), ha=scr(h); if(!V.inPort(G0,ME)) label('Your harbour',ha[0],ha[1]+S*0.15,'#fff3da'); }
  if(f&&rest) X=V.targets(G0,f).filter(function(t){ return t.kind||sees(t); }).map(function(t){ return t.id; });
  for(k in vis) (function(k,v){ var x=v.x*S+ox, y=v.y*S+oy, o=near(v.x,v.y), my=v.own===ME; if(x<-S*3||x>W+S*3||y<-S*3||y>H+S*3) return;
    if(v.kind){ if(v.up>0.04&&(sees(o)||v.flee>0)) L.push([v.y,function(){ (v.kind==='kraken'?kraken:serpent)(x+(v.lunge?-v.lunge*S*0.3:0),y,S*0.95,v.up); var m=V.get(G0,k); if(m&&v.up>0.8){ ctx.fillStyle='rgba(8,20,28,.7)'; ctx.fillRect(x-S*0.7,y+S*0.62,S*1.4,S*0.16); ctx.fillStyle='#e2543c'; ctx.fillRect(x-S*0.67,y+S*0.65,S*1.34*Math.max(0,m.hp)/R.monsterHp,S*0.10); } if(X.indexOf(k)>=0) aimRing(x,y); }]);
      else if(gift()==='charts'&&v.up<=0.04){ ctx.globalAlpha=0.9; ctx.strokeStyle='#a8321f'; ctx.lineWidth=S*0.09; ctx.setLineDash([S*0.18,S*0.14]); ctx.beginPath(); ctx.ellipse(x,y,S*0.95,S*0.95,0,0,7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1; label(v.kind==='kraken'?'Kraken':'Serpent',x,y+S*0.12,'#ffd9c9'); } return; }
    if(!my&&!sees(o)) return;
    if(v.way.length||v.trail.length>2) wake(v.trail.map(function(a){ return [a[0]*S+ox,a[1]*S+oy+S*0.2]; }),S);
    L.push([v.y,function(){ if(my&&k===sel){ ctx.strokeStyle='rgba(255,224,130,.95)'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.ellipse(x,y+S*0.16,S*0.86,S*0.50,0,0,7); ctx.stroke(); } fleetArt(v,x,y,my); if(X.indexOf(k)>=0) aimRing(x,y); var s=my&&V.get(G0,k); label((my?v.name.split(' ')[0]:V.name(G0,v.own))+(s&&s.sick?' ✚':''),x,y+S*0.94,s&&s.sick?'#d9ef8a':'#fff3da'); }]); })(k,vis[k]);
  L.sort(function(a,b){ return a[0]-b[0]; }).forEach(function(e){ e[1](); });
  G0.storms.forEach(function(o){ if(FOG[idx(o.q,o.r)]<0.5&&sees(o)){ var a=scr(o); storm(a[0],a[1]); } });
  fx.forEach(function(e){ effect(e,ox,oy); });
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.45,W/2,H/2,Math.max(W,H)*0.75); vg.addColorStop(0,'rgba(4,18,28,0)'); vg.addColorStop(1,'rgba(4,18,28,.42)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
}
function aimRing(x,y){ var a=T*0.8, s=S*1.15; ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.strokeStyle='#ff6a4a'; ctx.lineWidth=3; for(var i=0;i<4;i++){ ctx.beginPath(); ctx.arc(0,0,s,i*1.571+0.2,i*1.571+1.1); ctx.stroke(); } ctx.restore(); }
function size(){ W=innerWidth; H=innerHeight; D=Math.min(devicePixelRatio||1,2); cv.width=W*D; cv.height=H*D; S=W<700?27:Math.max(34,Math.min(46,W/34)); }
/* tap a fleet to pick it, a red ring to fire, a lit square to sail; drag to look around, pinch or wheel to zoom */
var pts={}, moved=0, last=null, pinch=0;
function tap(x,y){
  if(!G0||busy()||saving||$('dlg').open) return; var h=near((x-W/2)/S+camX,(y-H/2)/S+camY), f=cur(), i=idx(h.q,h.r); if(i<0||!f) return;
  var o=mine().filter(function(o){ return o.q===h.q&&o.r===h.r&&o!==f; })[0]; if(o){ sel=look=o.id; log=[]; paint(); return; } if(!sailing()) return;
  var t=V.targets(G0,f).filter(function(t){ return t.q===h.q&&t.r===h.r&&(t.kind||sees(t)); })[0]; if(t){ aimAt(f,t); return; }
  if(lit&&lit.P.some(function(p){ return p.q===h.q&&p.r===h.r; })&&SEEN[i]){ look=f.id; order('move',[f.id,h]); }
}
cv.addEventListener('pointerdown',function(e){ cv.setPointerCapture(e.pointerId); pts[e.pointerId]=[e.clientX,e.clientY]; if(Object.keys(pts).length===1){ moved=0; last=[e.clientX,e.clientY]; } else moved=99; pinch=0; });
cv.addEventListener('pointermove',function(e){ if(!pts[e.pointerId]) return; pts[e.pointerId]=[e.clientX,e.clientY]; var k=Object.keys(pts); if(k.length===2){ var a=pts[k[0]],b=pts[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pinch) S=Math.max(12,Math.min(70,S*d/pinch)); pinch=d; return; } var dx=e.clientX-last[0],dy=e.clientY-last[1]; moved+=Math.abs(dx)+Math.abs(dy); last=[e.clientX,e.clientY]; if(moved>6){ look=null; camX=Math.max(0,Math.min(COLS*R3,camX-dx/S)); camY=Math.max(0,Math.min(ROWS*1.5,camY-dy/S)); } });
function up(e){ var one=Object.keys(pts).length===1; delete pts[e.pointerId]; pinch=0; if(e.type==='pointerup'&&one&&moved<=6) tap(e.clientX,e.clientY); }
cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',function(e){ e.preventDefault(); S=Math.max(12,Math.min(70,S*Math.exp(-e.deltaY*0.0012))); },{passive:false});
$('fleets').addEventListener('click',function(e){ var b=e.target.closest('[data-f]'); if(!b) return; sel=look=b.dataset.f; if(!busy()) log=[]; paint(); });
$('how').onclick=function(){ box('<h2>How the voyage works</h2>'+TIP+rules(),[['Close',shut]]); };
function sndLabel(){ var b=$('snd'), t=sound?'Sound on':'Muted'; b.textContent=innerWidth<700?(sound?'\uD83D\uDD0A':'\uD83D\uDD07'):t; b.setAttribute('aria-label',t); b.setAttribute('aria-pressed',sound); }
$('snd').onclick=function(){ sound=!sound; sndLabel(); }; sndLabel(); addEventListener('resize',sndLabel);
addEventListener('resize',size); size(); paint(); loadFog();
function begin0(){ whoAmI().then(function(){ if(!ME){ ME=null; return; } loadFog(); return serverClock().then(myCaptain).then(function(c){ crew=c; return oldSlip(); }).then(function(){ return pull(true); }).then(function(){ if(!G0){ G0=V.create(1); G0.now=now(); rev=0; } var f=cur(), h=f||(G0.P[ME]?V.port(G0,ME):V.PORTS[18]), p=pos(h); if(!f&&!G0.P[ME]) reveal(h,6); camX=p[0]+(W>700?4:1); camY=p[1]; look=f?f.id:null; paint(); }); }).catch(function(){ trouble='Cannot reach the sea just now. Trying again.'; clock(); setTimeout(begin0,8000); }); }
begin0();
setInterval(function(){ if(document.hidden||!G0) return; if(!busy()) pull(); },DEMO?1e9:7000); setInterval(function(){ if(G0){ passHours(); clock(); } },1000); document.addEventListener('visibilitychange',function(){ if(!document.hidden&&G0) pull(); });
var prev=0; function loop(t){ var g0=t-prev, dt=Math.min(0.05,g0/1000||0.016); prev=t; if(!window.__hold){ step(dt); draw(); if(g0<400){ slow=slow*0.92+g0*0.08; if(slow>42&&scale>0.5){ scale*=0.8; slow=16; } } } requestAnimationFrame(loop); } requestAnimationFrame(loop);
window.__v={get s(){ return G0; },get busy(){ return busy()||saving; },get me(){ return ME; },xy:function(p){ var a=pos(p); return [W/2+(a[0]-camX)*S,H/2+(a[1]-camY)*S]; },view:function(x,y,s){ look=null; camX=x; camY=y; S=s; },order:order,paint:paint,get log(){ return log; }};
})();
