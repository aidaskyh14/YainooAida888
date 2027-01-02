/* ในสวนของยัยหนู · นคร ซีซั่น 6 — 🦆 ตกเป็ดที่ "สระเป็ดน้อยนำโชค" (สระหน้านคร) · ฝั่งฉาก 3 มิติ
   ท่าถือเบ็ดทำจากกระดูกแขนจริงของตัวละคร (หมุนกระดูกในพิกัดโลกหลังท่าปกติ → ใช้ได้กับทุกชุด) · คันเบ็ด/สาย/ทุ่น/เงาเป็ด = โค้ดล้วน + รูปเงารูปเดียว
   ไม่มีกติกา/โอกาสอยู่ที่นี่ (เซิร์ฟเวอร์ตัดสินทั้งหมด) · คุยกับหน้าแม่: ลูก→ {s:'duck',ev:'near'|'ready'|'stop'} · แม่→ {c:'duck',a:'start'|'cast'|'tug'|'result'|'stop'}
   เบาเครื่อง: ไม่ได้อยู่ใกล้สระ/ไม่มีใครตก = ไม่ทำอะไรเลย · เพื่อนที่กำลังตก: วาดเฉพาะคนที่อยู่ใกล้ (ไม่เกิน 45 ม.) คนละ 4 ชิ้น
   เรียกจาก city3d/index.html: init({THREE,sc,cam,rd,F6,peers,play,post,VIEW,mob,me:()=>me,list:()=>รายชื่อคนในนครล่าสุด}) */
