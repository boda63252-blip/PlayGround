import * as THREE from 'three';

const scene=new THREE.Scene(); scene.background=new THREE.Color(0x91a8a1); scene.fog=new THREE.Fog(0x91a8a1,45,170);
const camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,300);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());

scene.add(new THREE.HemisphereLight(0xdde9dc,0x3d4a33,2));
const sun=new THREE.DirectionalLight(0xffe7b5,3.4); sun.position.set(-35,55,25); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;scene.add(sun);

const mat=(c,r=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(0x697b50)); ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
// Roads
function road(a,b,w=3){const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,len),mat(0xc1ad80));m.rotation.x=-Math.PI/2;m.position.set((a.x+b.x)/2,.018,(a.z+b.z)/2);m.rotation.z=-Math.atan2(dx,dz);scene.add(m)}
// Trees
const trunkMat=mat(0x58472f),leafMat=mat(0x36583a);
function tree(x,z,s=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.18*s,1.4*s,7),trunkMat);trunk.position.y=.7*s;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry(.85*s*(1-i*.12),1.25*s,8),leafMat);cone.position.y=(1.45+i*.65)*s;cone.castShadow=true;g.add(cone)}g.position.set(x,0,z);scene.add(g)}
for(let i=0;i<180;i++){let x=(Math.random()-.5)*205,z=(Math.random()-.5)*205;if(Math.hypot(x,z)<16||Math.abs(x)<7||Math.abs(z)<7)continue;tree(x,z,.75+Math.random()*0.65)}
// mountains in distance
for(let i=0;i<22;i++){const ang=i/22*Math.PI*2,r=108+Math.random()*18;const h=12+Math.random()*14;const m=new THREE.Mesh(new THREE.ConeGeometry(8+Math.random()*7,h,7),mat(i%2?0x718078:0x66756c));m.position.set(Math.cos(ang)*r,h/2-1,Math.sin(ang)*r);m.castShadow=true;scene.add(m)}

function city(name,x,z,enemy=true){const g=new THREE.Group();g.position.set(x,0,z);const wallMat=mat(enemy?0x697078:0xb9a268);const roofMat=mat(enemy?0x7e3f35:0x4b663e);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(13,.9,13),wallMat);wall.position.y=.45;wall.receiveShadow=true;wall.castShadow=true;g.add(wall);
  // watchtowers and buildings
  [[-6,-6],[6,-6],[6,6],[-6,6]].forEach(p=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.8,4,8),wallMat);t.position.set(p[0],2,p[1]);t.castShadow=true;g.add(t);const c=new THREE.Mesh(new THREE.ConeGeometry(2,2,8),roofMat);c.position.set(p[0],5,p[1]);c.castShadow=true;g.add(c)});
  for(let i=0;i<5;i++){const bx=(i%3-1)*3,bz=Math.floor(i/3)*3-1;if(Math.abs(bx)<1&&Math.abs(bz)<1)continue;const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.5+(i%2),2.2),mat(enemy?0x9b8d72:0x8f9a74));b.position.set(bx,1.25+i%2*.5,bz);b.castShadow=true;g.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.5,4),roofMat);r.position.set(bx,3.5+i%2*.5,bz);r.rotation.y=Math.PI/4;r.castShadow=true;g.add(r)}
  // gate
  const gate=new THREE.Mesh(new THREE.BoxGeometry(3.4,3.2,.35),mat(0x3d3428));gate.position.set(0,1.6,-6.45);g.add(gate);
  scene.add(g);return {name,x,z,enemy,group:g,wall,roofMat};}
const cities=[city('Highmere',0,-52,false),city('Ravenfall',-58,-25,true),city('Oakenshield',58,-28,true),city('Sunspire',-68,35,true),city('Stoneward',62,42,true),city("Dragon's Rest",15,68,true),city('Greywatch',-25,72,true)];
cities.forEach(c=>road({x:cities[0].x,z:cities[0].z},c));

// King
const king=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.25,6,10),mat(0xb7a568));body.position.y=1.35;body.castShadow=true;king.add(body);
const cape=new THREE.Mesh(new THREE.ConeGeometry(.85,1.8,10),mat(0x7e2523));cape.position.set(0,1.2,-.42);cape.rotation.x=-.2;cape.castShadow=true;king.add(cape);
const head=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mat(0xd0ad82));head.position.y=2.55;head.castShadow=true;king.add(head);
const crown=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.28,8),mat(0xd9b94f,.3));crown.position.y=2.98;crown.castShadow=true;king.add(crown);
const sword=new THREE.Mesh(new THREE.BoxGeometry(.08,1.4,.08),mat(0xdad9ca,.15));sword.position.set(.7,1.25,.2);sword.rotation.z=-.12;sword.castShadow=true;king.add(sword);king.position.set(0,0,-43);scene.add(king);

const army=[];let gold=2400,armyCount=12,won=false;
function soldier(x,z,color=0x5d713e){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.75,5,8),mat(color));b.position.y=.75;b.castShadow=true;g.add(b);const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(0xc4a981));h.position.y=1.55;g.add(h);g.position.set(x,0,z);scene.add(g);army.push(g);return g}
for(let i=0;i<armyCount;i++)soldier(.0+(i%4)*1.3,-40-Math.floor(i/4)*1.2);

