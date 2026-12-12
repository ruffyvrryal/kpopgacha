// KPOP PACKS: rewards interface (daily reward popup, completion celebration, shard messages, account sheet panel).
// Uses the rules in rewards.js. All popups live in #shell (never inside the pack opener or the photobook).
(function(){
'use strict';
var R=window.Rewards,shell=document.getElementById('shell');
if(!R||!shell||!window.App)return;
var $=function(i){return document.getElementById(i)};
var qs=function(s,r){return(r||document).querySelector(s)};
var qsa=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pk(n){return n+' pack'+(n===1?'':'s')}
function vis(e){return !!e&&!e.hidden&&e.getClientRects().length>0}

/* ---------- toast ---------- */
var toastEl=null,toastT=0;
function toast(html){
  if(!toastEl){toastEl=document.createElement('div');toastEl.id='rwtoast';toastEl.setAttribute('role','status');shell.appendChild(toastEl)}
  toastEl.innerHTML=html;toastEl.classList.remove('on');void toastEl.offsetWidth;toastEl.classList.add('on');
  clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('on')},4200)}

/* ---------- modal + queue ---------- */
var ov=null,chain=Promise.resolve(),back=null;
function build(){
  if(ov)return ov;
  ov=document.createElement('div');ov.id='rwov';ov.className='rwv';
  ov.innerHTML='<div class="rwd" role="dialog" aria-modal="true" aria-labelledby="rwt"><div class="rw-ico" id="rwi" aria-hidden="true"></div><h2 id="rwt"></h2><div class="rw-body" id="rwb"></div><div class="rw-row" id="rwr"></div></div>';
  shell.appendChild(ov);
  ov.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();var x=qs('[data-esc]',ov);x&&x.click();return}
    if(e.key!=='Tab')return;
    var f=qsa('button',ov).filter(function(x){return !x.disabled&&vis(x)});if(!f.length)return;
    var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
  return ov}
function modal(o){   // o:{icon,title,body,buttons:[{label,alt,esc,run}]}; resolves when closed
  return new Promise(function(resolve){
    var el=build();back=document.activeElement;
    $('rwi').textContent=o.icon||'\u2605';$('rwt').textContent=o.title;$('rwb').innerHTML=o.body||'';
    var row=$('rwr');row.innerHTML='';
    el.className='rwv show'+(o.cls?' '+o.cls:'');
    function close(){el.classList.remove('show');if(back&&back.focus&&document.body.contains(back)&&vis(back)){try{back.focus()}catch(e){}}resolve()}
    (o.buttons||[{label:'OK',esc:true}]).forEach(function(b,i){
      var x=document.createElement('button');x.type='button';x.textContent=b.label;if(b.alt)x.className='alt';if(b.esc)x.setAttribute('data-esc','');
      x.onclick=function(){if(b.run){var keep=b.run({close:close,set:function(t,bd,ic){if(t)$('rwt').textContent=t;if(bd!=null)$('rwb').innerHTML=bd;if(ic)$('rwi').textContent=ic},row:row,btn:x});if(keep===true)return}close()};
      row.appendChild(x);if(i===0)setTimeout(function(){x.focus()},30)})})}
function enqueue(fn){chain=chain.then(function(){return fn()}).catch(function(){});return chain}

/* ---------- daily reward ---------- */
function dayRow(day){
  var h='<ol class="rw-days" aria-label="7-day streak">';
  for(var i=1;i<=7;i++)h+='<li class="'+(i<day?'done':(i===day?'now':''))+'"><b>'+i+'</b><small>+'+R.DAILY[i-1]+'</small></li>';
  return h+'</ol>'}
