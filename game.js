import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s), root=$('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x10191b); scene.fog=new THREE.FogExp2(0x172123,.012);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.08,180);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12; root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb9cbd0,0x252a27,1.05));
scene.add(new THREE.AmbientLight(0x718078,.32));
const moon=new THREE.DirectionalLight(0xb9cbd0,.82);moon.position.set(-15,24,12);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const M={road:mat(0x252c2c),pavement:mat(0x555750),wall1:mat(0x565249),wall2:mat(0x45504d),roof:mat(0x242b2a),dark:mat(0x141b1a),wood:mat(0x4b3b2b),glass:mat(0x1c3032),door:mat(0x332b23),metal:mat(0x555d59,.5),paper:mat(0xd0c8b1),red:mat(0x4c2926)};
function mesh(geo,material,x,y,z,parent=scene){let o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cube(w,h,d,m,x,y,z,parent=scene){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent)}
cube(24,.18,150,M.road,0,-.12,-35);
for(const s of [-1,1]){cube(5,.18,150,M.pavement,s*14,-.12,-35);cube(.22,.2,150,M.dark,s*11.4,-.08,-35)}
for(let z=18;z>-105;z-=13)cube(.16,.025,4.4,mat(0x747b73),0,-.015,z);
const houses=[],doors=[],pickups=[],lights=[];
function addHouse(x,z,side,n,hero=false){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);let w=hero?9:6.1,h=hero?4.7:4.15,d=hero?6.5:6;
 const front=side===1?d/2+.08:-d/2-.08, rot=side===1?0:Math.PI;
 let door,doorPivot=null;
 if(hero){
  const dw=1.65,th=.2;
  cube(.2,h,d,M.wall1,-w/2+.1,h/2,0,g);cube(.2,h,d,M.wall1,w/2-.1,h/2,0,g);
  cube(w,h,th,M.wall1,0,h/2,-d/2+.1,g);
  cube((w-dw)/2,h,th,M.wall1,-(w+dw)/4,h/2,d/2-.1,g);
  cube((w-dw)/2,h,th,M.wall1,(w+dw)/4,h/2,d/2-.1,g);
  cube(dw,h-2.5,th,M.wall1,0,2.5+(h-2.5)/2,d/2-.1,g);
  doorPivot=new THREE.Group();doorPivot.position.set(-dw/2,0,front);g.add(doorPivot);
  door=cube(dw,2.5,.13,M.door,dw/2,1.25,0,doorPivot);
  mesh(new THREE.SphereGeometry(.065,10,8),M.metal,dw-.16,1.15,.1,doorPivot);
 }else{
  cube(w,h,d,(n%2?M.wall1:M.wall2),0,h/2,0,g);
  door=cube(1.05,2.2,.16,M.door,0,1.1,front,g);door.rotation.y=rot;
  mesh(new THREE.SphereGeometry(.065,10,8),M.metal,.4,1.15,front+(side===1?.12:-.12),g);
 }
 const roof=mesh(new THREE.ConeGeometry(hero?7:4.8,hero?2.8:2.2,4),M.roof,0,h+(hero?1.1:.85),0,g);roof.rotation.y=Math.PI/4;roof.scale.z=.88;
 for(const wx of (hero?[-2.8,2.8]:[-1.85,1.85])){
  cube(1.48,1.48,.18,M.dark,wx,2.55,front,g);
  const win=cube(1.22,1.22,.08,(hero&&wx>0)||(!hero&&n%7===0&&wx>0)?new THREE.MeshStandardMaterial({color:0xb98d55,emissive:0x9b6928,emissiveIntensity:1.35}):M.glass,wx,2.55,front+(side===1?.12:-.12),g);
  cube(.06,1.25,.1,M.wood,wx,2.55,front+(side===1?.18:-.18),g);
  cube(1.6,.12,.28,M.wood,wx,1.78,front+(side===1?.16:-.16),g);
 }
 cube(hero?5:3.5,.18,1.2,M.roof,0,3.2,side*(d/2+.65),g);
 for(const px of (hero?[-2.1,2.1]:[-1.45,1.45]))cube(.13,2.9,.13,M.wood,px,1.45,side*(d/2+1.15),g);
 cube(2.4,.22,.85,M.pavement,0,.05,side*(d/2+.45),g);
 const c=document.createElement('canvas');c.width=128;c.height=128;let cx=c.getContext('2d');cx.fillStyle='#d5d0bd';cx.fillRect(0,0,128,128);cx.fillStyle='#1b2423';cx.font='bold 72px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(String(n).padStart(2,'0'),64,67);
 let sign=mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}),-.72,2.8,front+(side===1?.15:-.15),g);sign.rotation.y=rot;
 houses.push({x,z,w,d,g,n,hero});
 if(hero){const lamp=new THREE.PointLight(0xe6b978,2.0,15);lamp.position.set(0,3.4,side*(d/2+1));g.add(lamp);doors.push({x,z,side,d,hero:true,open:false,angle:0,pivot:doorPivot,mesh:door,group:g,frontZ:z+front,doorWidth:1.65})}
 else doors.push({x,z,side,d,hero:false,open:false,mesh:door,group:g});
}
let n=1;for(let z=15;z>-96;z-=14){addHouse(-14,z,-1,n++);addHouse(14,z,1,n++)}
addHouse(0,-38,1,7,true);
for(let z=10;z>-100;z-=21)for(const s of [-1,1]){
 const x=s*22;cube(.42,3,.42,M.wood,x,1.4,z);const crown=mesh(new THREE.ConeGeometry(2.1,5,7),mat(0x1b2924),x,5,z);crown.castShadow=true;
 cube(1,1.1,1,mat(0x303a36),s*10.4,.5,z+4);
}
for(let z=12;z>-100;z-=24)for(const s of [-1,1]){
 const x=s*7.7;cube(.15,5.5,.15,M.dark,x,2.7,z);cube(.8,.13,.28,M.dark,x+s*.3,5.35,z);
 const l=new THREE.PointLight(0xe4c58e,2.0,19,2);l.position.set(x+s*.3,5.05,z);scene.add(l);lights.push(l);
 mesh(new THREE.SphereGeometry(.11,8,8),new THREE.MeshBasicMaterial({color:0xffdca2}),l.position.x,l.position.y,l.position.z);
}
// Hero house interior, doorway opens into a furnished room.
const room=new THREE.Group();scene.add(room);room.visible=false;const iz=-39.67;
cube(9,.2,10,mat(0x514b40),0,0,iz,room);
cube(9,4.3,.2,M.wall1,0,2.15,iz-5,room);
const roomDoorW=1.65;
cube((9-roomDoorW)/2,4.3,.2,M.wall1,-(9+roomDoorW)/4,2.15,iz+5,room);
cube((9-roomDoorW)/2,4.3,.2,M.wall1,(9+roomDoorW)/4,2.15,iz+5,room);
cube(roomDoorW,1.8,.2,M.wall1,0,3.4,iz+5,room);
cube(.2,4.3,10,M.wall2,-4.5,2.15,iz,room);cube(.2,4.3,10,M.wall2,4.5,2.15,iz,room);cube(9,.2,10,M.roof,0,4.3,iz,room);
cube(2.2,.18,1.3,M.wood,0,1.08,iz-1.3,room);for(const x of [-.9,.9])cube(.13,1,.13,M.wood,x,.52,iz-1.3,room);
cube(.6,.03,.42,M.paper,.25,1.19,iz-1.3,room);
cube(1.4,1.2,.9,M.wood,-2.3,.65,iz+1,room);cube(1.45,.12,1,M.red,-2.3,1.3,iz+1,room);
cube(.8,1.8,.12,M.dark,3, .9,iz-3.8,room);
const roomLamp=new THREE.PointLight(0xe0b879,2.4,16);roomLamp.position.set(0,3.8,iz-1);room.add(roomLamp);
// Side rooms and small environmental props outside.
for(let z=-2;z>-90;z-=17){cube(.8,.8,.8,M.dark,-8,.4,z);cube(.8,.8,.8,M.dark,8,.4,z-5)}
// Clue, key and battery are visible pickups.
function pickup(name,x,y,z,color,shape='box'){
 const o=shape==='box'?mesh(new THREE.BoxGeometry(.42,.05,.3),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.28}),x,y,z):mesh(new THREE.SphereGeometry(.17,12,10),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35}),x,y,z);
 pickups.push({name,obj:o,taken:false});return o;
}
pickup('biglietto',1,.08,-17,0xcab98e);pickup('chiave',-2,.25,-25,0xc6a64f,'sphere');pickup('batteria',3,.25,-9,0x8eaf91,'sphere');
const clueGlow=new THREE.PointLight(0xc6a15f,.7,4);clueGlow.position.set(1,.7,-17);scene.add(clueGlow);
// A non-graphic shadow-like presence patrols the street and follows from a distance.
const entity=new THREE.Group();scene.add(entity);entity.position.set(0,0,-70);
const shadowMat=new THREE.MeshStandardMaterial({color:0x080c0d,roughness:1});
mesh(new THREE.CapsuleGeometry(.42,1.15,4,8),shadowMat,0,1.25,0,entity);
mesh(new THREE.SphereGeometry(.38,12,10),shadowMat,0,2.25,0,entity);
for(const x of [-.14,.14])mesh(new THREE.SphereGeometry(.035,8,8),new THREE.MeshBasicMaterial({color:0xa98d66}),x,2.3,.34,entity);
const entityLamp=new THREE.PointLight(0x8a6e52,.15,3);entityLamp.position.set(0,2.1,.4);entity.add(entityLamp);
let entityState='patrol',entityTimer=0,entitySeen=false;
// Player and controls.
const player={pos:new THREE.Vector3(0,1.68,13),yaw:Math.PI,pitch:0,speed:4.7};
camera.position.copy(player.pos);
const flashlight=new THREE.SpotLight(0xf1f3e8,78,43,Math.PI/8,.48,1.15);scene.add(flashlight);
const flashlightFill=new THREE.PointLight(0xe7eee4,2.8,9,2);scene.add(flashlightFill);
const flashTarget=new THREE.Object3D();scene.add(flashTarget);flashlight.target=flashTarget;
let flashOn=true,battery=100,hasNote=false,hasKey=false,inside=false,gameStarted=false,ending=false,chapterDone=false;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='f')toggleFlash();if(e.key.toLowerCase()==='e')interact();if(e.key.toLowerCase()==='p')saveGame()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toast(t){const el=$('#message');el.textContent=t;el.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>el.style.opacity=0,3000)}
function objective(t){$('#objective').textContent=t}
function updateInventory(){let a=[];if(hasNote)a.push('BIGLIETTO');if(hasKey)a.push('CHIAVE');$('#inventory').textContent='INVENTARIO: '+(a.join(' · ')||'VUOTO')}
function toggleFlash(){flashOn=!flashOn&&battery>0;flashlight.visible=flashOn;$('#flashlight b').textContent=flashOn?'ON':'OFF'}
$('#flashlight').onclick=toggleFlash;
function saveGame(){const data={pos:[player.pos.x,player.pos.y,player.pos.z],yaw:player.yaw,pitch:player.pitch,battery,flashOn,hasNote,hasKey,inside,chapterDone,taken:pickups.map(p=>p.taken)};try{localStorage.setItem('silent-town-save-v03',JSON.stringify(data));toast('Partita salvata su questo dispositivo.')}catch(e){toast('Salvataggio non disponibile in questa sessione.')}}
function loadGame(){try{const d=JSON.parse(localStorage.getItem('silent-town-save-v03')||'null');if(!d)return false;player.pos.set(...d.pos);player.yaw=d.yaw;player.pitch=d.pitch;battery=d.battery;flashOn=d.flashOn;hasNote=d.hasNote;hasKey=d.hasKey;inside=d.inside;chapterDone=d.chapterDone;d.taken?.forEach((v,i)=>{if(pickups[i]){pickups[i].taken=v;pickups[i].obj.visible=!v}});room.visible=inside;const savedDoor=doors.find(v=>v.hero);if(savedDoor&&inside)savedDoor.open=true;updateInventory();objective(chapterDone?'CAPITOLO COMPLETATO':hasKey?'ENTRA NELLA CASA 07':hasNote?'TROVA LA CHIAVE':'TROVA IL BIGLIETTO');return true}catch(e){return false}}
$('#save').onclick=saveGame;
function nearestPickup(){let best=null,dist=2.2;for(const p of pickups){if(p.taken)continue;let d=player.pos.distanceTo(p.obj.position);if(d<dist){dist=d;best=p}}return best}
function nearDoor(){const d=doors.find(v=>v.hero);if(!d)return null;const dx=Math.abs(player.pos.x-d.x),dz=Math.abs(player.pos.z-(d.frontZ+1.35));return dx<2.2&&dz<2.35?d:null}
function interact(){
 if(!gameStarted||ending)return;
 const p=nearestPickup();if(p){p.taken=true;p.obj.visible=false;
  if(p.name==='biglietto'){hasNote=true;objective('TROVA LA CHIAVE');$('#hint').textContent='Il biglietto dice: “La chiave è dove la strada finisce.”';toast('Hai raccolto il biglietto.');}
  if(p.name==='chiave'){hasKey=true;objective('ENTRA NELLA CASA 07');$('#hint').textContent='Una vecchia chiave. La casa in fondo alla strada ha la luce accesa.';toast('Hai trovato la chiave della casa 07.');}
  if(p.name==='batteria'){battery=Math.min(100,battery+35);toast('Batteria raccolta: +35%.');}
  updateInventory();return;
 }
 const door=nearDoor();
 if(door&&!door.open){if(!hasKey){toast('La porta è chiusa. Serve una chiave.');return}door.open=true;toast('La serratura scatta. La porta si apre lentamente.');return}
 if(door&&door.open&&!inside){door.open=false;toast('Hai richiuso la porta.');return}
 if(inside&&player.pos.distanceTo(new THREE.Vector3(.25,1.2,iz-1.3))<2.5&&!chapterDone){chapterDone=true;objective('SCEGLI IL FINALE');$('#hint').textContent='Il foglio racconta due verità. Premi INTERAGISCI per lasciare il paese o restare.';toast('Sul foglio c’è scritto il tuo nome.');return}
 if(inside&&chapterDone){
  const atDoor=player.pos.distanceTo(new THREE.Vector3(0,1.68,iz+4.0))<2.8;
  const atTable=player.pos.distanceTo(new THREE.Vector3(.25,1.2,iz-1.3))<2.8;
  if(!atDoor&&!atTable){$('#hint').textContent='Scegli: torna alla porta per fuggire oppure resta al tavolo per scoprire la verità.';toast('La scelta è tua: PORTA oppure TAVOLO.');return}
  const escaped=atDoor;
  ending=true;$('#start-screen').style.display='flex';$('.start-card .eyebrow').textContent='CAPITOLO 1 · '+(escaped?'FINALE: FUGA':'FINALE: RISVEGLIO');
  $('.start-card h1').innerHTML=escaped?'THE<br><i>EXIT</i>':'SILENT<br><i>AWAKENING</i>';
  $('.start-card p').textContent=escaped?'Hai lasciato la casa, ma la strada davanti a te è cambiata. Il paese non ti lascia andare davvero.':'Hai scelto di restare. Sul foglio compare una nuova frase: “Adesso possiamo cominciare.”';
  $('#start').textContent='RICOMINCIA';$('#continue').textContent='TORNA AL PAESE';
  $('#start').onclick=()=>location.reload();$('#continue').onclick=()=>{ending=false;$('#start-screen').style.display='none'};
  toast(escaped?'Finale Fuga sbloccato.':'Finale Risveglio sbloccato.');saveGame();return
 }
 toast('Non c’è niente da usare qui.');
}
$('#interact').onclick=interact;
function collides(p){
 const d=doors.find(v=>v.hero),frontZ=d?.frontZ??-34.67;
 if(Math.abs(p.x)>10.2||p.z>22||p.z< -108)return true;
 if(!inside){
  for(const h of houses){
   if(!h.hero){
    if(Math.abs(p.x-h.x)<h.w/2+.38&&Math.abs(p.z-h.z)<h.d/2+.38)return true;
   }
  }
  const inHouse=Math.abs(p.x)<4.55&&p.z<frontZ+.1&&p.z>frontZ-6.7;
  if(inHouse){
   const doorwayOpen=!!d?.open&&Math.abs(p.x)<.88&&p.z<frontZ+.1;
   if(!doorwayOpen)return true;
  }
 }else{
  const doorwayOpen=!!d?.open&&Math.abs(p.x)<.88&&p.z>frontZ-.1;
  if(Math.abs(p.x)>4.08||p.z<frontZ-9.65)return true;
  if(p.z>frontZ-.1&&!doorwayOpen)return true;
 }
 return false;
}
function updateHouseState(){
 const d=doors.find(v=>v.hero);if(!d)return;
 const crossed=player.pos.z<d.frontZ-.38&&Math.abs(player.pos.x)<1.05;
 const exited=player.pos.z>d.frontZ+.38;
 if(crossed&&!inside){inside=true;room.visible=true;objective('ESAMINA IL FOGLIO');$('#hint').textContent='La casa è silenziosa. Il foglio sul tavolo sembra recente.';toast('Sei entrato nella casa 07.');saveGame()}
 if(exited&&inside){inside=false;room.visible=false;toast('Sei uscito dalla casa 07.');saveGame()}
}
// Touch joystick and right-side look pad.
let joy={active:false,id:null,x:0,y:0};const joyEl=$('#joystick'),stick=$('#stick');
joyEl.addEventListener('pointerdown',e=>{joy.active=true;joy.id=e.pointerId;joyEl.setPointerCapture(e.pointerId);moveJoy(e)});
joyEl.addEventListener('pointermove',e=>{if(joy.active&&e.pointerId===joy.id)moveJoy(e)});
function moveJoy(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,len=Math.hypot(dx,dy),scale=Math.min(1,38/(len||1));joy.x=dx/38;joy.y=dy/38;stick.style.transform=`translate(${dx*scale}px,${dy*scale}px)`}
function endJoy(e){if(e.pointerId===joy.id){joy.active=false;joy.x=joy.y=0;stick.style.transform='translate(0,0)'}}
joyEl.addEventListener('pointerup',endJoy);joyEl.addEventListener('pointercancel',endJoy);
let look={active:false,x:0,y:0};const lookPad=$('#look-pad');
lookPad.addEventListener('pointerdown',e=>{look.active=true;look.x=e.clientX;look.y=e.clientY;lookPad.setPointerCapture(e.pointerId)});
lookPad.addEventListener('pointermove',e=>{if(!look.active)return;let dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;player.yaw-=dx*.004;player.pitch=Math.max(-.8,Math.min(.8,player.pitch-dy*.0034))});
lookPad.addEventListener('pointerup',()=>look.active=false);lookPad.addEventListener('pointercancel',()=>look.active=false);
$('#start').onclick=()=>{gameStarted=true;$('#start-screen').style.display='none';toast('Cerca il biglietto luminoso. La strada non è vuota come sembra.')};
$('#continue').onclick=()=>{if(loadGame()){gameStarted=true;$('#start-screen').style.display='none';toast('Partita caricata.')}else toast('Nessun salvataggio trovato.')};
if(!localStorage.getItem('silent-town-save-v03'))$('#continue').style.opacity='.45';
renderer.domElement.addEventListener('click',()=>{});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){player.yaw-=e.movementX*.0022;player.pitch=Math.max(-.8,Math.min(.8,player.pitch-e.movementY*.002))}});
renderer.domElement.addEventListener('click',()=>{if(gameStarted&&matchMedia('(pointer:fine)').matches&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock()});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 for(const p of pickups)if(!p.taken){p.obj.rotation.y+=dt*.7;p.obj.position.y=(p.name==='biglietto'?.08:.25)+Math.sin(t*2+p.obj.position.x)*.045}
 for(const d of doors)if(d.hero&&d.pivot){const target=d.open?1.28:0;d.angle+=(target-d.angle)*Math.min(1,dt*5.5);d.pivot.rotation.y=d.angle;}
 if(gameStarted&&!ending){
  let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;
  let r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;
  let l=Math.hypot(f,r);if(l>1){f/=l;r/=l}
  const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw)),right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
  const delta=forward.multiplyScalar(f*player.speed*dt).add(right.multiplyScalar(r*player.speed*dt)),next=player.pos.clone().add(delta);
  if(!collides(next))player.pos.copy(next);
  updateHouseState();
  camera.position.copy(player.pos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
  flashlight.position.copy(camera.position).add(new THREE.Vector3(0,-.08,0));flashTarget.position.copy(camera.position).add(new THREE.Vector3(-Math.sin(player.yaw),Math.sin(player.pitch),-Math.cos(player.yaw)).multiplyScalar(24));flashlightFill.position.copy(camera.position);
  if(flashOn&&battery>0){battery=Math.max(0,battery-dt*.075);if(battery===0){flashOn=false;flashlight.visible=false;$('#flashlight b').textContent='OFF'}}
  flashlight.visible=flashOn;flashlightFill.intensity=flashOn?2.8:0;$('#battery').textContent='TORCIA '+Math.round(battery)+'%';
  // Presence patrols in the distance; if it gets close it follows, but does not attack.
  const dist=entity.position.distanceTo(new THREE.Vector3(player.pos.x,0,player.pos.z));
  if(dist<24&&dist>3.2){entityState='follow';entitySeen=true}
  if(entityState==='follow'){const dir=new THREE.Vector3(player.pos.x-entity.position.x,0,player.pos.z-entity.position.z).normalize();entity.position.addScaledVector(dir,dt*1.35);entity.lookAt(player.pos.x,1.5,player.pos.z);if(dist<5){entityState='retreat';toast('Una presenza si ritira nella nebbia.');}}
  else if(entityState==='retreat'){entity.position.z-=dt*2.2;if(entity.position.distanceTo(new THREE.Vector3(player.pos.x,0,player.pos.z))>28)entityState='patrol'}
  else {entity.position.x=Math.sin(t*.25)*2;entity.position.z=-70+Math.sin(t*.18)*5}
  entity.visible=dist<38;
  updateHouseState();
  const pickup=nearestPickup(),door=nearDoor();
  if(pickup)$('#hint').textContent='Premi INTERAGISCI per raccogliere: '+pickup.name.toUpperCase()+'.';
  else if(door)$('#hint').textContent=hasKey?'Premi INTERAGISCI per aprire la porta della casa 07.':'La casa 07 è chiusa. Cerca la chiave.';
  else if(inside&&player.pos.distanceTo(new THREE.Vector3(.25,1.2,iz-1.3))<2.5)$('#hint').textContent='Premi INTERAGISCI per leggere il foglio.';
  else if(!hasNote)$('#hint').textContent='La strada è deserta. Cerca il biglietto luminoso.';
  else if(!hasKey)$('#hint').textContent='Il biglietto parla di una chiave. Cerca lungo la strada.';
  else if(!inside)$('#hint').textContent='La casa 07 ti aspetta in fondo alla strada.';
 }
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
