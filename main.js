import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=i=>document.getElementById(i),V=THREE.Vector3;
const R=new THREE.WebGLRenderer({canvas:$('c')});R.setPixelRatio(.5); // low-res = pixel-art look
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,200);
S.fog=new THREE.FogExp2(0x24123a,.03);
const fit=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
addEventListener('resize',fit);fit();
S.add(new THREE.HemisphereLight(0x8a7ae0,0x3a2a1a,1.1));
const moon=new THREE.DirectionalLight(0xb0c0ff,.7);moon.position.set(-10,20,5);S.add(moon);

// ---------- GLSL: night sky + fireflies ----------
const sky=new THREE.Mesh(new THREE.SphereGeometry(100,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,uniforms:{t:{value:0}},
 vertexShader:`varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform float t;
 float h(vec2 s){return fract(sin(dot(s,vec2(12.9,78.2)))*43758.5);}
 void main(){vec3 c=mix(vec3(.6,.22,.3),vec3(.03,.02,.16),smoothstep(-.05,.6,p.y));
 vec2 g=floor(p.xz/(p.y+1.2)*60.);float s=step(.985,h(g))*(.6+.4*sin(t*3.+h(g)*30.))*step(.1,p.y);
 float m=smoothstep(.05,.04,distance(p,normalize(vec3(-.4,.5,-.7))));
 gl_FragColor=vec4(c+s+vec3(1.,.95,.7)*m,1.);}`}));
S.add(sky);
const fp=new Float32Array(270);for(let i=0;i<90;i++){fp[i*3]=(Math.random()-.5)*34;fp[i*3+1]=.5+Math.random()*3;fp[i*3+2]=(Math.random()-.5)*34}
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));
const ff=new THREE.Points(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},
 vertexShader:`uniform float t;void main(){vec3 q=position;q.x+=sin(t+position.z)*.6;q.y+=sin(t*1.3+position.x)*.4;vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=90./-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.9,.3,1.)*smoothstep(.5,0.,d);}`}));
S.add(ff);

// ---------- Barrio set ----------
const mat=c=>new THREE.MeshLambertMaterial({color:c,flatShading:true});
const mk=(g,c,x,y,z,p=S)=>{const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);return m};
const OB=[],T=[],sway=[],lamps=[];
mk(new THREE.CircleGeometry(45,32),0x2f5a35,0,0,0).rotation.x=-Math.PI/2;
mk(new THREE.CircleGeometry(9,32),0x8a6240,0,.02,0).rotation.x=-Math.PI/2;
function kubo(x,z){const g=new THREE.Group();g.position.set(x,0,z);S.add(g);
 [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]].forEach(([a,b])=>mk(new THREE.CylinderGeometry(.1,.1,1.3),0x6b4423,a,.65,b,g));
 mk(new THREE.BoxGeometry(3.2,.2,3.2),0x9b7440,0,1.3,0,g);mk(new THREE.BoxGeometry(2.8,1.5,2.8),0xc8a45a,0,2.15,0,g);
 mk(new THREE.ConeGeometry(2.9,1.8,4),0x9c8a3c,0,3.7,0,g).rotation.y=Math.PI/4;OB.push([x,z,2.3])}
