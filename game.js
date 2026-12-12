import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.getElementById('game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x080e11);
scene.fog=new THREE.FogExp2(0x10191b,0.023);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.08,180);
camera.position.set(0,1.68,13);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=0.82;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x82949a,0x151819,0.42));
const moon=new THREE.DirectionalLight(0x9aaeb4,0.55);moon.position.set(-12,22,8);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const ambient=new THREE.AmbientLight(0x263336,0.22);scene.add(ambient);

const mat=(color,roughness=0.9)=>new THREE.MeshStandardMaterial({color,roughness});
const asphalt=mat(0x202728),sidewalk=mat(0x454947),wallA=mat(0x55534c),wallB=mat(0x3e4948),roofMat=mat(0x242b2c),dark=mat(0x111819),wood=mat(0x493b2e),glass=new THREE.MeshStandardMaterial({color:0x172b30,roughness:.24,metalness:.15}),litGlass=new THREE.MeshStandardMaterial({color:0xc39c59,emissive:0x9b6928,emissiveIntensity:1.6}),doorMat=mat(0x302a24);
function box(w,h,d,material,x,y,z,cast=true,receive=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;scene.add(m);return m}
function groundPlane(w,d,material,x,z){return box(w,.18,d,material,x,-.13,z,false,true)}
groundPlane(130,150,asphalt,0,-38);
for(let s of [-1,1]){groundPlane(5,150,sidewalk,s*9,-38);groundPlane(1,150,dark,s*11.7,-38)}
// Road markings
for(let z=20;z>-105;z-=13)box(.18,.025,5,mat(0x727975),0,-.025,z,false,false);
// Houses with layered facades, roofs, porches, windows, doors, steps and house numbers
const houses=[];
function makeHouse(x,z,side,index){
 const width=6.2+((index%3)*.35),depth=6.4,height=4.2+(index%2)*.35;
 const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
 const body=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),index%2?wallA:wallB);body.position.y=height/2;body.castShadow=true;body.receiveShadow=true;group.add(body);
 // gabled roof made from two sloping planes
 const roofGeo=new THREE.BufferGeometry();
 const verts=[-width/2-.35,height,-depth/2-.35, 0,height+2.25,-depth/2-.35, 0,height+2.25,depth/2+.35, -width/2-.35,height,depth/2+.35,
              width/2+.35,height,-depth/2-.35, 0,height+2.25,-depth/2-.35, 0,height+2.25,depth/2+.35, width/2+.35,height,depth/2+.35];
 roofGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roofGeo.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);roofGeo.computeVertexNormals();
 const roof=new THREE.Mesh(roofGeo,new THREE.MeshStandardMaterial({color:0x242a2a,roughness:1,side:THREE.DoubleSide}));roof.castShadow=true;group.add(roof);
 // front facade points toward road (center)
 const frontZ=side===1?depth/2+.055:-depth/2-.055;
 const door=new THREE.Mesh(new THREE.BoxGeometry(1.05,2.25,.13),doorMat);door.position.set(0,1.13,frontZ);group.add(door);
 const knob=new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),mat(0xb49b6a,.35));knob.position.set(.36,1.12,frontZ+(side===1?.09:-.09));group.add(knob);
 // windows, frames and occasional warm light
 for(const wx of [-1.9,1.9]){
  const frame=new THREE.Mesh(new THREE.BoxGeometry(1.42,1.35,.18),dark);frame.position.set(wx,2.45,frontZ);group.add(frame);
  const win=new THREE.Mesh(new THREE.BoxGeometry(1.16,1.1,.08),(index%4===0&&wx>0)?litGlass:glass);win.position.set(wx,2.45,frontZ+(side===1?.105:-.105));group.add(win);
  const mullion=new THREE.Mesh(new THREE.BoxGeometry(.045,1.1,.1),wood);mullion.position.set(wx,2.45,frontZ+(side===1?.16:-.16));group.add(mullion);
  const sill=new THREE.Mesh(new THREE.BoxGeometry(1.55,.12,.3),wood);sill.position.set(wx,1.77,frontZ+(side===1?.12:-.12));group.add(sill);
 }
 const porchRoof=box(width*.55,.18,1.25,roofMat,x,3.05,z+side*(depth/2+.62),true,true);porchRoof.parent.remove(porchRoof);group.add(porchRoof);porchRoof.position.set(0,3.05,side*(depth/2+.62));
 const porchPost1=new THREE.Mesh(new THREE.BoxGeometry(.13,2.8,.13),wood);porchPost1.position.set(-width*.27,1.4,side*(depth/2+1.12));group.add(porchPost1);
 const porchPost2=porchPost1.clone();porchPost2.position.x=width*.27;group.add(porchPost2);
 const step=new THREE.Mesh(new THREE.BoxGeometry(2.2,.22,.85),sidewalk);step.position.set(0,.05,side*(depth/2+.48));group.add(step);
 const numCanvas=document.createElement('canvas');numCanvas.width=128;numCanvas.height=128;const ctx=numCanvas.getContext('2d');ctx.fillStyle='#d5d0bd';ctx.fillRect(0,0,128,128);ctx.fillStyle='#1b2423';ctx.font='bold 72px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(index).padStart(2,'0'),64,67);
 const numTex=new THREE.CanvasTexture(numCanvas);const numMesh=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:numTex}));numMesh.position.set(-.72,2.75,frontZ+(side===1?.13:-.13));numMesh.rotation.y=side===1?0:Math.PI;group.add(numMesh);
 // foundation
 const foundation=new THREE.Mesh(new THREE.BoxGeometry(width+.2,.28,depth+.2),mat(0x343b39));foundation.position.y=.02;group.add(foundation);
 houses.push({group,x,z,side,index,doorWorld:new THREE.Vector3(x,0,z+side*(depth/2+.12)),door,depth,width});
}
let idx=1;
for(let z=16;z>-100;z-=13){makeHouse(-14,z,-1,idx++);makeHouse(14,z,1,idx++);}