let keys={},yaw=0,pitch=.48,mouseDown=false;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')rally();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('mousemove',e=>{if(mouseDown||e.pointerType==='touch')return;yaw-=e.movementX*.002;pitch=Math.max(.25,Math.min(.85,pitch-e.movementY*.001))});
renderer.domElement.addEventListener('mousedown',()=>mouseDown=true);addEventListener('mouseup',()=>mouseDown=false);
let targetYaw=0;

function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
function updateUI(){document.getElementById('gold').textContent=gold.toLocaleString();document.getElementById('army').textContent=armyCount;const owned=cities.filter(c=>!c.enemy).length;document.getElementById('cities').textContent=owned+' / 7';document.getElementById('progress').style.width=((owned-1)/6*100)+'%';updateMap()}
function updateMap(){const pd=document.getElementById('pdot');pd.style.left=(50+king.position.x/220*100)+'%';pd.style.top=(50+king.position.z/220*100)+'%';document.querySelectorAll('.mapcity').forEach(e=>e.remove());cities.forEach(c=>{const d=document.createElement('div');d.className='mapdot mapcity '+(c.enemy?'enemy':'home');d.style.left=(50+c.x/220*100)+'%';d.style.top=(50+c.z/220*100)+'%';document.getElementById('map').appendChild(d)})}

function rally(){const nearest=cities.find(c=>Math.hypot(c.x-king.position.x,c.z-king.position.z)<38);if(nearest&&armyCount<60){armyCount++;gold-=0;soldier(king.position.x+(Math.random()-.5)*2,king.position.z+(Math.random()-.5)*2);updateUI();toast(nearest.name+' answers the royal banner')}else toast('Army mustered near the banner')}
document.getElementById('rally').onclick=rally;
document.getElementById('train').onclick=()=>{if(gold>=40&&armyCount<60){gold-=40;armyCount++;soldier(king.position.x+(Math.random()-.5)*2,king.position.z+(Math.random()-.5)*2);updateUI();toast('A sworn sword joins your army')}else toast(gold<40?'The royal treasury is short':'Army limit reached')};

document.getElementById('attack').onclick=attack;
function attack(){if(won)return;const c=cities.find(c=>c.enemy&&Math.hypot(c.x-king.position.x,c.z-king.position.z)<15);if(!c){toast('Ride to an enemy city gate');return}if(armyCount<8){toast('The army is too small to storm the walls');return}const cost=8+Math.floor(cities.filter(x=>!x.enemy).length*2);if(armyCount>=cost){armyCount-=Math.floor(cost*.35);c.enemy=false;c.wall.material.color.setHex(0xb9a268);c.roofMat.color.setHex(0x4b663e);gold+=350;updateUI();toast(c.name+' has sworn fealty');if(cities.every(x=>!x.enemy)){won=true;document.getElementById('decree').textContent='The realm is yours — long live the king';toast('VALORYA IS UNITED!')} }else toast('Reinforce your army before battle')}

// Touch joystick
let touchX=0,touchY=0;renderer.domElement.addEventListener('touchstart',e=>{const t=e.touches[0];touchX=t.clientX;touchY=t.clientY},{passive:true});renderer.domElement.addEventListener('touchmove',e=>{const t=e.touches[0];const dx=t.clientX-touchX,dy=t.clientY-touchY;keys.w=dy<-15;keys.s=dy>15;keys.a=dx<-15;keys.d=dx>15;touchX=t.clientX;touchY=t.clientY;yaw-=dx*.004},{passive:true});renderer.domElement.addEventListener('touchend',()=>{keys.w=keys.s=keys.a=keys.d=false},{passive:false});

updateUI();
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);let dx=0,dz=0;if(keys.w)dz-=1;if(keys.s)dz+=1;if(keys.a)dx-=1;if(keys.d)dx+=1;if(dx||dz){const len=Math.hypot(dx,dz);dx/=len;dz/=len;const sp=(keys.shift?10:6)*dt;const sin=Math.sin(yaw),cos=Math.cos(yaw);king.position.x+=(dx*cos-dz*sin)*sp;king.position.z+=(dx*sin+dz*cos)*sp;king.rotation.y=yaw+Math.atan2(dx,dz);king.position.x=Math.max(-98,Math.min(98,king.position.x));king.position.z=Math.max(-98,Math.min(98,king.position.z));army.forEach((s,i)=>{const follow=(i%2?.8:1)*1.5;const ox=(i%4-1.5)*.9,oz=-1.5-Math.floor(i/4)*.65;s.position.x+=(king.position.x+ox-s.position.x)*dt*3;s.position.z+=(king.position.z+oz-s.position.z)*dt*3;s.rotation.y=king.rotation.y})}
  const dist=18,camH=11;camera.position.x=king.position.x-Math.sin(yaw)*dist;camera.position.z=king.position.z-Math.cos(yaw)*dist;camera.position.y=camH+pitch*6;camera.lookAt(king.position.x,1.6,king.position.z);
  renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