function dailyModal(){
  var s=R.dailyStatus();if(!s.available)return Promise.resolve();
  var note=s.broken?'<p class="rw-note">You missed a day, so your streak started over. Welcome back!</p>':'';
  return modal({icon:'\uD83C\uDF81',title:'Daily reward',cls:'rw-daily',
    body:'<p class="rw-sub">Day '+s.day+' of 7'+(s.streak>1?' \u00B7 '+s.streak+'-day streak':'')+'</p>'+dayRow(s.day)+'<p class="rw-big">+'+pk(s.reward)+'</p>'+(s.day===7?'<p class="rw-note">Day 7 is the big one!</p>':'<p class="rw-note">Day 7 pays '+pk(R.DAILY[6])+'. Come back every day.</p>')+note,
    buttons:[
      {label:'Claim '+pk(s.reward),run:function(c){
        var got=R.claimDaily();if(!got){return}
        c.set('Claimed!','<p class="rw-big">+'+pk(got.reward)+'</p><p class="rw-sub">You now have '+pk(App.packs)+' ready.</p>','\u2713');
        qsa('button',$('rwr')).forEach(function(b){b.disabled=true});
        refresh();setTimeout(c.close,1300);return true}},
      {label:'Later',alt:true,esc:true}]})}
function updateDot(){var av=$('av');if(av)av.classList.toggle('has-gift',R.dailyStatus().available)}

/* ---------- completion celebration ---------- */
function celebrate(events){
  if(!events||!events.length)return Promise.resolve();
  var total=events.reduce(function(a,e){return a+e.packs},0),big=events.some(function(e){return e.type!=='idol'});
  var li=events.map(function(e){
    var t=e.type==='idol'?'Idol complete: <b>'+esc(e.name)+'</b> <small>'+esc(e.group)+'</small>':(e.type==='group'?'Group complete: <b>'+esc(e.name)+'</b>':'<b>The whole album is complete!</b>');
    return'<li>'+t+'<em>+'+pk(e.packs)+'</em></li>'}).join('');
  return modal({icon:big?'\uD83C\uDFC6':'\u2605',title:events.length===1?(events[0].type==='idol'?'Idol complete!':events[0].type==='group'?'Group complete!':'Album complete!'):'Collections complete!',cls:'rw-complete',
    body:'<ul class="rw-list">'+li+'</ul><p class="rw-big">+'+pk(total)+' added</p><p class="rw-sub">You now have '+pk(App.packs)+' ready.</p>',
    buttons:[{label:'Awesome!',esc:true}]})}

/* called by the pack opener once a pack is fully shown */
R.afterPack=function(info){
  info=info||{};
  if(info.shard&&info.shard.packs>0){
    R.emit('shardpack',{packs:info.shard.packs});
    toast('\u2728 Shards complete: <b>+'+pk(info.shard.packs)+'</b> added')}
  if(info.events&&info.events.length)enqueue(function(){return celebrate(info.events)});
  updateDot();markChips()};

/* ---------- account sheet panel ---------- */
var panel=null;
function ensurePanel(){
  if(panel&&document.body.contains(panel))return panel;
  var anchor=qs('#pfov .pfsfx')||qs('#pfov .pfstats');if(!anchor)return null;    // sits under the sound switch, which stays near the top
  panel=document.createElement('div');panel.className='pfrw';anchor.parentNode.insertBefore(panel,anchor.nextSibling);return panel}
