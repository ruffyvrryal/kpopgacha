// KPOP PACKS: three extra minigames (Who's That Idol?, Who's Older?, Name Scramble).
// Same rules as the Trivia Quiz: 5 rounds, get 4 right to win 1 pack. They plug into the existing minigames
// (hub tiles, Back button, result dialog, pack reward) through window.GamesCore. Nothing else is touched.
(function(){
'use strict';
var GC=window.GamesCore,hub=document.getElementById('hub');
if(!GC||!hub||!window.App)return;
var $=function(i){return document.getElementById(i)};
var ROUNDS=5,NEED=4,ids=(window.__gxIds=[]),games={};
function emit(ok){try{document.dispatchEvent(new CustomEvent('kpop:answer',{detail:{ok:ok}}))}catch(e){}}

/* idols = one entry per member, from the card list */
function idols(){
  var m={};App.LIST.forEach(function(c){var k=c.g+'|'+c.m;if(!m[k])m[k]={g:c.g,m:c.m,cards:[]};m[k].cards.push(c)});
  return Object.keys(m).map(function(k){return m[k]})}
function sameGroupNames(idol,all,n){
  var pool=all.filter(function(x){return x.g===idol.g&&x.m!==idol.m}),out=GC.sh(pool).slice(0,n);
  if(out.length<n){var rest=GC.sh(all.filter(function(x){return x.g!==idol.g&&x.m!==idol.m&&out.indexOf(x)<0}));out=out.concat(rest.slice(0,n-out.length))}
  return out}

/* ---------------- the shared engine ---------------- */
function make(cfg){
  var sec=document.createElement('section');sec.id=cfg.id;sec.hidden=true;
  sec.innerHTML='<button class="alt gback" type="button">Back</button><h2>'+cfg.title+'</h2><p class="sub gx-qn" aria-live="polite"></p>'
    +'<ol class="mg-dots" aria-hidden="true"><li></li><li></li><li></li><li></li><li></li></ol>'
    +'<div class="mg-timer"><div class="bar"><div class="gx-bf"></div></div><span class="mg-time" aria-hidden="true"></span></div>'
    +'<div class="gx-stage"></div><div class="q gx-q"></div><div class="ops gx-ops"></div>';
  var anchor=$('sp').nextSibling;$('sp').parentNode.insertBefore(sec,anchor);
  ids.push(cfg.id);
  var qn=sec.querySelector('.gx-qn'),bf=sec.querySelector('.gx-bf'),bar=sec.querySelector('.bar'),tm=sec.querySelector('.mg-time'),
      stage=sec.querySelector('.gx-stage'),q=sec.querySelector('.gx-q'),ops=sec.querySelector('.gx-ops'),dots=sec.querySelectorAll('.mg-dots li');
  var st=null,iv=null;
  function stopT(){clearInterval(iv);iv=null}
  function live(tok){return st&&st.tok===tok&&!sec.hidden}
  function setDots(){[].forEach.call(dots,function(d,i){d.className=st.res[i]||(i===st.i?'now':'')})}
  function start(){
    GC.cur(cfg.id);GC.show(cfg.id);stopT();
    st={tok:{},i:0,score:0,res:[],rounds:null,locked:true};var tok=st.tok;
    qn.textContent='Getting ready...';q.textContent='';ops.innerHTML='';stage.innerHTML='<p class="gx-msg">'+(cfg.loading||'')+'</p>';bf.style.width='100%';bar.classList.remove('low');tm.textContent='';
    [].forEach.call(dots,function(d){d.className=''});
    cfg.prep(function(rounds,err){
      if(!live(tok))return;
      if(!rounds){qn.textContent='';stage.innerHTML='<p class="gx-msg">'+err+'</p>';return}
      st.rounds=rounds;ask()})}
  function ask(){
    var tok=st.tok,r=st.rounds[st.i];st.locked=false;
    qn.textContent='Round '+(st.i+1)+' of '+ROUNDS+' \u00B7 Score '+st.score;setDots();
    cfg.render(stage,r);q.textContent=r.q;ops.innerHTML='';
    r.opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.className='op';b.textContent=o.label;b.dataset.v=o.v;b.onclick=function(){pick(b)};ops.appendChild(b)});
    st.t0=Date.now();var lim=cfg.time*1000;
    stopT();iv=setInterval(function(){
      if(!live(tok)){stopT();return}
      var left=Math.max(0,lim-(Date.now()-st.t0)),f=left/lim;
      bf.style.width=(f*100)+'%';tm.textContent=Math.ceil(left/1000)+'s';bar.classList.toggle('low',left<=5000);
      if(cfg.tick)cfg.tick(stage,f);
      if(left<=0){stopT();pick(null)}},100);
    bf.style.width='100%';tm.textContent=cfg.time+'s'}
  function pick(b){
    if(!st||st.locked)return;st.locked=true;stopT();
    var r=st.rounds[st.i],ok=!!b&&b.dataset.v===r.a;
    [].forEach.call(ops.children,function(x){if(x.dataset.v===r.a)x.classList.add('ok');else if(x===b)x.classList.add('no')});
    if(ok)st.score++;st.res[st.i]=ok?'hit':'miss';emit(ok?true:(b?false:'timeout'));setDots();
    if(cfg.reveal)cfg.reveal(stage,r,ok);
    var tok=st.tok;
    setTimeout(function(){
      if(!live(tok))return;
      st.i++;
      if(st.i<ROUNDS){ask();return}
      var win=st.score>=NEED;
      GC.end(win,win?'You win!':'Not this time',st.score+' of '+ROUNDS+' correct.'+(win?'':' You need '+NEED+' to win.'))},cfg.after||1200)}
  sec.querySelector('.gback').onclick=function(){stopT();st=null;GC.show('hub')};
  new MutationObserver(function(){if(sec.hidden){stopT();st=null}}).observe(sec,{attributes:true,attributeFilter:['hidden']});
  // the hub tile
  var t=document.createElement('button');t.className='tile';t.id=cfg.btn;t.type='button';
  t.innerHTML='<i class="ti">'+cfg.icon+'</i><div><b>'+cfg.title.replace(/&/g,'&amp;')+'</b><span>'+cfg.desc+'</span></div><em>Play &rarr;</em>';
  var subs=hub.querySelectorAll('.sub');hub.insertBefore(t,subs[subs.length-1]);t.onclick=start;
  games[cfg.id]=start;return start}

