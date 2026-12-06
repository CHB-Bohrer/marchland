/* The ground of Marchland, copied from the game (index.html, the world and terrain code) so the film can draw a real kingdom as the game does. */
const WORLD=(function(){
var AX=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
var PLAIN=0,FOREST=1,QUARRY=2,IRON=3,FARM=4,RIVER=5;
/* The world wraps: walk off one edge and you come back on the opposite one.
   Coordinates are kept in [-HQ, HQ) and [-HR, HR) so boards from before the wrap keep their keys unchanged.
   The world can grow. An earthquake opens a rift that winds from the top of the world to the bottom and pushes
   everything east of it aside, and new land rises in the gap (see QUAKES). What a square IS (farm, forest,
   river...) never changes: every square remembers where it stood in the world as it was first made, 120 by 120
   (its origin), and its ground is worked out there. Land a rift made has ground of its own. */
var OW=120, OH=60;                                  // the world as it was first made
function oWrap(x){ return ((x+OH)%OW+OW)%OW-OH; }
var WQ=120, WR=120, HQ=60, HR=60, RIFTS=[], WORLD_EPOCH=0;   // the world as it is now: read from the board (meta/world) by setWorld
function wrapQ(x){ return ((x+HQ)%WQ+WQ)%WQ-HQ; }
function wrapR(x){ return ((x+HR)%WR+WR)%WR-HR; }
var YIELD={}; YIELD[FOREST]={r:'timber',n:2}; YIELD[QUARRY]={r:'stone',n:2};
YIELD[IRON]={r:'iron',n:1}; YIELD[FARM]={r:'grain',n:3};
var TOWER='tower', CASTLE='castle', ROMAN=['','I','II','III'];
/* A castle lives off the farms linked to it by unbroken ground of its owner's: if no grain square (a farm) is connected to it,
   it loses a tick of health every tick and falls after 5 days (30 ticks). While a farm
   is attached it heals at exactly the rate it was losing. A fallen castle is a ruin that
   gives no supply and holds no garrison; whoever seizes it destroys it and gets the bounty. */
var CASTLE_MAX_H=30, CASTLE_BOUNTY=50;
/* A castle that falls stays fallen for a full day, farm or no farm, so whoever brought it down has time to walk in and seize it.
   The moment it fell is kept on the square (c.rt); a ruin from before this rule counts from where its clock stopped (c.ht). */
var RUIN_HOLD_MS=24*36e5;
function ruinSince(c){ return c.rt!=null?c.rt:(c.ht||0); }
function ruinHoldLeft(c,at){ return Math.max(0,ruinSince(c)+RUIN_HOLD_MS-(at||Date.now())); }
/* Soldiers who fall are marked by little crosses in the cell where they died. Each cross is a
   timestamp (cell.gv, newest last) and disappears 5 days after the soldier fell. */
var GRAVE_MS=5*864e5, GRAVE_MAX=12;
var BRIDGE_MS=24*36e5, BRIDGE_COST={timber:40,stone:20};   // plus one march; ready a day later
var SPEC={};
SPEC[TOWER] ={range:[0,1,2,3],cost:{stone:40,timber:30}};   // a tower is a pool of health (10, 20 or 30); its range weakens attackers nearby (see defenderLine)
SPEC[CASTLE]={range:[0,1,1,2],volley:[0,1,2,3],gar:[0,1,3,6],cost:{timber:80,stone:60}};
/* Starting keeps are generated on rings around the origin rather than picked from
   a fixed list, so the fifth player gets their own ground instead of spawning on
   top of the fourth. Six seats per ring, each ring 18 cells further out. */
var SEAT_GAP=27;                                    // tuned so no two keeps sit closer than 18 cells
function seatAt(n,wq,wr){
  if(n===0) return {q:0,r:0};
  var i=n-1, ring=Math.floor(i/6)+1, idx=i%6;
  var ang=idx*Math.PI/3 + (ring%2?Math.PI/6:0);
  var d=SEAT_GAP*ring, x=d*Math.cos(ang), y=d*Math.sin(ang);
  var h=cubeRound(Math.sqrt(3)/3*x - y/3, 2/3*y);
  return {q:wq(h[0]), r:wr(h[1])};
}
function seatFor(n){ return seatAt(n,wrapQ,wrapR); }

/* ═══ helpers ══════════════════════════════════════════════════════════ */
function key(q,r){ return wrapQ(q)+'_'+wrapR(r); }
function oHexDist(aq,ar,bq,br){            // the same, in the world as it was first made (for the rivers, which never move)
  var dq=oWrap(aq-bq), dr=oWrap(ar-br), best=1e9;
  for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++){
    var x=dq+a*OW, y=dr+b*OW, d=(Math.abs(x)+Math.abs(x+y)+Math.abs(y))/2;
    if(d<best) best=d;
  }
  return best;
}
function hexDist(aq,ar,bq,br){             // shortest way round the wrapped world
  var dq=wrapQ(aq-bq), dr=wrapR(ar-br), best=1e9;
  for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++){
    var x=dq+a*WQ, y=dr+b*WR, d=(Math.abs(x)+Math.abs(x+y)+Math.abs(y))/2;
    if(d<best) best=d;
  }
  return best;
}
/* the copy of (q,r) nearest to (nq,nr) on the endless tiled plane — for drawing */
function nearCopy(q,r,nq,nr){
  var dq=wrapQ(q-nq), dr=wrapR(r-nr), best=null, bd=1e9;
  for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++){
    var x=dq+a*WQ, y=dr+b*WR, d=(Math.abs(x)+Math.abs(x+y)+Math.abs(y))/2;
    if(d<bd){ bd=d; best=[nq+x,nr+y]; }
  }
  return best;
}
function cubeRound(q,r){
  var x=q,z=r,y=-x-z,rx=Math.round(x),ry=Math.round(y),rz=Math.round(z);
  var dx=Math.abs(rx-x),dy=Math.abs(ry-y),dz=Math.abs(rz-z);
  if(dx>dy&&dx>dz) rx=-ry-rz; else if(dy>dz) ry=-rx-rz; else rz=-rx-ry;
  return [rx,rz];
}
function hash2(a,b){ var h=Math.imul(a,374761393)^Math.imul(b,668265263); h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }
/* value noise whose lattice repeats exactly once per world, so terrain and
   rivers run seamlessly across the wrap */
