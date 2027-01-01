/* ═══ the voyage: the rules of the shared sea ═══════════════════════════════
   Every rule in one place and no drawing. One state, S, holds the whole sea for all players. A player's order and the
   four-hourly tick both take S and change it, and every chance comes from S.seed, so any screen that works out the same
   stretch of time from the same S gets the same sea. Nothing has to run on a server.
   The map is written out below instead of being computed, because sines differ in the last digit between browsers.
   Every number a rule turns on is in R. */
var Voyage=(function(){
"use strict";
var R={ day:6, tickMs:4*3600*1000, start:Date.UTC(2027,0,1,18,0,0),        // the ships leave on 1 January 2027, 1 pm Eastern
  move:18, windMove:22, shore:3, sight:5, farSight:8, crew:20, hull:4, food:8, hold:1000, fleets:5,        // crew, hull and hold are per ship; food is in ticks
  range:2, guns:2, volley:12, manning:5, hit:0.40, few:{1:0.70,2:0.60,3:0.50},
  lure:2, monsterMove:2, bite:2, biteMore:3, tough:4, bait:100, baitTicks:4, sated:6, monsterHp:6, monsters:8, storms:3, chest:500,
  fever:0.07, feverShare:0.10, spread:0.06, scurvy:0.12, death:0.10, mend:0.20, ashoreHull:2, passage:18,
  shipCost:200, shipUp:3, log:60 };
var GOODS=['grain','timber','stone','iron'];       // f.c is what a fleet has aboard, in this order
var COLS=96, ROWS=44, AX=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]], G='524521000000000000000000000000000000000000000000000000000000000000000000000000000000000001322233222221000000000000000000000000000000000000000000000000000001110000000000000000000000000013332225326421000000000000000000000000000000000000000000000000000001331000000000000000000000000001333265425231000000000111000000000000001100000000000000000000000013331000000000000000000000000011333422466233100000000166100000000000001310000000000000000000000001331000000000000000011100000113333425466531000000001425100000000000014510000000000000000011000001110000000000000000122100001222222225426221000000001433100000000000012261000000000000000012100000000000000000000000016100011444666432422110000000014421000000000000011110000000000000000124100000000000011110000000011000152444622444333310000000001111000000000000000000000000000000000142310000000000016221000000000000133222223265233310000000000000000000000000000000000000000000000142100000000000012221000000000001333332222265233310000000000000000001111100000000000011110000000011100000000000013221000000000000133332446666333210000000000000000013233100000000000152210000000000000000000000011110000000000000112423344664333210000000000000000012553210000000000152451000000000000000111000000000000000000000001123324664344510000000000000000012222100000000000122210000000000000011321100000000000000000000000123322562326231000000000000000001112100000000000011321000000000000012233210000000000000000000000012233266255421000000000000000000011000000000000001110000000000000012433100000000000000000000000012433244665222100000000000000000000000000000000000000000000000000001433310000000000000000000000012433343225562100000000000000000000000000000000000000000000000000001141100000000000000110000000014244442335461100000001110000000000000001110000000000000000000000000011000000000000000121000000001622444322110000000012410000000000000013311000000000000000011100000000000000000000001221000000001523444224210000000013331000000000000013244100000000000000012310000000000001110000000121000000000133344223210000000012210000000000000013331000000000000000144310000000000012210000000110000000000133444333510000000012210000000000000001331000000000000000014310000000000014231000000000000000001133446443100000000011100000000000000001110000000000000000011100000000000012331000000000000000015523465443310000000000000000000110000000000000000011000000000000000000000013311000000000000000112622462442210000000000000000011210000000000000001121000000000000000000000011100000000000000001244444222226511000000000000000012221000000000000001433100000000000000110000000000000000000000001343334222555551000000000000000142221000000000000014444100000000000001310000000000000000000000013333334222223224100000000000000012621000000000000001644100000000000000131000000000000000000000001533332225223321000000000000000012610000000000000001111000000000000000110000000000000000000000012222322223423333100000000000000001110000000011100000000000000000000000000000000000000000000000001446265233423331000000000000000000000000000133100000000000000000000000000000000000000000000000016666666444433331000000000011100000000000000133310000000000000011100000000000001100000000000000001626666444244110000000000122100000000000000133310000000000001162100000000000012100000000000000001122644444344100000000000122310000000000000133310000000000001262100000000000013310000000000000000012224234444100000000001444210000000000000114100000000000013254100000000000123310000000000000000012222233226210000000000111110000000000000001100000000000001256100000000000011310000000000000000012222233555211000000000000000000000000000000000000000000001151000000000000001100000000000000000014322232326625100000000000000000011000000000000000011100000011000001110000000000000000000000000012325244334421000000000000000000141100000000000000166100000000000012310000000000000000000000000012326622333441000000000000000000126510000000000000144100000000000012321000000000000000000000000112326465333321000000000000000001441100000000000000144100000000000012210000000000000000000000001242226625333332100000000000000000111000000000000000121100000000000001110000000000000000000000001334266533332221000000000000000000000000000000000000110000000000000000000000000000000000000000013222622433'.split('').map(Number);      // 0 deep · 1 shallows · 2 up: land
var NAMES=['First fleet','Second fleet','Third fleet','Fourth fleet','Fifth fleet'], GIFTS=['clean','fleet','passage','plunder','few','rescue','wind','sight','friends','hold','dread','charts'];
function h2(a,b){ var h=Math.imul(a+99,374761393)^Math.imul(b+77,668265263); h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }
function idx(q,r){ var c=q+(r>>1); return (c<0||r<0||c>=COLS||r>=ROWS)?-1:r*COLS+c; }
function cell(q,r){ var i=idx(q,r); return i<0?-1:G[i]; }
function sea(q,r){ var c=cell(q,r); return c===0||c===1; }
function col(p){ return p.q+(p.r>>1); }
function isNew(q,r){ return cell(q,r)>1&&q+(r>>1)>COLS-14; }
function isHome(q,r){ return cell(q,r)>1&&q+(r>>1)<9; }
function dist(a,b){ var x=a.q-b.q,y=a.r-b.r; return (Math.abs(x)+Math.abs(y)+Math.abs(x+y))/2; }
function at(c,r){ return {q:c-(r>>1),r:r}; }
function around(p){ return AX.map(function(a){ return {q:p.q+a[0],r:p.r+a[1]}; }); }
function K(p){ return p.q+','+p.r; }
function path(from,to,max,deep){                          // the shortest way by water, without the starting square; null if there is none
  var Q=[from], came={}, d={}; came[K(from)]=null; d[K(from)]=0;
  for(var i=0;i<Q.length;i++){ var c=Q[i], k=K(c); if(c.q===to.q&&c.r===to.r) break; if(max&&d[k]>=max) continue;
    around(c).forEach(function(n){ var m=K(n); if(!(m in came)&&sea(n.q,n.r)&&(!deep||cell(n.q,n.r)===0)){ came[m]=c; d[m]=d[k]+1; Q.push(n); } }); }
  if(!(K(to) in came)) return null; var P=[], p=to; while(came[K(p)]){ P.unshift({q:p.q,r:p.r}); p=came[K(p)]; } return P;
}
function reach(S,f){                                       // where a fleet can go with the moves it has left; two fleets never share a square
  var Q=[{q:f.q,r:f.r}], d={}, full={}; d[K(f)]=0; S.fleets.forEach(function(o){ full[K(o)]=1; });
  for(var i=0;i<Q.length;i++){ var c=Q[i]; if(d[K(c)]>=f.left) continue; around(c).forEach(function(n){ if(!(K(n) in d)&&sea(n.q,n.r)){ d[K(n)]=d[K(c)]+1; Q.push(n); } }); }
  return Q.slice(1).filter(function(p){ return !full[K(p)]; });
}
var PORTS=(function(){ var P=[]; for(var r=2;r<ROWS-2;r++){ for(var c=0;c<COLS;c++){ var p=at(c,r); if(sea(p.q,p.r)){ P.push(p); break; } } } return P; })();   // one harbour a row, all in the shallows of the old land