function refresh(){
  var p=ensurePanel();updateDot();if(!p)return;
  var s=R.status(),d=s.daily,pct=Math.min(100,Math.round(s.shards/s.perPack*100)),h='';
  h+='<div class="rw-card"><div class="rw-card-t"><b>Daily reward</b>'+(d.available?'<span class="rw-pill">Ready</span>':'')+'</div>';
  if(d.available)h+='<p>Day '+d.day+' of 7: <b>+'+pk(d.reward)+'</b></p><button type="button" class="rw-claim">Claim now</button>';
  else h+='<p>Claimed today. Streak: <b>'+d.streak+' day'+(d.streak===1?'':'s')+'</b>. Come back tomorrow for '+pk(d.reward===undefined?1:R.DAILY[(d.day%7)])+'.</p>';
  h+='</div>';
  h+='<div class="rw-card"><div class="rw-card-t"><b>Shards</b><span>'+s.shards+' / '+s.perPack+'</span></div><div class="rw-bar" role="progressbar" aria-label="Shards toward a free pack" aria-valuemin="0" aria-valuemax="'+s.perPack+'" aria-valuenow="'+s.shards+'"><i style="width:'+pct+'%"></i></div>'
    +'<p>Duplicate cards are discarded for shards: common '+R.SHARD_VALUE.common+', rare '+R.SHARD_VALUE.rare+', legendary '+R.SHARD_VALUE.legendary+'. Every '+s.perPack+' shards make a free pack.</p></div>';
  h+='<div class="rw-card"><div class="rw-card-t"><b>Collection rewards</b></div><p>Idols complete <b>'+s.idolsDone+' / '+s.idolsTotal+'</b> \u00B7 Groups complete <b>'+s.groupsDone+' / '+s.groupsTotal+'</b></p>'
    +'<p class="rw-small">Finish all of an idol\u2019s cards: +'+pk(R.IDOL_PACKS)+'. Finish a whole group: +'+pk(R.GROUP_PACKS)+'. Whole album: +'+pk(R.ALBUM_PACKS)+'.</p></div>';
  p.innerHTML=h;
  var cl=qs('.rw-claim',p);if(cl)cl.onclick=function(){var got=R.claimDaily();if(got){toast('\uD83C\uDF81 Daily reward: <b>+'+pk(got.reward)+'</b>');refresh()}};
  // stars + idol counts in the album progress list
  var ix=R.index();
  qsa('#pfg li').forEach(function(li,i){
    var g=(App.GRP||[])[i];if(!g)return;
    var nm=li.firstChild,done=R.groupDone(g),idl=ix.groups[g]||[],dn=idl.filter(R.idolDone).length;
    if(nm&&!/\u2605/.test(nm.textContent)&&done)nm.textContent=nm.textContent+' \u2605';
    var ct=li.children[1];if(ct&&!/idols/.test(ct.textContent))ct.textContent=ct.textContent+' \u00B7 '+dn+'/'+idl.length+' idols'})}
(function watchSheet(){
  var sheet=$('pfov');if(!sheet||!window.MutationObserver)return;
  new MutationObserver(function(){if(sheet.classList.contains('show'))refresh()}).observe(sheet,{attributes:true,attributeFilter:['class']})})();

/* ---------- photobook: a star on the chip of every completed group (purely visual, no text change) ---------- */
function markChips(){qsa('#gt button').forEach(function(b){var g=b.textContent.trim();if(R.groupDone(g))b.setAttribute('data-done','');else b.removeAttribute('data-done')})}
(function watchBook(){
  var gt=$('gt'),pb=$('photobook');if(!gt||!window.MutationObserver)return;
  new MutationObserver(markChips).observe(gt,{childList:true});
  if(pb)new MutationObserver(function(){if(!pb.hidden)markChips()}).observe(pb,{attributes:true,attributeFilter:['hidden']});
  markChips()})();

/* ---------- when the player is in: daily popup + catch-up completion check ---------- */
var greeted=false;
function greet(){
  if(greeted||shell.hidden)return;greeted=true;updateDot();
  var skipDaily=false;try{skipDaily=localStorage.getItem('kpop:nodaily')==='1'}catch(e){}
  setTimeout(function(){
    if(!skipDaily&&R.dailyStatus().available)enqueue(dailyModal);
    var ev=R.checkComplete();if(ev.length)enqueue(function(){return celebrate(ev)});   // rewards for idols you had already finished
    markChips()},900)}
new MutationObserver(function(){if(!shell.hidden)greet();else greeted=false}).observe(shell,{attributes:true,attributeFilter:['hidden']});
greet();
document.addEventListener('kpop:reward',function(e){var t=e.detail&&e.detail.type;if(t==='daily'||t==='complete')updateDot()});
window.RewardsUI={toast:toast,daily:function(){return enqueue(dailyModal)},celebrate:function(ev){return enqueue(function(){return celebrate(ev)})},refresh:refresh};
})();
