// Supabase login + cloud saves. Falls back to browser-only (localStorage) when not configured.
(function(){
var C={on:false,uid:null},sb=null,tm=null,pend=null;
try{if(window.SUPABASE_URL&&window.SUPABASE_ANON_KEY&&window.supabase){sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);C.on=true}}catch(e){console.warn('Supabase init failed',e)}
C.load=function(){return sb.from('saves').select('packs,col').maybeSingle().then(function(r){if(r.error){console.warn(r.error.message);return null}return r.data?{packs:r.data.packs||0,col:r.data.col||{}}:null})};
function flush(){if(!pend||!C.uid)return;var d=pend;pend=null;
  sb.from('saves').upsert({user_id:C.uid,packs:d.packs,col:d.col,updated_at:new Date().toISOString()}).then(function(r){if(r.error)console.warn('Cloud save failed:',r.error.message)})}
C.save=function(d){if(!C.on||!C.uid)return;pend=d;clearTimeout(tm);tm=setTimeout(flush,700)};
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',function(){if(document.hidden)flush()});
C.form=function(mode,em,pw,pw2,er){
  if(pw.length<6){er.textContent='Use a password with at least 6 characters.';return}
  if(mode==='register'&&pw!==pw2){er.textContent='The two passwords do not match.';return}
  er.textContent='Please wait...';
  var p=mode==='register'?sb.auth.signUp({email:em,password:pw}):sb.auth.signInWithPassword({email:em,password:pw});
  p.then(function(r){
    if(r.error){er.textContent=r.error.message;return}
    if(!r.data.session){er.textContent='Check your email to confirm your account, then log in.';return}
    C.uid=r.data.session.user.id;
    return C.load().then(function(d){App.cloudData=d;er.textContent='';App.login(em)})
  }).catch(function(){er.textContent='Could not reach the server. Try again.'})};
C.restore=function(){return sb.auth.getSession().then(function(r){var s=r.data&&r.data.session;if(!s)return null;C.uid=s.user.id;
  return C.load().then(function(d){return{email:s.user.email,data:d}})}).catch(function(){return null})};
C.oauth=function(p){sb.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+location.pathname}})};
C.out=function(){flush();return sb.auth.signOut().catch(function(){})};
window.Cloud=C;
})();
