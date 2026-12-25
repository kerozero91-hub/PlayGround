import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const game=document.getElementById('game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91a38a); scene.fog=new THREE.FogExp2(0x87977d,.012);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; game.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbfd1b7,0x4b4a32,2.0));
const sun=new THREE.DirectionalLight(0xffe7b0,3.2); sun.position.set(-45,70,25); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=sun.shadow.camera.bottom=-65; sun.shadow.camera.right=sun.shadow.camera.top=65; scene.add(sun);

const rand=(n)=>{let x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x)};
const groundMat=new THREE.MeshStandardMaterial({color:0x6f8157,roughness:1});
const geo=new THREE.PlaneGeometry(220,220,80,80); const pos=geo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,(Math.sin(x*.07)*1.1+Math.cos(y*.09)*.9+rand(i)*.35)*.35)}
geo.computeVertexNormals(); const ground=new THREE.Mesh(geo,groundMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.9})}
function box(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
function cylinder(x,y,z,r,h,m,segments=8){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.8,h,segments),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}

// Ruined stone walls and road
const stone=mat(0x777963), darkStone=mat(0x5e6254);
for(let i=-5;i<6;i++){box(i*5,0,26,4.6,1.1,1.2,stone); if(i%2===0)box(i*5,1.1,26,4.1,.8,1.1,darkStone)}
box(-27,0,0,1.8,3.2,30,stone); box(-29,0,-16,12,3.2,1.8,stone); box(-29,0,16,12,3.2,1.8,stone);

// Archway
box(-7,0,26,2.5,5.4,2.2,darkStone); box(7,0,26,2.5,5.4,2.2,darkStone); box(0,4.4,26,16,1.4,2.2,stone);

// Village buildings
function hut(x,z,rx=.8,rz=.8){const wood=mat(0x5a3d27), wall=mat(0xa09168),roof=mat(0x4a3827);
  box(x,0,z,12*rx,5*rz,10*rz,wall); const r=new THREE.Mesh(new THREE.ConeGeometry(9*rx,5*rz,4),roof);r.position.set(x,5*rz,z);r.rotation.y=Math.PI/4;r.castShadow=true;scene.add(r);box(x+2.2*rx,0,z+5*rz,.8,3.4*rz,.25,wood)}
hut(-38,-20,.9,.9); hut(-54,-5,.75,.85); hut(-24,-42,.9,.75);

// Tree generator
const trunks=[]; const foliage=mat(0x2d502f), foliage2=mat(0x3d6037), bark=mat(0x493425);
function tree(x,z,s=1){cylinder(x,0,z,1.1*s,7*s,bark,7);const y=6*s;for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry((4-i*.7)*s,5*s,7),i%2?foliage:foliage2);c.position.set(x,y+i*2.5*s,z);c.castShadow=true;scene.add(c)}trunks.push({x,z,r:1.6*s})}
for(let i=0;i<72;i++){let x=(rand(i*3)-.5)*190,z=(rand(i*7)-.5)*190;if(Math.abs(x)<18&&z>-42&&z<38)continue;if(x<-18&&z<-10&&z>-48)continue;tree(x,z,.75+rand(i*11)*.6)}
// Pine clusters and rocks
for(let i=0;i<55;i++){let x=(rand(i*13+.2)-.5)*200,z=(rand(i*19+.8)-.5)*200;if(Math.abs(x)<12&&z>-30&&z<35)continue;if(rand(i*5)>.45)box(x,0,z,.8+rand(i)*1.8,.7+rand(i*2)*1.2,1.5+rand(i*3)*1.2,stone)}

// campfire
const firePos=new THREE.Vector3(-14,0,-2); for(let i=0;i<8;i++){let a=i*Math.PI/4;box(firePos.x+Math.cos(a)*2.8,0,firePos.z+Math.sin(a)*2.8,1,.55,1,mat(0x50483a))}
const fire=new THREE.PointLight(0xff9a43,4,24);fire.position.set(-14,2,-2);scene.add(fire);
function flame(x,y,z,s,c){const f=new THREE.Mesh(new THREE.ConeGeometry(.7*s,2.5*s,7),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9}));f.position.set(x,y,z);scene.add(f);return f}
const flames=[flame(-14,1,-2,1,0xff7b22),flame(-14,1,-2,.7,0xffd36a)];