export function init(C){
  const {THREE,sc,rd,F6,peers,play,post,mob}=C,{HP,Z0,Z1,BR,Y}=F6,WY=Y+.2,EDGE=HP+.9+.62,V3=(x,y,z)=>new THREE.Vector3(x,y,z),TL=new THREE.TextureLoader();
  const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},lerp=(a,b,k)=>a+(b-a)*k;
  const RODS={bamboo:[['#ffd23f','#ff8a3d'],0xff8a3d],moon:[['#ffffff','#ff8fc7','#ffd36b'],0xff8fc7],honey:[['#ffffff','#e8453c'],0xe8453c],sakura:[['#ff5e5e','#ffa94d','#ffe066','#6fb7ff','#b48be0'],0xb48be0]};
  const DUCK_IDS=['yellow','pink','blue','orange','purple','pearl','rainbow','gold'],DTEX={};
  const dtex=id=>{if(!DUCK_IDS.includes(id))return null;if(!DTEX[id]){const t=TL.load('../images/s6duck-'+id+'.webp');t.colorSpace=THREE.SRGBColorSpace;DTEX[id]=t;}return DTEX[id];};
  let shT=null;const shadowTex=()=>shT||(shT=TL.load('../images/s6duck-shadow.webp'));
  const STRIPE={};const stripe=k=>{if(STRIPE[k])return STRIPE[k];const cols=RODS[k][0],c=document.createElement('canvas');c.width=8;c.height=128;const g=c.getContext('2d'),n=cols.length*6;for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(0,i*128/n,8,128/n+1);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return STRIPE[k]=t;};
  let bobT=null;const bobTex=()=>{if(bobT)return bobT;const c=document.createElement('canvas');c.width=4;c.height=32;const g=c.getContext('2d');g.fillStyle='#ff4b4b';g.fillRect(0,0,4,16);g.fillStyle='#ffffff';g.fillRect(0,16,4,16);bobT=new THREE.CanvasTexture(c);bobT.colorSpace=THREE.SRGBColorSpace;return bobT;};
  const L=2.35,TIP=L+.3;
  function makeRod(kind){const k=RODS[kind]?kind:'bamboo',g=new THREE.Group();const sh=new THREE.CylinderGeometry(.011,.03,L,6);sh.rotateX(Math.PI/2);sh.translate(0,0,L/2+.3);g.add(new THREE.Mesh(sh,new THREE.MeshStandardMaterial({map:stripe(k),roughness:.45,metalness:0})));
    const hd=new THREE.CylinderGeometry(.04,.043,.56,8);hd.rotateX(Math.PI/2);hd.translate(0,0,.06);g.add(new THREE.Mesh(hd,new THREE.MeshStandardMaterial({color:RODS[k][1],roughness:.6,metalness:0})));g.userData.kind=k;g.traverse(o=>{if(o.isMesh){o.castShadow=!mob;o.frustumCulled=false;}});g.name='duck7:rod';return g;}
  const ringT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(const [r,w,a] of [[27,3,.95],[18,2,.5]]){g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=w;g.beginPath();g.arc(32,32,r,0,6.284);g.stroke();}return new THREE.CanvasTexture(c);})();
  /* อุปกรณ์ต่อคน: คันเบ็ด 2 ชิ้น + ทุ่น 1 + สาย 1 (+ วงน้ำ/รูปเป็ด เฉพาะตอนใช้) */
  function gear(kind){const rod=makeRod(kind);sc.add(rod);const bob=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshStandardMaterial({map:bobTex(),roughness:.4}));bob.frustumCulled=false;bob.name='duck7:bob';sc.add(bob);
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(10*3),3));const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85}));line.frustumCulled=false;line.name='duck7:line';sc.add(line);
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ringT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));ring.rotation.x=-Math.PI/2;ring.renderOrder=6;ring.visible=false;sc.add(ring);
    const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:shadowTex(),transparent:true,depthWrite:false}));spr.visible=false;spr.renderOrder=8;sc.add(spr);return {rod,bob,line,ring,spr};}
  function drop(a){if(!a.G)return;for(const o of Object.values(a.G)){sc.remove(o);}a.G=null;}
  /* หมุนกระดูกให้ "กระดูก → ลูก" ชี้ตามทิศที่ต้องการ (พิกัดโลก) · w = น้ำหนักผสมกับท่าเดิม */
  const _p0=V3(0,0,0),_p1=V3(0,0,0),_d=V3(0,0,0),_q=new THREE.Quaternion(),_wq=new THREE.Quaternion(),_pq=new THREE.Quaternion(),_q0=new THREE.Quaternion(),_q1=new THREE.Quaternion();
  function aim(b,c,dir,w){if(!b||!c)return;_q0.copy(b.quaternion);b.getWorldPosition(_p0);c.getWorldPosition(_p1);_d.subVectors(_p1,_p0).normalize();_q.setFromUnitVectors(_d,dir);b.getWorldQuaternion(_wq);_wq.premultiply(_q);b.parent.getWorldQuaternion(_pq).invert();_q1.copy(_pq.multiply(_wq));if(w<1)b.quaternion.copy(_q0).slerp(_q1,w);else b.quaternion.copy(_q1);b.updateMatrixWorld(true);}
  const NAMES=['R_Upperarm','R_Forearm','R_Hand','L_Upperarm','L_Forearm','L_Hand'];
  const bonesOf=c=>{if(c.__dkB)return c.__dkB;const B={};c.body.traverse(o=>{if(o.isBone&&NAMES.includes(o.name)&&!B[o.name])B[o.name]=o;});return c.__dkB=(B.R_Upperarm&&B.R_Forearm&&B.R_Hand?B:null);};
  const F=V3(0,0,0),R=V3(0,0,0),U=V3(0,1,0),dA=V3(0,0,0),dB=V3(0,0,0),dir=V3(0,0,0),tv=V3(0,0,0),ZP=V3(0,0,1);
  function pose(a,c){const B=bonesOf(c);if(!B||a.pw<=.01){if(a.G)a.G.rod.visible=false;return false;}const th=c.g.rotation.y;F.set(Math.sin(th),0,Math.cos(th));R.set(-Math.cos(th),0,Math.sin(th));const el=a.el*Math.PI/180,k=Math.min(1,Math.max(0,(a.el-28)/60)),w=a.pw;c.g.updateMatrixWorld(true);
    dA.copy(R).multiplyScalar(.2).addScaledVector(U,-.86+.62*k).addScaledVector(F,.42+.2*k).normalize();aim(B.R_Upperarm,B.R_Forearm,dA,w);
    const fe=el*.62;dB.copy(F).multiplyScalar(Math.cos(fe)).addScaledVector(U,Math.sin(fe)).addScaledVector(R,-.16).normalize();aim(B.R_Forearm,B.R_Hand,dB,w);
    dir.copy(F).multiplyScalar(Math.cos(el)).addScaledVector(U,Math.sin(el)).normalize();B.R_Hand.getWorldPosition(a.hand);a.hand.addScaledVector(dB,.09);const G=a.G;G.rod.visible=w>.45;G.rod.position.copy(a.hand).addScaledVector(dir,-.12);G.rod.quaternion.setFromUnitVectors(ZP,dir);a.tip.copy(G.rod.position).addScaledVector(dir,TIP);
    if(B.L_Upperarm&&B.L_Forearm&&B.L_Hand){dA.copy(R).multiplyScalar(-.2).addScaledVector(U,-.84+.5*k).addScaledVector(F,.5+.15*k).normalize();aim(B.L_Upperarm,B.L_Forearm,dA,w);tv.copy(a.hand).addScaledVector(dir,-.26);B.L_Forearm.getWorldPosition(_p0);tv.sub(_p0).normalize();aim(B.L_Forearm,B.L_Hand,tv,w);}return true;}
  function setLine(a,b,sag){const p=a.G.line.geometry.attributes.position,N=p.count;for(let i=0;i<N;i++){const s=i/(N-1);p.setXYZ(i,lerp(a.tip.x,b.x,s),lerp(a.tip.y,b.y,s)-sag*4*s*(1-s),lerp(a.tip.z,b.z,s));}p.needsUpdate=true;}
  const mkA=()=>({st:'off',t:0,pw:0,el:58,G:null,kind:'bamboo',side:1,duck:null,bite:0,tgt:V3(0,0,0),tip:V3(0,0,0),hand:V3(0,0,0),seed:Math.random()*9});
  /* ── จุดยืนริมสระ ── */
  const inBridge=z=>BR.some(b=>Math.abs(z-b)<2.9);
  function spot(x,z){const side=x<0?-1:1;let zz=Math.max(Z0+3.2,Math.min(Z1-2,z));if(inBridge(zz)){const b=BR.reduce((p,q)=>Math.abs(q-zz)<Math.abs(p-zz)?q:p);zz=zz<b?b-3:b+3;zz=Math.max(Z0+3.2,Math.min(Z1-2,zz));if(inBridge(zz))zz=b+3;}return {side,x:side*EDGE,z:zz};}
  const nearPool=(x,z)=>{const ax=Math.abs(x);return ax>HP+.5&&ax<HP+.9+3.6&&z>Z0+1.5&&z<Z1-.5&&!inBridge(z);};
  /* ── ตัวเรา ── */
  const ME=mkA();let near=false,nearT=0,T=0;
  function go(a,st){a.st=st;a.t=0;}
  function stop(tell){if(ME.st==='off')return;go(ME,'off');ME.duck=null;if(tell)post({s:'duck',ev:'stop'});}
  function start(){const me=C.me();if(!me||ME.st!=='off')return;const p=me.g.position,s=spot(p.x,p.z);ME.side=s.side;ME.sx=s.x;ME.sz=s.z;ME.tgt.set(s.x-s.side*4.5,WY,s.z+.25);go(ME,'walk');me.path=null;me.pathTgt=null;me.dest=[s.x,s.z];me.onArrive=null;me.tgt=V3(s.x,p.y,s.z);ME.wt=me.tgt;}
  function arrive(me){me.tgt=null;me.path=null;me.g.position.x=ME.sx;me.g.position.z=ME.sz;me.g.rotation.y=ME.side>0?-Math.PI/2:Math.PI/2;play(me,'idle');go(ME,'idle');if(!ME.G)ME.G=gear(ME.kind);camPick(me);post({s:'duck',ev:'ready',x:ME.sx,z:ME.sz,rod:ME.kind});}
  function onMsg(m){const me=C.me();if(!me)return;if(m.a==='start')start();else if(m.a==='stop')stop(false);
    else if(m.a==='cast'){if(ME.st!=='idle')return;if(m.rod&&RODS[m.rod]&&m.rod!==ME.kind){ME.kind=m.rod;if(ME.G){sc.remove(ME.G.rod);ME.G.rod=makeRod(ME.kind);sc.add(ME.G.rod);}}ME.bite=performance.now()+Math.max(1400,Number(m.in)||3000);ME.duck=null;go(ME,'cast');}
    else if(m.a==='tug'){if(ME.st==='wait'||ME.st==='bite'||ME.st==='cast')go(ME,'tug');}
    else if(m.a==='result'){if(ME.st==='off'||ME.st==='walk'||ME.st==='idle')return;ME.duck=m.hit&&DUCK_IDS.includes(m.duck)?m.duck:null;go(ME,ME.duck?'pull':'miss');}}
  /* ── เงาเป็ด (รูปเดียว ทุกตัวเหมือนกัน) ว่ายอยู่หน้าจุดที่เรายืน ── */
  const SHN=mob?5:7,SH=[];function shadows(on){if(on&&!SH.length){for(let i=0;i<SHN;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.25),new THREE.MeshBasicMaterial({map:shadowTex(),transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=3;m.name='duck7:shadow';sc.add(m);SH.push({m,ph:i*2.1+.4,ox:1.6+((i*37)%50)/10,oz:(i-(SHN-1)/2)*3.1,rx:1.1+(i%3)*.5,rz:1.6+(i%2)*.8,w:.16+(i%4)*.035,x:0,z:0,hold:false,gone:0});}}for(const s of SH)s.m.visible=on;}
  function tickShadows(dt,cx,cz,side){for(const s of SH){if(s.gone>0){s.gone-=dt;s.m.material.opacity=0;continue;}const a=T*s.w+s.ph;let x=cx-side*(s.ox+Math.cos(a)*s.rx),z=cz+s.oz+Math.sin(a*.8)*s.rz,hx=side*Math.sin(a)*s.rx,hz=Math.cos(a*.8)*.8*s.rz;
      if(s.hold){hx=ME.tgt.x-s.x;hz=ME.tgt.z-s.z;x=lerp(s.x,ME.tgt.x+side*.1,.05);z=lerp(s.z,ME.tgt.z,.05);if(Math.hypot(hx,hz)<.25){hx=-side;hz=0;}}else if(s.x||s.z){x=lerp(s.x,x,.06);z=lerp(s.z,z,.06);}
      if(Math.abs(x)>HP-.7)x=Math.sign(x)*(HP-.7);s.x=x;s.z=z;s.m.position.set(x,Y+.06,z);s.m.rotation.z=Math.atan2(hz,hx);s.m.material.opacity=lerp(s.m.material.opacity,.42,.06);}}
  const grab=()=>{let b=null,bd=1e9;for(const s of SH){if(s.gone>0||s.hold)continue;const d=Math.hypot(s.x-ME.tgt.x,s.z-ME.tgt.z);if(d<bd){bd=d;b=s;}}if(b)b.hold=true;},release=g=>{for(const s of SH)if(s.hold){s.hold=false;if(g)s.gone=3.5;}};
  /* ── ขยับอุปกรณ์ตามสถานะ (ใช้ร่วมกันทั้งตัวเราและเพื่อน) ── */
  function gearTick(a,c,dt,mine){const G=a.G,st=a.st,t=a.t,b=G.bob;let sag=.1,lineOn=true;G.ring.visible=false;
    if(st==='idle'||st==='show'||(st==='cast'&&t<.55)||(st==='miss'&&t>.35)||(st==='pull'&&t>.75)){b.position.copy(a.tip);b.position.y-=.55+Math.sin(T*2.3+a.seed)*.03;b.position.x+=Math.sin(T*1.9+a.seed)*.04;sag=0;}
    else if(st==='cast'){const k=ss(.55,1.2,t);b.position.lerpVectors(a.tip,a.tgt,k);b.position.y+=Math.sin(k*Math.PI)*1.6;if(t>1.12&&t<1.7){G.ring.visible=true;G.ring.position.set(a.tgt.x,WY+.04,a.tgt.z);const u=(t-1.12)/.5;G.ring.scale.setScalar(.5+u*2.2);G.ring.material.opacity=Math.max(0,.9*(1-u));}}
    else if(st==='wait'){b.position.set(a.tgt.x,WY+.02+Math.sin(T*2.4+a.seed)*.025,a.tgt.z);sag=.42;}
    else if(st==='bite'){b.position.set(a.tgt.x+Math.sin(T*23)*.03,WY-.07+Math.sin(T*17)*.035,a.tgt.z);sag=.03;const u=(T*1.8)%1;G.ring.visible=true;G.ring.position.set(a.tgt.x,WY+.04,a.tgt.z);G.ring.scale.setScalar(.5+u*1.8);G.ring.material.opacity=.85*(1-u);}
    else{/* tug · pull · miss */const k=st==='tug'?ss(0,.3,t)*.25:ss(0,.35,t);b.position.lerpVectors(a.tgt,a.tip,k*.55);b.position.y=lerp(WY,a.tip.y-.55,k);sag=0;if(t<.6){const u=t/.6;G.ring.visible=true;G.ring.position.set(a.tgt.x,WY+.04,a.tgt.z);G.ring.scale.setScalar(.8+u*2.8);G.ring.material.opacity=Math.max(0,.95*(1-u));}if(st==='pull'&&t>.75)lineOn=false;}
    b.visible=G.rod.visible;G.line.visible=lineOn&&G.rod.visible;if(G.line.visible)setLine(a,b.position,sag);
    /* เป็ดที่ตกได้: ขึ้นจากน้ำเป็นเงาดำ (เดาชนิดไม่ได้) → ของเพื่อนค่อยเผยเป็นรูปเล็กเหนือหัว */const s=G.spr;if(a.duck&&(st==='pull'||st==='show')){const tt=st==='pull'?t:1+t,k=ss(.12,.95,tt),rev=!mine&&st==='show'&&t>.12;s.visible=tt>.1&&!(mine&&st==='show')&&G.rod.visible;const mp=rev?(dtex(a.duck)||shadowTex()):shadowTex();if(s.material.map!==mp){s.material.map=mp;s.material.needsUpdate=true;}tv.set(c.g.position.x,c.g.position.y+3.3/* เหนือป้ายชื่อ ไม่ทับกัน */,c.g.position.z);s.position.lerpVectors(a.tgt,tv,k);s.position.y+=Math.sin(k*Math.PI)*1.5+(k>=1?Math.sin(T*3)*.06:0);/* ยัยหนูสั่ง 16:19 ให้เล็กลงอีกมาก: รูปเป็ดเหนือหัว .62 → .28 · เงาดำตอนดึงขึ้น .4–.7 → .2–.32 */const sz=rev?.28+.06*Math.max(0,1-(t-.12)/.25):lerp(.2,.32,k);s.scale.set(sz,sz,1);s.material.opacity=st==='show'&&!mine?Math.max(0,1-Math.max(0,t-1.5)/.5):1;}else s.visible=false;}
  function tickMe(dt){const me=C.me();if(!me)return;const p=me.g.position;
    if(ME.st==='off'){ME.pw=lerp(ME.pw,0,.25);if(ME.pw<.02&&ME.G){drop(ME);ME.pw=0;}if((nearT-=dt)<=0){nearT=.3;const n=nearPool(p.x,p.z)&&!me.tgt&&me.g.visible!==false;if(n!==near){near=n;post({s:'duck',ev:'near',on:n});shadows(n);}}}
    else if(ME.st==='walk'){if(me.tgt!==ME.wt&&me.tgt){stop(true);return;}if(!me.tgt||ME.t>5||Math.hypot(p.x-ME.sx,p.z-ME.sz)<.12)arrive(me);}
    else{if(me.tgt){/* ผู้เล่นสั่งเดินไปที่อื่น = เลิกตก */stop(true);near=false;nearT=.2;return;}const t=ME.t;ME.pw=lerp(ME.pw,1,.14);
      if(ME.st==='idle')ME.el=lerp(ME.el,58+Math.sin(T*1.1)*1.5,.12);
      else if(ME.st==='cast'){ME.el=t<.42?lerp(58,118,ss(0,.42,t)):lerp(118,30,ss(.42,.72,t));if(t>1.25)go(ME,'wait');}
      else if(ME.st==='wait'){ME.el=30+Math.sin(T*1.6)*1.6;const left=(ME.bite-performance.now())/1000;if(left<1.6&&!SH.some(s=>s.hold))grab();if(left<=0)go(ME,'bite');}
      else if(ME.st==='bite'){ME.el=24+Math.sin(T*31)*1.8;if(t>6)go(ME,'miss');}
      else if(ME.st==='tug'){ME.el=lerp(24,52,ss(0,.18,t));if(t>4)go(ME,'miss');}
      else if(ME.st==='pull'){ME.el=lerp(Math.min(ME.el,52),84,ss(0,.22,t));if(t<.1)release(true);if(t>1.0)go(ME,'show');}
      else if(ME.st==='miss'){ME.el=lerp(ME.el,70,.12);if(t<.1)release(false);if(t>.9)go(ME,'show');}
      else if(ME.st==='show'){ME.el=lerp(ME.el,60,.08);if(t>.6){ME.duck=null;go(ME,'idle');}}
      me.g.rotation.y=ME.side>0?-Math.PI/2:Math.PI/2;}
    ME.t+=dt;if(ME.G&&ME.pw>.01){if(pose(ME,me))gearTick(ME,me,dt,true);}else if(ME.G){ME.G.rod.visible=ME.G.bob.visible=ME.G.line.visible=ME.G.spr.visible=ME.G.ring.visible=false;}
    if(SH.length&&SH[0].m.visible){const s=ME.st==='off'||ME.st==='walk'?spot(p.x,p.z):{x:ME.sx,z:ME.sz,side:ME.side};tickShadows(dt,s.x,s.z,s.side);}}
  /* ── เพื่อนที่กำลังตก (ข้อมูลจากรายชื่อคนในนคร: f = ชนิดเบ็ด · dk/dkAt = เป็ดตัวล่าสุด) ── */
  const PA={};let peerT=0,peerList=[];
  function tickPeers(dt){const me=C.me();if((peerT-=dt)<=0){peerT=.5;peerList=(C.list()||[]).filter(p=>p&&p.f&&RODS[p.f]);for(const u in PA)if(!peerList.some(p=>p.uid===u)){const a=PA[u];a.off=true;}}
    const mp=me?me.g.position:null;
    for(const p of peerList){const c=peers[p.uid];if(!c||c===0||!c.body)continue;let a=PA[p.uid];if(!a){a=PA[p.uid]=mkA();a.dkAt=Number(p.dkAt)||0;a.st='idle';a.wait=.6+Math.random()*1.5;}a.off=false;a.p=p;}
    for(const u in PA){const a=PA[u],c=peers[u];if(!c||c===0||!c.body){drop(a);delete PA[u];continue;}const far=mp&&Math.hypot(c.g.position.x-mp.x,c.g.position.z-mp.z)>45;
      if(a.off||c.tgt||far||c.g.visible===false){a.pw=lerp(a.pw,0,.25);if(a.pw<.02||far||c.g.visible===false){drop(a);if(a.off||c.tgt){delete PA[u];}else{a.pw=0;a.st='idle';a.wait=1;}continue;}}
      else{a.pw=lerp(a.pw,1,.14);const p=a.p;if(!a.G){a.kind=p.f;a.G=gear(a.kind);}else if(p.f!==a.kind){a.kind=p.f;sc.remove(a.G.rod);a.G.rod=makeRod(a.kind);sc.add(a.G.rod);}
        const side=c.g.position.x<0?-1:1;a.side=side;c.g.rotation.y=side>0?-Math.PI/2:Math.PI/2;a.tgt.set(c.g.position.x-side*(4.3+a.seed*.05),WY,c.g.position.z+.25);
        const at=Number(p.dkAt)||0;if(at>a.dkAt){a.dkAt=at;if(DUCK_IDS.includes(p.dk)&&Date.now()-at<20000&&(a.st==='wait'||a.st==='idle'||a.st==='cast')){a.duck=p.dk;a.st='pull';a.t=0;}}
        const t=a.t;if(a.st==='idle'){a.el=lerp(a.el,58,.12);if((a.wait-=dt)<=0){a.st='cast';a.t=0;}}
        else if(a.st==='cast'){a.el=t<.42?lerp(58,118,ss(0,.42,t)):lerp(118,30,ss(.42,.72,t));if(t>1.25){a.st='wait';a.t=0;}}
        else if(a.st==='wait'){a.el=30+Math.sin(T*1.6+a.seed)*1.6;}
        else if(a.st==='pull'){a.el=lerp(24,84,ss(0,.22,t));if(t>1){a.st='show';a.t=0;}}
        else if(a.st==='show'){a.el=lerp(a.el,60,.08);if(t>2){a.duck=null;a.st='idle';a.t=0;a.wait=.8+Math.random()*1.4;}}}
      a.t+=dt;if(a.G&&a.pw>.01&&pose(a,c))gearTick(a,c,dt,false);}}
  /* ── กล้องตอนตก: มุมเฉียงหลังตัวละคร เห็นคันเบ็ด+สระ (มุมเดียวกับตัวอย่างที่อนุมัติ) · เลือกมุมที่ไม่มีเสา/ราวบัง · นครตั้งกล้องใหม่ทุกเฟรมอยู่แล้ว → เราแค่ทับก่อนวาด พอเลิกตกก็ค่อย ๆ คืนมุมเดิม ── */
  const FC={k:0,ok:false,pos:V3(),look:V3(),q:new THREE.Quaternion(),why:''},_ray=new THREE.Raycaster(),_cm=new THREE.Matrix4(),_cu=V3(0,1,0),_cd=V3();
  /* จอมือถือแนวตั้งมองได้แคบ (กว้างราว 16°) → ตั้งกล้องค่อนไปทางหลังตัวละคร ให้ตัวละคร (ขวา) กับทุ่นในน้ำ (ซ้าย) อยู่ในจอพร้อมกัน */const CAND=[[1.25,.22,8.8],[Math.PI-1.25,.22,8.8],[1.25,.45,9.6],[Math.PI-1.25,.45,9.6],[.86,.3,9],[1.25,.8,11.5]];
  function camPick(me){const p=me.g.position,side=ME.side,skip=new Set([me.g]);for(const u in peers){const c=peers[u];if(c&&c!==0&&c.g)skip.add(c.g);}
    const solid=[];const walk=o=>{if(skip.has(o)||o.visible===false||/^duck7:/.test(o.name||''))return;if(o.isMesh&&!o.isSkinnedMesh&&o.material&&!o.material.transparent&&o.material.opacity!==0)solid.push(o);const ch=o.children;for(let i=0;i<ch.length;i++)walk(ch[i]);};try{walk(sc);}catch(e){}
    FC.look.set(p.x-side*1.6,p.y+1.25,p.z+.1);let best=null;
    for(let i=0;i<CAND.length;i++){const [az0,el,d]=CAND[i],az=side*az0,ce=Math.cos(el);tv.set(FC.look.x+Math.sin(az)*ce*d,FC.look.y+Math.sin(el)*d,FC.look.z+Math.cos(az)*ce*d);_cd.copy(tv).sub(FC.look).normalize();_ray.set(FC.look,_cd);_ray.near=.7;_ray.far=d+.8;let hit=1;try{hit=_ray.intersectObjects(solid,false).length;}catch(e){hit=0;}
      if(!hit||i===CAND.length-1){best=i;FC.pos.copy(tv);break;}}
    _cm.lookAt(FC.pos,FC.look,_cu);FC.q.setFromRotationMatrix(_cm);FC.ok=true;FC.why=best+'/'+solid.length;}
  function camTick(dt,cam2){const want=FC.ok&&ME.st!=='off'&&ME.st!=='walk';FC.k=want?Math.min(1,FC.k+dt/.9):Math.max(0,FC.k-dt/.6);{/* ป้ายชื่อของเราเองใหญ่เกินเมื่อกล้องเข้าใกล้ → ซ่อนระหว่างตก แล้วคืนให้เมื่อเลิก (คืนเฉพาะที่เราซ่อนเอง) */const me=C.me(),tg=me&&me.tag;if(tg){if(FC.k>.3){if(tg.visible){tg.visible=false;FC.tag=tg;}}else if(FC.tag){FC.tag.visible=true;FC.tag=null;}}}if(FC.k<=0||!cam2||!cam2.isCamera)return;const e=ss(0,1,FC.k);cam2.position.lerp(FC.pos,e);cam2.quaternion.slerp(FC.q,e);cam2.updateMatrixWorld();}
  /* ── ภาพคมขึ้นตอนตก (มุมใกล้ วัตถุในจอน้อย): เพิ่มความละเอียดเฉพาะเครื่องที่ยังลื่น (เฉลี่ยเร็วกว่า 21 มิลลิวินาที/เฟรม) · ช้ากว่า 30 เมื่อไรถอยทันที ก่อนที่ระบบประหยัดเครื่องของนคร (เกณฑ์ 40) จะลดระดับ · เลิกตก = คืนค่าเดิมตามระดับปัจจุบัน ── */
  const SX={on:false,bad:false,a:0,n:0},UA_MOB=/iPhone|iPad|Android/i.test(navigator.userAgent),baseRatio=()=>{const lv=window.__perfLv|0,d=window.devicePixelRatio||1;return lv>=3?Math.min(.66,d):lv>=2?Math.min(.8,d):lv>=1?1:Math.min(d,UA_MOB?1.25:1.75);},sharpRatio=()=>Math.min(window.devicePixelRatio||1,1.6);
  function sharpOff(){if(!SX.on)return;SX.on=false;try{rd.setPixelRatio(baseRatio());}catch(e){}}
  function sharpTick(ms){const fishing=FC.k>=1;if(!fishing){if(SX.on)sharpOff();SX.bad=false;SX.a=0;SX.n=0;return;}if(ms>500)return;SX.a+=ms;SX.n++;if(SX.n<30)return;const avg=SX.a/SX.n;SX.a=0;SX.n=0;const lv=window.__perfLv|0;
    if(SX.on){if(avg>30||lv>1){sharpOff();SX.bad=true;}}else if(!SX.bad&&lv<=1&&avg<21&&sharpRatio()>baseRatio()+.05){SX.on=true;try{rd.setPixelRatio(sharpRatio());}catch(e){SX.on=false;}}}
  /* ── ต่อเข้ากับรอบวาดของนคร: ทำหลังท่าปกติของตัวละคร ก่อนวาดภาพ ── */
  let lt=performance.now();const r0=rd.render.bind(rd);
  let cMs=0,cN=0;rd.render=(s,cam2)=>{if(s===sc){const n=performance.now(),lt0=lt,dt=Math.min(.05,Math.max(0,(n-lt)/1000));lt=n;T+=dt;try{tickMe(dt);tickPeers(dt);camTick(dt,cam2);sharpTick(n-lt0);}catch(e){if(!init.err){init.err=1;console.log('duck7',e&&e.message);}}cMs+=performance.now()-n;cN++;}return r0(s,cam2);};
  C.onMsg(onMsg);
  window.__dk7={ME,PA,SH,FC,SX,ratio:r=>{try{rd.setPixelRatio(r);}catch(e){}}/* ใช้ตอนถ่ายภาพตัวอย่างเท่านั้น */,spot,nearPool,cost:reset=>{const r={ms:cN?cMs/cN:0,n:cN};if(reset){cMs=0;cN=0;}return r;},state:()=>({st:ME.st,pw:+ME.pw.toFixed(2),near,peers:Object.keys(PA).length,gear:sc.children.filter(o=>/^duck7:/.test(o.name||'')).length})};
}
