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

// ---------- legendary autographs ----------
// Only LEGENDARY cards get a signature. Drop one image per idol into cards/autographs/ named  idol_group.<ext>
// (e.g. yujin_ive.webp, wonyoung_ive.png). White-background or transparent files both work: the ink is
// cut out and tinted in the browser. An idol with no file simply shows no signature.
// Tweak the look here (or set window.SIG_COLOR / window.AUTOGRAPH_DIR in supabase-config.js):
var SG={dir:window.AUTOGRAPH_DIR||'cards/autographs/',exts:window.SIG_EXTS||['webp','png','jpg','jpeg'],color:window.SIG_COLOR||'#FFF3C9',
 box:{cx:500,cy:640,w:340,h:200,rot:-6}},sigs={};   // cx,cy = centre in template pixels (750 x 1125); w,h = largest size; rot = degrees
function slug(t){t=String(t);if(t.normalize)t=t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'');return t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
function sigKey(c){return slug(c.m)+'_'+slug(c.g)}
function sigProc(im){
 var w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)return null;
 var s=Math.min(1,640/Math.max(w,h)),cw=Math.max(1,Math.round(w*s)),ch=Math.max(1,Math.round(h*s)),n=cw*ch,i,o;
 var cv=document.createElement('canvas');cv.width=cw;cv.height=ch;var x=cv.getContext('2d');
 try{x.drawImage(im,0,0,cw,ch);var d=x.getImageData(0,0,cw,ch)}catch(e){return null}
 var p=d.data,a=new Float32Array(n),tr=0;
 for(i=0;i<n;i++)if(p[i*4+3]<250)tr++;
 var useA=tr/n>.2;                                   // transparent file: ink = alpha. Opaque file: ink = darkness.
 for(i=0;i<n;i++){o=i*4;a[i]=useA?p[o+3]/255:1-(p[o]*.299+p[o+1]*.587+p[o+2]*.114)/255}
 var hist=new Uint32Array(256),cnt=0;
 for(i=0;i<n;i++)if(a[i]>.05){hist[Math.min(255,a[i]*255|0)]++;cnt++}
 if(cnt<20)return null;
 var acc=0,hi=1,t=cnt*.01;for(i=255;i>=0;i--){acc+=hist[i];if(acc>=t){hi=i/255;break}}
 hi=Math.max(.35,hi);var lo=useA?.03:.12,x0=cw,y0=ch,x1=0,y1=0,solid=0;
 for(i=0;i<n;i++){var v=(a[i]-lo)/(hi-lo);v=v<=0?0:v>=1?1:Math.pow(v,.75);a[i]=v;if(v>.5)solid++;
  if(v>.08){var px=i%cw,py=(i/cw)|0;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}}
 if(solid/n>.45||x1<=x0||y1<=y0)return null;          // blank / all-black / unusable file
 var m=SG.color.replace('#',''),R=parseInt(m.substr(0,2),16),G=parseInt(m.substr(2,2),16),B=parseInt(m.substr(4,2),16);
 var bw=x1-x0+1,bh=y1-y0+1,pad=12,ink=document.createElement('canvas');ink.width=bw;ink.height=bh;
 var ix=ink.getContext('2d'),id=ix.createImageData(bw,bh),q=id.data;
 for(var yy=0;yy<bh;yy++)for(var xx=0;xx<bw;xx++){var vv=a[(y0+yy)*cw+x0+xx],k=(yy*bw+xx)*4;q[k]=R;q[k+1]=G;q[k+2]=B;q[k+3]=vv*255}
 ix.putImageData(id,0,0);
 var dk=document.createElement('canvas');dk.width=bw;dk.height=bh;var dx=dk.getContext('2d');dx.drawImage(ink,0,0);
 dx.globalCompositeOperation='source-in';dx.fillStyle='#2A0F3E';dx.fillRect(0,0,bw,bh);          // dark twin of the ink
 var out=document.createElement('canvas');out.width=bw+pad*2;out.height=bh+pad*2;var ox=out.getContext('2d');
 var r=Math.max(2,Math.round(Math.max(bw,bh)/170));
 ox.shadowColor='rgba(20,0,40,.85)';ox.shadowBlur=r*2.5;
 for(var j=0;j<12;j++){var an=j/12*Math.PI*2;ox.drawImage(dk,pad+Math.cos(an)*r,pad+Math.sin(an)*r)}   // thin dark outline + soft halo: readable on light AND dark photos
 ox.shadowColor='transparent';ox.drawImage(ink,pad,pad);
 return out}