function person(x,z,shirt,bodyScale=1){const g=new THREE.Group();const skin=mat(0xd1af82),pants=mat(0x3a3e31),cloth=mat(shirt),hair=mat(0x3b2a20);
 const torso=new THREE.Mesh(new THREE.CylinderGeometry(.8*bodyScale,1*bodyScale,2.7*bodyScale,7),cloth);torso.position.y=2.8*bodyScale;torso.castShadow=true;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.72*bodyScale,10,8),skin);head.position.y=5*bodyScale;head.castShadow=true;g.add(head);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.78*bodyScale,.78*bodyScale,.18*bodyScale,10),hair);cap.position.y=5.55*bodyScale;g.add(cap);
 for(let side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.28*bodyScale,.34*bodyScale,2*bodyScale,7),pants);leg.position.set(side*.42*bodyScale,1.25*bodyScale,0);leg.castShadow=true;g.add(leg)}g.position.set(x,0,z);scene.add(g);return g}
const player=person(0,8,0x66705a,1); player.userData.v= new THREE.Vector3();
const ranger=person(-14,-2,0x8d6d43,.95); const wolf=person(24,-18,0x4b4a43,.85); wolf.scale.z=.65;

// sword
const sword=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,2.2),mat(0xbfc6ba));sword.position.set(.9,3,.8);sword.rotation.x=-.2;player.add(sword);

const keys={};let attacking=0,dialogue=false,questStage=0,playerHP=100,wolfHP=5,wolfAlive=true,attackCooldown=0,damageFlash=0,won=false;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='Space'){e.preventDefault();attack()}});addEventListener('keyup',e=>keys[e.code]=false);
function attack(){if(attacking>0||dialogue||won)return;attacking=.32;sword.rotation.x=-1.4;
  if(wolfAlive&&questStage===1&&player.position.distanceTo(wolf.position)<7){wolfHP--;document.getElementById('enemyHealth').classList.add('show');document.querySelector('#enemyHealth i').style.width=(wolfHP/5*100)+'%';if(wolfHP<=0){wolfAlive=false;wolf.visible=false;questStage=2;document.getElementById('questText').textContent='Report back to Theron';document.getElementById('enemyHealth').classList.remove('show');toast('Shadow Wolf defeated');document.querySelector('#xp i').style.width='82%'}} }
function interact(){if(dialogue){dialogue=false;document.getElementById('dialogue').classList.remove('show');return}
  if(player.position.distanceTo(ranger.position)<7){dialogue=true;document.getElementById('dialogue').classList.add('show');document.getElementById('dialogueName').textContent='THERON, THE RANGER';
  if(questStage===0){questStage=1;document.getElementById('dialogueText').textContent='“The southern watch is lost. A pack prowls the old crossing... bring me proof of their leader, and I will mend your blade.”';document.getElementById('questText').textContent='Defeat the shadow wolf';toast('Quest: Defeat the shadow wolf');}
  else if(questStage===1){document.getElementById('dialogueText').textContent='“Find the shadow wolf near the southern ruins. Strike swiftly, and do not let it close.”';}
  else if(questStage===2){won=true;questStage=3;document.getElementById('dialogueText').textContent='“You faced the shadow and survived. Whisperwood will remember your name. Chapter I is complete.”';document.getElementById('questText').textContent='Chapter complete';toast('Quest Complete');document.querySelector('#xp i').style.width='100%';}
  else{document.getElementById('dialogueText').textContent='“The road is quiet again. Rest, for the wood has more secrets than one chapter can hold.”';}
  }}
function toast(text){const el=document.getElementById('toast');el.textContent=text;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}