function noise(q,r,s,seed){
  var L=Math.max(1,Math.round(OW/s)), sc=OW/L;
  var x=q/sc+seed,y=r/sc-seed,x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;
  fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
  function w(i){ return ((i%L)+L)%L; }
  var a=hash2(w(x0),w(y0)),b=hash2(w(x0+1),w(y0)),c=hash2(w(x0),w(y0+1)),d=hash2(w(x0+1),w(y0+1));
  return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;
}
function fbm(q,r,s,seed){ return 0.65*noise(q,r,s,seed)+0.35*noise(q,r,s/2.3,seed+37); }
function oTerrainAt(q,r){                 // the ground of the world as it was first made
  q=oWrap(q); r=oWrap(r);
  var f=fbm(q,r,6,11),a=fbm(q,r,5,73),s=fbm(q,r,3.5,129),i=fbm(q,r,3,201);
  if(s>0.66&&s>=f&&s>=a) return QUARRY;
  if(i>0.70&&i>=f&&i>=a) return IRON;
  if(f>0.58&&f>=a) return FOREST;
  if(a>0.56) return FARM;
  return PLAIN;
}
/* ═══ rivers ═══════════════════════════════════════════════════════════
   Rivers are the contour lines of one slow, smooth height field: a cell is
   river when it sits on the high side of the 0.5 contour and touches a cell
   on the low side. A contour never breaks, so every river is an unbroken
   line with no gap to slip through, and they fall roughly 17 cells apart.
   The ring around every seat is kept dry so nobody starts in the water.
   Held river cells are bridges; see building() for one still going up.  */
var RIVER_S=14, RIVER_SEED=5.37, riverH={}, riverMemo={}, riverN=0, DRY=[];
for(var di=0;di<48;di++) DRY.push(seatAt(di,oWrap,oWrap));      // the first world's seats, where the rivers were kept away
function riverHeight(q,r){
  q=oWrap(q); r=oWrap(r);
  var k=q+'_'+r, h=riverH[k];
  if(h===undefined){ h=riverH[k]=0.62*noise(q,r,RIVER_S,RIVER_SEED)+0.38*noise(q,r,RIVER_S/2.7,RIVER_SEED+19); }
  return h;
}
function oRiverAt(q,r){                   // a river in the world as it was first made
  q=oWrap(q); r=oWrap(r);
  var k=q+'_'+r, v=riverMemo[k];
  if(v!==undefined) return v;
  if(++riverN>200000){ riverMemo={}; riverH={}; riverN=0; }
  v=false;
  if(riverHeight(q,r)>=0.5){
    for(var i=0;i<6;i++) if(riverHeight(q+AX[i][0],r+AX[i][1])<0.5){ v=true; break; }
    if(v) for(var j=0;j<DRY.length;j++) if(oHexDist(q,r,DRY[j].q,DRY[j].r)<=1){ v=false; break; }
  }
  return (riverMemo[k]=v);
}
/* ═══ quakes: the world grows ═════════════════════════════════════════
   Each rift on the board (meta/world/rifts, oldest first) is {k, t, path, rv}: k new columns, opened at time t,
   along a crack given row by row (path[r+60] = the column after which the crack runs in row r, in the world as it
   was just before that rift). In row r the squares that stood at (c-n, c] keep their place and the k new
   squares sit at c+1..c+k; everything further east moved k to the right. rv lists the new squares ("j_r") that are
   river: rivers the crack cut are carried across the new land. */
