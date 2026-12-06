// Card template renderer. Draws every collectible card from your SVG templates:
//   cards/frames/<rarity>-under.svg  (background)  ->  idol photo  ->  cards/frames/<rarity>-over.svg  (frame, header, nameplate, gloss)
// plus the card number and the member / group name, drawn on top of the nameplate.
// Used by the pack reveal, the card viewer (HTML) and the 3D photobook pages (canvas).
(function(){
var W=750,H=1125;
// ph = photo window [x,y,w,h,radius] in template pixels. g/n = baselines of the group and name lines on the nameplate.
var T={
 common:   {ph:[42,112,666,730,12],g:936,n:1008,gs:24,ns:62,num:[690,82,23],font:'Inter,Arial,sans-serif',gc:'#E3BDF0',nc:'#FFFFFF',pos:'50% 22%'},
 rare:     {ph:[27,27,696,1071,29],g:926,n:1010,gs:27,ns:72,num:[690,82,23],font:'Inter,Arial,sans-serif',gc:'#9BEAFF',nc:'#FFFFFF',pos:'50% 30%'},
 legendary:{ph:[25,25,700,1075,38],g:934,n:1004,gs:24,ns:64,num:[690,82,22],font:'Georgia,serif',gc:'#FFE7A6',nc:'#FFF3C9',pos:'50% 30%'}
};
// ---- any photo type: tries each extension until one exists (webp, jpg, jpeg, png, avif, upper-case too) ----
var EXTS=window.IMG_EXTS||['webp','jpg','jpeg','png','avif','JPG','JPEG','PNG'],sel=(function(){try{return JSON.parse(localStorage.getItem('kpop:ext')||'{}')}catch(e){return{}}})(),reg={};
function cands(c){if(c._cd)return c._cd;var b=String(c.img).replace(/\.[A-Za-z0-9]+$/,''),l=[c.img];EXTS.forEach(function(e){var u=b+'.'+e;if(l.indexOf(u)<0)l.push(u)});c._cd=l;return l}
function cur(c){reg[c.id]=c;return cands(c)[sel[c.id]||0]}
function nx(el){var c=reg[el.dataset.id];if(!c)return el.remove();var i=+el.dataset.i+1,l=cands(c);if(i<l.length){el.dataset.i=i;el.src=l[i]}else el.remove()}
function okImg(el){setSel(el.dataset.id,+el.dataset.i)}
function setSel(id,i){if(sel[id]===i)return;sel[id]=i;clearTimeout(setSel.t);setSel.t=setTimeout(function(){try{localStorage.setItem('kpop:ext',JSON.stringify(sel))}catch(e){}},600)}
function imgFor(c,redraw){var l=cands(c),i=sel[c.id]||0,im=load(l[i],redraw);
 if(im&&im.naturalWidth)return im;
 if(!(imgs[l[i]]&&imgs[l[i]].bad))return null;
 for(var j=0;j<l.length;j++)if(j!=i)load(l[j],redraw);
 for(j=0;j<l.length;j++){if(j==i)continue;var o=imgs[l[j]];if(o&&o.complete&&o.naturalWidth){setSel(c.id,j);return o}if(!(o&&o.bad))return null}
 return null}
function tp(c){return T[c.r]||T.common}
function key(c){return T[c.r]?c.r:'common'}
function pad(n){n=String(n||0);while(n.length<3)n='0'+n;return n}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function nsz(t,m){return Math.min(t.ns,Math.floor(560/(Math.max(String(m).length,1)*.62)))}
function pc(v,d){return (v/d*100).toFixed(3)+'%'}

// ---------- HTML version (pack reveal + card viewer) ----------
function face(c,holo){
 var k=key(c),t=tp(c),p=t.ph,S='font-family:'+t.font+';paint-order:stroke;stroke:rgba(0,0,0,.6);stroke-linejoin:round;font-weight:700';
 var ph='<div class="ph" style="left:'+pc(p[0],W)+';top:'+pc(p[1],H)+';width:'+pc(p[2],W)+';height:'+pc(p[3],H)+';border-radius:'+pc(p[4],p[2])+'/'+pc(p[4],p[3])+'"><em class="hd"></em><em class="bd"></em>'+
  (c.img?'<img class="cimg" src="'+esc(cur(c))+'" data-id="'+esc(c.id)+'" data-i="'+(sel[c.id]||0)+'" draggable="false" alt="" style="object-position:'+t.pos+'" onerror="CardArt.nx(this)" onload="CardArt.ok(this)">':'')+'</div>';
 var tx='<svg class="ct" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+
  '<text x="'+t.num[0]+'" y="'+t.num[1]+'" text-anchor="end" font-size="'+t.num[2]+'" fill="#fff" style="font-family:'+t.font+'">No. '+pad(c._no)+'</text>'+
  '<text x="375" y="'+t.g+'" text-anchor="middle" font-size="'+t.gs+'" letter-spacing="5" fill="'+t.gc+'" style="'+S+';stroke-width:4">'+esc(String(c.g).toUpperCase())+'</text>'+
  '<text x="375" y="'+t.n+'" text-anchor="middle" font-size="'+nsz(t,c.m)+'" fill="'+t.nc+'" style="'+S+';stroke-width:7">'+esc(c.m)+'</text></svg>';
 return '<div class="ca" style="background-image:url(cards/frames/'+k+'-under.svg)">'+ph+'<div class="co" style="background-image:url(cards/frames/'+k+'-over.svg)"></div>'+(holo?'<div class="holo"></div>':'')+tx+'</div>';
}

// ---------- Canvas version (3D photobook) ----------
var imgs={};
function load(src,cb){var i=imgs[src];
 if(i){if(i.complete&&i.naturalWidth)return i;if(!i.bad&&cb)i._q.push(cb);return null}
 i=new Image();i._q=cb?[cb]:[];i.crossOrigin='anonymous';i.onload=function(){var q=i._q;i._q=[];q.forEach(function(f){f()})};i.onerror=function(){i.bad=1;var q=i._q;i._q=[];q.forEach(function(f){f()})};i.src=src;imgs[src]=i;
 return i.complete&&i.naturalWidth?i:null}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function draw(c,card,x,y,w,h,redraw){
 var k=key(card),t=tp(card),p=t.ph;
 c.save();c.translate(x,y);c.scale(w/W,h/H);
 var u=load('cards/frames/'+k+'-under.svg',redraw);if(u)c.drawImage(u,0,0,W,H);
 c.save();rr(c,p[0],p[1],p[2],p[3],p[4]);c.clip();
 var g=c.createLinearGradient(p[0],p[1],p[0]+p[2]*.6,p[1]+p[3]);g.addColorStop(0,'#4B2A8A');g.addColorStop(1,'#1B1030');c.fillStyle=g;c.fillRect(p[0],p[1],p[2],p[3]);
 var im=card.img&&imgFor(card,redraw);
 if(im&&im.naturalWidth){var a=im.naturalWidth/im.naturalHeight,r=p[2]/p[3],sw,sh,sx,sy;
  if(a>r){sh=im.naturalHeight;sw=sh*r;sx=(im.naturalWidth-sw)/2;sy=0}else{sw=im.naturalWidth;sh=sw/r;sx=0;sy=(im.naturalHeight-sh)*(k==='common'?.22:.3)}
  c.drawImage(im,sx,sy,sw,sh,p[0],p[1],p[2],p[3])}
 else{c.globalAlpha=.55;c.fillStyle='#B79CFF';var cx=p[0]+p[2]/2;c.beginPath();c.arc(cx,p[1]+p[3]*.32,p[2]*.17,0,7);c.fill();c.beginPath();c.ellipse(cx,p[1]+p[3]*.8,p[2]*.29,p[3]*.2,0,Math.PI,0);c.fill();c.globalAlpha=1}
 c.restore();
 var o=load('cards/frames/'+k+'-over.svg',redraw);if(o)c.drawImage(o,0,0,W,H);
 c.textAlign='center';c.lineJoin='round';
 function tx(s,yy,fs,col,sw){c.font='700 '+fs+'px '+t.font;c.lineWidth=sw;c.strokeStyle='rgba(0,0,0,.6)';c.fillStyle=col;c.strokeText(s,375,yy);c.fillText(s,375,yy)}
 if('letterSpacing' in c)c.letterSpacing='5px';tx(String(card.g).toUpperCase(),t.g,t.gs,t.gc,4);if('letterSpacing' in c)c.letterSpacing='0px';
 tx(String(card.m),t.n,nsz(t,card.m),t.nc,7);
 c.restore()}

window.CardArt={face:face,draw:draw,pad:pad,nx:nx,ok:okImg};
})();