// Destinazione narrativa: Casa 07, costruita sul fondo della via
const house07 = new THREE.Group(); house07.position.set(0,0,-34); scene.add(house07);
const h07wall = new THREE.Mesh(new THREE.BoxGeometry(9,4.6,6),wallA); h07wall.position.y=2.3; h07wall.castShadow=true; h07wall.receiveShadow=true; house07.add(h07wall);
const h07roof = new THREE.Mesh(new THREE.ConeGeometry(6.6,2.6,4),roofMat); h07roof.rotation.y=Math.PI/4; h07roof.position.y=5.8; h07roof.scale.z=.82; h07roof.castShadow=true; house07.add(h07roof);
const h07door = new THREE.Mesh(new THREE.BoxGeometry(1.25,2.5,.16),doorMat); h07door.position.set(0,1.25,3.08); house07.add(h07door);
const h07knob = new THREE.Mesh(new THREE.SphereGeometry(.065,10,10),mat(0xc0a16a,.35)); h07knob.position.set(.42,1.2,3.2); house07.add(h07knob);
for(const wx of [-2.7,2.7]){
 const wf=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.5,.18),dark);wf.position.set(wx,2.65,3.08);house07.add(wf);
 const ww=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.25,.08),wx>0?litGlass:glass);ww.position.set(wx,2.65,3.19);house07.add(ww);
 const cross=new THREE.Mesh(new THREE.BoxGeometry(.06,1.25,.1),wood);cross.position.set(wx,2.65,3.25);house07.add(cross);
}
const h07porch=new THREE.Mesh(new THREE.BoxGeometry(4.5,.18,1.5),roofMat);h07porch.position.set(0,3.1,3.8);house07.add(h07porch);
for(const x of [-2,2]){const post=new THREE.Mesh(new THREE.BoxGeometry(.13,3,.13),wood);post.position.set(x,1.5,4.35);house07.add(post)}
const h07signCanvas=document.createElement('canvas');h07signCanvas.width=256;h07signCanvas.height=96;
const h07ctx=h07signCanvas.getContext('2d');h07ctx.fillStyle='#252c29';h07ctx.fillRect(0,0,256,96);h07ctx.fillStyle='#d9d4c2';h07ctx.font='bold 54px sans-serif';h07ctx.textAlign='center';h07ctx.textBaseline='middle';h07ctx.fillText('CASA 07',128,49);
const h07sign=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(h07signCanvas)}));h07sign.position.set(0,3.55,3.12);house07.add(h07sign);
const h07lamp=new THREE.PointLight(0xc69b69,.8,8);h07lamp.position.set(0,3.2,4.1);house07.add(h07lamp);
// Side alleys, fences, bins and trees
for(let z=10;z>-100;z-=19){
 for(let s of [-1,1]){
  const tx=s*22.2;
  const trunk=box(.45,3,.45,wood,tx,1.4,z,false,true);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(2.1,5,7),mat(0x182522));crown.position.set(tx,5,z);crown.castShadow=true;scene.add(crown);
  box(1.1,1.2,1.1,mat(0x26302e),s*10.4,.55,z+4);
 }
}
// Street lamps
const lampBulbs=[];
for(let z=12;z>-100;z-=24){
 for(let s of [-1,1]){
  const x=s*7.7;box(.16,5.5,.16,dark,x,2.7,z,false,true);box(.85,.13,.28,dark,x+s*.35,5.35,z);
  const bulb=new THREE.PointLight(0xe4c58c,1.25,15,2);bulb.position.set(x+s*.35,5.05,z);scene.add(bulb);lampBulbs.push(bulb);
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xffdca2}));sphere.position.copy(bulb.position);scene.add(sphere);
 }
}
// House 07 is a little further down the street and has a lit upstairs window
const targetHouse=houses.find(h=>h.index===7);
// clue and gate
const clueGeo=new THREE.BoxGeometry(.34,.035,.23);const clueMat=new THREE.MeshStandardMaterial({color:0xbba77b,emissive:0x44351e});
const clue=new THREE.Mesh(clueGeo,clueMat);clue.position.set(1,.04,-17);clue.rotation.y=.4;scene.add(clue);
const clueGlow=new THREE.PointLight(0xc69b58,.65,4);clueGlow.position.set(1,.6,-17);scene.add(clueGlow);
// interior room hidden behind front door: room appears when player gets close and interacts
const interior=new THREE.Group();scene.add(interior);interior.visible=false;
const ix=0, iz=-39;
const floor=new THREE.Mesh(new THREE.BoxGeometry(9,.2,9),mat(0x302f2a));floor.position.set(ix,0,iz);interior.add(floor);
for(const [x,y,z,w,h,d] of [[ix,2.2,iz-4.5,9,4.4,.2],[ix,2.2,iz+4.5,9,4.4,.2],[ix-4.5,2.2,iz,.2,4.4,9],[ix+4.5,2.2,iz,.2,4.4,9]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(0x46413a));m.position.set(x,y,z);interior.add(m)}
const ceiling=new THREE.Mesh(new THREE.BoxGeometry(9,.2,9),mat(0x252928));ceiling.position.set(ix,4.4,iz);interior.add(ceiling);
const table=new THREE.Mesh(new THREE.BoxGeometry(2,.18,1.2),wood);table.position.set(0,1.05,iz-1);interior.add(table);
for(const x of [-.8,.8]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,1,.12),wood);leg.position.set(x,.5,iz-1);interior.add(leg)}
const note=new THREE.Mesh(new THREE.BoxGeometry(.45,.025,.32),mat(0xd0c8ae));note.position.set(.25,1.17,iz-1);interior.add(note);
const insideLamp=new THREE.PointLight(0xb98d55,1.1,10);insideLamp.position.set(0,3.7,iz-1);interior.add(insideLamp);