/* ── the state ── the database drops anything empty, so what comes back from it is filled in again here */
function create(seed){ var S={v:1,rev:0,tick:0,seed:(seed||7)>>>0,next:1,li:1,P:{},fleets:[],monsters:[],storms:[],log:[]}; for(var i=0;i<R.monsters;i++) spawn(S,i); for(i=0;i<R.storms;i++){ var p=open(S,14,COLS-16); S.storms.push({q:p.q,r:p.r}); } return S; }
function fix(S){ if(!S) return null; ['fleets','monsters','storms','log'].forEach(function(k){ S[k]=S[k]?(Array.isArray(S[k])?S[k]:Object.keys(S[k]).map(function(i){ return S[k][i]; })).filter(Boolean):[]; }); S.fleets.forEach(function(f){ f.c=GOODS.map(function(g,i){ return (f.c||[])[i]|0; }); }); S.P=S.P||{}; for(var p in S.P) S.P[p].used=S.P[p].used||{}; return S; }
function rnd(S){ S.seed=(S.seed+0x6D2B79F5)>>>0; var t=S.seed; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
function chance(S,x){ var n=Math.floor(x); return n+(rnd(S)<x-n?1:0); }     // 2.3 people: two, and three times in ten a third
function open(S,c0,c1){ for(var i=0;i<400;i++){ var p=at(c0+Math.floor(rnd(S)*(c1-c0)),2+Math.floor(rnd(S)*(ROWS-4))); if(cell(p.q,p.r)===0) return p; } return at(c0,2); }
function spawn(S,i){ var p, n=0; do{ p=open(S,16,COLS-17); }while(n++<40&&(S.fleets.some(function(f){ return dist(f,p)<9; })||S.monsters.some(function(m){ return dist(m,p)<7; }))); S.monsters.push({id:'m'+S.next++,kind:i%3===1?'serpent':'kraken',q:p.q,r:p.r,hp:R.monsterHp,up:0,wait:0}); }
function get(S,id){ return S.fleets.filter(function(f){ return f.id===id; })[0]||S.monsters.filter(function(m){ return m.id===id; })[0]||null; }
function fleetsOf(S,pid){ return S.fleets.filter(function(f){ return f.own===pid; }); }
function gift(S,pid){ return (S.P[pid]||{}).g||''; }
function first(S,pid,k){ var P=S.P[pid]; if(gift(S,pid)!==k||P.used[k]) return false; P.used[k]=1; return true; }      // an advantage that works once
function speed(S,f){ return gift(S,f.own)==='wind'?R.windMove:R.move; }     // the same for every ship, big fleet or small
function sight(S,pid){ return gift(S,pid)==='sight'?R.farSight:R.sight; }
function sees(S,pid,p){ var k=sight(S,pid); return fleetsOf(S,pid).some(function(f){ return dist(f,p)<=k; }); }
function gunsOf(f){ return Math.max(0,Math.min(R.volley,f.ships*R.guns,Math.floor((f.crew-f.sick)/R.manning))); }
function aim(S,f){ return gift(S,f.own)==='few'&&R.few[f.ships]||R.hit; }
function calm(p){ return cell(p.q,p.r)===1; }               // the pale shallows: no guns, no monsters, no storms
function shoreBy(f){ return around(f).some(function(p){ return cell(p.q,p.r)>1&&!isHome(p.q,p.r); }); }
function landBy(f){ return around(f).some(function(p){ return cell(p.q,p.r)>1; }); }
function targets(S,f){
  if(!f||f.fired||calm(f)||!gunsOf(f)) return [];
  return S.fleets.filter(function(e){ return e.own!==f.own&&!calm(e)&&dist(e,f)<=R.range; }).concat(S.monsters.filter(function(m){ return m.up&&dist(m,f)<=R.range; }));
}
function s(n,w){ return n+' '+w+(n===1?'':'s'); }
function name(S,pid){ return (S.P[pid]||{}).n||'Someone'; }
function who(S,f){ return name(S,f.own)+(fleetsOf(S,f.own).length>1?' ('+f.name.toLowerCase()+')':''); }
function tell(S,E,e,to){ E.push(e); if(!e.text) return; var L={i:S.li++,t:S.tick,x:e.text,w:to}; if(e.t==='volley'||e.t==='bite'){ L.e={}; for(var k in e) if(k!=='text') L.e[k]=e[k]; } S.log.push(L); if(S.log.length>R.log) S.log.splice(0,S.log.length-R.log); }
function fleet(S,pid,p,n){ var used=fleetsOf(S,pid).map(function(o){ return o.name; }); return {id:'f'+S.next++,own:pid,name:NAMES.filter(function(x){ return used.indexOf(x)<0; })[0]||'Fleet',q:p.q,r:p.r,ships:n,free:0,hull:n*R.hull,crew:n*R.crew,sick:0,food:R.food,c:[0,0,0,0],left:0,run:0,fired:0}; }
function aboard(f){ return f.c.reduce(function(a,b){ return a+b; },0); }
function room(f){ return Math.max(0,f.ships*R.hold-aboard(f)); }
function take(f,n){                                        // n units out of the hold, a fair share of each kind; returns what was taken
  var all=aboard(f), out, left; n=Math.max(0,Math.min(all,Math.round(n))); if(!n) return [0,0,0,0];
  out=f.c.map(function(x){ return Math.floor(x*n/all); }); left=n-out.reduce(function(a,b){ return a+b; },0);
  for(var i=0;left>0;i=(i+1)%4) if(out[i]<f.c[i]){ out[i]++; left--; }
  f.c=f.c.map(function(x,i){ return x-out[i]; }); return out;
}
function put(f,L){ f.c=f.c.map(function(x,i){ return x+(L[i]||0); }); }
function list(L){ var w=GOODS.map(function(g,i){ return L[i]?String(L[i]).replace(/\B(?=(\d{3})+$)/g,',')+' '+g:''; }).filter(Boolean); return w.length>1?w.slice(0,-1).join(', ')+' and '+w[w.length-1]:w[0]||'nothing'; }

/* ── the harbour ── */
function price(n){ return n<2?0:R.shipCost*Math.pow(R.shipUp,n-2); }     // ship number n: the first is free, the second costs 200, then the price triples each time, and there is no limit
function cost(from,k){ var c=0; for(var i=1;i<=k;i++) c+=price(from+i); return c; }
function port(S,pid){ return PORTS[S.P[pid].port]; }
function inPort(S,pid){ var h=port(S,pid); return fleetsOf(S,pid).filter(function(f){ return f.q===h.q&&f.r===h.r; })[0]||null; }
function join_sea(S,pid,o){                                // a player signs on: a name, a colour, a captain and a harbour of their own
  if(S.P[pid]) return 'You are already on the roll.'; var used={}, free, i; for(var k in S.P) used[S.P[k].port]=1;
  free=PORTS.map(function(p,i){ return i; }).filter(function(i){ return !used[i]; }); if(!free.length) return 'Every harbour is full.';
  i=free[Math.floor(rnd(S)*free.length)]; S.P[pid]={n:String(o.n).slice(0,40),c:String(o.c||'#1f86c4').slice(0,24),cap:String(o.cap||'').slice(0,40),g:'',port:i,built:0,used:{}}; return [];
}
function build(S,pid,k,from,receipt){                      // ships already paid for in timber. `from` guards against paying twice from two screens
  var P=S.P[pid]; if(!P) return 'Choose a captain first.'; if(P.built!==from) return 'Your shipyard has changed. Look again.'; if(!(k>=1)||k!==Math.floor(k)) return 'Build at least one ship.';
  var f=inPort(S,pid), E=[]; if(!f&&fleetsOf(S,pid).length>=R.fleets) return 'You already have '+R.fleets+' fleets at sea.';
  P.built+=k; P.rc=receipt||'';
  if(f){ f.ships+=k; f.hull+=k*R.hull; f.crew+=k*R.crew; f.food=R.food; tell(S,E,{t:'grow',id:f.id,n:f.ships,text:s(k,'new ship')+' joined '+f.name.toLowerCase()+' in harbour.'},[pid]); }
  else { f=fleet(S,pid,port(S,pid),k); f.left=speed(S,f); S.fleets.push(f); tell(S,E,{t:'new',id:f.id,text:f.name+' is ready in harbour with '+s(k,'ship')+'.'},[pid]); }
  return E;
}
function load(S,pid,id,L,receipt){                         // goods already taken from the kingdom's stores, put aboard a fleet in its harbour
  var f=own(S,pid,id), P=S.P[pid], E=[], n; if(!f) return 'That fleet is gone.'; if(inPort(S,pid)!==f) return 'You can only load ships in your own harbour.';
  L=GOODS.map(function(g,i){ return Math.floor((L||[])[i])||0; }); if(L.some(function(x){ return x<0; })) return 'You can only load goods, not take them off.'; n=L.reduce(function(a,b){ return a+b; },0);
  if(!n) return 'Choose something to load.'; if(n>room(f)) return 'There is only room for '+list([room(f),0,0,0]).split(' ')[0]+' more.'; put(f,L); P.lc=receipt||''; tell(S,E,{t:'note',text:f.name+' loaded '+list(L)+'.'},[pid]); return E;
}
function reveal(S,pid,g){                                  // the captain's real advantage, written in by the steward and by nothing else
  var P=S.P[pid], E=[]; if(!P||P.g||GIFTS.indexOf(g)<0) return 'Nothing to reveal.'; P.g=g; var F=fleetsOf(S,pid);
  if(g==='wind') F.forEach(function(f){ f.left+=R.windMove-R.move; });
  if(g==='fleet'){ var f=F[0]; if(f){ f.ships++; f.free=1; f.hull+=R.hull; f.crew+=R.crew; } else { f=fleet(S,pid,port(S,pid),1); f.free=1; f.left=R.move; S.fleets.push(f); } }
  tell(S,E,{t:'gift',text:'Your captain has shown you what they can do.'},[pid]); return E;
}

/* ── harm ── */
function harm(S,f,d,E){                                    // timbers lost; a ship goes down for every R.hull of them
  var was=f.ships, saved=gift(S,f.own)==='rescue', pid=f.own; f.hull=Math.max(0,f.hull-d); f.ships=Math.ceil(f.hull/R.hull); var lost=was-f.ships, out={sunk:lost,n:f.ships,c:[0,0,0,0]};
  if(!lost) return out;
  var share=lost/was, drowned=saved?0:Math.round(f.crew*share); out.c=take(f,aboard(f)*share);
  f.crew-=drowned; if(f.ships&&f.crew<1) f.crew=1; f.sick=Math.min(f.sick,f.crew); if(f.free>f.ships) f.free=0;
  if(!f.ships){
    S.fleets.splice(S.fleets.indexOf(f),1); var near=fleetsOf(S,pid).sort(function(a,b){ return dist(a,f)-dist(b,f); })[0];
    if(saved&&near){ near.crew+=f.crew; near.sick+=f.sick; tell(S,E,{t:'note',text:'Everyone from '+f.name.toLowerCase()+' was pulled out of the water by '+near.name.toLowerCase()+'.'},[pid]); }
    else if(!near){ var b=fleet(S,pid,saved?f:port(S,pid),1); b.fired=1; if(saved){ b.crew=Math.max(1,f.crew); b.sick=f.sick; } S.fleets.push(b);
      tell(S,E,{t:'new',id:b.id,text:saved?'Everyone aboard was saved and sails on in one patched ship.':'All your ships are lost. One last ship is ready in your harbour, so you are still in the voyage.'},[pid]); }
  }
  return out;
}
function broadside(S,f,e,E){                               // a fleet fires every gun it can man, once a tick
  var n=gunsOf(f), p=aim(S,f), hits=0, beast=!!e.kind, i; for(i=0;i<n;i++) if(rnd(S)<p) hits++; f.fired=1;
  var ev={t:'volley',from:f.id,to:e.id,q:e.q,r:e.r,shots:n,hits:hits,sunk:0}, me=who(S,f), x;
  if(beast){ e.hp-=hits; x=me+' fired '+s(n,'gun')+' at the '+e.kind+': '+s(hits,'hit')+'.';
    if(e.hp<=0){ S.monsters.splice(S.monsters.indexOf(e),1); ev.gone=1; x+=' It is beaten.'; if(first(S,f.own,'plunder')){ put(f,GOODS.map(function(){ return R.chest/4; })); x+=' It was sitting on a chest of '+R.chest+' goods.'; } } ev.text=x; tell(S,E,ev,ev.gone?['*']:[f.own]); return; }
  var it=who(S,e), own=e.own, o=harm(S,e,hits,E); ev.sunk=o.sunk; ev.n=o.n; if(!o.n) ev.gone=1; x=me+' fired '+s(n,'gun')+' at '+it+': '+s(hits,'hit')+(o.sunk?', '+s(o.sunk,'ship')+' sunk':'')+'.';
  if(o.sunk){ var sunk={c:o.c}, got=take(sunk,Math.min(room(f),Math.floor(aboard(sunk)/2))); put(f,got); if(aboard({c:got})) x+=' '+name(S,f.own)+' fished out '+list(got)+'.'; } ev.text=x; tell(S,E,ev,o.sunk?['*',f.own,own]:[f.own,own]);
}

/* ── what a player may do ── each returns events, or words saying why not */
function own(S,pid,id){ var f=get(S,id); return f&&f.own===pid?f:null; }
var DO={
  move:function(S,pid,f,to){
    if(S.fleets.some(function(o){ return o!==f&&o.q===to.q&&o.r===to.r; })) return 'Another fleet is there.';
    var P=f.left>0?path(f,to,f.left):null; if(!P||!P.length||P.length>f.left) return 'You do not have the moves for that today.';
    var E=[], went=[], i, m; for(i=0;i<P.length;i++){ f.q=P[i].q; f.r=P[i].r; f.left--; f.run++; went.push(P[i]); m=calm(f)?null:S.monsters.filter(function(x){ return !x.up&&!x.wait&&dist(x,f)<=1; })[0]; if(m) break; }
    E.push({t:'move',id:f.id,path:went}); if(m) rise(S,m,f,E); return E; },
  fire:function(S,pid,f,tid){ var e=get(S,tid); if(!e||targets(S,f).indexOf(e)<0) return 'You cannot fire at that now.'; var E=[]; broadside(S,f,e,E); if(!e.kind&&S.fleets.indexOf(e)>=0&&!e.fired&&S.fleets.indexOf(f)>=0&&gunsOf(e)) broadside(S,e,f,E); return E; },   // they fire back at once
  bait:function(S,pid,f,mid){ var m=get(S,mid), E=[]; if(!m||!m.up||dist(f,m)>R.range) return 'There is nothing to bait here.'; if(aboard(f)<R.bait) return 'You need '+R.bait+' goods aboard to throw over.'; var gone=take(f,R.bait); m.up=0; m.wait=R.baitTicks; tell(S,E,{t:'dive',id:m.id,text:'You threw '+list(gone)+' over. The '+m.kind+' dived after it.'},[pid]); return E; },
  ashore:function(S,pid,f){ if(!shoreBy(f)) return 'You need to be beside an island or the new land.'; if(f.left<R.shore) return 'Going ashore takes '+R.shore+' moves.'; var well=Math.ceil(f.sick/2), h=f.hull, E=[]; f.left-=R.shore; f.run+=R.shore; f.food=R.food+1; f.sick-=well; f.hull=Math.min(f.ships*R.hull,f.hull+R.ashoreHull); tell(S,E,{t:'ashore',id:f.id,text:f.name+' took on fresh food and water.'+(well?' '+well+' got well.':'')+(f.hull>h?' The hulls were patched.':'')},[pid]); return E; },
  split:function(S,pid,f,k,sickToo){
    k=Math.floor(k); if(!(k>=1&&k<f.ships)) return 'Both fleets need at least one ship.'; if(fleetsOf(S,pid).length>=R.fleets) return 'You can have '+R.fleets+' fleets at most.';
    var spot=around(f).filter(function(p){ return sea(p.q,p.r)&&!S.fleets.some(function(o){ return o.q===p.q&&o.r===p.r; })&&!S.monsters.some(function(o){ return o.up&&o.q===p.q&&o.r===p.r; }); }).sort(function(a,b){ return (calm(b)?1:0)-(calm(a)?1:0); })[0]; if(!spot) return 'There is no open water beside this fleet.';
    var w=k/f.ships, rest=f.ships-k, hull=Math.round(f.hull*w), E=[]; hull=Math.max((k-1)*R.hull+1,Math.min(k*R.hull,hull)); hull=Math.max(f.hull-rest*R.hull,Math.min(f.hull-(rest-1)*R.hull-1,hull));
    var crew=Math.max(1,Math.min(f.crew-1,Math.round(f.crew*w))), sick=sickToo?Math.min(crew,f.sick):Math.round(f.sick*w); sick=Math.min(crew,Math.max(sick,f.sick-(f.crew-crew)));
    if(f.crew<2) return 'There are not enough people aboard for two fleets.';
    var n=fleet(S,pid,spot,k); n.hull=hull; n.crew=crew; n.sick=sick; n.food=f.food; n.c=take(f,aboard(f)*w); n.left=f.left; n.run=f.run; n.fired=f.fired; f.ships=rest; f.hull-=hull; f.crew-=crew; f.sick-=sick; if(f.free>f.ships) f.free=0; S.fleets.push(n);
    tell(S,E,{t:'new',id:n.id,from:f.id,n:f.ships,text:n.name+' sails on its own with '+s(k,'ship')+'.'},[pid]); return E; },
  join:function(S,pid,f,oid){ var o=own(S,pid,oid), E=[]; if(!o||joinable(S,f).indexOf(o)<0) return 'The fleets must be side by side.'; f.food=Math.floor((f.food*f.crew+o.food*o.crew)/Math.max(1,f.crew+o.crew)); ['ships','free','hull','crew','sick'].forEach(function(k){ f[k]+=o[k]; }); put(f,o.c); f.left=Math.min(f.left,o.left); f.run=Math.max(f.run,o.run); f.fired=f.fired||o.fired; S.fleets.splice(S.fleets.indexOf(o),1); tell(S,E,{t:'join',id:f.id,gone:o.id,n:f.ships,text:o.name+' joined '+f.name.toLowerCase()+'.'},[pid]); return E; },
  passage:function(S,pid,f){ if(!first(S,pid,'passage')) return 'You have no hidden passage to take.'; f.left+=R.passage; var E=[]; tell(S,E,{t:'note',text:'A short cut opens: '+f.name.toLowerCase()+' can sail '+R.passage+' more squares now.'},[pid]); return E; }
};
function joinable(S,f){ return fleetsOf(S,f.own).filter(function(o){ return o!==f&&dist(o,f)<=1; }); }
function act(S,pid,what,args){
  if(what==='join_sea') return join_sea(S,pid,args[0]); if(what==='build') return build(S,pid,args[0],args[1],args[2]); if(what==='load') return load(S,pid,args[0],args[1],args[2]);
  if(!DO[what]) return 'That is not an order.'; var f=own(S,pid,args[0]); if(!f) return 'That fleet is gone.'; if(S.now<R.start) return 'The ships leave on January 1 at 1 in the afternoon, Eastern time.';
  return DO[what].apply(null,[S,pid,f].concat(args.slice(1)));
}
function rise(S,m,f,E){
  if(first(S,f.own,'dread')){ S.monsters.splice(S.monsters.indexOf(m),1); tell(S,E,{t:'flee',id:m.id,kind:m.kind,q:m.q,r:m.r,text:'A '+m.kind+' rose, heard your captain’s name and fled.'},[f.own]); return; }
  m.up=1; m.hp=Math.max(m.hp,R.monsterHp+Math.max(0,f.ships-f.free-R.tough)); tell(S,E,{t:'rise',id:m.id,q:m.q,r:m.r,text:'A '+m.kind+' rises beside '+who(S,f)+'!'},[f.own]);
}

/* ── the tick, every four hours ── crews defend themselves, monsters hunt, storms blow, sickness spreads, then the guns are loaded; at dawn every fleet gets its day's moves */
function tick(S){
  var E=[];
  S.fleets.slice().forEach(function(f){ if(S.fleets.indexOf(f)<0||f.fired) return; var m=targets(S,f).filter(function(t){ return t.kind&&dist(t,f)<=1; })[0]; if(m) broadside(S,f,m,E); });   // nobody at the helm: the crew still fires at a beast beside them
  S.monsters.slice().forEach(function(m){
    if(m.wait>0){ m.wait--; m.up=0; return; }
    var prey=S.fleets.filter(function(f){ return !calm(f)&&dist(f,m)<=R.lure+f.ships-f.free; }).sort(function(a,b){ return dist(a,m)-dist(b,m)||(a.id<b.id?-1:1); })[0];   // the bigger the fleet, the further off it is noticed
    if(!prey){ m.up=0; if(rnd(S)<0.4){ var w=around(m).filter(function(p){ return cell(p.q,p.r)===0&&col(p)>13&&col(p)<COLS-15; }); if(w.length){ w=w[Math.floor(rnd(S)*w.length)]; m.q=w.q; m.r=w.r; E.push({t:'move',id:m.id,path:[w]}); } } return; }
    if(dist(prey,m)>1){ var P=path(m,prey,0,true); if(!P) return; P=P.slice(0,Math.min(R.monsterMove,P.length-1)); if(P.length){ m.q=P[P.length-1].q; m.r=P[P.length-1].r; E.push({t:'move',id:m.id,path:P}); } if(dist(prey,m)<=1&&!m.up) rise(S,m,prey,E); return; }   // it rises one tick, and bites the next
    if(!m.up){ rise(S,m,prey,E); return; }
    var n=who(S,prey), pid=prey.own, o=harm(S,prey,R.bite+Math.floor((prey.ships-prey.free)/R.biteMore),E), ev={t:'bite',id:m.id,to:prey.id,q:prey.q,r:prey.r,n:o.n,sunk:o.sunk,text:'The '+m.kind+' tore into '+n+(o.sunk?', pulled '+s(o.sunk,'ship')+' under and dived':'')+'.'}; if(!o.n) ev.gone=1; if(o.sunk) m.wait=R.sated; tell(S,E,ev,[pid]);   // a ship fills it for a day
  });
  S.storms.forEach(function(st){ var w=around(st).filter(function(p){ return cell(p.q,p.r)===0&&col(p)>10&&col(p)<COLS-13; }); if(w.length){ var g=w[Math.floor(rnd(S)*w.length)]; st.q=g.q; st.r=g.r; }
    S.fleets.slice().forEach(function(f){ if(S.fleets.indexOf(f)<0||calm(f)||dist(f,st)>1) return; var pid=f.own, n=who(S,f), o=harm(S,f,1+chance(S,f.ships/3),E), ev={t:'gale',id:f.id,q:f.q,r:f.r,n:o.n,sunk:o.sunk,text:'A storm battered '+n+(o.sunk?' and sank '+s(o.sunk,'ship'):'')+'.'}; if(!o.n) ev.gone=1; tell(S,E,ev,[pid]); }); });
  S.fleets.forEach(function(f){
    var rest=!f.run&&calm(f)&&landBy(f);                    // at anchor by the shore a crew has fresh food and gets well: being away for a day costs nothing there
    if(rest) f.food=R.food; else if(f.food>0) f.food--; if(gift(S,f.own)==='clean'){ f.sick=0; return; }
    var well=f.crew-f.sick, ill=0, dead=0, mend=0, why='';
    if(rest){ f.sick-=Math.min(f.sick,1+chance(S,f.sick*R.mend*1.5)); return; }
    if(!f.food){ ill=1+chance(S,well*R.scurvy); why=' with scurvy, for want of fresh food'; }
    else if(f.sick) ill=chance(S,well*R.spread); else if(rnd(S)<R.fever){ ill=Math.max(2,Math.round(well*R.feverShare)); why=' with fever'; }
    if(f.sick){ dead=chance(S,f.sick*R.death); if(f.food) mend=chance(S,f.sick*R.mend); }
    ill=Math.min(ill,well); dead=Math.max(0,Math.min(dead,f.sick,f.crew-1)); mend=Math.min(mend,f.sick-dead); f.sick+=ill-dead-mend; f.crew-=dead;
    if(ill||dead) tell(S,E,{t:'sick',id:f.id,ill:ill,dead:dead,text:(ill?f.name+': '+ill+' fell sick'+why:f.name+': nobody new fell sick')+(dead?', '+dead+' died':'')+'.'},[f.own]);
  });
  S.tick++; var dawn=S.tick%R.day===0; if(dawn) while(S.monsters.length<R.monsters) spawn(S,S.next);
  S.fleets.forEach(function(f){ if(dawn) f.left=speed(S,f); f.fired=0; f.run=0; }); if(dawn) E.push({t:'dawn',text:'A new day: every fleet has its moves back.'});
  return E;
}
function due(now){ return Math.max(0,Math.floor((now-R.start)/R.tickMs)); }
function sync(S,now){ var E=[], n=due(now); S.now=now; while(S.tick<n) E=E.concat(tick(S)); return E; }       // bring the sea up to this moment
return {R:R,COLS:COLS,ROWS:ROWS,G:G,AX:AX,PORTS:PORTS,GIFTS:GIFTS,h2:h2,idx:idx,cell:cell,sea:sea,isNew:isNew,isHome:isHome,dist:dist,at:at,around:around,path:path,reach:reach,create:create,fix:fix,get:get,fleetsOf:fleetsOf,gift:gift,speed:speed,sight:sight,sees:sees,gunsOf:gunsOf,GOODS:GOODS,aboard:aboard,room:room,list:list,calm:calm,shoreBy:shoreBy,landBy:landBy,targets:targets,joinable:joinable,name:name,price:price,cost:cost,port:port,inPort:inPort,act:act,reveal:reveal,tick:tick,due:due,sync:sync};
})();
if(typeof module!=='undefined') module.exports=Voyage;
