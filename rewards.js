// KPOP PACKS: reward rules (duplicate shards, completion rewards, daily streak). Logic only, no UI.
// Everything is stored inside the player's existing save (App.col.__meta), so it is saved in the browser
// AND synced to Supabase with no database change. Edit the numbers below to rebalance.
(function(){
'use strict';
var R=window.Rewards={
  /* ---- tuning ---- */
  SHARD_VALUE:{common:5,rare:10,legendary:20},   // shards for each DISCARDED duplicate card
  SHARDS_PER_PACK:50,                            // this many shards = 1 free pack (converted automatically)
  IDOL_PACKS:1,                                  // packs for completing all of one idol's cards
  GROUP_PACKS:3,                                 // packs for completing every idol of a group
  ALBUM_PACKS:10,                                // packs for completing the whole album
  DAILY:[1,1,1,1,1,1,3],                         // packs for streak day 1..7 (then the cycle repeats)

  /* ---- helpers ---- */
  p2:function(n){return(n<10?'0':'')+n},
  today:function(){var d=new Date();return d.getFullYear()+'-'+R.p2(d.getMonth()+1)+'-'+R.p2(d.getDate())},   // the player's local date
  dayDiff:function(a,b){var x=a.split('-'),y=b.split('-');return Math.round((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/864e5)},
  emit:function(type,detail){try{document.dispatchEvent(new CustomEvent('kpop:reward',{detail:Object.assign({type:type},detail||{})}))}catch(e){}},
  meta:function(){
    var c=App.col;if(!c.__meta||typeof c.__meta!=='object')c.__meta={};var m=c.__meta;
    if(typeof m.shards!=='number'||m.shards<0)m.shards=0;
    if(!m.done||typeof m.done!=='object')m.done={};
    if(!m.daily||typeof m.daily!=='object')m.daily={last:'',streak:0};
    return m},

  /* ---- 1. duplicate shards ---- */
  shardValue:function(id){var c=App.BY[id];return(c&&R.SHARD_VALUE[c.r])||R.SHARD_VALUE.common},
  addShards:function(n){
    n=Math.max(0,Math.floor(n)||0);var m=R.meta();m.shards+=n;
    var k=Math.floor(m.shards/R.SHARDS_PER_PACK);m.shards-=k*R.SHARDS_PER_PACK;
    if(k)App.packs+=k;App.save();App.render();
    if(n)R.emit('shards',{added:n,packs:k,shards:m.shards});
    return{added:n,packs:k,shards:m.shards}},

  /* ---- 2. completion rewards ---- */
  index:function(){
    if(R._ix&&R._ix.n===App.LIST.length)return R._ix;
    var idols={},groups={};
    App.LIST.forEach(function(c){var k=c.g+'|'+c.m;(idols[k]=idols[k]||{g:c.g,m:c.m,ids:[]}).ids.push(c.id);var a=(groups[c.g]=groups[c.g]||[]);if(a.indexOf(k)<0)a.push(k)});
    return(R._ix={n:App.LIST.length,idols:idols,groups:groups})},
  owns:function(id){return id!=='__meta'&&!!App.col[id]},
  idolDone:function(k){var ix=R.index(),d=ix.idols[k];return !!d&&d.ids.length>0&&d.ids.every(R.owns)},
  groupDone:function(g){var ix=R.index(),a=ix.groups[g];return !!a&&a.length>0&&a.every(R.idolDone)},
  checkComplete:function(){
    var ix=R.index(),m=R.meta(),ev=[],add=0;
    Object.keys(ix.idols).forEach(function(k){
      if(!m.done['i:'+k]&&R.idolDone(k)){m.done['i:'+k]=1;ev.push({type:'idol',name:ix.idols[k].m,group:ix.idols[k].g,packs:R.IDOL_PACKS});add+=R.IDOL_PACKS}});
    Object.keys(ix.groups).forEach(function(g){
      if(!m.done['g:'+g]&&R.groupDone(g)){m.done['g:'+g]=1;ev.push({type:'group',name:g,packs:R.GROUP_PACKS});add+=R.GROUP_PACKS}});
    if(!m.done.album&&Object.keys(ix.groups).length&&Object.keys(ix.groups).every(R.groupDone)){m.done.album=1;ev.push({type:'album',name:'the whole album',packs:R.ALBUM_PACKS});add+=R.ALBUM_PACKS}
    if(ev.length){App.packs+=add;App.save();App.render();R.emit('complete',{events:ev})}
    return ev},

  /* ---- 3. daily reward + streak ---- */
  dailyStatus:function(){
    var d=R.meta().daily,t=R.today(),last=d.last||'',streak,broken=false;
    if(last&&last>=t){var cd=((Math.max(1,d.streak)-1)%7)+1;return{available:false,claimedToday:last===t,streak:d.streak,day:cd,reward:R.DAILY[cd-1]}}   // already claimed (or the clock went backwards)
    if(!last)streak=1;else if(R.dayDiff(last,t)===1)streak=d.streak+1;else{streak=1;broken=d.streak>1}
    var day=((streak-1)%7)+1;
    return{available:true,streak:streak,day:day,reward:R.DAILY[day-1],broken:broken}},
  claimDaily:function(){
    var s=R.dailyStatus();if(!s.available)return null;
    var d=R.meta().daily;d.last=R.today();d.streak=s.streak;
    App.packs+=s.reward;App.save();App.render();R.emit('daily',s);return s},

  /* ---- summary for the account sheet ---- */
  status:function(){
    var ix=R.index(),ik=Object.keys(ix.idols),gk=Object.keys(ix.groups),m=R.meta();
    return{shards:m.shards,perPack:R.SHARDS_PER_PACK,idolsDone:ik.filter(R.idolDone).length,idolsTotal:ik.length,
      groupsDone:gk.filter(R.groupDone).length,groupsTotal:gk.length,daily:R.dailyStatus()}}
};
})();
