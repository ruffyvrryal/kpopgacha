// theme.js: logo bar, avatar, nav icons, minigame tiles, Spin & Win
(function(){
var $=function(i){return document.getElementById(i)};
var ico={packs:'<svg viewBox="0 0 24 24"><path d="M12 3l8 5-8 13L4 8z"/><path d="M4 8h16M12 3v18" opacity=".5"/></svg>',games:'<svg viewBox="0 0 24 24"><path d="M7 8h10a4 4 0 014 4v2a3 3 0 01-5 2l-1-1H9l-1 1a3 3 0 01-5-2v-2a4 4 0 014-4z"/><path d="M8 11v3M6.5 12.5h3M16 12h.01M18 13.5h.01"/></svg>',book:'<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z"/><path d="M12 6v14"/></svg>'};
var m={opener:'packs',games:'games',photobook:'book'};
[].forEach.call(document.querySelectorAll('#nav button'),function(b){var s=b.querySelector('span');if(s){var d=document.createElement('i');d.innerHTML=ico[m[b.dataset.v]];d.style.display='contents';b.replaceChild(d,s)}});
// pause the animated background while the 3D photobook is on screen (big FPS win)
(function(){var pb=$('photobook');if(!pb)return;var f=function(){document.documentElement.classList.toggle('pb',!pb.hidden)};f();new MutationObserver(f).observe(pb,{attributes:true,attributeFilter:['hidden']})})();
// avatar mirrors #who
var who=$('who');if(who){var av=document.createElement('div');av.id='av';who.parentNode.insertBefore(av,$('out'));
  var up=function(){av.textContent=(who.textContent||'?').trim().charAt(0)||'?';av.title=who.textContent};up();new MutationObserver(up).observe(who,{childList:true,characterData:true,subtree:true})}
// minigame tiles
var T={b1:['<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="5" width="11" height="14" rx="2"/><rect x="10" y="3" width="11" height="14" rx="2" fill="#ffffff22"/></svg>','Memory Match','Match each idol to her group. Clear 8 pairs in 20 moves or fewer.'],
 b2:['<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M8.5 9a3.5 3.5 0 117 0c0 2.5-3.5 3-3.5 5.5M12 18.5h.01"/></svg>','Trivia Quiz','5 questions, 15 seconds each. Get 4 right to win. Get the first 4 right in a row to unlock a very hard bonus question worth 2 packs.'],
 b3:['<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" opacity=".7"/></svg>','Spin &amp; Win','Spin the wheel for a 3 in 8 chance to win a pack.']};
var hub=$('hub'),t3=document.createElement('button');t3.className='tile';t3.id='b3';hub.insertBefore(t3,hub.querySelectorAll('.sub')[1]);
Object.keys(T).forEach(function(k){var e=$(k),v=T[k];if(e)e.innerHTML='<i class="ti">'+v[0]+'</i><div><b>'+v[1]+'</b><span>'+v[2]+'</span></div><em>Play &rarr;</em>'});
// Spin & Win section
var sec=document.createElement('section');sec.id='sp';sec.hidden=true;
sec.innerHTML='<button class="alt gback" data-back>Back</button><h2>Spin &amp; Win</h2><p class="sub">3 of the 8 slices win a pack. Spin as often as you like.</p><div class="wheel"><i class="ptr"></i><canvas id="wc" width="600" height="600"></canvas></div><button id="spin">Spin</button>';
hub.parentNode.insertBefore(sec,$('tr').nextSibling);
var win=[1,0,0,1,0,1,0,0],c=$('wc').getContext('2d'),rot=0,busy=false;
(function(){for(var i=0;i<8;i++){var a0=i/8*2*Math.PI-Math.PI/2-Math.PI/8,a1=a0+Math.PI/4;c.beginPath();c.moveTo(300,300);c.arc(300,300,296,a0,a1);c.closePath();
  c.fillStyle=win[i]?'#ff4fb8':(i%2?'#4a1a9c':'#2b0f66');c.fill();c.strokeStyle='#ffffff55';c.lineWidth=3;c.stroke();
  c.save();c.translate(300,300);c.rotate((a0+a1)/2);c.fillStyle='#fff';c.font='800 44px "Plus Jakarta Sans",sans-serif';c.textAlign='right';c.fillText(win[i]?'PACK':'·',270,16);c.restore()}
  var g=c.createRadialGradient(300,300,0,300,300,46);g.addColorStop(0,'#fff');g.addColorStop(1,'#c9b3ff');c.beginPath();c.arc(300,300,44,0,7);c.fillStyle=g;c.fill()})();
window.__spin=function(onEnd){if(busy)return;busy=true;var i=Math.floor(Math.random()*8),turns=5+Math.floor(Math.random()*3),jit=(Math.random()-.5)*.6;
  rot=rot-(rot%360)+turns*360-(i*45+jit*45);$('wc').style.transform='rotate('+rot+'deg)';
  setTimeout(function(){busy=false;onEnd(!!win[i])},4400)};
})();
