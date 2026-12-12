// KPOP PACKS: sound, vibration and the legendary reveal moment.
// Added from OUTSIDE the pack opener: it only watches the opener's DOM and wraps Pack3D.tear / navigator.vibrate.
// Nothing in the opener, cards or photobook code was edited. Sounds are synthesized here (no audio files).
// Sound + vibration are OFF until the player turns them on (speaker button in the top bar, or the account sheet).
// The legendary visual moment always plays; only its sound and vibration follow the toggle. No Math.random is used.
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var qs=function(s,r){return(r||document).querySelector(s)};
var qsa=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var KEY='kpop:sfx',on=false;
try{on=localStorage.getItem(KEY)==='1'}catch(e){}
var hadChoice=false;try{hadChoice=localStorage.getItem(KEY)!==null}catch(e){}

/* ---------- vibration (gated by the toggle, including the opener's own legendary buzz) ---------- */
var rawVib=(navigator.vibrate&&navigator.vibrate.bind(navigator))||null;
if(rawVib){navigator.vibrate=function(p){return on?rawVib(p):false}}
function buzz(p){if(on&&rawVib){try{rawVib(p)}catch(e){}}}

/* ---------- synth helpers (work on a live or an Offline AudioContext so they can be tested) ---------- */
function nbuf(c){
  if(c._nb)return c._nb;
  var n=(c.sampleRate*1.2)|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),s=48271,i;
  for(i=0;i<n;i++){s=(s*16807)%2147483647;d[i]=s/1073741823-1}   // deterministic noise
  return(c._nb=b)}
function nz(c,out,t,dur,o){
  var s=c.createBufferSource();s.buffer=nbuf(c);s.loop=true;
  var f=c.createBiquadFilter();f.type=o.type||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f0,t);
  if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+dur);
  var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.vol,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.05)}
function tone(c,out,t,f,dur,o){
  o=o||{};var os=c.createOscillator();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
  if(o.f1)os.frequency.exponentialRampToValueAtTime(o.f1,t+dur);
  var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.vol||.2,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  os.connect(g);g.connect(out);os.start(t);os.stop(t+dur+.05)}

