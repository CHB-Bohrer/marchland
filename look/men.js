/* The men on the map: soldiers, builders and farm hands, drawn with bodies, faces, mail, folds and
   proper weapons in place of the old stick figures. artPerson() in index.html hands every figure to
   MapLook.man() while the painted look is on, so marches, battles, building and farming all change
   together. Nothing about the rules or the liveries changes.

   man(g,x,y,h,col,o,K): feet at (x,y), h tall, col the owner's colour, o as artPerson takes it (plus v: which
   man of the band this is, for a different face), K = {kit, plume, cape, metal, shield(x,y,r), hat(head,lw) for a Christmas hat, or null}. */
(function(){
"use strict";
if(!window.MapLook) return;
var INK='#1c1712', STEEL='#c3ccd2', WOOD='#8a6236', LEATHER='#6d4526', MAIL='#8d979e', STRAW='#dcb75c';
var SKINS=['#e6b48c','#c98f63','#8f5d3c','#efc7a2'], HAIRS=['#4a2f1b','#201812','#8a4f22','#b98a45'];
var parsed={}, pc=null;
function rgb(c){                                          // any CSS colour to [r,g,b], remembered
  if(parsed[c]) return parsed[c];
  var s=c; if(!/^#[0-9a-f]{6}$/i.test(s)){ pc=pc||document.createElement('canvas').getContext('2d'); pc.fillStyle='#888888'; pc.fillStyle=c; s=pc.fillStyle; }
  var m=/^#/.test(s)?[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]:(s.match(/[\d.]+/g)||[128,128,128]).slice(0,3).map(Number);
  return parsed[c]=m;
}
function tint(c,k){                                       // k<1 toward black, >1 toward white; a little cooler and dimmer at night
  var m=rgb(c), n=MapLook.dark, o=[0,1,2].map(function(i){ var v=k<=1?m[i]*k:m[i]+(255-m[i])*(k-1); return Math.round(n?v*[0.70,0.76,0.86][i]:v); });
  return 'rgb('+o[0]+','+o[1]+','+o[2]+')';
}
function man(g,x,y,h,col,o,K){
  var f=o.face||1, ph=o.ph||0, fall=o.fall||0, mid=h>=13, fine=h>=24, v=o.v||0, kit=K.kit;
  var work=!!(o.folk||o.tool==='hammer'||o.tool==='axe'||o.tool==='pick'||o.carry==='stone'||o.carry==='plank');
  var skin=SKINS[(v*3)%4], hair=HAIRS[(v*2+1)%4], lw=h<24?Math.max(0.35,h*0.018):Math.min(h*0.020,0.25+h*0.0085), L=-f;   // L: which side of him the sun is on
  function line(){ g.strokeStyle=tint(INK,1); g.lineWidth=lw; g.stroke(); }
  function lit(c,w,a,b){ if(!mid) return tint(c,1); var q=g.createLinearGradient(L*w,0,-L*w,0); q.addColorStop(0,tint(c,a||(fine?1.28:1.42))); q.addColorStop(0.5,tint(c,fine?1:1.10)); q.addColorStop(1,tint(c,b||(fine?0.60:0.78))); return q; }
  function shape(p,fill,bare){ g.beginPath(); for(var i=0;i<p.length;i++){ var a=p[i]; if(!i) g.moveTo(a[0]*h,a[1]*h); else if(a.length===4) g.quadraticCurveTo(a[0]*h,a[1]*h,a[2]*h,a[3]*h); else g.lineTo(a[0]*h,a[1]*h); } g.closePath(); g.fillStyle=fill; g.fill(); if(!bare) line(); }
  function limb(p,w,c){                                   // a jointed limb: ink underneath, cloth on top, a lit edge
    function run(){ g.beginPath(); g.moveTo(p[0][0]*h,p[0][1]*h); for(var i=1;i<p.length;i++) g.lineTo(p[i][0]*h,p[i][1]*h); }
    run(); g.strokeStyle=tint(INK,1); g.lineWidth=w*h+lw*2; g.stroke(); run(); g.strokeStyle=tint(c,0.92); g.lineWidth=w*h; g.stroke();
    if(mid){ g.save(); g.translate(L*w*h*0.22,0); run(); g.strokeStyle=tint(c,1.24); g.lineWidth=w*h*0.34; g.stroke(); g.restore(); }
  }
  function oval(cx,cy,rx,ry,c,bare){ g.beginPath(); g.ellipse(cx*h,cy*h,rx*h,ry*h,0,0,6.2832); g.fillStyle=c; g.fill(); if(!bare) line(); }
  g.save(); g.translate(x,y); g.globalAlpha*=(o.alpha==null?1:o.alpha)*(1-0.55*fall); g.lineCap='round'; g.lineJoin='round';
  if(!fall){                                              // his shadow falls to the lower right like everything else's
    g.save(); g.fillStyle='#0c1c1c'; var ga=g.globalAlpha; g.globalAlpha=ga*0.34; g.beginPath(); g.ellipse(0,0,h*0.19,h*0.055,0,0,6.2832); g.fill();
    g.globalAlpha=ga*0.20; g.rotate(0.32); g.beginPath(); g.ellipse(h*0.30,0,h*0.36,h*0.075,0,0,6.2832); g.fill(); g.restore();
  } else g.rotate(-f*fall*1.45);
  g.scale(f,1);
  var walk=ph&&!fall, bob=walk?-Math.abs(Math.sin(ph))*0.028:0, hip=-0.43+bob, sh=-0.735+bob, hd=-0.875+bob, st=Math.sin(ph);
  /* the cape, blown a little behind him */
  if(!work && mid && kit.cape!=='none'){
    var sw=st*0.03; shape([[0.02,sh-0.01],[-0.13,sh],[-0.24,hip-0.06,-0.29+sw,hip+0.24],[-0.17+sw,hip+0.20,-0.10+sw*0.5,hip+0.27],[-0.02,hip+0.05]],lit(K.cape,0.30,1.15,0.55));
    if(fine){ g.beginPath(); g.moveTo(-0.11*h,(sh+0.06)*h); g.quadraticCurveTo(-0.16*h,hip*h,(-0.20+sw)*h,(hip+0.20)*h); g.strokeStyle=tint(K.cape,0.45); g.lineWidth=lw; g.stroke(); }
  }
  /* legs, bent at the knee, in tall boots */
  [[-1,0.80],[1,1]].forEach(function(e){
    var d=e[0], s=walk?d*st:0, foot=walk?s*0.19:d*0.075, lift=walk?Math.max(0,Math.cos(ph)*d)*0.055:0, hx0=d*0.045, kx=(hx0+foot)/2+(walk?0.035+lift*0.5:0.012), ky=hip/2-lift*0.6, ay=-0.045-lift;
    limb([[hx0,hip],[kx,ky],[foot,ay-0.03]],0.088,work?'#8b7450':'#5d5344');
    limb([[(kx+foot)/2,(ky+ay)/2-0.005],[foot,ay]],0.092,'#4c3220');
    shape([[foot-0.05,ay-0.03],[foot+0.035,ay-0.03],[foot+0.12,ay+0.005,foot+0.115,ay+0.045],[foot-0.055,ay+0.045]],tint('#4c3220',e[1]));
    if(fine) shape([[foot-0.062+(kx-foot)*0.45,(ky+ay)/2-0.03],[foot+0.062+(kx-foot)*0.45,(ky+ay)/2-0.03],[foot+0.060+(kx-foot)*0.45,(ky+ay)/2+0.012],[foot-0.060+(kx-foot)*0.45,(ky+ay)/2+0.012]],tint('#8a6038',1));
  });
  /* the far arm, when he carries no shield */
  if(work||fall||o.carry==='flag') limb([[-0.06,sh+0.05],[-0.13-st*0.03,sh+0.17],[-0.07-st*0.08,sh+0.28]],0.075,work?skin:col);
  /* mail showing below the tunic, then the tunic itself with folds and a hem */
  var hem=hip+0.115, sway=walk?st*0.015:0;
  if(!work&&mid){ shape([[-0.155,hip],[0.155,hip],[0.180+sway,hem+0.035],[-0.180+sway,hem+0.035]],lit(MAIL,0.18));
    if(fine){ g.fillStyle=tint(MAIL,0.5); for(var i=0;i<9;i++) g.fillRect((-0.165+i*0.039+sway)*h,(hem+0.012)*h,lw,lw); } }
  shape([[-0.125,sh+0.01],[-0.06,sh-0.035],[0.06,sh-0.035],[0.125,sh+0.01],[0.13,hip-0.10,0.118,hip-0.035],[0.150,hip+0.03,0.172+sway,hem],[0,hem+0.022,-0.172+sway,hem],[-0.150,hip+0.03,-0.118,hip-0.035],[-0.13,hip-0.10,-0.125,sh+0.01]],lit(col,0.16));
  if(mid){
    g.lineWidth=lw; g.strokeStyle=tint(col,0.52); g.beginPath(); [[-0.07,-0.095],[0.005,0.01],[0.075,0.105]].forEach(function(p){ g.moveTo(p[0]*h,(hip+0.005)*h); g.lineTo((p[1]+sway)*h,(hem-0.01)*h); }); g.stroke();
    if(!work){ g.strokeStyle=tint(K.metal,1); g.lineWidth=Math.max(0.8,h*0.018); g.beginPath(); g.moveTo((-0.163+sway)*h,(hem-0.014)*h); g.quadraticCurveTo(0,(hem+0.008)*h,(0.163+sway)*h,(hem-0.014)*h); g.stroke(); }
    if(work) shape([[-0.075,sh+0.06],[0.085,sh+0.06],[0.115,hip+0.02],[0.125+sway,hem+0.02],[-0.115+sway,hem+0.02],[-0.095,hip+0.02]],lit(o.folk?'#d9cba6':LEATHER,0.14));   // an apron
  }
  if(o.cross){ g.fillStyle='#8e1b1b'; g.fillRect(-0.047*h,(sh+0.02)*h,0.094*h,0.235*h); g.fillRect(-0.112*h,(sh+0.068)*h,0.224*h,0.084*h); g.fillStyle='#f7ebc0'; g.fillRect(-0.030*h,(sh+0.036)*h,0.060*h,0.203*h); g.fillRect(-0.096*h,(sh+0.084)*h,0.192*h,0.052*h); }
  if(mid){
    if(!work&&!o.cross){ g.lineWidth=Math.max(1,h*0.034); g.strokeStyle=tint(LEATHER,0.8); g.beginPath(); g.moveTo(0.09*h,(sh+0.005)*h); g.lineTo(-0.105*h,(hip-0.05)*h); g.stroke(); if(fine){ g.lineWidth=lw*0.8; g.strokeStyle=tint(LEATHER,1.4); g.stroke(); } }
    shape([[-0.122,hip-0.055],[0.122,hip-0.055],[0.126,hip-0.012],[-0.126,hip-0.012]],tint(LEATHER,0.75)); g.fillStyle=tint('#e2b54a',1.1); g.fillRect(0.012*h,(hip-0.058)*h,0.046*h,0.048*h);   // belt and buckle
    if(fine&&!work){ shape([[-0.095,hip-0.01],[-0.030,hip-0.01],[-0.030,hip+0.055],[-0.0625,hip+0.075],[-0.095,hip+0.055]],tint('#8a6038',0.95)); }   // a purse
  }
  if(!work&&mid) [-1,1].forEach(function(d){ oval(d*0.122,sh+0.028,0.054,0.046,lit(STEEL,0.2)); if(fine) oval(d*0.122,sh+0.028,0.012,0.012,tint('#e2b54a',1),true); });   // steel on the shoulders
  /* the head: neck, face, beard, eyes, then whatever he wears on it */
  if(!work) shape([[-0.075,sh+0.02],[-0.080,hd+0.03],[0.075,hd+0.03],[0.085,sh+0.02],[0,sh+0.055]],lit(MAIL,0.09)); else limb([[0,sh],[0,hd+0.05]],0.06,skin);
  oval(0.006,hd,0.086,0.096,lit(skin,0.09,1.18,0.72));
  if(mid){
    if(v%3!==2){ shape([[-0.055,hd+0.020],[0.02,hd+0.050],[0.088,hd+0.015],[0.085,hd+0.105,0.030,hd+0.118],[-0.050,hd+0.10,-0.055,hd+0.020]],tint(hair,1),true); }
    if(fine){ g.fillStyle=tint('#fff8ea',1); g.fillRect(0.016*h,(hd-0.018)*h,0.026*h,0.018*h); g.fillRect(0.060*h,(hd-0.018)*h,0.022*h,0.018*h); g.strokeStyle=tint(hair,0.9); g.lineWidth=lw*1.1; g.beginPath(); g.moveTo(0.010*h,(hd-0.030)*h); g.lineTo(0.044*h,(hd-0.026)*h); g.moveTo(0.058*h,(hd-0.026)*h); g.lineTo(0.086*h,(hd-0.030)*h); g.stroke(); g.strokeStyle=tint('#7c3f2c',1); g.lineWidth=lw; g.beginPath(); g.moveTo(0.030*h,(hd+0.054)*h); g.lineTo(0.066*h,(hd+0.052)*h); g.stroke(); }
    g.fillStyle=tint(INK,1); g.fillRect(0.027*h,(hd-0.020)*h,Math.max(0.8,0.015*h),Math.max(0.9,0.022*h)); g.fillRect(0.068*h,(hd-0.020)*h,Math.max(0.8,0.015*h),Math.max(0.9,0.022*h));
    if(fine) shape([[0.048,hd-0.010],[0.074,hd+0.028],[0.046,hd+0.030]],tint(skin,0.82),true);
  }
  if(K.hat) K.hat(hd*h,Math.max(1,h*0.05)); else if(work) hat(); else helm();
  function hat(){
    if(o.folk){ oval(0.005,hd-0.055,0.185,0.042,lit(STRAW,0.18)); shape([[-0.088,hd-0.060],[-0.080,hd-0.165,0.005,hd-0.165],[0.090,hd-0.165,0.098,hd-0.060],[0.005,hd-0.035,-0.088,hd-0.060]],lit(STRAW,0.10)); if(mid){ g.strokeStyle=tint(col,0.9); g.lineWidth=h*0.024; g.beginPath(); g.moveTo(-0.084*h,(hd-0.074)*h); g.quadraticCurveTo(0.005*h,(hd-0.050)*h,0.092*h,(hd-0.074)*h); g.stroke(); } }
    else { shape([[-0.095,hd-0.022],[-0.110,hd-0.150,0.005,hd-0.140],[0.100,hd-0.140,0.105,hd-0.030],[0.005,hd-0.060,-0.095,hd-0.022]],lit('#7a5330',0.10)); }
  }
  function plume(px,py){                                  // horsehair, streaming back from the crown
    if(!K.plume) return; var w=Math.sin(ph*0.9)*0.02;
    shape([[px+0.02,py+0.012],[px-0.02,py-0.115,px-0.14,py-0.075+w],[px-0.235,py-0.045+w,px-0.255,py+0.055+w],[px-0.180,py+0.030+w,px-0.135,py+0.045],[px-0.070,py-0.010,px-0.015,py+0.030]],lit(K.plume,0.22));
    if(fine){ g.strokeStyle=tint(K.plume,0.5); g.lineWidth=lw*0.8; g.beginPath(); g.moveTo((px-0.01)*h,(py-0.02)*h); g.quadraticCurveTo((px-0.12)*h,(py-0.05)*h,(px-0.20)*h,(py+0.02+w)*h); g.stroke(); }
  }
  function helm(){
    var H=kit.helm, S1=lit(STEEL,0.11,1.55,0.52), gold=tint('#dfb045',1.05);
    if(H==='horned') [-1,1].forEach(function(d){ shape([[d*0.085,hd-0.075],[d*0.190,hd-0.075,d*0.190,hd-0.215],[d*0.150,hd-0.120,d*0.080,hd-0.120]],tint('#ece0c0',1)); });
    if(H==='hood'){
      g.beginPath(); g.ellipse(-0.004*h,(hd-0.004)*h,0.116*h,0.128*h,0,0,6.2832); g.ellipse(0.034*h,(hd+0.006)*h,0.064*h,0.080*h,0,0,6.2832,true); g.fillStyle=lit(MAIL,0.12); g.fill('evenodd'); line();
      if(fine){ g.fillStyle=tint(MAIL,0.5); for(var i=0;i<14;i++) g.fillRect((-0.095+(i%4)*0.026)*h,(hd-0.085+Math.floor(i/4)*0.045)*h,lw,lw); } plume(-0.02,hd-0.125); return;
    }
    if(H==='great'){
      shape([[-0.105,hd-0.105],[0,hd-0.150,0.112,hd-0.105],[0.120,hd+0.075],[0.010,hd+0.120,-0.095,hd+0.085]],S1);
      g.fillStyle=tint(INK,1); g.fillRect(-0.010*h,(hd-0.030)*h,0.118*h,Math.max(1,0.024*h)); g.fillStyle=gold; g.fillRect(0.042*h,(hd-0.120)*h,Math.max(1,0.020*h),0.205*h); g.fillRect(-0.100*h,(hd-0.006)*h,0.216*h,Math.max(1,0.016*h));
      if(fine){ g.fillStyle=tint(INK,1); for(var j=0;j<6;j++) g.fillRect((0.072+(j%2)*0.022)*h,(hd+0.030+Math.floor(j/2)*0.020)*h,lw,lw); } plume(-0.01,hd-0.128); return;
    }
    if(H==='kettle'){ shape([[-0.090,hd-0.055],[-0.085,hd-0.170,0.005,hd-0.170],[0.095,hd-0.170,0.100,hd-0.055]],S1); shape([[-0.180,hd-0.030],[-0.120,hd-0.085,0.005,hd-0.080],[0.130,hd-0.085,0.190,hd-0.030],[0.005,hd-0.062,-0.180,hd-0.030]],S1); plume(-0.01,hd-0.150); return; }
    /* the common helm: a pointed cap, a brow band and a bar down over the nose */
    plume(-0.005,hd-0.165);
    shape([[-0.100,hd-0.030],[-0.105,hd-0.125,0.004,hd-0.185],[0.108,hd-0.125,0.108,hd-0.034],[0.005,hd-0.060,-0.100,hd-0.030]],S1);
    if(mid){ g.strokeStyle=H==='crown'?gold:tint(STEEL,0.66); g.lineWidth=Math.max(1,h*0.026); g.beginPath(); g.moveTo(-0.098*h,(hd-0.042)*h); g.quadraticCurveTo(0.005*h,(hd-0.072)*h,0.106*h,(hd-0.046)*h); g.stroke();
      if(H!=='crown') shape([[0.040,hd-0.055],[0.066,hd-0.055],[0.062,hd+0.026],[0.046,hd+0.026]],tint(STEEL,1.15)); if(fine){ g.fillStyle=tint('#ffffff',1); g.globalAlpha*=0.65; g.beginPath(); g.ellipse(L*0.045*h,(hd-0.105)*h,0.014*h,0.034*h,L*0.4,0,6.2832); g.fill(); g.globalAlpha/=0.65; } }
    if(H==='crown') shape([[-0.104,hd-0.052],[-0.112,hd-0.135],[-0.055,hd-0.092],[-0.030,hd-0.160],[0.005,hd-0.098],[0.040,hd-0.160],[0.062,hd-0.092],[0.120,hd-0.135],[0.110,hd-0.056],[0.005,hd-0.078]],lit('#dfb045',0.12,1.5,0.65));
  }
  /* the working arm and what is in its hand */
  var a=o.swing!=null?(-2.2+2.6*o.swing):(-0.35+Math.sin(ph+Math.PI)*0.28), hx=0.03+Math.cos(a)*0.27, hy=sh+0.06+Math.sin(a)*0.27, up=o.carry==='stone'||o.carry==='plank';
  if(up){ hx=0.07; hy=sh-0.13; }
  var tool=o.tool==='hammer'||o.tool==='axe'||o.tool==='pick', kind=up?null:o.carry==='flag'?'flag':tool?o.tool:o.folk?'hoe':(o.swing!=null&&kit.arm==='spear')?'sword':kit.arm==='axe'?'battle':kit.arm;
  var ang=kind==='flag'?-1.571:o.swing!=null?a-(tool?0.3:0.5):kind==='sword'?-1.42:kind==='battle'||kind==='mace'?-1.08:kind==='spear'?-1.32:-0.95;
  if(kind) held(kind,ang);
  function rod(x0,x1,w,c){ g.beginPath(); g.moveTo(x0*h,0); g.lineTo(x1*h,0); g.lineCap='butt'; g.strokeStyle=tint(INK,1); g.lineWidth=w*h+lw*1.6; g.stroke(); g.strokeStyle=tint(c,1.05); g.lineWidth=w*h; g.stroke(); g.lineCap='round'; }
  function held(k,an){
    if(mid&&o.swing>0.35&&o.swing<0.95&&!work){ g.save(); g.globalAlpha*=0.38; g.strokeStyle='#ffffff'; g.lineWidth=h*0.05; g.beginPath(); g.arc(0.03*h,(sh+0.06)*h,h*0.68,an-0.75,an); g.stroke(); g.restore(); }   // the trace of the stroke
    g.save(); g.translate(hx*h,hy*h); g.rotate(an); var ST=tint(STEEL,1.25), SD=tint(STEEL,0.70);
    if(k==='spear'){ rod(-0.42,0.52,0.026,WOOD); shape([[0.50,-0.022],[0.575,-0.050],[0.74,0],[0.575,0.050],[0.50,0.022]],ST); shape([[0.50,0.022],[0.575,0.050],[0.74,0],[0.50,0]],SD,true); if(mid) shape([[0.500,-0.020],[0.44,-0.075],[0.36,-0.040],[0.42,-0.018]],tint(col,1.1)); }
    else if(k==='sword'){ shape([[0.03,-0.030],[0.42,-0.024],[0.52,0],[0.42,0.024],[0.03,0.030]],ST); shape([[0.03,0.030],[0.42,0.024],[0.52,0],[0.03,0]],SD,true); rod(-0.075,0.03,0.030,LEATHER); shape([[0.018,-0.085],[0.048,-0.085],[0.048,0.085],[0.018,0.085]],tint('#dfb045',1)); oval(-0.085,0,0.024,0.024,tint('#dfb045',1)); }
    else if(k==='battle'||k==='axe'){ var q=k==='axe'?0.8:1; rod(-0.14,0.40*q+0.02,0.030,WOOD); shape([[0.27*q,-0.015],[0.235*q,-0.13*q,0.215*q,-0.165*q],[0.34*q,-0.195*q,0.455*q,-0.150*q],[0.405*q,-0.09*q,0.385*q,-0.015]],lit(STEEL,0.4,1.5,0.9)); if(k==='battle') shape([[0.29,0.015],[0.33,0.085],[0.37,0.015]],SD); }
    else if(k==='mace'){ rod(-0.12,0.30,0.030,WOOD); for(var i=0;i<6;i++){ var b=i*1.047; shape([[0.34+Math.cos(b-0.3)*0.05,Math.sin(b-0.3)*0.05],[0.34+Math.cos(b)*0.100,Math.sin(b)*0.100],[0.34+Math.cos(b+0.3)*0.05,Math.sin(b+0.3)*0.05]],SD); } oval(0.34,0,0.060,0.060,ST); }
    else if(k==='hammer'){ rod(-0.08,0.28,0.030,WOOD); shape([[0.235,-0.085],[0.325,-0.085],[0.325,0.085],[0.235,0.085]],lit(STEEL,0.4,1,0.7)); }
    else if(k==='pick'){ rod(-0.10,0.32,0.030,WOOD); shape([[0.27,-0.21],[0.375,-0.09,0.350,0],[0.375,0.09,0.27,0.21],[0.315,0.09,0.295,0],[0.315,-0.09,0.27,-0.21]],SD); }
    else if(k==='hoe'){ rod(-0.30,0.44,0.024,WOOD); shape([[0.42,-0.012],[0.45,-0.012],[0.445,0.115],[0.385,0.105]],SD); }
    else if(k==='flag'){ rod(-0.24,0.66,0.026,WOOD); g.rotate(-an); oval(0,-0.675,0.026,0.026,tint('#dfb045',1.1)); var w=Math.sin(ph*0.9)*0.035;
      shape([[-0.012,-0.645],[-0.17,-0.69+w,-0.30,-0.625-w],[-0.40,-0.59-w,-0.50,-0.625+w],[-0.415,-0.50],[-0.50,-0.375+w],[-0.40,-0.345-w,-0.30,-0.380-w],[-0.17,-0.445+w,-0.012,-0.395]],lit(col,0.5,1.2,0.75));
      if(mid){ g.strokeStyle=tint(K.metal,1); g.lineWidth=h*0.026; g.beginPath(); g.moveTo(-0.02*h,-0.52*h); g.quadraticCurveTo(-0.17*h,(-0.567+w)*h,-0.30*h,(-0.502-w)*h); g.lineTo(-0.41*h,-0.50*h); g.stroke(); } }
    g.restore();
  }
  if(o.carry==='stone'){ shape([[-0.19,sh-0.36],[0.17,sh-0.36],[0.19,sh-0.15],[-0.17,sh-0.15]],lit('#b3ada0',0.2)); shape([[-0.19,sh-0.36],[-0.13,sh-0.405],[0.21,sh-0.405],[0.17,sh-0.36]],tint('#d6d1c4',1.05)); }
  if(o.carry==='plank'){ shape([[-0.48,sh-0.235],[0.48,sh-0.235],[0.48,sh-0.150],[-0.48,sh-0.150]],tint('#b98a51',1)); if(mid){ g.strokeStyle=tint('#b98a51',0.66); g.lineWidth=lw; g.beginPath(); g.moveTo(-0.44*h,(sh-0.205)*h); g.lineTo(0.40*h,(sh-0.200)*h); g.moveTo(-0.36*h,(sh-0.175)*h); g.lineTo(0.45*h,(sh-0.178)*h); g.stroke(); } }
  var ex=(0.05+hx)/2-(up?-0.09:0.01), ey=(sh+0.05+hy)/2+(up?0.02:0.045);
  limb([[0.055,sh+0.05],[ex,ey]],0.085,col); limb([[ex,ey],[hx,hy]],0.066,work?skin:MAIL); oval(hx,hy,0.040,0.038,tint(work?skin:LEATHER,1.1));
  /* his shield, with the livery's own device, and the sun on it */
  if(!work&&!fall&&!o.carry){ K.shield(-0.115*h,(sh+0.205)*h,0.150*h); if(mid){ g.save(); g.globalAlpha*=0.42; g.strokeStyle='#ffffff'; g.lineWidth=Math.max(0.8,h*0.020); g.beginPath(); g.arc(-0.115*h,(sh+0.200)*h,0.108*h,L>0?-1.2:-2.7,L>0?-0.3:-1.8); g.stroke(); g.restore(); } }
  g.restore();
}
MapLook.man=man;
})();