// Player
const player={pos:new THREE.Vector3(0,1.68,13),yaw:Math.PI,pitch:0,speed:5.0};
camera.position.copy(player.pos);
const flashlight=new THREE.SpotLight(0xe0e8df,4.5,30,Math.PI/7,.38,1.3);flashlight.position.copy(camera.position);flashlight.target.position.set(0,1.3,-1);scene.add(flashlight,flashlight.target);
const flashTarget=new THREE.Object3D();scene.add(flashTarget);flashlight.target=flashTarget;
let flashOn=true,battery=100,hasClue=false,inside=false,gameStarted=false,interacted=false;
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='f')toggleFlash();if(e.key.toLowerCase()==='e')interact()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toggleFlash(){flashOn=!flashOn;flashlight.visible=flashOn;document.querySelector('#flashlight b').textContent=flashOn?'ON':'OFF'}
document.getElementById('flashlight').addEventListener('click',toggleFlash);
function say(t){const el=document.getElementById('message');el.textContent=t;el.style.opacity=1;clearTimeout(say.timer);say.timer=setTimeout(()=>el.style.opacity=0,2600)}
function interact(){
 if(!gameStarted)return;
 if(!hasClue&&player.pos.distanceTo(clue.position)<2.2){hasClue=true;clue.visible=false;clueGlow.visible=false;document.getElementById('objective').textContent='RAGGIUNGI CASA 07';document.getElementById('hint').textContent='Hai trovato un biglietto: “Non aprire quando senti bussare.”';say('Hai raccolto il biglietto. La casa 07 ti aspetta.');return}
 if(player.pos.distanceTo(new THREE.Vector3(0,1.68,-28.5))<4.0&&!inside){inside=true;player.pos.set(0,1.68,-34.5);interior.visible=true;document.getElementById('objective').textContent='ESAMINA IL TAVOLO';document.getElementById('hint').textContent='La porta della casa 07 si è aperta. Qualcuno è stato qui.';say('La porta si apre lentamente…');return}
 if(inside&&player.pos.distanceTo(new THREE.Vector3(.25,1.2,iz-1))<2.2&&!interacted){interacted=true;document.getElementById('objective').textContent='CAPITOLO 1 COMPLETATO';document.getElementById('hint').textContent='Fine del primo capitolo — qualcosa si muove al piano di sopra.';say('Sul foglio c’è scritto il tuo nome.');return}
 say('Non c’è niente da usare qui.');
}
document.getElementById('interact').addEventListener('click',interact);
// touch joystick
let joy={active:false,id:null,x:0,y:0};const joyEl=document.getElementById('joystick'),stick=document.getElementById('stick');
joyEl.addEventListener('pointerdown',e=>{joy.active=true;joy.id=e.pointerId;joyEl.setPointerCapture(e.pointerId);moveJoy(e)});
joyEl.addEventListener('pointermove',e=>{if(joy.active&&e.pointerId===joy.id)moveJoy(e)});
function moveJoy(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=35,scale=Math.min(1,max/(len||1));joy.x=dx/max;joy.y=dy/max;const sx=dx*scale,sy=dy*scale;stick.style.transform=`translate(${sx}px,${sy}px)`}
function endJoy(e){if(e.pointerId===joy.id){joy.active=false;joy.x=0;joy.y=0;stick.style.transform='translate(0,0)'}}
joyEl.addEventListener('pointerup',endJoy);joyEl.addEventListener('pointercancel',endJoy);
let look={active:false,x:0,y:0};const lookPad=document.getElementById('look-pad');
lookPad.addEventListener('pointerdown',e=>{look.active=true;look.x=e.clientX;look.y=e.clientY;lookPad.setPointerCapture(e.pointerId)});
lookPad.addEventListener('pointermove',e=>{if(!look.active)return;const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;player.yaw-=dx*.0042;player.pitch=Math.max(-.8,Math.min(.8,player.pitch-dy*.0035))});
lookPad.addEventListener('pointerup',()=>look.active=false);lookPad.addEventListener('pointercancel',()=>look.active=false);
document.getElementById('start').addEventListener('click',()=>{gameStarted=true;document.getElementById('start-screen').style.display='none';if(matchMedia('(pointer:fine)').matches&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();say('Benvenuto a Silent Town. Cerca il biglietto.');});
renderer.domElement.addEventListener('click',()=>{if(gameStarted&&matchMedia('(pointer:fine)').matches&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock()});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){player.yaw-=e.movementX*.0022;player.pitch=Math.max(-.8,Math.min(.8,player.pitch-e.movementY*.002))}});
function collides(p){
 // keep player in road / walkable shoulders; avoid house footprints
 if(Math.abs(p.x)>8.7||p.z>22||p.z< -108)return true;
 if(!inside && p.z < -30.0 && Math.abs(p.x)<4.7)return true;
 for(const h of houses){if(Math.abs(p.x-h.x)<h.width/2+.45&&Math.abs(p.z-h.z)<h.depth/2+.45)return true}
 return false;
}
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(gameStarted){
  let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0) + (-joy.y);
  let r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0) + joy.x;
  const len=Math.hypot(f,r);if(len>1){f/=len;r/=len}
  const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
  const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
  const delta=forward.multiplyScalar(f*player.speed*dt).add(right.multiplyScalar(r*player.speed*dt));
  const next=player.pos.clone().add(delta);if(!collides(next))player.pos.copy(next);
  camera.position.copy(player.pos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
  flashlight.position.copy(camera.position);flashTarget.position.copy(camera.position).add(new THREE.Vector3(-Math.sin(player.yaw),Math.sin(player.pitch),-Math.cos(player.yaw)).multiplyScalar(15));
  if(flashOn&&battery>0){battery=Math.max(0,battery-dt*.11);if(battery===0){flashOn=false;flashlight.visible=false;document.querySelector('#flashlight b').textContent='OFF'}}
  document.getElementById('battery').textContent='TORCIA '+Math.round(battery)+'%';
  if(!hasClue&&player.pos.distanceTo(clue.position)<2.4)document.getElementById('hint').textContent='Premi INTERAGISCI per raccogliere il biglietto.';
  else if(!inside&&player.pos.distanceTo(new THREE.Vector3(0,1.68,-28.5))<4.2)document.getElementById('hint').textContent='Premi INTERAGISCI per entrare nella casa 07.';
  else if(inside&&player.pos.distanceTo(new THREE.Vector3(.25,1.2,iz-1))<2.4)document.getElementById('hint').textContent='Premi INTERAGISCI per leggere il foglio.';
 }
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