kubo(-10,6);kubo(10,7);kubo(11,-6);
// chapel (the bell is gone!)
mk(new THREE.BoxGeometry(8,5,6),0xe8dcc0,0,2.5,-15);
mk(new THREE.ConeGeometry(5.6,2.4,4),0x8a3b2a,0,6.2,-15).rotation.y=Math.PI/4;
mk(new THREE.BoxGeometry(1.6,1.6,1.6),0x3a2a3a,0,7.6,-15);mk(new THREE.CylinderGeometry(.04,.04,1.4),0xf4c542,0,8.1,-15);
mk(new THREE.BoxGeometry(.2,1.4,.2),0xf4c542,0,9.6,-15);mk(new THREE.BoxGeometry(.9,.2,.2),0xf4c542,0,9.9,-15);
mk(new THREE.BoxGeometry(1.8,3,.2),0x4a2c1a,0,1.5,-11.95);OB.push([0,-15,5.6]);
// balete tree
mk(new THREE.CylinderGeometry(.8,1.4,6,7),0x4a3322,-14,3,-5);
for(let i=0;i<9;i++){const a=i/9*6.28;mk(new THREE.CylinderGeometry(.07,.07,5),0x6a5238,-14+Math.cos(a)*1.5,2.6,-5+Math.sin(a)*1.5)}
[[0,7,0],[2,6,1],[-2,6.2,-1]].forEach(([a,b,c])=>mk(new THREE.IcosahedronGeometry(3.4,0),0x1f4a2c,-14+a,b,-5+c));OB.push([-14,-5,1.9]);
// parols (Filipino star lanterns) + banderitas
const cols=[0xff3355,0xffcc33,0x3a9bff,0xffffff,0x44dd88,0xff8833];
cols.forEach((c,i)=>{const a=i/6*Math.PI*2,x=Math.cos(a)*8,z=Math.sin(a)*8;
 mk(new THREE.CylinderGeometry(.07,.07,4.5),0x5a3a1a,x,2.25,z);
 const g=new THREE.OctahedronGeometry(.55),m=new THREE.MeshBasicMaterial({color:c}),l=new THREE.Mesh(g,m),l2=new THREE.Mesh(g,m);
 l2.rotation.y=Math.PI/4;l.add(l2);l.scale.y=1.3;l.position.set(x,4.3,z);S.add(l);lamps.push(l);
 const pl=new THREE.PointLight(c,10,12,1.5);pl.position.set(x,4.2,z);S.add(pl);
 for(let k=1;k<9;k++){const t=k/9,b=a+t*Math.PI/3,f=new THREE.Mesh(new THREE.ConeGeometry(.22,.45,3),new THREE.MeshBasicMaterial({color:cols[(i+k)%6]}));
  f.position.set(Math.cos(b)*8,3.9-Math.sin(t*Math.PI)*.6,Math.sin(b)*8);f.rotation.x=Math.PI;S.add(f);sway.push(f)}});

// ---------- Characters: real glTF models + animations ----------
const GL=new GLTFLoader();
async function spawn(d){
 const g=await GL.loadAsync('models/'+d.u+'.glb'),m=g.scene,bx=new THREE.Box3().setFromObject(m),k=d.h/(bx.max.y-bx.min.y);
 m.scale.multiplyScalar(k);m.position.y=-bx.min.y*k;
 const o=new THREE.Group();o.add(m);o.position.set(d.x,0,d.z);o.rotation.y=Math.atan2(-d.x,-d.z);S.add(o);
 m.traverse(c=>{if(c.isMesh){c.frustumCulled=false;if(d.tint){c.material=c.material.clone();c.material.color.multiply(new THREE.Color(d.tint))}}});
 if(d.hat)mk(new THREE.ConeGeometry(.5,.28,12),0xc9a15a,0,d.h+.02,0,o); // salakot
 const mx=new THREE.AnimationMixer(m),A={};g.animations.forEach(a=>A[a.name.toLowerCase()]=mx.clipAction(a));
 const c={...d,o,mx,A,cur:null};play(c,d.idle??'idle');return c}
function play(c,n,f=.25){const a=c.A[n]||Object.values(c.A)[0];if(!a||c.cur===a)return;a.reset().fadeIn(f).play();c.cur&&c.cur.fadeOut(f);c.cur=a}

