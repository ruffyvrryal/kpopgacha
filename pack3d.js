// 3D pack: real box geometry with Three.js (replaces the old CSS 3D pack)
(function(){
var el=document.getElementById('pack');if(!el||!window.THREE){return}
var T=THREE,r=new T.WebGLRenderer({antialias:true,alpha:true});
r.outputEncoding=T.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio||1,2));el.appendChild(r.domElement);
var sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,0,9);
var W=2,H=2.9,D=.34,TH=.34,L=new T.TextureLoader();
function tex(u){var t=L.load(u);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
var tf=tex('cards/pack-front.jpeg'),tb=tex('cards/pack-back.jpeg');
var tt=tf.clone();tt.needsUpdate=true;tt.repeat.set(1,TH/H);tt.offset.set(0,1-TH/H);
tf.repeat.set(1,(H-TH)/H);tf.offset.set(0,0);var tbt=tb.clone();tbt.needsUpdate=true;tbt.repeat.set(1,TH/H);tbt.offset.set(0,1-TH/H);tb.repeat.set(1,(H-TH)/H);tb.offset.set(0,0);
function M(o){return new T.MeshStandardMaterial(Object.assign({roughness:.32,metalness:.35},o))}
// Side faces use the designed KPOP PACKS art (cards/pack/). Each side strip is one tall texture:
// the lower part wraps the body, the top slice wraps the tear-off strip, so the art runs across the fold.
function strip(u,top){var t=tex(u);if(top){t.repeat.set(1,TH/H);t.offset.set(0,1-TH/H)}else{t.repeat.set(1,(H-TH)/H);t.offset.set(0,0)}return t}
var sideLb=M({map:strip('cards/pack/side-left.png',false)}),sideLt=M({map:strip('cards/pack/side-left.png',true)});
var sideRb=M({map:strip('cards/pack/side-right.png',false)}),sideRt=M({map:strip('cards/pack/side-right.png',true)});
var capT=M({map:tex('cards/pack/cap.png')}),capB=M({map:tex('cards/pack/cap.png')});
var inner=M({color:0x3B1C8F});
var g=new T.Group();sc.add(g);
// BoxGeometry faces: +x (right), -x (left), +y (top), -y (bottom), +z (front), -z (back)
var body=new T.Mesh(new T.BoxGeometry(W,H-TH,D),[sideRb,sideLb,inner,capB,M({map:tf}),M({map:tb})]);body.position.y=-TH/2;g.add(body);
var top=new T.Mesh(new T.BoxGeometry(W,TH,D),[sideRt,sideLt,capT,inner,M({map:tt}),M({map:tbt})]);top.position.y=(H-TH)/2+0;top.geometry.translate(0,0,0);g.add(top);
// back texture on top strip: show matching slice
sc.add(new T.AmbientLight(0xffffff,.55));
var key=new T.DirectionalLight(0xffffff,.9);key.position.set(2,3,5);sc.add(key);
var glint=new T.PointLight(0xff9ad5,1.6,12);glint.position.set(0,0,3);sc.add(glint);
var ry=0,rx=0,tearT=-1,tW=0,tH=0;
function size(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;if(w!==tW||h!==tH){tW=w;tH=h;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}}
var run=false;
function frame(now){
  requestAnimationFrame(frame);
  if(!el.offsetParent)return; size();
  var k=Math.max(.5,Math.min(1.2,cam.aspect*1.25));g.scale.setScalar(k);
  g.rotation.set(rx*Math.PI/180,ry*Math.PI/180,0);
  glint.position.x=Math.sin(now/700)*2.5;glint.position.y=Math.cos(now/900)*1.5;
  if(tearT>=0){var t=(now-tearT)/1000;
    var a=Math.min(t/.7,1);top.position.set(a*1.4,(H-TH)/2+a*2.2,a*1.0);top.rotation.z=-a*.6;top.rotation.x=a*.8;
    top.visible=a<1;
    if(t>.6){var p=Math.min((t-.6)/.5,1);g.scale.setScalar(k*(1+.4*p));body.material.forEach&&body.material.forEach(function(m){m.transparent=true;m.opacity=1-p});}
  }
  r.render(sc,cam);
}
requestAnimationFrame(frame);
window.Pack3D={rot:function(x,y){if(tearT<0){rx=x;ry=y}},tear:function(){rx=ry=0;tearT=performance.now()}};
})();