// touch
const stick=document.getElementById('stick');let touchV={x:0,y:0};stick.addEventListener('pointermove',e=>{const r=stick.getBoundingClientRect();touchV.x=(e.clientX-r.left-r.width/2)/50;touchV.y=(e.clientY-r.top-r.height/2)/50});stick.addEventListener('pointerup',()=>touchV={x:0,y:0});document.getElementById('attack').addEventListener('pointerdown',attack);

function blocked(p){for(const t of trunks)if(Math.hypot(p.x-t.x,p.z-t.z)<t.r)return true;return Math.abs(p.x)>105||Math.abs(p.z)>105}
const clock=new THREE.Clock();let walk=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+touchV.x;let dz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+touchV.y;
 const len=Math.hypot(dx,dz);if(len>0&&!dialogue){dx/=Math.max(1,len);dz/=Math.max(1,len);const nx=player.position.x+dx*7*dt,nz=player.position.z+dz*7*dt;if(!blocked({x:nx,z:player.position.z}))player.position.x=nx;if(!blocked({x:player.position.x,z:nz}))player.position.z=nz;player.rotation.y=Math.atan2(dx,dz);walk+=dt*9;player.children.forEach((c,i)=>{if(i<4)return});}
 if(attacking>0){attacking-=dt;if(attacking<=0)sword.rotation.x=-.2}ranger.rotation.y=.2+Math.sin(clock.elapsedTime)*.08;
 if(wolfAlive){wolf.rotation.y=-clock.elapsedTime*.12;if(questStage===1){const d=player.position.distanceTo(wolf.position);if(d<15&&d>4){const dir=new THREE.Vector3().subVectors(player.position,wolf.position).normalize();wolf.position.addScaledVector(dir,dt*2.2)}if(d<5){attackCooldown-=dt;if(attackCooldown<=0){attackCooldown=1.1;playerHP=Math.max(0,playerHP-12);document.querySelector('#hp i').style.width=playerHP+'%';damageFlash=.25;if(playerHP<=0){playerHP=100;document.querySelector('#hp i').style.width='100%';player.position.set(0,0,8);toast('You awaken near the ranger')}}}}}
 const dist=player.position.distanceTo(ranger.position);const prompt=document.getElementById('prompt');prompt.className=dist<7?'show':'';prompt.textContent=dist<7?'[ E ] Speak':'';
 const target=new THREE.Vector3(player.position.x,0,player.position.z);camera.position.lerp(new THREE.Vector3(player.position.x-17,17,player.position.z+22),.08);camera.lookAt(target);
 fire.intensity=3.5+Math.sin(clock.elapsedTime*8)*.7;flames[0].scale.y=1+Math.sin(clock.elapsedTime*7)*.15;flames[1].scale.y=.8+Math.cos(clock.elapsedTime*9)*.2;
 drawMap();renderer.render(scene,camera)}

function drawMap(){const c=document.getElementById('minimap'),ctx=c.getContext('2d');ctx.clearRect(0,0,178,178);ctx.fillStyle='#2d422b';ctx.fillRect(0,0,178,178);ctx.strokeStyle='rgba(205,196,137,.18)';ctx.lineWidth=1;for(let i=0;i<178;i+=18){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,178);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(178,i);ctx.stroke()}ctx.fillStyle='#a79b67';ctx.beginPath();ctx.ellipse(89,89,8,65,Math.PI/2-.15,0,Math.PI*2);ctx.fill();const px=89-player.position.x*.55,pz=89-player.position.z*.55;ctx.fillStyle='#ddd1a0';ctx.beginPath();ctx.moveTo(px,pz-6);ctx.lineTo(px-4,pz+5);ctx.lineTo(px+4,pz+5);ctx.closePath();ctx.fill();ctx.fillStyle='#b9a15e';ctx.beginPath();ctx.arc(89+(ranger.position.x-player.position.x)*.55,89+(ranger.position.z-player.position.z)*.55,3,0,7);ctx.fill()}

camera.position.set(-17,17,30);animate();