/* ---------------- 1. Who's That Idol? (blurred photo that slowly clears) ---------------- */
make({id:'gs',btn:'b4',title:"Who's That Idol?",time:12,after:1500,loading:'Finding photos...',
  desc:'A blurred photo slowly clears up. Name the idol before time runs out. 4 of 5 wins a pack.',
  icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="9" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4" /><path d="M3 4.5h3M3 8h2" opacity=".6"/></svg>',
  prep:function(done){
    var all=idols(),pick=GC.sh(all).filter(function(i){return i.cards[0].img}).slice(0,22),found=[],left=pick.length,fin=false;
    function finish(){if(fin)return;fin=true;
      found.sort(function(a,b){return a.ord-b.ord});
      if(found.length<ROUNDS){done(null,"Card photos aren't available right now, so this game can't start yet.");return}
      done(found.slice(0,ROUNDS).map(function(f){
        var names=sameGroupNames(f.idol,all,3).map(function(x){return x.m}).concat([f.idol.m]);
        return{q:'Which idol is this?',a:f.idol.m,src:f.src,opts:GC.sh(names).map(function(n){return{v:n,label:n}})}}))}
    if(!pick.length){finish();return}
    pick.forEach(function(idol,ord){
      var c=idol.cards[Math.floor(Math.random()*idol.cards.length)],im=new Image(),to=setTimeout(function(){im.onload=im.onerror=null;next(false)},4000);
      function next(ok){clearTimeout(to);if(ok)found.push({idol:idol,src:c.img,ord:ord});if(--left===0||found.length>=ROUNDS+4)finish()}
      im.onload=function(){next(true)};im.onerror=function(){next(false)};im.src=c.img})},
  render:function(stage,r){stage.innerHTML='<div class="gx-photo"><img alt="Blurred photo of an idol" src="'+r.src+'"></div>';stage.firstChild.firstChild.style.filter='blur(24px)'},
  tick:function(stage,f){var im=stage.querySelector('img');if(im)im.style.filter='blur('+(3+21*f).toFixed(1)+'px)'},
  reveal:function(stage){var im=stage.querySelector('img');if(im){im.style.transition='filter .35s';im.style.filter='blur(0)'}}
});

/* ---------------- 2. Who's Older? (verified birth dates only) ---------------- */
// Every date below was checked against several published profiles. Idols whose sources disagreed (e.g. Liz, Lia) are left out on purpose.
var BDAY={
 'BLACKPINK|Jisoo':'1995-01-03','BLACKPINK|Jennie':'1996-01-16','BLACKPINK|Rosé':'1997-02-11','BLACKPINK|Lisa':'1997-03-27',
 'aespa|Karina':'2000-04-11','aespa|Giselle':'2000-10-30','aespa|Winter':'2001-01-01',
 'IVE|Gaeul':'2002-09-24','IVE|Yujin':'2003-09-01','IVE|Rei':'2004-02-03','IVE|Wonyoung':'2004-08-31','IVE|Leeseo':'2007-02-21',
 'ITZY|Yeji':'2000-05-26','ITZY|Ryujin':'2001-04-17','ITZY|Yuna':'2003-12-09',
 'LE SSERAFIM|Sakura':'1998-03-19','LE SSERAFIM|Chaewon':'2000-08-01','LE SSERAFIM|Yunjin':'2001-10-08','LE SSERAFIM|Kazuha':'2003-08-09','LE SSERAFIM|Eunchae':'2006-11-10',
 'NewJeans|Minji':'2004-05-07','NewJeans|Hanni':'2004-10-06','NewJeans|Haerin':'2006-05-15','NewJeans|Hyein':'2008-04-21',
 'ILLIT|Yunah':'2004-01-15','ILLIT|Minju':'2004-05-11','ILLIT|Iroha':'2008-02-04'};