var S={
  /* paper pack tearing: rasp sweep + crackle + low thump */
  tear:function(c,o,t){
    nz(c,o,t,.5,{type:'bandpass',f0:2800,f1:650,q:.9,vol:.5,a:.03});
    [.03,.09,.15,.21,.28,.37].forEach(function(d,i){nz(c,o,t+d,.025,{type:'highpass',f0:2500+i*500,vol:.32,a:.004})});
    tone(c,o,t,130,.16,{f1:55,vol:.34,a:.004})},
  flip:function(c,o,t){nz(c,o,t,.1,{type:'highpass',f0:1800,f1:5200,vol:.7,a:.006});tone(c,o,t,720,.08,{type:'triangle',f1:380,vol:.3})},
  swipe:function(c,o,t){nz(c,o,t,.22,{type:'bandpass',f0:500,f1:2300,q:.8,vol:.6,a:.05})},
  common:function(c,o,t){tone(c,o,t,523,.22,{vol:.24});tone(c,o,t+.07,784,.2,{vol:.16})},
  rare:function(c,o,t){[659,880,1319].forEach(function(f,i){tone(c,o,t+i*.07,f,.5,{type:'triangle',vol:.14})});nz(c,o,t,.25,{type:'highpass',f0:6000,vol:.05,a:.02})},
  /* legendary: rising swell, bell arpeggio, shimmer, final chord (about 2 s) */
  legend:function(c,o,t){
    var sw=c.createOscillator();sw.type='sawtooth';sw.frequency.setValueAtTime(110,t);sw.frequency.exponentialRampToValueAtTime(330,t+.8);
    var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(2200,t+.8);
    var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1,t+.7);g.gain.exponentialRampToValueAtTime(.0001,t+1);
    sw.connect(lp);lp.connect(g);g.connect(o);sw.start(t);sw.stop(t+1.05);
    [1047,1319,1568,2093,2637].forEach(function(f,i){var tt=t+.18+i*.085;tone(c,o,tt,f,1.3,{type:'triangle',vol:.16,a:.006});tone(c,o,tt,f*2,.7,{vol:.05,a:.004})});
    nz(c,o,t+.2,1,{type:'highpass',f0:5000,f1:9000,vol:.06,a:.2,q:.7});
    [523,659,784,1047].forEach(function(f){tone(c,o,t+.62,f,1.8,{vol:.075,a:.03})})},
  thup:function(c,o,t){tone(c,o,t,190,.1,{f1:90,vol:.5,a:.004});nz(c,o,t,.05,{type:'lowpass',f0:900,vol:.25,a:.004})},
  saved:function(c,o,t){tone(c,o,t,784,.3,{type:'triangle',vol:.13});tone(c,o,t+.1,1175,.45,{type:'triangle',vol:.12})},
  match:function(c,o,t){tone(c,o,t,880,.3,{vol:.22});tone(c,o,t+.06,1320,.3,{vol:.15})},
  miss:function(c,o,t){tone(c,o,t,200,.14,{type:'square',f1:150,vol:.2})},
  right:function(c,o,t){tone(c,o,t,740,.22,{vol:.15});tone(c,o,t+.09,988,.3,{vol:.13})},
  wrong:function(c,o,t){tone(c,o,t,220,.28,{type:'sawtooth',f1:130,vol:.2})},
  win:function(c,o,t){[523,659,784,1047].forEach(function(f,i){tone(c,o,t+i*.1,f,.5,{type:'triangle',vol:.15})});tone(c,o,t+.4,1319,.8,{vol:.1})},
  lose:function(c,o,t){tone(c,o,t,392,.3,{type:'triangle',vol:.13});tone(c,o,t+.18,294,.5,{type:'triangle',vol:.12})},
  tick:function(c,o,t){tone(c,o,t,1500,.03,{type:'square',vol:.14,a:.002})},
  discard:function(c,o,t){nz(c,o,t,.28,{type:'lowpass',f0:2400,f1:300,q:.7,vol:.35,a:.02});tone(c,o,t,520,.25,{type:'triangle',f1:260,vol:.14})},
  blip:function(c,o,t){tone(c,o,t,660,.1,{vol:.12});tone(c,o,t+.07,990,.14,{vol:.1})}
};

/* ---------- live audio graph: master -> compressor, plus a short echo for bells ---------- */
var ctx=null,bus=null;
function ac(){
  if(!on)return null;
  if(!ctx){
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    try{ctx=new C()}catch(e){return null}
    var comp=ctx.createDynamicsCompressor(),master=ctx.createGain();master.gain.value=.6;master.connect(comp);comp.connect(ctx.destination);
    bus=ctx.createGain();bus.connect(master);
    var dl=ctx.createDelay(.5);dl.delayTime.value=.16;var fb=ctx.createGain();fb.gain.value=.3;var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
    var wet=ctx.createGain();wet.gain.value=.28;bus.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(master);
  }
  if(ctx.state==='suspended'&&ctx.resume)ctx.resume();
  return ctx}
var lastP={};
function play(n,delay){
  var c=ac();if(!c||!S[n])return;
  if(n!=='tick'&&n!=='thup'){var now=Date.now();if(lastP[n]&&now-lastP[n]<140)return;lastP[n]=now}
  try{S[n](c,bus,c.currentTime+.01+(delay||0))}catch(e){}}
['pointerdown','keydown','touchstart'].forEach(function(ev){document.addEventListener(ev,function(){if(on)ac()},{passive:true,capture:true})});

