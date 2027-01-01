/* ═══ the language button ═══════════════════════════════════════════════════
   Shows Marchland in Italian on the device where the button was pressed (localStorage marchland.lang = 'it').
   The game itself stays written in English: this file watches the page and swaps each piece of text for the line in
   lang/it.js, as it appears. Anything without a line there simply stays in English, so a new feature can never break.
   To translate a new text, add "English => Italiano" to lang/it.js and raise V below.
   What players write (chat, letters, names) is never changed; in the chat a "Traduci" link opens Google Translate. */
(function(){
"use strict";
var V=2, KEY='marchland.lang', here=(document.currentScript||{}).src||'', BASE=here.replace(/[^\/]*$/,'');
var on=false, want=false; try{ want=localStorage.getItem(KEY)==='it'; }catch(e){}
var DICT=null, TPL=[], memo=new Map(), texts=new WeakMap(), attrs=new WeakMap(), ATTR=['title','aria-label','placeholder','alt'];
var SKIP='script,style,textarea,[translate=no],.msg .txt,.letter-txt,#invite,#myname';

/* ── words ── */
function norm(s){ return s.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u2026/g,'...').replace(/\u2212/g,'-').replace(/[\ufe0e\ufe0f]/g,'').replace(/\s+/g,' ').trim(); }
function rx(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
function load(src){
  DICT=new Map(); TPL=[]; memo.clear();
  src.split('\n').forEach(function(l){ var i=l.indexOf(' => '); if(i<1||l.charAt(0)==='#') return; var en=norm(l.slice(0,i)), it=l.slice(i+4).trim();
    if(!/\{n?\}/.test(en)){ DICT.set(en,it); return; }
    var lit=en.split(/\{n?\}/), kinds=en.match(/\{n?\}/g), r='^'+rx(lit[0]);
    kinds.forEach(function(k,j){ r+=(k==='{n}'?'([\\d.,:½]+)':'(.{1,70}?)')+rx(lit[j+1]); });
    TPL.push({r:new RegExp(r+'$'),it:it,k:lit.slice().sort(function(a,b){ return b.length-a.length; })[0],w:lit.join('').length+kinds.filter(function(k){ return k==='{n}'; }).length}); });
  TPL.sort(function(a,b){ return b.w-a.w; });
}
/* {} in the Italian takes the pieces in order, {2} takes the second one */
function fill(it,a){ var i=0; return it.replace(/\{(\d?)\}/g,function(m,d){ var v=a[d?d-1:i++]; return v===undefined?'':v; }).replace(/\b(di|da|a) (la|il) (?=[a-z])/g,function(m,p,l){ return {di:{la:'della ',il:'del '},da:{la:'dalla ',il:'dal '},a:{la:'alla ',il:'al '}}[p][l]; }); }
function word(s){ var t=tr(s); return t===null?s:t; }
function list(s,cut,join){ var p=s.split(cut); if(p.length<2) return null; var o=p.map(tr); return o.indexOf(null)<0?o.join(join):null; }
function lost(q){ if(window.__trMiss) window.__trMiss.add(q); return q; }
function look(s){                                         // -> Italian, or null when there is no line for it
  var i, m, t, x;
  if(!/[A-Za-z]/.test(s)) return s;
  if(DICT.has(s)) return DICT.get(s);
  if(m=/^([+\-]?[\d.,:½]+%?)((?: h| min)?)$/.exec(s)) return s;
  if(m=/^(\d+) (h|min)((?: \d+ min)?)$/.exec(s)) return s;
  if(m=/^([+\-]?[\d.,½]+%?) (.+)$/.exec(s)){ if((t=DICT.get(m[2]))!==undefined) return m[1]+' '+t; }
  for(i=0;i<TPL.length;i++){ x=TPL[i]; if(x.k&&s.indexOf(x.k)<0) continue; m=x.r.exec(s); if(!m) continue; m=m.slice(1); if(m.some(function(v){ return /[.!?] \S/.test(v); })) continue; return fill(x.it,m.map(word)); }
  var p=s.split(/(?<=[.!?][")]?) (?=\S)/); if(p.length>1){ var hit=0, o=p.map(function(q){ var y=tr(q); if(y===null) return lost(q); hit++; return y; }); if(hit) return o.join(' '); }
  if(s.indexOf(' · ')>0){ var h2=0, o2=s.split(' · ').map(function(q){ var y=tr(q); if(y===null) return lost(q); h2++; return y; }); if(h2) return o2.join(' · '); }
  if(m=/^([^A-Za-z0-9{+\-]+)(.+)$/.exec(s)){ t=tr(m[2]); if(t!==null) return m[1]+t; }
  if(m=/^(.+?)([^A-Za-z0-9%]+)$/.exec(s)){ t=tr(m[1]); if(t!==null) return t+m[2]; }
  if((i=s.indexOf(': '))>0&&(t=tr(s.slice(0,i)))!==null&&(x=tr(s.slice(i+2)))!==null) return t+': '+x;
  if((t=list(s,/, (?:and )?/,', '))!==null) return t;
  if((t=list(s,/ and /,' e '))!==null) return t;
  if(m=/^([+\-]?[\d.,½]+%?) (.+)$/.exec(s)){ t=tr(m[2]); if(t!==null) return m[1]+' '+t; }
  return null;
}
var deep=0;
function tr(s){ var k=norm(s); if(memo.has(k)) return memo.get(k); if(deep>7) return null; deep++; var t; try{ t=look(k); }finally{ deep--; } if(memo.size>6000) memo.clear(); if(!deep||t!==null) memo.set(k,t); return t; }
function say(s){                                          // a whole piece of text, its outer spaces kept
  if(!s||!/[A-Za-z]{2}/.test(s)) return null; var k=norm(s); if(!k) return null; var t=tr(k);
  if(t===null){ if(window.__trMiss) window.__trMiss.add(k); return null; } if(t===k) return null;
  return /^\s*/.exec(s)[0]+t+/\s*$/.exec(s)[0];
}

/* ── the page ── */
function text(n){ var r=texts.get(n), v=n.nodeValue; if(r&&r.it===v) return; var t=say(v); if(t===null){ if(r) texts.delete(n); return; } texts.set(n,{en:v,it:t}); n.nodeValue=t; }
function attr(el){ for(var i=0;i<ATTR.length;i++){ var a=ATTR[i], v=el.getAttribute(a); if(!v) continue; var r=attrs.get(el); if(r&&r[a]&&r[a].it===v) continue; var t=say(v); if(t===null) continue; if(!r) attrs.set(el,r={}); r[a]={en:v,it:t}; el.setAttribute(a,t); } }
function walk(n){
  if(n.nodeType===3){ if(n.parentElement&&!n.parentElement.closest(SKIP)) text(n); return; }
  if(n.nodeType!==1||n.closest(SKIP)) return;
  attr(n); chat(n);
  for(var w=document.createTreeWalker(n,5,{acceptNode:function(q){ return q.nodeType===1&&q.matches(SKIP)?2:1; }}), q; q=w.nextNode(); ) q.nodeType===3?text(q):attr(q);
}
function undo(n){ for(var w=document.createTreeWalker(n,5), q, r, a; q=w.nextNode(); ) if(q.nodeType===3){ r=texts.get(q); if(r&&r.it===q.nodeValue) q.nodeValue=r.en; } else if(r=attrs.get(q)) for(a in r) if(q.getAttribute(a)===r[a].it) q.setAttribute(a,r[a].en); }
/* players' own words: a link that opens them in Google Translate, only when it is tapped */
function chat(n){ if(!n.querySelectorAll) return; n.querySelectorAll('.msg .txt').forEach(function(x){ if(x.nextSibling&&x.nextSibling.className==='tr-go') return; var a=document.createElement('a'); a.className='tr-go'; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent='Traduci'; a.href='https://translate.google.com/?sl=auto&tl=it&op=translate&text='+encodeURIComponent(x.textContent); x.parentNode.insertBefore(a,x.nextSibling); }); }
var eye=new MutationObserver(function(L){ L.forEach(function(m){ if(m.type==='childList') m.addedNodes.forEach(walk); else if(m.type==='characterData') walk(m.target); else if(!m.target.closest(SKIP)) attr(m.target); }); });
/* the few words painted on the maps */
var C=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype, ink={};
function paint(go){ if(!C) return; ['fillText','strokeText','measureText'].forEach(function(f){ if(go){ ink[f]=C[f]; C[f]=function(s){ var t=typeof s==='string'?tr(s):null; if(t!==null) arguments[0]=t; return ink[f].apply(this,arguments); }; } else if(ink[f]) C[f]=ink[f]; }); }
/* the browser's own question boxes */
var ask={}; function boxes(go){ ['alert','confirm','prompt'].forEach(function(f){ if(go){ ask[f]=window[f]; window[f]=function(s){ arguments[0]=say(String(s))||s; return ask[f].apply(window,arguments); }; } else if(ask[f]) window[f]=ask[f]; }); }

function start(){ if(on||!DICT) return; on=true; document.documentElement.lang='it'; var t=say(document.title); if(t){ start.en=document.title; document.title=t; }
  walk(document.body); eye.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR}); paint(true); boxes(true); faces(); }
function stop(){ if(!on) return; on=false; eye.disconnect(); document.documentElement.lang='en'; if(start.en) document.title=start.en; undo(document.body); document.querySelectorAll('.tr-go').forEach(function(a){ a.remove(); }); paint(false); boxes(false); faces(); }
function fetchWords(then){ if(DICT) return then(); window.LANG_IT=function(src){ load(src); }; var s=document.createElement('script'); s.src=BASE+'it.js?v='+V; s.onload=function(){ if(DICT) then(); }; s.onerror=function(){ want=false; faces(); }; document.head.appendChild(s); }
function set(it){ want=it; try{ localStorage.setItem(KEY,it?'it':'en'); }catch(e){} if(it) fetchWords(function(){ if(want) start(); }); else stop(); }

/* ── the button ── */
var made=[];
function faces(){ made.forEach(function(b){ var it=on, w=b.getAttribute('data-lang-short')?'':(it?' English':' Italiano'); b.innerHTML='<span aria-hidden="true">'+(it?'&#127468;&#127463;':'&#127470;&#127481;')+'</span>'+w; var l=it?'Switch to English':'Passa all\u2019italiano'; b.setAttribute('aria-label',l); b.title=l; b.lang=it?'en':'it'; }); }
function button(cls,short){ var b=document.createElement('button'); b.type='button'; b.className='lang-btn'+(cls?' '+cls:''); b.setAttribute('translate','no'); if(short) b.setAttribute('data-lang-short','1'); b.addEventListener('click',function(e){ e.stopPropagation(); set(!on); }); made.push(b); return b; }
function place(){
  var css=document.createElement('style'); css.textContent='.tr-go{ display:inline-block; font-size:12px; padding:4px 0; color:inherit; opacity:.75; } .lang-link{ font:inherit; font-weight:600; color:inherit; background:none; border:0; padding:6px 4px; cursor:pointer; text-decoration:underline; text-underline-offset:3px; } .lang-hero{ position:absolute; z-index:2; top:14px; right:max(20px,calc(50% - 580px)); min-height:44px; padding:8px 15px; border:0; border-radius:4px; font-weight:600; background:rgba(11,26,36,.72); color:#fff3da; } @media (max-width:640px){ .side .lang-btn{ position:fixed; right:10px; top:180px; padding:8px 11px; } }'; document.head.appendChild(css);
  var q=function(s){ return document.querySelector(s); }, x;
  if(x=q('.wrap > .sub')){ x.appendChild(document.createTextNode(' \u00b7 ')); x.appendChild(button('lang-link')); }
  if(x=q('#dev-switch')) x.parentNode.insertBefore(button(),x);
  if(x=q('#guidebtn')) x.parentNode.insertBefore(button('',true),x);
  if(x=q('.side')) x.insertBefore(button(),x.firstChild);                 // the sea
  if(x=q('.hero .back')) x.parentNode.insertBefore(button('lang-hero'),x.nextSibling);   // the captains' roll
  faces(); if(want) fetchWords(start);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',place); else place();
window.MARCH_LANG={set:set,tr:function(s){ return DICT&&say(s)||s; }};
})();