function sigUrl(cv){try{var d=cv.toDataURL('image/png'),b=atob(d.split(',')[1]),n=b.length,u=new Uint8Array(n);while(n--)u[n]=b.charCodeAt(n);return URL.createObjectURL(new Blob([u],{type:'image/png'}))}catch(e){return ''}}   // synchronous, no idle-time dependency
function sigFire(s){var q=s.q;s.q=[];q.forEach(function(f){f()})}
function sigCss(s){var b=SG.box;return'position:absolute;pointer-events:none;left:'+pc(b.cx-s.w/2,W)+';top:'+pc(b.cy-s.h/2,H)+';width:'+pc(s.w,W)+';height:'+pc(s.h,H)+';transform:rotate('+b.rot+'deg)'}
function sigGet(c,cb){
 if(!c||c.r!=='legendary')return null;
 var key=sigKey(c),s=sigs[key];
 if(!s){s=sigs[key]={q:[]};
  var l=c.sig?[c.sig]:SG.exts.map(function(e){return SG.dir+key+'.'+e});
  (function next(i){
   if(i>=l.length){s.bad=1;sigFire(s);return}
   var im=new Image();im.crossOrigin='anonymous';
   im.onload=function(){var cv=sigProc(im);if(!cv){s.bad=1;sigFire(s);return}
    s.cv=cv;var asp=cv.width/cv.height,wd=Math.min(SG.box.w,SG.box.h*asp);s.w=wd;s.h=wd/asp;s.ready=1;sigFire(s);
    s.url=sigUrl(cv);
    if(s.url)[].forEach.call(document.querySelectorAll('img.sig[data-sg="'+key+'"]'),function(el){el.src=s.url;el.setAttribute('style',sigCss(s));el.hidden=false})};
   im.onerror=function(){next(i+1)};im.src=l[i]})(0)}
 if(!s.ready&&!s.bad&&cb)s.q.push(cb);
 return s}
function sigHtml(c){
 if(c.r!=='legendary')return'';
 var s=sigGet(c);if(s&&s.bad)return'';
 return'<img class="sig" data-sg="'+sigKey(c)+'" alt="" draggable="false"'+(s&&s.url?' src="'+s.url+'" style="'+sigCss(s)+'"':' hidden')+'>'}

// ---------- HTML version (pack reveal + card viewer) ----------
function face(c,holo){
 var k=key(c),t=tp(c),p=t.ph,S='font-family:'+t.font+';paint-order:stroke;stroke:rgba(0,0,0,.6);stroke-linejoin:round;font-weight:700';
 var ph='<div class="ph" style="left:'+pc(p[0],W)+';top:'+pc(p[1],H)+';width:'+pc(p[2],W)+';height:'+pc(p[3],H)+';border-radius:'+pc(p[4],p[2])+'/'+pc(p[4],p[3])+'"><em class="hd"></em><em class="bd"></em>'+
  (c.img?'<img class="cimg" src="'+esc(cur(c))+'" data-id="'+esc(c.id)+'" data-i="'+(sel[c.id]||0)+'" draggable="false" alt="" style="object-position:'+t.pos+'" onerror="CardArt.nx(this)" onload="CardArt.ok(this)">':'')+'</div>';
 var tx='<svg class="ct" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+
  '<text x="'+t.num[0]+'" y="'+t.num[1]+'" text-anchor="end" font-size="'+t.num[2]+'" fill="#fff" style="font-family:'+t.font+'">No. '+pad(c._no)+'</text>'+
  '<text x="375" y="'+t.g+'" text-anchor="middle" font-size="'+t.gs+'" letter-spacing="5" fill="'+t.gc+'" style="'+S+';stroke-width:4">'+esc(String(c.g).toUpperCase())+'</text>'+
  '<text x="375" y="'+t.n+'" text-anchor="middle" font-size="'+nsz(t,c.m)+'" fill="'+t.nc+'" style="'+S+';stroke-width:7">'+esc(c.m)+'</text></svg>';
 return '<div class="ca" style="background-image:url(cards/frames/'+k+'-under.svg)">'+ph+sigHtml(c)+'<div class="co" style="background-image:url(cards/frames/'+k+'-over.svg)"></div>'+(holo?'<div class="holo"></div>':'')+tx+'</div>';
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
 if(card.r==='legendary'){var sg=sigGet(card,redraw);if(sg&&sg.cv){var sb=SG.box;c.save();c.translate(sb.cx,sb.cy);c.rotate(sb.rot*Math.PI/180);c.drawImage(sg.cv,-sg.w/2,-sg.h/2,sg.w,sg.h);c.restore()}}
 var o=load('cards/frames/'+k+'-over.svg',redraw);if(o)c.drawImage(o,0,0,W,H);
 c.textAlign='center';c.lineJoin='round';
 function tx(s,yy,fs,col,sw){c.font='700 '+fs+'px '+t.font;c.lineWidth=sw;c.strokeStyle='rgba(0,0,0,.6)';c.fillStyle=col;c.strokeText(s,375,yy);c.fillText(s,375,yy)}
 if('letterSpacing' in c)c.letterSpacing='5px';tx(String(card.g).toUpperCase(),t.g,t.gs,t.gc,4);if('letterSpacing' in c)c.letterSpacing='0px';
 tx(String(card.m),t.n,nsz(t,card.m),t.nc,7);
 c.restore()}

window.CardArt={face:face,draw:draw,pad:pad,nx:nx,ok:okImg};
})();