const defs=[
 {id:'nena',n:'Aling Nena',u:'michelle',h:1.7,x:-4,z:-2,tint:0xff9ab0,idle:'',win:'',
  intro:'Uy, Inspektor! Nawawala raw ang pilak na kampana ni Kapitan bago maghatinggabi!',
  q:[['Nasaan ka noong nawala ito?','Sumasayaw ako sa harap ng speaker buong gabi! Tanungin mo si Kuya Robo.','Aling Nena: sumayaw sa plaza buong gabi'],
     ['May napansin ka ba?','Si Mang Tonyo… putikan ang tsinelas niya, galing sa likod ng kapilya. Hay naku.','Putikan ang tsinelas ni Mang Tonyo (galing likod ng kapilya)']]},
 {id:'tonyo',n:'Mang Tonyo',u:'xbot',h:1.8,x:5,z:-5,tint:0xd9a066,hat:1,talk:'headshake',win:'sad_pose',
  intro:'Ay, Inspektor. Ako ang sakristan. Huwag n’yo akong pagbintangan, ha?',
  q:[['Nasaan ka kaninang 11:40?','Nasa kusina ako, nagluluto ng pansit para sa pista! Walang nakakita… wala nga.','Mang Tonyo: nasa kusina raw, walang saksi'],
     ['Sino ang may susi ng kapilya?','Ako lang at si Kapitan. Pero si Aling Nena, may dalang sako kanina! Siya iyon!','Mang Tonyo: may susi siya; sinisisi si Aling Nena']]},
 {id:'robo',n:'Kuya Robo (DJ)',u:'robot',h:1.6,x:-2,z:4,idle:'dance',talk:'wave',win:'thumbsup',
  intro:'Beep-boop! Ako ang DJ ng pista. Tugtog ako mula alas-onse hanggang alas-dose!',
  q:[['May narinig ka ba?','Narinig ko ang kalansing ng kampana ng 11:40, galing sa LIKOD ng kapilya, hindi sa plaza.','Kalansing ng kampana 11:40, sa likod ng kapilya'],
     ['Nasaan si Aling Nena?','Nasa harap ng speaker ko, sumasayaw. Hindi siya umalis kahit isang kanta!','Aling Nena: may alibi (DJ Robo)']]}];
const objs=[
 {id:'door',n:'Pinto ng Kapilya',p:new V(0,0,-11.5),h:3.4,intro:'Mabigat na pinto, bukas pa ang kandado.',q:[['Suriin ang kandado','Walang sira ang kandado. Binuksan ito gamit ang SUSI.','Hindi sapilitang binuksan ang kapilya, may susi']]},
 {id:'balete',n:'Matandang Balete',p:new V(-12.5,0,-3.5),h:5,intro:'Ang matandang balete… may sikreto raw ito.',q:[['Suriin ang lupa','May bakas ng tsinelas na putikan papunta sa likod ng kapilya, at hibla ng lubid ng kampana sa ugat.','Putik na bakas + hibla ng lubid ng kampana']]}];
const [P,...C]=await Promise.all([spawn({u:'soldier',h:1.8,x:0,z:6,tint:0xe8d8b8,hat:1}),...defs.map(spawn)]);
C.forEach((c,i)=>{c.p=c.o.position;defs[i].c=c;T.push(c)});T.push(...objs);
T.forEach(x=>{x.el=document.createElement('div');x.el.className='tag';x.el.textContent=x.n;$('tags').append(x.el)});

// ---------- Story / UI ----------
const found={};let busy=true,dest=null,near=null,cur=null,tw;
const hud=()=>$('cl').textContent='🔎 '+Object.keys(found).length+'/8';
function say(s){clearInterval(tw);let i=0;$('txt').textContent='';tw=setInterval(()=>{$('txt').textContent=s.slice(0,++i);if(i>=s.length)clearInterval(tw)},22)}
function menu(x){$('ch').innerHTML='';
 x.q.forEach((q,i)=>{const b=document.createElement('button');b.textContent=(found[x.id+i]?'✓ ':'')+q[0];
  b.onclick=()=>{say(q[1]);found[x.id+i]=q[2];hud();if(x.c){x.talk&&play(x.c,x.talk);setTimeout(()=>play(x.c,x.idle??'idle'),2500)}menu(x)};$('ch').append(b)});
 const b=document.createElement('button');b.textContent='Paalam';b.onclick=()=>{$('dlg').hidden=true;busy=false};$('ch').append(b)}
function open(x){busy=true;dest=null;cur=x;$('hint').hidden=true;$('dlg').hidden=false;$('who').textContent=x.n;say(x.intro);menu(x);
 if(x.c)x.c.o.rotation.y=Math.atan2(P.o.position.x-x.p.x,P.o.position.z-x.p.z)}