/* ---------- toggle: speaker button in the top bar + switch in the account sheet ---------- */
var ICON_OFF='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6m0-6-5 6"/></svg>';
var ICON_ON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
var bar=$('bar'),av=$('av'),btn=null,sw=null;
if(bar&&av){
  btn=document.createElement('button');btn.type='button';btn.id='sfxb';btn.setAttribute('aria-pressed','false');btn.title='Sound & vibration';
  if(!hadChoice)btn.classList.add('pulse');
  bar.insertBefore(btn,av);
  btn.addEventListener('click',function(){setOn(!on)});
}
function paint(){
  if(btn){btn.innerHTML=on?ICON_ON:ICON_OFF;btn.setAttribute('aria-pressed',on?'true':'false');btn.setAttribute('aria-label','Sound and vibration: '+(on?'on':'off')+'. Tap to turn '+(on?'off':'on'));btn.classList.toggle('on',on)}
  if(sw){sw.setAttribute('aria-checked',on?'true':'false');sw.classList.toggle('on',on)}
}
function setOn(v){
  on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}
  if(btn)btn.classList.remove('pulse');
  paint();
  if(on){ac();play('blip');buzz(25)}   // created inside the tap, so phones allow audio afterwards
}
(function sheetRow(){
  var anchor=qs('#pfov .pfstats');if(!anchor)return;
  var row=document.createElement('div');row.className='pfsfx';
  row.innerHTML='<div class="pfsfx-t"><b id="pfsfx-l">Sound &amp; vibration</b><span>Pack tears, card flips and legendary pulls. Vibration works on most Android phones; iPhones don\u2019t allow it.</span></div><button type="button" role="switch" id="pfsfx" aria-checked="false" aria-labelledby="pfsfx-l"><i></i></button>';
  anchor.parentNode.insertBefore(row,anchor.nextSibling);
  sw=$('pfsfx');sw.addEventListener('click',function(){setOn(!on)});paint();
})();
paint();

/* ---------- pack opener: hooked from outside ---------- */
if(window.Pack3D&&typeof Pack3D.tear==='function'){
  var _tear=Pack3D.tear;
  Pack3D.tear=function(){try{play('tear');buzz([40,30,70])}catch(e){}return _tear.apply(this,arguments)};
}

/* legendary reveal overlay (lives in #shell, never inside the opener) */
var lg=null,lgTimer=0;
function build(){
  if(lg)return lg;
  lg=document.createElement('div');lg.id='lgx';lg.setAttribute('aria-hidden','true');
  var p='';for(var i=0;i<26;i++){var x=(i*37+11)%100,d=((i*53)%100)/100*0.9,s=5+(i*7)%9,u=1.6+((i*29)%10)/10;
    p+='<i style="--x:'+x+'%;--d:'+d.toFixed(2)+'s;--s:'+s+'px;--u:'+u.toFixed(1)+'s"></i>'}
  lg.innerHTML='<div class="lg-vig"></div><div class="lg-rays"></div><div class="lg-flash"></div><div class="lg-parts">'+p+'</div><div class="lg-banner"><b>LEGENDARY</b><span></span></div>';
  ($('shell')||document.body).appendChild(lg);return lg}
function currentCard(){
  var cs=qsa('#pile .card');
  for(var i=0;i<cs.length;i++){if(cs[i].style.pointerEvents!=='none')return cs[i]}
  return null}
function legendaryMoment(){
  var el=build(),card=currentCard(),name='',r;
  try{if(card&&card._id&&window.App&&App.BY&&App.BY[card._id]){var c=App.BY[card._id];name=c.m+' \u00B7 '+c.g}}catch(e){}
  r=(card||$('pile')||document.body).getBoundingClientRect();
  var cx=r.left+r.width/2,cy=r.top+r.height/2,top=Math.max(76,r.top-62);
  el.style.setProperty('--cx',cx+'px');el.style.setProperty('--cy',cy+'px');el.style.setProperty('--bt',top+'px');
  qs('.lg-banner span',el).textContent=name;
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  clearTimeout(lgTimer);lgTimer=setTimeout(function(){el.classList.remove('on')},2900);
  play('legend');buzz([60,40,120,60,60,40,60,40,220]);
}

