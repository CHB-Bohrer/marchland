/* ═══ the look of the land ═════════════════════════════════════════════
   Two layers, both only for the eyes; no rule of the game is read or changed here.
   1. The ground. One WebGL shader paints the whole visible country as a single landscape: meadow runs into
      wood, hills cast shadows, rivers bend and flow between sandy banks. It works at every zoom and never tiles.
   2. What stands on it. Woods, crags, mines and farms drawn into sprites, a few of each so no two neighbours match.
   index.html calls MapLook.ground(...) at the start of a frame and MapLook.stamp(...) for each square.
   Where WebGL2 is missing, ground() returns false from the very first frame and the game keeps its old look. Once the painted
   ground has been shown it stays for good: a slow device, or one that takes its graphics memory back, gets the painted ground as
   a still picture that is moved about with the map and painted afresh only when needed. The map never flips between the looks. */
(function(){
"use strict";
var VS='#version 300 es\nin vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }';
var FS=['#version 300 es',
'precision highp float; precision highp int; precision highp usampler2D;',
'uniform usampler2D uMap; uniform ivec2 uSize, uHalf; uniform vec2 uRes, uOrg; uniform float uS, uT, uNight, uPx, uSnow; out vec4 o;',
'const float R3=1.7320508;',
'uint ih(uvec2 v){ v=v*uvec2(1597334677u,3812015801u); uint n=(v.x^v.y)*1597334677u; return n^(n>>15u); }',
'float h2(vec2 p){ ivec2 i=ivec2(floor(p)); return float(ih(uvec2(i+ivec2(40000)))>>8u)/16777216.; }',
'float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }',
'const mat2 M=mat2(.8,.6,-.6,.8);',
'float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=M*p*2.03+7.1; a*=.5; } return s/.9375; }',
'float fb2(vec2 p){ return .64*vn(p)+.36*vn(M*p*2.1+3.7); }',
'float ridge(vec2 p){ float s=0.,a=.55; for(int i=0;i<3;i++){ float n=1.-abs(2.*vn(p)-1.); s+=a*n*n; p=M*p*2.1+5.3; a*=.5; } return s; }',
'int typ(ivec2 h){ ivec2 k=ivec2((h.x+uHalf.x)%uSize.x,(h.y+uHalf.y)%uSize.y); if(k.x<0)k.x+=uSize.x; if(k.y<0)k.y+=uSize.y; return int(texelFetch(uMap,k,0).r); }',
'vec2 ctr(ivec2 h){ return vec2(R3*(float(h.x)+float(h.y)*.5),1.5*float(h.y)); }',
'ivec2 near(vec2 p){ float r=p.y/1.5,q=p.x/R3-r*.5,s=-q-r; float a=round(q),b=round(r),c=round(s); float da=abs(a-q),db=abs(b-r),dc=abs(c-s); if(da>db&&da>dc)a=-b-c; else if(db>dc)b=-a-c; return ivec2(int(a),int(b)); }',
'const ivec2 N[7]=ivec2[7](ivec2(0),ivec2(1,0),ivec2(1,-1),ivec2(0,-1),ivec2(-1,0),ivec2(-1,1),ivec2(0,1));',
/* how much of each kind of ground is here: a = meadow, wood, stone, iron; b = farm, river */
'void kinds(vec2 p,out vec4 a,out vec2 b,out ivec2 h){ vec2 w=p+.46*(vec2(fb2(p*1.15),fb2(p*1.15+31.7))-.5)+.10*(vec2(vn(p*4.3),vn(p*4.3+9.2))-.5);',
'  h=near(w); a=vec4(0); b=vec2(0); float t=0.; for(int i=0;i<7;i++){ ivec2 c=h+N[i]; vec2 d=w-ctr(c); float g=exp(-3.1*dot(d,d)); t+=g; int k=typ(c); if(k==0)a.x+=g; else if(k==1)a.y+=g; else if(k==2)a.z+=g; else if(k==3)a.w+=g; else if(k==4)b.x+=g; else b.y+=g; } a/=t; b/=t; }',
'float high(vec2 p,vec4 a,vec2 b){ float m=a.z+a.w; return .34*fb2(p*.55)+.12*fb2(p*2.2)+.10*a.y+m*(.30+.55*ridge(p*.95))-.30*smoothstep(.2,.7,b.y); }',
'float highAt(vec2 p){ vec4 a; vec2 b; ivec2 h; kinds(p,a,b,h); return high(p,a,b); }',
'void main(){',
'  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uPx, p=(px-uOrg)/uS; float fine=smoothstep(7.,20.,uS), mid=smoothstep(4.,10.,uS);',
'  vec4 a; vec2 b; ivec2 h; kinds(p,a,b,h); float e=max(.045,1.3/uS), H=high(p,a,b);',
'  vec2 g=vec2(highAt(p+vec2(e,0))-H,highAt(p+vec2(0,e))-H)/e; vec3 n=normalize(vec3(-g*(.50+.10*(a.z+a.w)),1.)); vec3 L=normalize(vec3(-.55,-.62,.72)); float li=clamp(dot(n,L),0.,1.)/.72;',
'  float big=fb(p*.16+4.), f1=fb(p*1.4), f2=vn(p*7.), f3=vn(p*19.);',
/* meadow: sunlit and shaded patches, a dry tinge on the heights, a scatter of flowers */
'  vec3 grass=mix(vec3(.52,.68,.35),vec3(.66,.78,.44),smoothstep(.25,.75,f1)); grass=mix(grass,vec3(.76,.74,.45),.55*smoothstep(.56,.80,big)); grass=mix(grass,vec3(.42,.65,.42),.45*smoothstep(.48,.22,big));',
'  grass*=1.+fine*.16*(f2-.5)+fine*.16*(f3-.5);',
'  { vec2 c=floor(p*9.); float r=h2(c+71.); vec2 q=fract(p*9.)-vec2(.3+.4*h2(c+5.),.3+.4*h2(c+9.)); float patchy=smoothstep(.52,.68,fb2(p*.8+50.)); if(r>.62) grass=mix(grass,r>.90?vec3(.98,.80,.30):r>.76?vec3(.99,.97,.93):vec3(.86,.50,.66),fine*patchy*smoothstep(.17,.09,length(q))*.9); }',
'  vec3 wood=mix(vec3(.29,.46,.26),vec3(.42,.58,.32),f1)*(1.+fine*.35*(f2-.5)); wood=mix(wood,vec3(.42,.34,.20),.25*fine*smoothstep(.6,.8,f3));',
'  float rg=ridge(p*.95), st=vn(vec2(p.x*2.+p.y*6.,p.y*9.-p.x*3.));',
'  vec3 rock=mix(vec3(.62,.61,.55),vec3(.84,.81,.73),smoothstep(.2,.85,rg))*(1.+fine*.22*(st-.5)+fine*.14*(f3-.5)); rock=mix(rock,grass,.75*smoothstep(.50,.25,rg));',
'  vec3 iron=mix(vec3(.50,.43,.40),vec3(.70,.60,.53),smoothstep(.2,.85,rg))*(1.+fine*.24*(st-.5)); iron=mix(iron,vec3(.72,.38,.20),.55*smoothstep(.58,.78,fb2(p*2.6+17.)));  iron=mix(iron,grass*.9,.65*smoothstep(.48,.24,rg));',
/* farmland: a patchwork of strips, each ploughed its own way, ripe or green, with hedges between */
'  vec3 farm; { vec2 s=p*1.05+.15*(vec2(f1,big)-.5); vec2 c0=floor(s); float d1=9.,d2=9.; vec2 id=c0; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=c0+vec2(x,y); vec2 q=c+.5+.38*(vec2(h2(c+3.),h2(c+13.))*2.-1.)-s; float d=dot(q,q); if(d<d1){d2=d1;d1=d;id=c;}else if(d<d2)d2=d; }',
'    float r=h2(id+101.), an=h2(id+55.)*3.14159; float fur=.5+.5*sin(dot(p,vec2(cos(an),sin(an)))*30.); farm=r<.42?vec3(.90,.75,.33):r<.66?vec3(.80,.66,.32):r<.84?vec3(.58,.68,.30):vec3(.61,.46,.29);',
'    farm*=1.+fine*.20*(fur-.6)+fine*.12*(f3-.5)+.10*(f1-.5); float hd=sqrt(d2)-sqrt(d1); farm=mix(vec3(.46,.58,.28)*(1.+.3*(f2-.5)),farm,mix(1.,smoothstep(.02,.09,hd),mid)); }',
'  vec4 A=pow(a,vec4(1.7)); float B=pow(b.x,1.7), sum=A.x+A.y+A.z+A.w+B+1e-4; vec3 c=(grass*A.x+wood*A.y+rock*A.z+iron*A.w+farm*B)/sum; if(b.y>.92)c=grass;',
'  float m=clamp(a.z+a.w,0.,1.); c*=mix(1.,li,.62+.25*m); c=mix(c,c*vec3(1.06,1.02,.92),clamp(li-1.,0.,1.)); c=mix(c,vec3(.95,.96,.97)*min(1.1,.55+.5*li),.85*a.z*smoothstep(.70,.82,rg+.12*(f2-.5)));',
/* winter: snow lying in drifts, deepest on open meadow, thin under trees and between the furrows, blue where it is in shade */
'  if(uSnow>0.){ float dr=.50*f1+.30*big+.20*f2+.10*fine*(f3-.5); float cv=smoothstep(.40,.58,dr+.05*a.x-.07*a.y-.05*b.x+.04*m); vec3 sn=mix(vec3(.74,.82,.92),vec3(.965,.98,.99),clamp(li*.9-.25+.25*f2,0.,1.)); sn+=fine*.05*step(.94,h2(floor(p*26.))); c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.98,1.02,1.05),.22); c=mix(c,sn,cv*(.90-.30*a.y-.28*b.x)); }',
/* the river: sand, wet sand, shallows, then a deep channel with light moving on it */
'  float w=b.y+.05*(f2-.5)*fine, sh=.56; float sand=smoothstep(sh-.20,sh-.08,w); c=mix(c,mix(vec3(.86,.78,.56),vec3(.93,.87,.68),f2)*(.88+.12*li),sand*.92); c*=1.-.28*smoothstep(sh-.06,sh,w);',
'  if(w>sh-.03){ float dp=smoothstep(sh,sh+.40,w); vec2 fl=p*vec2(2.1,2.6)+vec2(uT*.10,uT*.16); float r1=fb2(fl+1.4*vec2(vn(p*1.6-uT*.13),vn(p*1.6+uT*.11+8.))), r2=vn(p*8.+vec2(-uT*.55,uT*.42));',
'    vec3 wa=mix(vec3(.56,.85,.80),vec3(.26,.62,.71),smoothstep(0.,.55,dp)); wa=mix(wa,vec3(.15,.47,.62),smoothstep(.5,1.,dp)*.8); wa+=mid*.12*(r1-.5)+fine*.05*(r2-.5);',
'    float ca=1.-abs(2.*fb2(p*3.4+vec2(uT*.20,-uT*.15))-1.); wa+=fine*vec3(.16,.19,.16)*smoothstep(.88,1.,ca)*(1.-.55*dp); { vec2 sc=p*vec2(5.,9.); vec2 si=floor(sc); float sr=h2(si+19.), tw=max(0.,sin(uT*1.6+sr*40.)); vec2 sq=(fract(sc)-.5)*vec2(1.,2.6); wa+=fine*.55*step(.90,sr)*tw*smoothstep(.42,.05,length(sq))*vec3(1.,.98,.90); }',
'    float lap=.028+.018*sin(uT*1.1+6.*f1); float fo=smoothstep(lap+.035,lap,abs(w-sh-.045-.02*sin(uT*.8+p.x*2.+p.y))); wa=mix(wa,vec3(.97,.99,.96),mid*.72*fo*(.45+.55*f2)); c=mix(c,wa,smoothstep(sh-.012,sh+.014,w)); }',
'  float lum=dot(c,vec3(.3,.59,.11)); c=mix(vec3(lum),c,1.04); vec3 nt=mix(vec3(lum),c,.72)*vec3(.27,.35,.47); if(w>sh)nt=nt*1.15+vec3(.0,.015,.03); c=mix(c,nt,uNight);',
'  o=vec4(clamp(c,0.,1.),1.); }'].join('\n');

var gl=null, cv=null, U={}, dead=false, epoch=null, scale=1, slow=0, frames=0, still=false, pic=null, fails=0, retryAt=0, lastS=0, lastSAt=0, waker=0, shown=false, paintedAt=-1e9, cost=0;
var PIX=new Uint8Array(4);
function boot(){
  cv=document.createElement('canvas');
  gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  if(!gl) throw new Error('no WebGL2');
  function sh(t,s){ var x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  var P=gl.createProgram(); gl.attachShader(P,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(P);
  if(!gl.getProgramParameter(P,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
  gl.useProgram(P);
  var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(P,'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  ['uMap','uSize','uHalf','uRes','uOrg','uS','uT','uNight','uPx','uSnow'].forEach(function(n){ U[n]=gl.getUniformLocation(P,n); });
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST); });
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  var mine=cv; cv.addEventListener('webglcontextlost',function(e){ e.preventDefault(); if(cv===mine) lost(); });      // the phone took the graphics memory back
  if(!still) scale=(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)?1:Math.min(window.devicePixelRatio||1,1.5);
}
function lost(){ gl=null; cv=null; epoch=null; still=true; }
/* one painting of the ground, w by h on screen, with square 0,0 at ox,oy */
function paint(v,w,h,ox,oy,k){
  if(gl && gl.isContextLost()) lost();
  if(!gl) boot();
  var key=v.epoch+'|'+v.WQ+'|'+v.WR;
  if(epoch!==key){
    var d=new Uint8Array(v.WQ*v.WR), hq=v.WQ/2|0, hr=v.WR/2|0;
    for(var r=0;r<v.WR;r++) for(var q=0;q<v.WQ;q++) d[r*v.WQ+q]=v.groundAt(q-hq,r-hr);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R8UI,v.WQ,v.WR,0,gl.RED_INTEGER,gl.UNSIGNED_BYTE,d);
    gl.uniform2i(U.uSize,v.WQ,v.WR); gl.uniform2i(U.uHalf,hq,hr); gl.uniform1i(U.uMap,0); epoch=key;
  }
  var pw=Math.max(1,Math.round(w*k)), ph=Math.max(1,Math.round(h*k));
  if(cv.width!==pw||cv.height!==ph){ cv.width=pw; cv.height=ph; }
  gl.viewport(0,0,pw,ph);
  gl.uniform2f(U.uRes,pw,ph); gl.uniform1f(U.uPx,w/pw); gl.uniform2f(U.uOrg,ox,oy); gl.uniform1f(U.uS,v.S);
  gl.uniform1f(U.uT,v.t%3600); gl.uniform1f(U.uNight,v.dark?1:0); gl.uniform1f(U.uSnow,v.snow?1:0);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(gl.isContextLost()) throw new Error('graphics memory taken back');
}
/* keep the painting just made as a plain picture, which outlives the graphics chip's memory */
function keepPic(v,w,h,mx,my){
  if(!pic) pic=document.createElement('canvas');
  if(pic.width!==cv.width||pic.height!==cv.height){ pic.width=cv.width; pic.height=cv.height; }
  pic.getContext('2d').drawImage(cv,0,0); pic.v={w:w,h:h,ox:v.ox+mx,oy:v.oy+my,S:v.S,look:lookKey(v)};
}
function lookKey(v){ return v.epoch+'|'+v.WQ+'|'+v.WR+'|'+(v.dark?1:0)+'|'+(v.snow?1:0); }
function place(v){ var p=pic.v, z=v.S/p.S; return {x:v.ox-p.ox*z, y:v.oy-p.oy*z, w:p.w*z, h:p.h*z, z:z}; }      // where the kept picture lies on the screen now
function showPic(ctx,v){ var b=place(v); ctx.drawImage(pic,b.x,b.y,b.w,b.h); }
function wakeIn(ms){ if(!waker) waker=setTimeout(function(){ waker=0; if(MapLook.redraw) MapLook.redraw(); },ms); }
/* the ground as a still picture, with room to spare around the screen */
function stillGround(ctx,v){
  var now=performance.now(), fits=false, b;
  if(v.S!==lastS){ lastS=v.S; lastSAt=now; }
  if(pic && pic.v && pic.v.look===lookKey(v)){
    b=place(v); fits=b.x<=0.5 && b.y<=0.5 && b.x+b.w>=v.W-0.5 && b.y+b.h>=v.H-0.5 && b.z<2.2;
    if(fits && b.z!==1){ if(now-lastSAt>220) fits=false; else wakeIn(260); }           // while zooming the picture is stretched; when the fingers rest it is painted sharp
  }
  if(!fits && pic && pic.v && pic.v.look===lookKey(v) && now-paintedAt<Math.min(500,2*cost)){ fits=true; wakeIn(120); }      // a slow chip must not spend the whole pinch or drag painting
  if(!fits && now>=retryAt){
    try{ var mx=Math.round(v.W*0.25), my=Math.round(v.H*0.25), w=v.W+2*mx, h=v.H+2*my; paint(v,w,h,v.ox+mx,v.oy+my,Math.min(scale,Math.sqrt(1.6e6/(w*h)))); keepPic(v,w,h,mx,my); pic.getContext('2d').getImageData(0,0,1,1); fails=0; paintedAt=performance.now(); cost=paintedAt-now; }
    catch(e){ lost(); fails++; retryAt=now+Math.min(8000,400*fails); wakeIn(Math.min(8000,400*fails)+20); }
  }
  ctx.fillStyle=v.dark?'#2c3a35':v.snow?'#dfe6ea':'#94ad5e'; ctx.fillRect(0,0,v.W,v.H);
  if(pic && pic.v) showPic(ctx,v);
  return true;
}
/* v: {W,H,S,ox,oy (where square 0,0 stands on screen), t, dark, WQ,WR, epoch, groundAt} */
function ground(ctx,v){
  if(dead) return false;
  if(still) return stillGround(ctx,v);
  try{
    var t0=performance.now(); paint(v,v.W,v.H,v.ox,v.oy,scale);
    if(still) return stillGround(ctx,v);                    // the memory had been taken back since the last frame
    ctx.drawImage(cv,0,0,v.W,v.H);
    /* a weak graphics chip gets a coarser ground instead of a jerky map, and if even that is slow, a still one. Reading one
       pixel back waits for the chip to finish, so the time is the true one; it is done on a few frames only */
    if(!window.__lookFull && (++frames<10 || frames%150===0)){
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PIX);
      if(frames>3){ var ms=performance.now()-t0; slow=slow?slow*0.6+ms*0.4:ms;
        if(frames>6 && slow>26){ if(scale>0.5){ scale=slow>80?0.5:Math.max(0.5,scale*0.7); slow=0; frames=0; } else if(slow>45){ still=true; scale=0.75; } } }
    }
    if(!shown || frames%120===0) keepPic(v,v.W,v.H,0,0);
    shown=true; return true;
  }catch(e){
    if(!shown){ dead=true; if(window.console) console.warn('painted ground off:',e&&e.message); return false; }      // it never worked here: the old look, from the first frame on
    lost(); return stillGround(ctx,v);
  }
}

/* ── what stands on the ground ─────────────────────────────────────────── */
function rnd(i,v,k){ var h=Math.imul(i+11,2654435761)^Math.imul(v*31+k*57+7,1597334677); h=Math.imul(h^(h>>>15),2246822519); return ((h^(h>>>13))>>>0)/4294967296; }
var DARK=false;
function shade(hex,k){                                    // k<1 darker, >1 lighter; at night everything sinks toward blue
  var n=parseInt(hex.slice(1),16), r=(n>>16)*k, g=((n>>8)&255)*k, b=(n&255)*k;
  if(DARK){ r*=0.40; g*=0.48; b*=0.60; }
  return 'rgb('+Math.min(255,r|0)+','+Math.min(255,g|0)+','+Math.min(255,b|0)+')';
}
function el(g,x,y,rx,ry,f,rot){ g.beginPath(); g.ellipse(x,y,rx,ry,rot||0,0,6.2832); g.fillStyle=f; g.fill(); }
function pg(g,p,f){ g.beginPath(); for(var i=0;i<p.length;i++) i?g.lineTo(p[i][0],p[i][1]):g.moveTo(p[i][0],p[i][1]); g.closePath(); g.fillStyle=f; g.fill(); }
function cast(g,x,y,w,h){                                 // the long soft shadow of a late-afternoon sun, falling to the lower right
  g.save(); g.translate(x,y); g.rotate(0.42); g.globalAlpha*=DARK?0.42:0.26;
  el(g,w*0.62,0,w,h,'#0c1c1c'); g.globalAlpha*=0.6; el(g,w*0.75,0,w*1.25,h*1.35,'#0c1c1c'); g.restore();
}
var LEAF=['#5f9440','#4c8440','#79a446','#3f7a45','#8fae4a'];
function oak(g,x,y,h,v,i){
  var c=LEAF[Math.floor(rnd(i,v,3)*LEAF.length)], r=h*0.34;
  cast(g,x,y,h*0.42,h*0.15);
  g.fillStyle=shade('#5c4128',1); g.fillRect(x-h*0.045,y-h*0.36,h*0.09,h*0.38);
  var P=[[0.24,-0.42,0.66],[-0.26,-0.44,0.68],[0.02,-0.36,0.70],[0.16,-0.66,0.66],[-0.14,-0.70,0.68]];
  P.forEach(function(p){ el(g,x+p[0]*h,y+p[1]*h+h*0.035,r*p[2]*1.06,r*p[2],shade(c,0.58)); });
  P.forEach(function(p){ el(g,x+p[0]*h-h*0.02,y+p[1]*h-h*0.01,r*p[2]*0.96,r*p[2]*0.88,shade(c,0.86)); });
  P.forEach(function(p){ el(g,x+p[0]*h-h*0.065,y+p[1]*h-h*0.07,r*p[2]*0.62,r*p[2]*0.52,shade(c,1.12)); });
  for(var k=0;k<9;k++){ var a=rnd(k,v+i,8)*6.28, d=rnd(k,v+i,9)*h*0.30; el(g,x-h*0.05+Math.cos(a)*d,y-h*0.58+Math.sin(a)*d*0.8,h*0.035,h*0.026,shade(c,k%3?1.32:0.68)); }
}
function pine(g,x,y,h,v,i){
  var c=rnd(i,v,4)<0.5?'#3b7350':'#34684f';
  cast(g,x,y,h*0.40,h*0.11);
  g.fillStyle=shade('#5a3f28',1); g.fillRect(x-h*0.035,y-h*0.14,h*0.07,h*0.16);
  for(var k=0;k<5;k++){
    var yb=y-h*0.08-k*h*0.165, hw=h*(0.29-k*0.047), top=yb-h*0.30;
    g.beginPath(); g.moveTo(x,top);
    for(var j=0;j<=6;j++){ var u=j/6; g.lineTo(x+hw-2*hw*u,yb+(j%2?-h*0.02:h*0.022)); }
    g.closePath(); g.fillStyle=shade(c,0.62+k*0.05); g.fill();
    g.beginPath(); g.moveTo(x,top); g.lineTo(x-hw,yb+h*0.02); g.lineTo(x-hw*0.62,yb-h*0.015); g.lineTo(x-hw*0.28,yb+h*0.02); g.lineTo(x+hw*0.10,yb-h*0.01); g.closePath(); g.fillStyle=shade(c,1.02+k*0.07); g.fill();
    g.strokeStyle=shade(c,1.45+k*0.05); g.lineWidth=Math.max(0.5,h*0.016); g.beginPath(); g.moveTo(x-hw*0.10,top+h*0.07); g.lineTo(x-hw*0.72,yb-h*0.025); g.stroke();
  }
}
function wood(g,s,v){
  var n=8, T=[];
  for(var i=0;i<n;i++){ var a=i*2.39996+v, d=Math.sqrt((i+0.45)/n)*0.80; T.push([Math.cos(a)*d*s,Math.sin(a)*d*s*0.86+s*0.20,i]); }
  T.sort(function(a,b){ return a[1]-b[1]; });
  T.forEach(function(t){ var conif=(v%3===0)?0.85:(v%3===1?0.5:0.18), k=0.60+0.22*rnd(t[2],v,1);
    (rnd(t[2],v,2)<conif?pine:oak)(g,t[0],t[1],s*k*(rnd(t[2],v,2)<conif?1.12:0.88),v,t[2]); });
}
function peak(g,x,y,w,h,c,snow,v){                        // one mountain: a lit face, a shaded face, broken ridges and a snowcap
  var P=[], Q=[], n=6, i;
  for(i=0;i<=n;i++){ var u=i/n; P.push([x-w*(1-u)+(i&&i<n?(rnd(i,v,21)-0.5)*w*0.12:0), y-h*Math.pow(u,1.12)+(i&&i<n?(rnd(i,v,22)-0.5)*h*0.07:0)]); }
  for(i=1;i<=n;i++){ var t=i/n; Q.push([x+w*t*1.02+(i<n?(rnd(i,v,23)-0.5)*w*0.12:0), y-h*Math.pow(1-t,1.12)+(i<n?(rnd(i,v,24)-0.5)*h*0.07:0)]); }
  var spine=[[x,y-h],[x+w*0.09,y-h*0.76],[x-w*0.03,y-h*0.52],[x+w*0.14,y-h*0.27],[x+w*0.06,y+h*0.02]];
  pg(g,P.concat(spine.slice(1)),shade(c,1.10)); pg(g,[P[n]].concat(Q,spine.slice(1).reverse()),shade(c,0.60));
  for(i=0;i<5;i++){ var uu=0.18+i*0.16, lx=x-w*(1-uu)*0.92, ly=y-h*uu*0.86; pg(g,[[lx,ly],[lx+w*0.20,ly+h*0.03],[lx+w*0.34,ly+h*0.20],[lx+w*0.12,ly+h*0.13]],shade(c,i%2?0.92:1.26)); }
  for(i=0;i<4;i++){ var rx=x+w*(0.18+i*0.17), ry=y-h*(0.66-i*0.17); pg(g,[[rx,ry],[rx+w*0.13,ry+h*0.13],[rx+w*0.05,ry+h*0.24]],shade(c,i%2?0.48:0.74)); }
  if(snow){ var s=h*0.30;
    pg(g,[[x,y-h],[x-w*0.24,y-h+s*0.92],[x-w*0.15,y-h+s*0.74],[x-w*0.09,y-h+s*1.18],[x-w*0.01,y-h+s*0.80],[x+w*0.07,y-h+s*0.86]],shade('#ffffff',0.99));
    pg(g,[[x,y-h],[x+w*0.07,y-h+s*0.86],[x+w*0.13,y-h+s*1.06],[x+w*0.19,y-h+s*0.70],[x+w*0.26,y-h+s*0.88]],shade('#b4c6da',0.98)); }
}
function rubble(g,s,v,c,n){ for(var i=0;i<n;i++){ var x=(rnd(i,v,31)-0.5)*s*1.35, y=s*(0.34+0.24*rnd(i,v,32)), r=s*(0.03+0.04*rnd(i,v,33)); pg(g,[[x-r,y],[x-r*0.5,y-r],[x+r*0.6,y-r*0.8],[x+r,y+r*0.1],[x+r*0.3,y+r*0.4]],shade(c,0.62)); pg(g,[[x-r,y],[x-r*0.5,y-r],[x+r*0.6,y-r*0.8],[x-r*0.1,y-r*0.1]],shade(c,1.15)); } }
function blockAt(g,x,y,w,c){ var h=w*0.62,d=w*0.34; pg(g,[[x,y],[x+w,y],[x+w,y-h],[x,y-h]],shade(c,1.0)); pg(g,[[x,y-h],[x+w,y-h],[x+w+d,y-h-d*0.6],[x+d,y-h-d*0.6]],shade(c,1.22)); pg(g,[[x+w,y],[x+w+d,y-d*0.6],[x+w+d,y-h-d*0.6],[x+w,y-h]],shade(c,0.66)); }
function quarry(g,s,v){
  cast(g,0,s*0.34,s*0.72,s*0.20);
  var c='#a8a294', f=v%2?1:-1;
  peak(g,f*s*0.32,s*0.26,s*0.46,s*0.74,c,false,v+5); peak(g,-f*s*0.18,s*0.34,s*0.60,s*(1.12+0.12*(v%3)),c,true,v);
  g.strokeStyle=shade('#6b4a2a',1); g.lineWidth=Math.max(0.8,s*0.03); g.lineCap='round';                     // the masons' crane
  var x=f*s*0.46,y=s*0.46; g.beginPath(); g.moveTo(x-s*0.10,y); g.lineTo(x,y-s*0.42); g.lineTo(x+s*0.10,y); g.moveTo(x,y-s*0.40); g.lineTo(x-f*s*0.26,y-s*0.50); g.stroke();
  g.lineWidth=Math.max(0.5,s*0.014); g.beginPath(); g.moveTo(x-f*s*0.26,y-s*0.50); g.lineTo(x-f*s*0.26,y-s*0.22); g.stroke(); blockAt(g,x-f*s*0.26-s*0.06,y-s*0.14,s*0.11,'#c9c0ab');
  blockAt(g,-f*s*0.44-s*0.08,s*0.54,s*0.19,'#cfc6b1'); blockAt(g,-f*s*0.18-s*0.08,s*0.60,s*0.17,'#bfb6a1'); if(v%2) blockAt(g,-f*s*0.32-s*0.06,s*0.43,s*0.16,'#d6cdb8');
  rubble(g,s,v,c,6);
}
function mine(g,s,v){
  cast(g,0,s*0.34,s*0.72,s*0.20);
  var c='#77655e', f=v%2?1:-1;
  peak(g,-f*s*0.36,s*0.28,s*0.42,s*0.66,c,false,v+9); peak(g,f*s*0.12,s*0.36,s*0.64,s*(0.98+0.10*(v%3)),c,false,v+2);
  for(var i=0;i<9;i++){ var a=(rnd(i,v,41)-0.5)*s*0.74+f*s*0.06, b=s*(0.18-0.50*rnd(i,v,42)*(1-Math.abs(a)/s)), r=s*(0.028+0.022*rnd(i,v,43)); pg(g,[[a,b-r],[a+r,b],[a,b+r],[a-r,b]],shade('#c8682f',1)); pg(g,[[a,b-r],[a,b+r],[a-r,b]],shade('#f3b06c',1)); }
  var y=s*0.46, w=s*0.17;
  g.beginPath(); g.moveTo(-w,y); g.lineTo(-w,y-s*0.20); g.arc(0,y-s*0.20,w,Math.PI,0); g.lineTo(w,y); g.closePath(); g.fillStyle='#120d0b'; g.fill();
  var l=g.createRadialGradient(0,y-s*0.10,0,0,y-s*0.10,s*0.22); l.addColorStop(0,'rgba(255,190,96,.95)'); l.addColorStop(0.5,'rgba(255,140,50,.40)'); l.addColorStop(1,'rgba(255,130,40,0)'); g.fillStyle=l; g.fillRect(-s*0.25,y-s*0.36,s*0.5,s*0.40);
  g.strokeStyle=shade('#8a6238',1); g.lineWidth=Math.max(1,s*0.055); g.lineCap='butt'; g.beginPath(); g.moveTo(-w,y); g.lineTo(-w,y-s*0.30); g.moveTo(w,y); g.lineTo(w,y-s*0.30); g.moveTo(-w*1.4,y-s*0.31); g.lineTo(w*1.4,y-s*0.31); g.stroke();
  g.strokeStyle=shade('#4a4543',1); g.lineWidth=Math.max(0.6,s*0.018); g.beginPath(); g.moveTo(-s*0.05,y); g.lineTo(f*s*0.34,y+s*0.17); g.moveTo(s*0.05,y-s*0.01); g.lineTo(f*s*0.44,y+s*0.14); g.stroke();
  var cx=f*s*0.36, cy=y+s*0.10; pg(g,[[cx-s*0.11,cy-s*0.12],[cx+s*0.11,cy-s*0.12],[cx+s*0.08,cy],[cx-s*0.08,cy]],shade('#7b5732',1)); el(g,cx,cy-s*0.12,s*0.10,s*0.05,shade('#c8682f',1)); el(g,cx-s*0.03,cy-s*0.14,s*0.04,s*0.024,shade('#f3b06c',1)); el(g,cx-s*0.05,cy+s*0.015,s*0.03,s*0.03,'#1b1614'); el(g,cx+s*0.05,cy+s*0.015,s*0.03,s*0.03,'#1b1614');
  rubble(g,s,v,c,5);
}
function house(g,x,y,w,roof){
  cast(g,x,y,w*0.8,w*0.24);
  pg(g,[[x-w*0.5,y],[x+w*0.22,y],[x+w*0.22,y-w*0.42],[x-w*0.5,y-w*0.42]],shade('#eadfc4',1)); pg(g,[[x+w*0.22,y],[x+w*0.56,y-w*0.12],[x+w*0.56,y-w*0.50],[x+w*0.22,y-w*0.42]],shade('#b5a684',1));
  pg(g,[[x-w*0.58,y-w*0.38],[x+w*0.24,y-w*0.38],[x+w*0.40,y-w*0.84],[x-w*0.36,y-w*0.84]],shade(roof,1.06)); pg(g,[[x+w*0.24,y-w*0.38],[x+w*0.62,y-w*0.48],[x+w*0.40,y-w*0.84]],shade(roof,0.66));
  g.strokeStyle=shade(roof,0.80); g.lineWidth=Math.max(0.4,w*0.025); for(var i=1;i<4;i++){ g.beginPath(); g.moveTo(x-w*(0.58-i*0.055),y-w*(0.38+i*0.115)); g.lineTo(x+w*(0.24+i*0.04),y-w*(0.38+i*0.115)); g.stroke(); }
  g.fillStyle=shade('#4b3320',1); g.fillRect(x-w*0.22,y-w*0.27,w*0.14,w*0.27); g.fillStyle=DARK?'#ffc766':shade('#6e8791',1); g.fillRect(x-w*0.42,y-w*0.28,w*0.11,w*0.11); g.fillRect(x+w*0.02,y-w*0.28,w*0.11,w*0.11);
}
function sails(g,h){ for(var i=0;i<4;i++){ g.rotate(Math.PI/2); g.fillStyle=shade('#fbf6e6',1); g.fillRect(h*0.015,-h*0.50,h*0.10,h*0.42); g.strokeStyle=shade('#6b4a2a',1); g.lineWidth=Math.max(0.5,h*0.02); g.strokeRect(h*0.015,-h*0.50,h*0.10,h*0.42); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-h*0.52); g.moveTo(h*0.015,-h*0.29); g.lineTo(h*0.115,-h*0.29); g.stroke(); } el(g,0,0,h*0.03,h*0.03,shade('#4b3320',1)); }
var MILL=[0.30,0.30,0.90], TURN=false;                      // where the mill stands on its square and how tall it is, in squares: far enough in that a wall on the edge does not hide the sails
function mill(g,x,y,h){
  cast(g,x,y,h*0.55,h*0.12);
  pg(g,[[x-h*0.19,y],[x+h*0.02,y+h*0.02],[x+h*0.02,y-h*0.66],[x-h*0.12,y-h*0.66]],shade('#efe6cf',1)); pg(g,[[x+h*0.02,y+h*0.02],[x+h*0.19,y],[x+h*0.12,y-h*0.66],[x+h*0.02,y-h*0.66]],shade('#b9ab8b',1));
  pg(g,[[x-h*0.16,y-h*0.64],[x,y-h*0.90],[x+h*0.16,y-h*0.64]],shade('#9c4a32',1)); pg(g,[[x,y-h*0.90],[x+h*0.16,y-h*0.64],[x+h*0.02,y-h*0.64]],shade('#9c4a32',0.66));
  g.fillStyle=shade('#4b3320',1); g.fillRect(x-h*0.05,y-h*0.17,h*0.09,h*0.17);
  if(!TURN){ g.save(); g.translate(x-h*0.01,y-h*0.64); g.rotate(0.35); sails(g,h); g.restore(); }      // while they turn, stamp() draws them fresh over the painted mill
}
function wheat(g,s,v,x0,y0,w,rows){
  for(var r=0;r<rows;r++) for(var k=0;k<9;k++){ var x=x0+(k/8-0.5)*w+(r%2)*s*0.03, y=y0+r*s*0.105, h=s*(0.13+0.03*rnd(k,v+r,51)), l=(rnd(k,v+r,52)-0.35)*s*0.03;
    g.strokeStyle=shade('#a57f2a',1); g.lineWidth=Math.max(0.6,s*0.018); g.beginPath(); g.moveTo(x,y); g.lineTo(x+l,y-h); g.stroke(); el(g,x+l,y-h,s*0.020,s*0.050,shade('#ecc65a',1),0.15); el(g,x+l-s*0.006,y-h-s*0.01,s*0.008,s*0.026,shade('#fff0b4',1),0.15); }
}
function rick(g,x,y,h){ cast(g,x,y,h*0.5,h*0.16); g.beginPath(); g.moveTo(x-h*0.36,y); g.quadraticCurveTo(x-h*0.46,y-h*0.5,x,y-h); g.quadraticCurveTo(x+h*0.46,y-h*0.5,x+h*0.36,y); g.quadraticCurveTo(x,y+h*0.12,x-h*0.36,y); g.fillStyle=shade('#b8903a',1); g.fill(); g.beginPath(); g.moveTo(x-h*0.36,y); g.quadraticCurveTo(x-h*0.46,y-h*0.5,x,y-h); g.quadraticCurveTo(x+h*0.06,y-h*0.4,x-h*0.02,y+h*0.05); g.quadraticCurveTo(x-h*0.2,y+h*0.06,x-h*0.36,y); g.fillStyle=shade('#e3bf62',1); g.fill(); }
function farm(g,s,v){
  if(v%5===0){ wheat(g,s,v,-s*0.16,s*0.06,s*0.92,5); mill(g,s*MILL[0],s*MILL[1],s*MILL[2]); }
  else if(v%5===1){ house(g,-s*0.28,-s*0.12,s*0.52,'#a8512f'); wheat(g,s,v,s*0.10,s*0.12,s*1.02,4); rick(g,s*0.42,-s*0.06,s*0.30); }
  else if(v%5===2){ wheat(g,s,v,0,-s*0.30,s*1.0,4); house(g,s*0.24,s*0.46,s*0.46,'#8c6a35'); rick(g,-s*0.36,s*0.42,s*0.30); rick(g,-s*0.12,s*0.52,s*0.24); }
  else if(v%5===3){ for(var r=0;r<3;r++) for(var c=0;c<4;c++){ var x=(-0.48+c*0.32+(r%2)*0.08)*s, y=(-0.20+r*0.32)*s; oak(g,x,y,s*0.36,v,1); for(var k=0;k<3;k++) el(g,x+(rnd(k,c+r*4,61)-0.5)*s*0.20,y-s*(0.14+0.12*rnd(k,c+r*4,62)),s*0.020,s*0.020,shade('#d8412f',1)); } }   // an orchard
  else { wheat(g,s,v,0,-s*0.26,s*1.12,8); }
}
function meadow(g,s,v){
  var i;
  if(v===0){ oak(g,s*0.10,s*0.24,s*0.92,v,2); }
  else if(v===1){ [[-0.34,-0.02,0.62],[-0.02,-0.18,0.72],[0.30,-0.04,0.56],[0.20,0.34,0.44],[-0.22,0.36,0.50]].forEach(function(p,i){ var x=p[0]*s,y=p[1]*s,h=p[2]*s*0.72; cast(g,x,y,h*0.42,h*0.10); pg(g,[[x-h*0.13,y],[x-h*0.10,y-h*0.92],[x+h*0.02,y-h],[x+h*0.04,y+h*0.03]],shade('#b9b5a6',1.05)); pg(g,[[x+h*0.04,y+h*0.03],[x+h*0.02,y-h],[x+h*0.13,y-h*0.90],[x+h*0.16,y]],shade('#b9b5a6',0.62)); el(g,x-h*0.06,y-h*0.22,h*0.05,h*0.10,shade('#7f9a55',1)); }); }   // standing stones, older than anyone here
  else if(v===2){ cast(g,0,s*0.22,s*0.5,s*0.10); [[-0.42,0.62],[-0.18,0.86],[0.08,0.34],[0.34,0.74]].forEach(function(p){ var x=p[0]*s,h=p[1]*s*0.82,y=s*0.24; g.fillStyle=shade('#d8d0ba',1.04); g.fillRect(x-s*0.055,y-h,s*0.06,h); g.fillStyle=shade('#d8d0ba',0.66); g.fillRect(x+s*0.005,y-h,s*0.05,h); g.fillStyle=shade('#e6dfca',1); g.fillRect(x-s*0.08,y-h-s*0.05,s*0.16,s*0.055); g.fillRect(x-s*0.08,y-s*0.04,s*0.16,s*0.06); }); pg(g,[[-s*0.50,-s*0.32],[-s*0.10,-s*0.52],[-s*0.10,-s*0.60],[-s*0.50,-s*0.40]],shade('#c9c0a8',0.9)); el(g,s*0.10,s*0.36,s*0.13,s*0.05,shade('#cfc7b0',0.9)); el(g,-s*0.18,-s*0.30,s*0.06,s*0.04,shade('#6f9147',1)); }   // the pillars of a temple nobody remembers
  else if(v===3){ for(i=0;i<4;i++) (i%2?oak:pine)(g,(-0.36+i*0.24)*s,(0.10+0.22*rnd(i,v,71))*s,s*(0.46+0.14*rnd(i,v,72)),v,i); }
  else if(v===4){ rubble(g,s,v,'#a39f91',7); }
  else { for(i=0;i<16;i++){ var x=(rnd(i,v,81)-0.5)*s*1.3, y=(rnd(i,v,82)-0.5)*s*1.2, h=s*0.09; g.strokeStyle=shade(i%2?'#5d8a3b':'#86ab52',1); g.lineWidth=Math.max(0.6,s*0.02); g.beginPath(); g.moveTo(x-h*0.5,y-h); g.quadraticCurveTo(x-h*0.1,y-h*0.5,x,y); g.quadraticCurveTo(x+h*0.1,y-h*0.5,x+h*0.5,y-h*0.9); g.moveTo(x,y); g.lineTo(x,y-h*1.2); g.stroke(); } }
}
var ART={0:meadow,1:wood,2:quarry,3:mine,4:farm}, NV={0:6,1:6,2:4,3:4,4:5}, cache={}, count=0;
function stamp(ctx,kind,x,y,s,h){                          // h: 0–1, always the same for the same square
  if(!ART[kind]) return;
  var v;
  if(kind===0){ if(h>0.46) return; v=h<0.10?0:h<0.115?1:h<0.13?2:h<0.19?3:h<0.25?4:5; } else v=Math.floor(h*NV[kind]*0.9999);
  var dark=!!MapLook.dark, d=Math.min(window.devicePixelRatio||1,2), k=kind+'|'+v+'|'+Math.round(s*4)+'|'+(dark?1:0)+'|'+d, spin=kind===4&&v%5===0&&MapLook.t!=null, c=cache[k+=spin?'|t':''];
  if(!c){
    if(++count>300){ cache={}; count=1; }
    var z=Math.ceil(s*3.6); c=cache[k]=document.createElement('canvas'); c.width=c.height=Math.ceil(z*d); c.z=z;
    var g=c.getContext('2d'); g.scale(d,d); g.translate(z/2,z/2); g.lineJoin='round'; DARK=dark; TURN=spin; ART[kind](g,s*0.94,v); TURN=false;
    if(spin){ var e=c.sails=document.createElement('canvas'), w=e.z=Math.ceil(s*1.2); e.width=e.height=Math.ceil(w*d); var m=e.getContext('2d'); m.scale(d,d); m.translate(w/2,w/2); sails(m,s*0.94*MILL[2]); }
  }
  ctx.drawImage(c,x-c.z/2,y-c.z/2,c.z,c.z);
  if(spin){                                                // each mill at its own pace, now a little faster, now slower, as the wind is
    var u=s*0.94, hh=u*MILL[2], a=0.35+h*40+MapLook.t*(0.85+0.3*rnd(Math.floor(h*9973),1,91))+0.35*Math.sin(MapLook.t*0.4+h*60), b=c.sails;
    ctx.save(); ctx.translate(x+u*MILL[0]-hh*0.01,y+u*MILL[1]-hh*0.64); ctx.rotate(a); ctx.drawImage(b,-b.z/2,-b.z/2,b.z,b.z); ctx.restore();
  }
}
var MapLook=window.MapLook={ground:ground, stamp:stamp, dark:false, t:null,          // t: the time in seconds while the mills should turn, null when everything stands still
  ok:function(){ return !dead; }, redraw:null, isStill:function(){ return still; }};
})();