function pan(h){busy=true;$('dlg').hidden=true;$('panel').hidden=false;$('panel').innerHTML=h+'<button id="x">Isara</button>';$('x').onclick=()=>{$('panel').hidden=true;busy=false}}
$('nb').onclick=()=>pan('<h2>Kuwaderno</h2><ul>'+(Object.values(found).map(s=>'<li>'+s+'</li>').join('')||'<li>Wala pang ebidensya.</li>')+'</ul>');
$('ac').onclick=()=>pan('<h2>Sino ang kumuha ng kampana?</h2>'+defs.map(d=>`<button data-s="${d.id}">${d.n}</button>`).join(''));
$('panel').onclick=async e=>{const s=e.target.dataset.s;if(!s)return;
 try{const r=await(await fetch('/api/verdict',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({suspect:s,clues:Object.keys(found).length})})).json();
  pan('<h2>'+(r.solved?'🔔 Nalutas!':'❌ Hindi pa')+'</h2><p>'+(r.msg||r.error)+'</p>');
  if(r.solved)C.forEach(c=>play(c,c.win??'idle'))}
 catch{pan('<p>Hindi maabot ang server. Patakbuhin gamit ang <b>vercel dev</b> o i-deploy sa Vercel.</p>')}};
$('hint').onclick=()=>near&&open(near);
addEventListener('keydown',e=>{K[e.code]=1;if(e.code=='KeyE'&&!busy&&near)open(near)});addEventListener('keyup',e=>K[e.code]=0);
const K={};
$('c').addEventListener('pointerdown',e=>{if(busy)return;const r=new THREE.Raycaster(),p=new V();
 r.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),cam);
 if(r.ray.intersectPlane(new THREE.Plane(new V(0,1,0),0),p))dest=p});
$('go').disabled=false;$('go').textContent='Simulan';
$('go').onclick=()=>{$('title').hidden=true;$('hud').hidden=false;
 open({n:'Salaysay',intro:'Gabi ng pista sa Barrio Balete. Nawala ang pilak na kampana bago maghatinggabi. Kausapin ang tatlong suspek, siyasatin ang kapilya at ang balete, saka akusahan ang may sala. Ikaw ang Inspektor!',q:[]})};

// ---------- Loop ----------
const clk=new THREE.Clock(),v=new V();
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime,q=P.o.position;
 const d=new V((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),0,(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0));
 if(d.lengthSq())dest=null;else if(dest){d.copy(dest).sub(q).setY(0);if(d.length()<.25)dest=null}
 const mv=!busy&&d.lengthSq()>.01;
 if(mv){d.normalize();q.addScaledVector(d,3.8*dt);P.o.rotation.y=Math.atan2(d.x,d.z)}
 for(const[ox,oz,r]of OB){const dx=q.x-ox,dz=q.z-oz,l=Math.hypot(dx,dz)||1;if(l<r){q.x=ox+dx/l*r;q.z=oz+dz/l*r}}
 const l=Math.hypot(q.x,q.z);if(l>20){q.x*=20/l;q.z*=20/l}
 play(P,mv?'walk':'idle');
 near=null;if(!busy){let b=3.2;for(const x of T){const dd=q.distanceTo(x.p);if(dd<b){b=dd;near=x}}}
 $('hint').hidden=!near;if(near)$('hint').textContent='[E] '+near.n;
 [P,...C].forEach(c=>c.mx.update(dt));
 lamps.forEach((m,i)=>{m.rotation.y=t+i;m.position.y=4.3+Math.sin(t*2+i)*.12});
 sway.forEach((f,i)=>f.rotation.z=Math.sin(t*2+i)*.35);
 sky.material.uniforms.t.value=ff.material.uniforms.t.value=t;
 cam.position.lerp(v.set(q.x,7.5,q.z+9.5),.05);cam.lookAt(q.x,1.2,q.z);
 T.forEach(x=>{v.copy(x.p);v.y+=x.h||2;v.project(cam);const on=v.z<1&&q.distanceTo(x.p)<14;x.el.style.display=on?'':'none';
  if(on)x.el.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`});
 R.render(S,cam)})();
