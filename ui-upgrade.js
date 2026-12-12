// KPOP PACKS: scoped UI/UX upgrade (login, shell, minigames, account sheet).
// Presentation + accessibility only. It never changes game rules, rewards, auth,
// saving, cards, packs or the photobook: it observes the existing DOM and reads App state.
// It also never calls Math.random, so it cannot shift any seeded/random draw.
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var qs=function(s,r){return(r||document).querySelector(s)};
var qsa=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function watch(node,opts,fn){if(!node||!window.MutationObserver)return null;var mo=new MutationObserver(fn);mo.observe(node,opts);return mo}
function vis(e){return !!e&&!e.hidden&&e.getClientRects().length>0}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function plural(n,w){return n+' '+w+(n===1?'':'s')}

/* focus trap + Escape for a dialog; returns {open,close} helpers */
function trap(container,onEsc){
  container.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onEsc&&onEsc();return}
    if(e.key!=='Tab')return;
    var f=qsa('button,[href],input,[tabindex]:not([tabindex="-1"])',container).filter(function(x){return!x.disabled&&vis(x)});
    if(!f.length)return;
    var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  });
}

/* =====================================================================
   1. LOGIN / REGISTER
   ===================================================================== */
(function auth(){
  var tl=$('tl'),tr2=$('tr2'),ae=$('ae'),ap=$('ap'),ap2=$('ap2'),asb=$('asb'),aerr=$('aerr'),fld2=$('fld2'),aph=$('aph'),apt=$('apt'),note=$('anote');
  if(!tl||!tr2||!asb||!aerr)return;
  var loadTimer=null,selfEdit=false;

  /* account tabs: aria + arrow keys */
  function isLogin(){return tl.classList.contains('on')}
  function syncMode(){
    var login=isLogin();
    tl.setAttribute('aria-selected',login?'true':'false');tr2.setAttribute('aria-selected',login?'false':'true');
    tl.tabIndex=login?0:-1;tr2.tabIndex=login?-1:0;
    if(fld2)fld2.hidden=ap2.hidden;
    if(aph)aph.hidden=login;
    ap.placeholder=login?'Your password':'6+ characters';
    clearInvalid();
  }
  watch(tl,{attributes:true,attributeFilter:['class']},syncMode);
  watch(ap2,{attributes:true,attributeFilter:['hidden']},function(){if(fld2)fld2.hidden=ap2.hidden});
  [tl,tr2].forEach(function(t){t.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var o=t===tl?tr2:tl;o.click();o.focus()}})});

  /* show / hide password (both password fields) */
  if(apt)apt.addEventListener('click',function(){
    var show=ap.type==='password';
    ap.type=show?'text':'password';ap2.type=show?'text':'password';
    apt.textContent=show?'Hide':'Show';apt.setAttribute('aria-pressed',show?'true':'false');apt.setAttribute('aria-label',show?'Hide password':'Show password');
  });

  /* field-level validation feedback driven by the existing messages */
  function fieldFor(t){
    if(/valid email|email already|no account with that email|user already registered|email/i.test(t)&&!/confirm your account/i.test(t))return ae;
    if(/do not match/i.test(t))return ap2;
    if(/password|characters|credentials/i.test(t))return ap;
    return null;
  }
  function clearInvalid(){[ae,ap,ap2].forEach(function(f){f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby')})}
  function setLabel(){asb.textContent=isLogin()?'Log in':'Create account'}
  function endLoading(){clearTimeout(loadTimer);if(asb.disabled||asb.getAttribute('aria-busy')){asb.disabled=false;asb.removeAttribute('aria-busy');tl.disabled=false;tr2.disabled=false;setLabel()}}
  function onMsg(){
    if(selfEdit)return;
    var t=(aerr.textContent||'').trim();
    clearInvalid();
    if(!t){aerr.removeAttribute('data-kind');endLoading();return}
    if(/^please wait/i.test(t)){
      aerr.setAttribute('data-kind','info');
      asb.disabled=true;asb.setAttribute('aria-busy','true');tl.disabled=true;tr2.disabled=true;asb.textContent='Please wait…';
      clearTimeout(loadTimer);loadTimer=setTimeout(endLoading,15000);return;
    }
    endLoading();
    if(/confirm your account|check your email/i.test(t)){aerr.setAttribute('data-kind','info');return}
    aerr.setAttribute('data-kind','error');
    var f=fieldFor(t);
    if(f){f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby','aerr');f.focus()}
  }
  watch(aerr,{childList:true,characterData:true,subtree:true},onMsg);
  [ae,ap,ap2].forEach(function(f){f.addEventListener('input',function(){
    if(f.getAttribute('aria-invalid')==='true'&&aerr.getAttribute('data-kind')==='error'){
      selfEdit=true;aerr.textContent='';aerr.removeAttribute('data-kind');clearInvalid();selfEdit=false}
  })});

  /* honest storage note (reads the same switch the app already uses) */
  if(note)note.textContent=(window.Cloud&&window.Cloud.on)?'Your progress is saved online to your account.':'Accounts and progress are saved on this device.';
  syncMode();
})();

/* =====================================================================
   2. APP SHELL: nav semantics, avatar, new-game dialog focus handling
   ===================================================================== */
(function shell(){
  var nav=$('nav'),bar=$('bar');
  if(bar)bar.setAttribute('role','banner');
  if(nav){
    var btns=qsa('button',nav);
    var sync=function(){btns.forEach(function(b){if(b.classList.contains('on'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})};
    btns.forEach(function(b){watch(b,{attributes:true,attributeFilter:['class']},sync)});sync();
  }
  /* new-game dialog: trap focus, hand it back to whatever opened the dialog */
  var ov=$('ngov');
  if(ov){
    var outside=null,dlg=qs('.ngd',ov),p=dlg&&qs('p',dlg);
    if(p&&!p.id){p.id='ngd-desc';dlg.setAttribute('aria-describedby','ngd-desc')}
    document.addEventListener('focusin',function(e){if(!ov.contains(e.target))outside=e.target});
    if(dlg)trap(dlg,function(){var n=$('ngn');n&&n.click()});
    watch(ov,{attributes:true,attributeFilter:['class']},function(){
      if(ov.classList.contains('show'))return;
      var b=vis(outside)?outside:(vis($('av'))?$('av'):$('ng'));
      if(b&&b.focus){try{b.focus()}catch(e){}}
    });
  }
})();

/* =====================================================================
   3. ACCOUNT SHEET (real data only: App.packs, App.col, App.LIST ...)
   ===================================================================== */
(function profile(){
  var shell=$('shell'),av=$('av'),App=window.App;
  if(!shell||!av||!App)return;
  var ov=el('div','pfv');ov.id='pfov';
  ov.innerHTML='<div class="pfd" role="dialog" aria-modal="true" aria-labelledby="pft">'
   +'<div class="pfh"><div class="pfav" id="pfav" aria-hidden="true">?</div><div class="pfn"><h2 id="pft">Your account</h2><p class="pfmail" id="pfem"></p></div><button type="button" class="pfx" id="pfx" aria-label="Close account">&times;</button></div>'
   +'<div class="pfstats"><div><b id="pfp">0</b><span>Packs ready</span></div><div><b id="pfu">0</b><span>Unique cards</span></div><div><b id="pfc">0</b><span>Cards owned</span></div></div>'
   +'<h3>Album progress</h3><p class="pfr" id="pfr"></p><ul class="pfg" id="pfg"></ul>'
   +'<p class="pfs" id="pfs"></p>'
   +'<div class="pfact"><button type="button" id="pfng">New game</button><button type="button" id="pfout">Log out</button></div></div>';
  shell.appendChild(ov);
  var back=null;
  function close(){ov.classList.remove('show');av.setAttribute('aria-expanded','false');var b=back||av;back=null;if(b&&b.focus)try{b.focus()}catch(e){}}
  function fill(){
    var col=App.col||{},BY=App.BY||{},ids=Object.keys(col).filter(function(i){return BY[i]});
    var total=(App.LIST||[]).length,copies=0,rar={common:0,rare:0,legendary:0},per={};
    ids.forEach(function(i){copies+=col[i].q||0;rar[BY[i].r]=(rar[BY[i].r]||0)+1;per[BY[i].g]=(per[BY[i].g]||0)+1});
    var email=(App.user||'').toString();
    $('pfav').textContent=(email.trim().charAt(0)||'?');
    $('pfem').textContent=email;
    $('pfp').textContent=App.packs||0;
    $('pfu').textContent=ids.length+' / '+total;
    $('pfc').textContent=copies;
    $('pfr').textContent='Unique cards: '+rar.common+' common · '+rar.rare+' rare · '+rar.legendary+' legendary';
    $('pfg').innerHTML=(App.GRP||[]).map(function(g){var t=(App.TOT&&App.TOT[g])||0,o=per[g]||0,pct=t?Math.round(o/t*100):0;
      return'<li><span>'+esc(g)+'</span><span>'+o+' / '+t+'</span><span class="pb" role="progressbar" aria-label="'+esc(g)+' album progress" aria-valuemin="0" aria-valuemax="'+t+'" aria-valuenow="'+o+'"><i style="width:'+pct+'%"></i></span></li>'}).join('');
    $('pfs').textContent=(window.Cloud&&window.Cloud.on)?'Your progress is saved online to your account.':'Your progress is saved in this browser only. Clearing site data would remove it.';
  }
  function open(){
    if(ov.classList.contains('show'))return;
    back=document.activeElement;fill();ov.classList.add('show');av.setAttribute('aria-expanded','true');$('pfx').focus();
  }
  av.setAttribute('role','button');av.setAttribute('tabindex','0');av.setAttribute('aria-haspopup','dialog');av.setAttribute('aria-expanded','false');
  av.setAttribute('aria-label','Open account');
  av.addEventListener('click',open);
  av.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  $('pfx').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  trap(qs('.pfd',ov),close);
  $('pfng').addEventListener('click',function(){ov.classList.remove('show');av.setAttribute('aria-expanded','false');back=null;var ng=$('ng');if(ng)ng.click()});
  $('pfout').addEventListener('click',function(){var o=$('out');if(o)o.click()});
})();

/* =====================================================================
   4. MINIGAMES
   ===================================================================== */
(function games(){
  var g=$('games'),hub=$('hub');
  if(!g||!hub)return;

  /* hub layout flag (wider grid only on the landing page) */
  var flag=function(){g.classList.toggle('mg-hub',!hub.hidden)};
  watch(hub,{attributes:true,attributeFilter:['hidden']},flag);flag();

  /* rules shown as chips: every item restates a rule that already exists in the game */
  var RULES={
    b1:['8 pairs','20 moves max'],
    b2:['5 questions','15 s each','4 correct to win','First 4 right: bonus for 2 packs'],
    b3:['3 of 8 slices win','Spin as often as you like'],
    b4:['5 rounds','12 s each','4 correct to win'],
    b5:['5 rounds','8 s each','4 correct to win'],
    b6:['5 rounds','20 s each','4 correct to win']
  };
  var NAME={b1:'Memory Match',b2:'Trivia Quiz',b3:'Spin & Win',b4:"Who's That Idol?",b5:"Who's Older?",b6:'Name Scramble'};
  Object.keys(RULES).forEach(function(k){
    var t=$(k);if(!t)return;
    var b=qs('b',t),d=qs('div>span',t),wrap=qs('div',t);
    if(wrap&&!qs('.mg-chips',wrap)){var chips=el('span','mg-chips');chips.innerHTML=RULES[k].map(function(r){return'<span class="mg-chip">'+esc(r)+'</span>'}).join('');wrap.appendChild(chips)}
    if(d)d.id=k+'-d';
    t.setAttribute('aria-label','Play '+NAME[k]);if(d)t.setAttribute('aria-describedby',k+'-d');
  });
  var secRules={mm:RULES.b1,tr:RULES.b2,sp:[],gs:RULES.b4,gw:RULES.b5,gn:RULES.b6};   /* Spin & Win's own subtitle already states its rule */
  Object.keys(secRules).forEach(function(s){
    var sec=$(s),sub=sec&&qs('.sub',sec);if(!sub)return;
    var ul=el('ul','mg-rules');ul.setAttribute('aria-label','Rules');
    ul.innerHTML=secRules[s].map(function(r){return'<li>'+esc(r)+'</li>'}).join('')+'<li class="win">Win = 1 pack</li>';
    sub.parentNode.insertBefore(ul,sub.nextSibling);
  });

  /* ---------- Memory Match ---------- */
  (function memory(){
    var mv=$('mv'),pr=$('pr'),grid=$('grid'),stats=qs('#mm .stats');
    if(!mv||!pr||!grid||!stats)return;
    var prog=el('div','mg-prog');prog.setAttribute('aria-hidden','true');prog.innerHTML='<i></i>';
    var status=el('p','mg-status');status.id='mgst';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    stats.parentNode.insertBefore(prog,stats.nextSibling);prog.parentNode.insertBefore(status,prog.nextSibling);
    var lastM=0,lastP=0;
    function say(t,k){status.textContent=t;if(k)status.setAttribute('data-k',k);else status.removeAttribute('data-k')}
    function upd(){
      var m=+mv.textContent||0,p=+pr.textContent||0,left=20-m;
      prog.firstChild.style.width=Math.min(100,m/20*100)+'%';
      var warn=left<=4&&m>0&&p<8;prog.classList.toggle('warn',warn);stats.firstElementChild.classList.toggle('warn',warn);
      if(m===0&&p===0){say('Flip two cards to start. Find 8 pairs in 20 moves.');lastM=m;lastP=p;return}
      if(p>lastP&&p<8)say('Match! '+p+' of 8 pairs found.','ok');
      else if(p===8)say('All 8 pairs found!','ok');
      else if(m>lastM)say(left<=4&&left>0?'Not a pair. '+plural(left,'move')+' left.':'Not a pair. Try again.',left<=4?'warn':'bad');
      lastM=m;lastP=p;
    }
    watch(mv,{childList:true,characterData:true,subtree:true},upd);watch(pr,{childList:true,characterData:true,subtree:true},upd);
    /* accessible names that reflect the card state (game logic reads dataset, never these labels) */
    function labels(){
      qsa('.cd',grid).forEach(function(c,i){
        var f=qs('.fr',c),txt=f?f.textContent.trim():'',on=c.classList.contains('on'),ok=c.classList.contains('ok'),kind=c.dataset.t==='g'?'group':'idol';
        if(f){var L=txt.length;f.classList.toggle('l1',L>=9&&L<11);f.classList.toggle('l2',L>=11)}
        c.setAttribute('aria-label',on?(txt+', '+kind+(ok?', matched':'')):('Card '+(i+1)+', face down'));
        if(ok||on)c.setAttribute('aria-disabled','true');else c.removeAttribute('aria-disabled');
      });
    }
    watch(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['class']},labels);labels();upd();
  })();

  /* ---------- Trivia Quiz ---------- */
  (function trivia(){
    var qn=$('qn'),bf=$('bf'),bar=bf&&bf.parentNode;
    if(!qn||!bf||!bar)return;
    qn.setAttribute('aria-live','polite');
    var dots=el('ol','mg-dots');dots.setAttribute('aria-hidden','true');
    for(var i=0;i<5;i++)dots.appendChild(el('li'));
    qn.parentNode.insertBefore(dots,qn.nextSibling);
    var tw=el('div','mg-timer'),tm=el('span','mg-time');tm.id='mgtime';tm.setAttribute('aria-hidden','true');tm.textContent='15s';
    bar.parentNode.insertBefore(tw,bar);tw.appendChild(bar);tw.appendChild(tm);
    var prevScore=0,prevQ=1,res=[];
    function dotsUpd(){
      var m=/Question\s+(\d+)\s+of\s+5\D+Score\s+(\d+)/i.exec(qn.textContent||'');if(!m)return;
      var q=+m[1],s=+m[2];
      if(q===1){res=[];prevScore=0}
      else if(q>prevQ){res[prevQ-1]=s>prevScore?'hit':'miss'}
      prevQ=q;prevScore=s;
      qsa('li',dots).forEach(function(li,idx){li.className=idx===q-1?'now':(res[idx]||'')});
    }
    watch(qn,{childList:true,characterData:true,subtree:true},dotsUpd);dotsUpd();
    function timeUpd(){var w=parseFloat(bf.style.width);if(isNaN(w))w=100;var s=Math.max(0,Math.ceil(w*0.15-1e-6));tm.textContent=s+'s';bar.classList.toggle('low',s<=5)}
    watch(bf,{attributes:true,attributeFilter:['style']},timeUpd);timeUpd();
  })();

  /* ---------- Spin & Win ---------- */
  (function spin(){
    var sp=$('spin');if(!sp)return;
    var sync=function(){sp.textContent=sp.disabled?'Spinning…':'Spin';if(sp.disabled)sp.setAttribute('aria-busy','true');else sp.removeAttribute('aria-busy')};
    watch(sp,{attributes:true,attributeFilter:['disabled']},sync);sync();
  })();

  /* ---------- bonus-question popup (4 in a row) ---------- */
  (function bonusDlg(){
    var bov=$('bov'),res=bov&&qs('.res',bov);if(!bov||!res)return;
    var ico=el('div','res-ico');ico.setAttribute('aria-hidden','true');ico.textContent='\u2605';
    res.classList.add('is-win','is-bonus');res.insertBefore(ico,res.firstChild);
    trap(res,function(){var n=$('bno');n&&n.click()});    // Esc = cash out: the pack is already won, so it is the safe choice
    watch(bov,{attributes:true,attributeFilter:['class']},function(){if(bov.classList.contains('show')){res.classList.remove('go');void res.offsetWidth;res.classList.add('go')}else res.classList.remove('go')});
  })();

  /* ---------- result dialog ---------- */
  (function result(){
    var ov=$('ov'),res=ov&&qs('.res',ov);
    if(!ov||!res)return;
    res.setAttribute('aria-modal','true');res.setAttribute('aria-labelledby','rt');res.setAttribute('aria-describedby','rp');
    var ico=el('div','res-ico');ico.setAttribute('aria-hidden','true');
    var packs=el('p','res-packs');packs.id='rpk';
    var conf=el('div','res-conf');conf.setAttribute('aria-hidden','true');
    var C=['#ff8bd0','#ffe9a8','#a855f7','#5be3a0','#d8b4fe'],h='';for(var i=0;i<14;i++)h+='<i style="--i:'+i+';--c:'+C[i%5]+'"></i>';conf.innerHTML=h;
    res.insertBefore(ico,res.firstChild);res.insertBefore(conf,res.firstChild);
    var rp=$('rp');rp.parentNode.insertBefore(packs,rp.nextSibling);
    function shown(){
      var win=!$('ro').hidden;
      res.classList.toggle('is-win',win);res.classList.toggle('is-lose',!win);
      ico.textContent=win?'\u2605':'\u21BB';
      var n=(window.App&&window.App.packs)||0;
      packs.hidden=!win;packs.textContent=win?('You now have '+plural(n,'pack')+' ready.'):'';
      res.classList.remove('go');void res.offsetWidth;if(win)res.classList.add('go');
    }
    function hidden(){
      res.classList.remove('go');
      var h=$('hub'),t=null;if(h&&!h.hidden)t=qs('.tile',h);
      if(t){try{t.focus()}catch(e){}}
    }
    watch(ov,{attributes:true,attributeFilter:['class']},function(){if(ov.classList.contains('show'))shown();else hidden()});
    trap(res,function(){var b=$('rb');b&&b.click()});
  })();
})();
})();
