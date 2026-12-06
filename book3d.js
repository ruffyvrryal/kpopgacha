// 3D photobook (Three.js): paper pages drawn to canvas textures, curling page turns, holo cover
(function(){
var T=THREE,W=1.8,H=2.7,TW=360,TH=540,TK=.008,N=16,D=Math.PI/180;
var host=document.getElementById('scene');if(!host||!window.THREE)return;
var R=new T.WebGLRenderer({antialias:(window.devicePixelRatio||1)<2,alpha:true});R.outputEncoding=T.sRGBEncoding;R.setPixelRatio(Math.min(devicePixelRatio||1,2));host.appendChild(R.domElement);
var sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50),grp=new T.Group();sc.add(grp);
sc.add(new T.AmbientLight(0xffffff,.62));var key=new T.DirectionalLight(0xffffff,.5);key.position.set(2,3,5);sc.add(key);
var glint=new T.PointLight(0xffa6e0,1.2,10);glint.position.set(0,0,3);sc.add(glint);
var sheets=[],S=0,page=0,ry=0,rx=8,vy=0,vx=0,hy=0,hx=0,isFree=false,spin=null,sx=0,sxT=0,drag=null,tW=0,tH=0,last=performance.now(),parts={};
var B={on:{}},rc=new T.Raycaster(),m2=new T.Vector2();
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
var imgs={};function img(src,cb){if(imgs[src]){if(imgs[src].complete)return imgs[src];imgs[src]._q.push(cb);return null}var i=new Image();i._q=[cb];i.onload=function(){i._q.forEach(function(f){f()})};i.onerror=function(){i.bad=1};i.src=src;imgs[src]=i;return i.complete?i:null}
var SW=94,SH=141;function slotXY(i){return[19+(i%3)*114,56+Math.floor(i/3)*154]}
function sched(o){if(o._p)return;o._p=1;requestAnimationFrame(function(){o._p=0;draw(o);o.tex.needsUpdate=true})}
function draw(o){var c=o.cv.getContext('2d'),d=o.d,right=o.side==='f';
  var g=c.createLinearGradient(right?0:TW,0,right?TW*.14:TW*.86,0);g.addColorStop(0,'#D9CCF5');g.addColorStop(1,'#F2EBFF');c.fillStyle='#F2EBFF';c.fillRect(0,0,TW,TH);c.fillStyle=g;c.fillRect(right?0:TW*.86,0,TW*.14,TH);
  if(!d)return;c.textAlign='center';c.fillStyle='#4B2A8A';
  if(d.text){c.font='700 24px Inter,sans-serif';c.fillText(d.text,TW/2,TH/2);return}
  c.font='700 22px Inter,sans-serif';c.fillText(d.g,TW/2,38);
  d.cs.forEach(function(k,i){var p=slotXY(i),x=p[0],y=p[1],w=SW,h=SH;
    c.save();if(k.own){if(k.lg){c.shadowColor='#FFD54A';c.shadowBlur=18}
      rr(c,x,y,w,h,8);c.fillStyle='#1B1030';c.fill();c.shadowBlur=0;CardArt.draw(c,k,x,y,w,h,function(){sched(o)});}
    else{rr(c,x,y,w,h,10);c.fillStyle='rgba(215,228,255,.35)';c.fill();c.lineWidth=3;c.strokeStyle='rgba(90,70,150,.4)';c.stroke();c.fillStyle='#6A55A0';c.font='700 22px Inter,sans-serif';c.fillText(k.no,x+w/2,y+h/2+8)}
    if(!k.own){var gl=c.createLinearGradient(x,y,x+w,y+h);gl.addColorStop(0,'rgba(255,255,255,.55)');gl.addColorStop(.3,'rgba(255,255,255,.1)');gl.addColorStop(.42,'rgba(255,255,255,0)');gl.addColorStop(.68,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(255,255,255,.22)');rr(c,x,y,w,h,10);c.fillStyle=gl;c.fill()}
    c.restore()});
  c.fillStyle='#6A55A0';c.font='500 18px Inter,sans-serif';c.fillText(d.n,TW/2,TH-14)}
function face(d,side){var cv=document.createElement('canvas');cv.width=TW;cv.height=TH;var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;var o={cv:cv,d:d,side:side,tex:tex};draw(o);return o}
var cvTex=new T.TextureLoader().load('cards/photobook-cover.jpeg',function(t){var a=t.image.width/t.image.height,r=2/3;if(a>r){t.repeat.x=r/a;t.offset.x=(1-t.repeat.x)/2}else{t.repeat.y=a/r;t.offset.y=(1-t.repeat.y)/2}});cvTex.encoding=T.sRGBEncoding;
var gc=document.createElement('canvas');gc.width=gc.height=64;var gx=gc.getContext('2d'),gg=gx.createLinearGradient(0,0,64,64);gg.addColorStop(0,'#A8154E');gg.addColorStop(1,'#3B1F78');gx.fillStyle=gg;gx.fillRect(0,0,64,64);var gTex=new T.CanvasTexture(gc);gTex.encoding=T.sRGBEncoding;
function std(o){return new T.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o))}
var sideM=std({color:0x3B1F78});
function box(w,h,d,x,z,mats){var m=new T.Mesh(new T.BoxGeometry(w,h,d),mats);m.position.set(x,0,z);grp.add(m);return m}
parts.br=box(W+.1,H+.1,.04,W/2,-.03,[sideM,sideM,sideM,sideM,std({map:gTex}),std({map:cvTex})]);
parts.bl=box(W+.1,H+.1,.04,-W/2,-.03,[sideM,sideM,sideM,sideM,std({map:gTex}),std({map:cvTex})]);
parts.er=new T.Mesh(new T.BoxGeometry(.03,H-.05,1),std({color:0xE8DEFF}));parts.el=parts.er.clone();grp.add(parts.er,parts.el);
var HU={t:{value:0},tilt:{value:new T.Vector2()}};
var HV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var HF='varying vec2 vUv;uniform sampler2D mask;uniform float mir,t;uniform vec2 tilt;void main(){vec2 u=vUv;float m=texture2D(mask,vec2(mir>.5?1.-u.x:u.x,u.y)).g;float h=u.x*1.2+u.y*1.6+t*.1+tilt.x*.9+tilt.y*.6;vec3 rb=.5+.5*cos(6.2831*(h+vec3(0.,.33,.67)));float band=.35+.65*smoothstep(.3,1.,.5+.5*sin(h*12.566));float sp=pow(max(0.,sin(u.x*70.+u.y*90.+t*2.))*max(0.,sin(u.y*80.-u.x*60.+t*1.4)),8.);gl_FragColor=vec4(rb*.55*band+vec3(sp)*.9,m*.6);}';
function addHolo(g,geo,d,back){if(!d||!d.cs||!d.cs.some(function(k){return k.own}))return null;
  var c=document.createElement('canvas');c.width=TW;c.height=TH;var x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,TW,TH);x.fillStyle='#fff';
  d.cs.forEach(function(k,i){if(!k.own)return;var p=slotXY(i);rr(x,p[0],p[1],SW,SH,8);x.fill()});
  var tx=new T.CanvasTexture(c),mat=new T.ShaderMaterial({uniforms:{mask:{value:tx},mir:{value:back?1:0},t:HU.t,tilt:HU.tilt},vertexShader:HV,fragmentShader:HF,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:back?T.BackSide:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  var m=new T.Mesh(geo,mat);m.renderOrder=2;g.add(m);return m}
function clear(){sheets.forEach(function(s){(s.hs||[]).forEach(function(h){if(h){h.material.uniforms.mask.value.dispose();h.material.dispose()}});grp.remove(s.g);s.bm.material.map.dispose();s.geo.dispose()});sheets=[]}
B.build=function(ds){clear();S=Math.ceil(ds.length/2);page=0;
  for(var i=0;i<S;i++){var geo=new T.PlaneGeometry(W,H,N,1);geo.translate(W/2,0,0);var f=ds[2*i],b=ds[2*i+1],bo=face(b,'b'),fm,g=new T.Group();
    if(f&&f.cover){fm=new T.Mesh(geo,new T.MeshPhysicalMaterial({map:cvTex,roughness:.35,metalness:.1,iridescence:.7,iridescenceIOR:1.7,clearcoat:.6}));fm.userData.cover=1}
    else{fm=new T.Mesh(geo,std({map:face(f,'f').tex}))}
    bo.tex.wrapS=T.RepeatWrapping;bo.tex.repeat.x=-1;bo.tex.offset.x=1;
    var bm=new T.Mesh(geo,std({map:bo.tex,side:T.BackSide}));bm.userData.face='b';fm.userData.face='f';bm.userData.d=b;fm.userData.d=f;
    g.add(fm,bm);var hs=[addHolo(g,geo,f,0),addHolo(g,geo,b,1)];grp.add(g);sheets.push({hs:hs,g:g,fm:fm,bm:bm,geo:geo,pr:0,tg:0,i:i,dirty:true})}
  var dz=S*TK+.02;parts.er.scale.z=parts.el.scale.z=dz;parts.er.position.set(W+.015,0,.01+dz/2);parts.el.position.set(-W-.015,0,.01+dz/2);B.setPage(0,S,1)};
B.setPage=function(p,n,now){page=p;sheets.forEach(function(s){s.tg=s.i<p?1:0;if(now)s.pr=s.tg;s.dirty=true});sxT=p==0?-W/2:(p==n?W/2:0);if(now)sx=sxT;
  parts.bl.visible=parts.el.visible=p>0;parts.br.visible=parts.er.visible=p<n};
function bend(s){var e=s.pr*s.pr*(3-2*s.pr),th=e*Math.PI,bell=Math.sin(s.pr*Math.PI),dx=W/N,x=0,z=0,pos=s.geo.attributes.position,k;
  for(var j=0;j<=N;j++){if(j>0){var a=th-.55*bell*(j/N);x+=dx*Math.cos(a);z+=dx*Math.sin(a)}for(var r=0;r<2;r++){k=r*(N+1)+j;pos.setX(k,x);pos.setZ(k,z)}}
  pos.needsUpdate=true;s.geo.computeVertexNormals();s.geo.computeBoundingSphere();s.geo.computeBoundingBox();s.g.position.z=.01+(1-e)*(S-s.i)*TK+e*(s.i+1)*TK}
function size(){var w=host.clientWidth,h=host.clientHeight;if(!w||!h||(w==tW&&h==tH))return;tW=w;tH=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  var hf=2*Math.atan(Math.tan(15*D)*cam.aspect),d=Math.max(2.2/Math.tan(hf/2),1.75/Math.tan(15*D));cam.position.set(0,0,d);cam.lookAt(0,0,0)}
var lastR=0;function frame(now){requestAnimationFrame(frame);var dt=Math.min((now-last)/1000,.05);last=now;if(!host.offsetParent)return;size();
  if(spin){var t=Math.min(1,(now-spin.t)/1500),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;ry=spin.s+spin.d*e;if(spin.rt!==undefined)rx=spin.r0+(spin.rt-spin.r0)*e;if(t>=1)spin=null}
  else if(!drag&&(Math.abs(vy)>.02||Math.abs(vx)>.02)){ry+=vy;rx=Math.max(-40,Math.min(40,rx+vx));vy*=.95;vx*=.9}
  sheets.forEach(function(s){if(s.hs){var mv=s.pr>0&&s.pr<1;if(s.hs[0])s.hs[0].visible=mv||(s.pr===0&&s.i===page);if(s.hs[1])s.hs[1].visible=mv||(s.pr===1&&s.i===page-1)}if(s.pr!=s.tg){var d=s.tg-s.pr,st=dt/.9;s.pr=Math.abs(d)<=st?s.tg:s.pr+Math.sign(d)*st;s.dirty=true}if(s.dirty){bend(s);s.dirty=false}});
  sx+=(sxT-sx)*Math.min(1,dt*6);grp.position.x=sx;
  grp.rotation.set((rx+hx)*D*-1,(ry+hy)*D,0);glint.position.set(Math.sin(now/800)*2.5,Math.cos(now/1000)*1.5,3);var busy=drag||spin||Math.abs(vy)>.02||Math.abs(vx)>.02||sheets.some(function(s){return s.pr!=s.tg})||Math.abs(sxT-sx)>.002;if(!busy&&now-lastR<33)return;lastR=now;HU.t.value=now/1000;HU.tilt.value.set((ry+hy)/90,(rx+hx)/60);R.render(sc,cam)}
requestAnimationFrame(frame);
function front(){var a=((ry%360)+360)%360;return a<80||a>280}
function pick(e){var b=R.domElement.getBoundingClientRect();m2.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));rc.setFromCamera(m2,cam);
  var ms=[];sheets.forEach(function(s){ms.push(s.fm,s.bm)});var hit=rc.intersectObjects(ms,false)[0];if(!hit)return;
  var m=hit.object,d=m.userData.d;if(m.userData.cover||!d||!d.cs){B.on.cover&&B.on.cover();return}
  var u=m.userData.face=='b'?1-hit.uv.x:hit.uv.x,x=u*TW,y=(1-hit.uv.y)*TH;
  for(var i=0;i<d.cs.length;i++){var p=slotXY(i);if(x>=p[0]&&x<=p[0]+SW&&y>=p[1]&&y<=p[1]+SH){if(!d.cs[i].own)return;
    var c=hit.point.clone().project(cam),r=hit.point.clone().add(new T.Vector3(.25,0,0).applyQuaternion(cam.quaternion)).project(cam),
    px=(c.x+1)/2*b.width+b.left,py=(1-c.y)/2*b.height+b.top,hw=Math.abs(r.x-c.x)/2*b.width;
    B.on.tap&&B.on.tap(d.cs[i].id,{left:px-hw,top:py-hw*1.5,width:hw*2,height:hw*3,right:px+hw,bottom:py+hw*1.5});return}}
  page==0&&B.on.cover&&B.on.cover()}
var cv=R.domElement;
cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};vy=vx=0;spin=null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',function(e){if(drag){if(isFree){var dx=e.clientX-drag.lx,dy=e.clientY-drag.ly;vy=dx*.7;vx=-dy*.3;ry+=vy;rx=Math.max(-40,Math.min(40,rx+vx))}drag.lx=e.clientX;drag.ly=e.clientY;return}
  if(!isFree){var b=cv.getBoundingClientRect();hy=((e.clientX-b.left)/b.width-.5)*14;hx=-((e.clientY-b.top)/b.height-.5)*10}});
cv.addEventListener('pointerup',function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  if(Math.abs(dx)<8&&Math.abs(dy)<8){if(front())pick(e);return}if(!isFree&&Math.abs(dx)>45&&front())B.on.swipe&&B.on.swipe(dx<0?1:-1)});
cv.addEventListener('pointercancel',function(){drag=null});
B.free=function(f){isFree=f;hx=hy=0;if(!f){var t=Math.round(ry/360)*360;spin={s:ry,d:t-ry,r0:rx,rt:8,t:performance.now()}}};
B.spin360=function(){if(!spin){hx=hy=0;spin={s:ry,d:360,r0:rx,t:performance.now()}}};
window.Book3D=B;
})();