var op=$('opener');
if(op&&window.MutationObserver){
  new MutationObserver(function(list){
    for(var k=0;k<list.length;k++){
      var m=list[k],t=m.target;
      if(m.type==='attributes'){
        if(m.attributeName==='class'&&t.classList&&t.classList.contains('flip')&&t.classList.contains('open')&&!/\bopen\b/.test(m.oldValue||'')){play('flip');buzz(14)}
        else if(m.attributeName==='style'&&t.classList&&t.classList.contains('card')&&t.style.pointerEvents==='none'&&!t._sx){t._sx=1;play('swipe');buzz(10)}
      }else if(m.type==='childList'){
        for(var j=0;j<m.addedNodes.length;j++){
          var n=m.addedNodes[j];if(n.nodeType!==1)continue;
          if(n.classList.contains('fx')){
            if(n.querySelector('.rays'))legendaryMoment();
            else if(n.querySelector('.spark')){play('rare');buzz([25,30,25])}
            else play('common');
          }else if(n.classList.contains('flyc')){play('thup')}
          else if(n.classList.contains('dupnote')){play('discard')}
        }
        if(t.id==='msg'&&/^Saved/.test(t.textContent||'')){play('saved');buzz([30,40,30])}
      }
    }
  }).observe(op,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','style']});
}

/* ---------- minigames ---------- */
var grid=$('grid');
if(grid&&window.MutationObserver){
  new MutationObserver(function(list){
    var first=[],seen=[];                                   // class a card had BEFORE this batch of changes
    list.forEach(function(m){var t=m.target;if(!t.classList||!t.classList.contains('cd'))return;if(seen.indexOf(t)<0){seen.push(t);first.push(m.oldValue||'')}});
    var gotOk=false,gotBad=false,gotOn=false;
    seen.forEach(function(t,i){
      var o=first[i],c=t.classList;
      if(c.contains('ok')&&!/\bok\b/.test(o))gotOk=true;
      else if(c.contains('bad')&&!/\bbad\b/.test(o))gotBad=true;
      else if(c.contains('on')&&!/\bon\b/.test(o))gotOn=true;
    });
    if(gotOk){play('match');buzz(20)}else if(gotBad){play('miss');buzz([10,30,10])}else if(gotOn){play('flip')}
  }).observe(grid,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class']});
}
var ops=$('ops'),opT=0,picked=false;
if(ops&&window.MutationObserver){
  ops.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.op'))picked=true},true);   // capture: runs before the game's own handler
  new MutationObserver(function(list){
    if(list.some(function(m){return m.type==='childList'})){picked=false;return}                              // a new question was drawn
    clearTimeout(opT);opT=setTimeout(function(){
      var wrong=qs('.op.no',ops),right=qs('.op.ok',ops);
      if(wrong||(right&&!picked)){play('wrong');buzz([30,40,30])}                                            // wrong answer, or time ran out
      else if(right){play('right');buzz(20)}
    },30);
  }).observe(ops,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
}
var spin=$('spin');
if(spin&&window.MutationObserver){
  new MutationObserver(function(){
    if(!spin.disabled)return;
    var N=34,i;for(i=1;i<=N;i++){play('tick',4.1*(1-Math.pow(1-i/N,1/3)))}   // ticks slow down like the wheel
  }).observe(spin,{attributes:true,attributeFilter:['disabled']});
}
var bov=$('bov');
if(bov&&window.MutationObserver){
  new MutationObserver(function(){if(bov.classList.contains('show')){play('rare');buzz([25,30,25])}}).observe(bov,{attributes:true,attributeFilter:['class']});
}
var ov=$('ov');
if(ov&&window.MutationObserver){
  new MutationObserver(function(){
    if(!ov.classList.contains('show'))return;
    var ro=$('ro');if(ro&&!ro.hidden){play('win');buzz([40,30,80])}else{play('lose');buzz(30)}
  }).observe(ov,{attributes:true,attributeFilter:['class']});
}

/* new minigames report each answer */
document.addEventListener('kpop:answer',function(e){var ok=e.detail&&e.detail.ok;if(ok===true){play('right');buzz(20)}else{play('wrong');buzz([30,40,30])}});
/* reward events: daily claim, completion, shards turned into a pack */
document.addEventListener('kpop:reward',function(e){
  var t=e.detail&&e.detail.type;
  if(t==='daily'){play('saved');buzz([30,40,30])}
  else if(t==='complete'){play('win');buzz([40,30,80])}
  else if(t==='shardpack'){play('saved');buzz(25)}
});

/* testing hook (also lets sounds be rendered offline) */
window.KpopSfx={isOn:function(){return on},set:setOn,play:play,sounds:S};
})();