window.__BDAY=BDAY;
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function fmt(d){var p=d.split('-');return MON[+p[1]-1]+' '+(+p[2])+', '+p[0]}
make({id:'gw',btn:'b5',title:"Who's Older?",time:8,after:1700,
  desc:'Two idols, one question: who was born first? 8 seconds a round. 4 of 5 wins a pack.',
  icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  prep:function(done){
    var keys=Object.keys(BDAY).filter(function(k){var p=k.split('|');return App.BY&&App.LIST.some(function(c){return c.g===p[0]&&c.m===p[1]})}),pairs=[],tries=0,seen={};
    while(pairs.length<ROUNDS&&tries++<400){
      var a=GC.rnd(keys),b=GC.rnd(keys);if(a===b||BDAY[a]===BDAY[b])continue;
      var key=[a,b].sort().join('~');if(seen[key])continue;seen[key]=1;pairs.push([a,b])}
    if(pairs.length<ROUNDS){done(null,'Not enough idols to play yet.');return}
    done(pairs.map(function(p){
      var older=BDAY[p[0]]<BDAY[p[1]]?p[0]:p[1];
      function L(k){var x=k.split('|');return x[1]+' \u00B7 '+x[0]}
      return{q:'Who is older?',a:older,pair:p,opts:GC.sh(p).map(function(k){return{v:k,label:L(k)}})}}))},
  render:function(stage,r){stage.innerHTML='<div class="gx-versus"><span>'+r.pair[0].split('|')[1]+'</span><i>vs</i><span>'+r.pair[1].split('|')[1]+'</span></div>'},
  reveal:function(stage,r){
    var s=r.pair.slice().sort(function(a,b){return BDAY[a]<BDAY[b]?-1:1});
    stage.innerHTML='<div class="gx-versus gx-ans"><span>'+s[0].split('|')[1]+'<small>'+fmt(BDAY[s[0]])+'</small></span><i>older</i><span>'+s[1].split('|')[1]+'<small>'+fmt(BDAY[s[1]])+'</small></span></div>'}
});

/* ---------------- 3. Name Scramble ---------------- */
function scramble(w){
  var a=Array.from(w);if(a.length<2)return w;
  for(var t=0;t<30;t++){a=GC.sh(a);if(a.join('')!==w)break}
  return a.join('')}
function sig(w){return Array.from(w.toLowerCase()).sort().join('')}
make({id:'gn',btn:'b6',title:'Name Scramble',time:20,after:1300,
  desc:'The letters of an idol\u2019s name are mixed up. Unscramble it. 4 of 5 wins a pack.',
  icon:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h4l8 10h4M4 17h4l2.4-3M13.6 10 16 7h4"/><path d="m18 5 2 2-2 2m0 6 2 2-2 2"/></svg>',
  prep:function(done){
    var all=idols().filter(function(i){return Array.from(i.m).length>=4}),pool=GC.sh(all).slice(0,ROUNDS);
    if(pool.length<ROUNDS){done(null,'Not enough idols to play yet.');return}
    done(pool.map(function(idol){
      var len=Array.from(idol.m).length,s=sig(idol.m),
          dec=GC.sh(all.filter(function(x){return x.m!==idol.m&&sig(x.m)!==s&&Math.abs(Array.from(x.m).length-len)<=1})),names=[],seen={};
      dec.forEach(function(x){if(names.length<3&&!seen[x.m]){seen[x.m]=1;names.push(x.m)}});
      if(names.length<3)GC.sh(all).forEach(function(x){if(names.length<3&&x.m!==idol.m&&sig(x.m)!==s&&!seen[x.m]){seen[x.m]=1;names.push(x.m)}});
      return{q:'Which name is hidden in these letters?',a:idol.m,letters:scramble(idol.m.toUpperCase()),group:idol.g,opts:GC.sh(names.concat([idol.m])).map(function(n){return{v:n,label:n}})}}))},
  render:function(stage,r){
    stage.innerHTML='<div class="gx-letters" aria-label="Scrambled letters: '+Array.from(r.letters).join(' ')+'">'+Array.from(r.letters).map(function(c){return'<b>'+c+'</b>'}).join('')+'</div><p class="gx-hint">Hint: a member of <b>'+r.group+'</b></p>'}
});

/* replaying from the result dialog ("Play again") */
window.GamesX={replay:function(cur){if(games[cur])games[cur]()}};
})();