var originMemo={};
function originOf(q,r){                   // where this square stood before any quake: {q,r} for old ground, {s,j,r} for land rift s made
  q=wrapQ(q); r=wrapR(r);
  var k=q+'_'+r, o=originMemo[k]; if(o) return o;
  var cq=q, P=WQ;
  for(var i=RIFTS.length-1;i>=0;i--){
    var R=RIFTS[i], n=P-R.k, c=R.path[r+HR], lo=c-n+1, p=lo+(((cq-lo)%P)+P)%P;
    if(p>c){ o={s:i, j:p-c, r:r}; break; }
    cq=((p+n/2)%n+n)%n-n/2; P=n;
  }
  if(!o) o={q:cq, r:r};
  return (originMemo[k]=o);
}
function riftTerrain(o){                  // fresh ground from the fire: a little richer in stone and iron than the old world
  var q=o.j*1.7+300+o.s*97, r=o.r;
  var f=fbm(q,r,6,511), a=fbm(q,r,5,577), s=fbm(q,r,3.5,619), i=fbm(q,r,3,683);
  if(s>0.62&&s>=f&&s>=a) return QUARRY;
  if(i>0.62&&i>=f&&i>=a) return IRON;
  if(f>0.58&&f>=a) return FOREST;
  if(a>0.54) return FARM;
  return PLAIN;
}
function terrainAt(q,r){ var o=originOf(q,r); return o.s!=null ? riftTerrain(o) : oTerrainAt(o.q,o.r); }
function riverAt(q,r){ var o=originOf(q,r); return o.s!=null ? !!RIFTS[o.s].rv[o.j+'_'+o.r] : oRiverAt(o.q,o.r); }
/* The new land is born as lava. It cools from the middle of the rift outwards: the middle a day after the quake,
   the edges beside the old kingdoms a day after that. Nobody can claim or cross it while it burns. */
var LAVA_MID_MS=24*36e5, LAVA_EDGE_MS=48*36e5, LAVA_GLOW_MS=6*36e5;
function riftCoolAt(o){ var R=RIFTS[o.s], half=(R.k+1)/2, f=Math.abs(o.j-half)/Math.max(1,half-1); return R.t+LAVA_MID_MS+(LAVA_EDGE_MS-LAVA_MID_MS)*Math.min(1,f); }
function moltenAt(q,r,at){ if(!RIFTS.length) return false; var o=originOf(q,r); return o.s!=null && (at||Date.now())<riftCoolAt(o); }
function riftSquare(q,r){ if(!RIFTS.length) return null; var o=originOf(q,r); return o.s!=null?o:null; }
function anyMolten(at){ var t=at||Date.now(); for(var i=0;i<RIFTS.length;i++) if(t<RIFTS[i].t+LAVA_EDGE_MS) return true; return false; }
function setWorld(b){                     // read the world's size and rifts off a board
  var w=(b&&b.meta&&b.meta.world)||null, list=(w&&w.rifts)?(Array.isArray(w.rifts)?w.rifts:Object.keys(w.rifts).sort().map(function(k){ return w.rifts[k]; })):[];
  RIFTS=list.filter(Boolean).map(function(R){ var p=Array.isArray(R.path)?R.path:Object.keys(R.path).sort(function(a,b){ return a-b; }).map(function(k){ return R.path[k]; });
    return {k:R.k|0, t:R.t||0, path:p, rv:R.rv||{}, id:R.id||''}; });
  WQ=OW; RIFTS.forEach(function(R){ WQ+=R.k; }); HQ=WQ/2; WR=OW; HR=OH;
  originMemo={}; WORLD_EPOCH=RIFTS.length;
}

function groundAt(q,r){ return riverAt(q,r)?RIVER:terrainAt(q,r); }
return {setWorld,groundAt,nearCopy,wrapQ,wrapR,size:function(){return [WQ,WR]},PLAIN,FOREST,QUARRY,IRON,FARM,RIVER,TOWER,CASTLE};
})();
