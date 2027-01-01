/* ในสวนของยัยหนู · นคร ซีซั่น 6 — ทางเข้านคร (ประตูเมือง → ลานกลาง) เป็นสระน้ำยาวพื้นโมเสก
   ลายพื้น + โมเดล = ของยัยหนู (s5/play6-floor-*, s5/play6-f*.glb) · น้ำ ระลอก น้ำพุ น้ำกระเซ็น เป็ดลอย = โค้ดล้วน ไม่มีไฟล์เพิ่ม
   ผัง (พิกัดอยู่ใน F6 ของ city3d/index.html):  สระหลักยาวจากหน้าประตูถึงหน้าลาน · แอ่งหัวสระกว้างรับปลายสไลเดอร์ไดโนเสาร์/ปราสาท ·
   ทางเดินยกกลางน้ำลอดซุ้มลูกโป่งเข้าลาน · สะพาน 3 แห่ง (แห่งแรกเป็นแท่นกลาง+ปีกสองข้าง) · ทางเดินกระเบื้องสองฝั่ง
   เรียกจาก city3d/index.html: init({THREE,sc,GLTFLoader,F6,OBS5,mob}) → คืนฟังก์ชัน tick(dt) · ไม่มีข้อมูลลับ ไม่เรียกเซิร์ฟเวอร์ */
export function init(C){
  const {THREE,sc,GLTFLoader,F6,OBS5,mob}=C,{HP,HW,HB,CW,Z0,Z1,ZH,ZC,ZA,ZB,BR,BK,UL,BS,Y,DY}=F6;
  const G=new THREE.Group();G.name='front6';sc.add(G);
  const TL=new THREE.TextureLoader(),L=new GLTFLoader(),V=p=>'s5/play6-'+p+'?v=1';
  /* ลายพื้น: โหลดรูปละครั้ง แล้วแตกเป็นแผ่นที่ปูซ้ำต่างขนาดกัน (ใช้รูปเดียวกันร่วม) */
  const IMG={};const tex=(u,rx,ry)=>{let b=IMG[u];if(!b){b=IMG[u]=TL.load(V(u),()=>{b.__ok=1;for(const t of b.__cl)t.needsUpdate=true;});b.__cl=[];b.colorSpace=THREE.SRGBColorSpace;}const t=b.clone();t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=mob?2:4;b.__cl.push(t);if(b.__ok)t.needsUpdate=true;return t;};
  const flat=(w,d,x,y,z,m,name,spin)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;if(spin)o.rotation.z=Math.PI/2;o.position.set(x,y,z);o.name='front6:'+name;o.receiveShadow=true;G.add(o);return o;};
  const std=(map,o={})=>new THREE.MeshStandardMaterial({map,roughness:.72,metalness:0,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.2/* กระเบื้องดูสว่างสดแม้ช่วงเย็น */,...o});
  const WT=11,PT=5.75,RW=.9,RH=.3;
  const walkM=(w,d)=>std(tex('floor-walk.jpg',w/WT,d/WT)),poolM=(w,d)=>std(tex('floor-pool.jpg',w/PT,d/PT),{roughness:.5});

  /* ── พื้น ── */
  flat(HW*2,ZB-ZA,0,Y,(ZA+ZB)/2,walkM(HW*2,ZB-ZA),'walk');
  const POOLS=[[-HP,HP,Z0,Z1],[-HB,HB,ZH,Z0+.05]];/* สระหลัก · แอ่งหัวสระ */
  for(const [x0,x1,z0,z1] of POOLS)flat(x1-x0,z1-z0,(x0+x1)/2,Y+.012,(z0+z1)/2,poolM(x1-x0,z1-z0),'poolfloor');
  /* ช่วงสระระหว่างสะพาน + เหรียญดาว */
  const SEG=[];{let z=BR[0]+2.1;for(const b of [...BR.slice(1),null]){SEG.push([z,b==null?Z1:b-2.05]);z=b==null?0:b+2.05;}}
  const starT=tex('floor-star.webp',1,1),starM=new THREE.MeshStandardMaterial({map:starT,transparent:true,depthWrite:false,roughness:.5,metalness:0,emissive:0xffffff,emissiveMap:starT,emissiveIntensity:.15,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const MED=[];for(const [a,b] of SEG){const n=Math.max(1,Math.round((b-a)/17.5)),step=(b-a)/n,d=Math.min(HP*2-1.3,step-1.6);for(let i=0;i<n;i++){const z=a+step*(i+.5);const o=flat(d,d,0,Y+.02,z,starM,'star');o.renderOrder=2;MED.push([0,z,d/2]);}}
  /* ขอบสระ: แถบลายขอบบนขอบยกเตี้ย ๆ */
  const navy=new THREE.MeshStandardMaterial({color:0x1b2a8c,roughness:.6,metalness:0}),bT=len=>std(tex('floor-border.jpg',Math.max(1,Math.round(len/3.6)),1),{roughness:.5});
  const rim=(a0,a1,c,alongZ)=>{const len=a1-a0,m=(a0+a1)/2,x=alongZ?c:m,z=alongZ?m:c;const box=new THREE.Mesh(new THREE.BoxGeometry(alongZ?RW:len,RH,alongZ?len:RW),navy);box.position.set(x,Y+RH/2,z);box.name='front6:rim';box.castShadow=!mob;box.receiveShadow=true;G.add(box);flat(len,RW,x,Y+RH+.006,z,bT(len),'rimtop',alongZ);};
  const h=RW/2;
  for(const s of [-1,1]){rim(Z0+RW,Z1+RW,s*(HP+h),true);/* ข้างสระหลัก */rim(ZH-RW,Z0+RW,s*(HB+h),true);/* ข้างแอ่งหัวสระ */
    const a=s<0?[-HB,-CW]:[CW,HB];rim(a[0],a[1],ZH-h,false);/* ขอบเหนือ เว้นทางเดินกลาง */const q=s<0?[-HB,-HP-RW]:[HP+RW,HB];rim(q[0],q[1],Z0+h,false);/* บ่าระหว่างแอ่งกับสระ */}
  rim(-HP,HP,Z1+h,false);
  flat(ZB-ZA,RW,-(HW+h),Y+.004,(ZA+ZB)/2,bT(ZB-ZA),'edge',true);flat(ZB-ZA,RW,HW+h,Y+.004,(ZA+ZB)/2,bT(ZB-ZA),'edge',true);flat(HW*2+RW*2,RW,0,Y+.004,ZB+h,bT(HW*2+RW*2),'edge',false);
  /* ทางเดินยกกลางน้ำ (ลอดซุ้มลูกโป่ง) + แท่นกลางของสะพานแรก + ทางลาดลงลาน */
  const B0=BR[0],PZ1=B0+2.1;
  {const len=PZ1-ZH,box=new THREE.Mesh(new THREE.BoxGeometry(CW*2,DY-.02,len),navy);box.position.set(0,(DY-.02)/2,(ZH+PZ1)/2);box.name='front6:causeway';box.castShadow=!mob;box.receiveShadow=true;G.add(box);
    flat(CW*2-.5,len,0,DY,(ZH+PZ1)/2,walkM((CW*2-.5)*1.7,len*1.7),'causeway');for(const s of [-1,1])flat(len,.26,s*(CW-.13),DY+.003,(ZH+PZ1)/2,bT(len/3),'causeway',true);
    const rl=ZH-ZC,sl=Math.hypot(rl,DY),rp=new THREE.Mesh(new THREE.PlaneGeometry(CW*2,sl),walkM(CW*2*1.7,sl*1.7));rp.rotation.x=-Math.PI/2+Math.atan2(DY,rl);rp.position.set(0,DY/2,(ZC+ZH)/2);rp.name='front6:ramp';rp.receiveShadow=true;G.add(rp);}

  /* ── น้ำ: สีน้ำบาง ๆ + ลายแสงระยิบ 2 ชั้นไหลสวนกัน ── */
  const WY=Y+.2;
  const caus=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.lineCap='round';let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<46;i++){const x=r()*256,y=r()*256,a=r()*6.28,l=18+r()*34,w=1.2+r()*2.2;g.strokeStyle='rgba(255,255,255,'+(.25+r()*.5).toFixed(2)+')';g.lineWidth=w;
      for(const [ox,oy] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a+.9)*l*.6,y+oy+Math.sin(a+.9)*l*.6,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke();}}
    return c;})();
  const CT=[];const cT=(w,d,k)=>{const t=new THREE.CanvasTexture(caus);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/k,d/k);CT.push(t);return t;};
  const tintM=new THREE.MeshBasicMaterial({color:0x66dcff,transparent:true,opacity:.2,depthWrite:false});
  for(const [x0,x1,z0,z1] of POOLS){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;const a=flat(w,d,cx,WY,cz,tintM,'water');a.receiveShadow=false;a.renderOrder=4;
    for(const [k,op,dy] of [[5,.5,.01],[3.2,.3,.02]]){const o=flat(w,d,cx,WY+dy,cz,new THREE.MeshBasicMaterial({map:cT(w,d,k),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}),'water');o.receiveShadow=false;o.renderOrder=5;}}

  /* ── น้ำพุ + น้ำกระเซ็น: หยดน้ำวิ่งตามวิถีโค้ง (ชิ้นเดียว วาดครั้งเดียว) ── */
  const JET=[],RIP=[],GR=9.5;
  const jet=(x,y,z,vx,vy,vz,n,ph)=>{const T=2*vy/GR;for(let i=0;i<n;i++)JET.push([x,y,z,vx,vy,vz,T,ph+i/n]);return [x+vx*T,z+vz*T];};
  MED.forEach(([cx,cz],k)=>{jet(cx,WY,cz,0,7.4,0,mob?6:10,k*.37);RIP.push([cx,cz,1.6,k*.21]);
    const N=mob?4:8;for(let i=0;i<N;i++){const a=i/N*6.283+k*.5,p=jet(cx+Math.cos(a)*1,WY,cz+Math.sin(a)*1,Math.cos(a)*2.6,5.4,Math.sin(a)*2.6,mob?3:5,i*.17+k*.3);if(!mob||i%2===0)RIP.push([p[0],p[1],1,i*.13+k*.4]);}});
  /* น้ำกระเซ็นจากขอบสระสองข้าง พุ่งโค้งลงกลางน้ำ */
  {let i=0;for(const [a,b] of SEG){const n=Math.max(2,Math.round((b-a)/9));for(let j=0;j<n;j++){const z=a+(b-a)*(j+.5)/n;for(const sx of [-1,1]){if(mob&&(i++%2))continue;const p=jet(sx*(HP-.15),Y+RH+.1,z,-sx*2.9,4.6,0,mob?3:5,z*.11+sx*.2);RIP.push([p[0],p[1],.9,z*.07]);}}}}
  /* น้ำแตกกระจายตรงปลายสไลเดอร์ (ไดโนเสาร์ · ปราสาท) ในแอ่งหัวสระ */
  for(const [sx,sz] of F6.SL){const N=mob?4:7;for(let i=0;i<N;i++){const a=i/N*6.283+sx;jet(sx,WY,sz,Math.cos(a)*1.5,3.6,Math.sin(a)*1.5,mob?2:3,i*.21+sz*.1);}RIP.push([sx,sz,1.5,sx*.1]);RIP.push([sx,sz,1,sx*.1+.5]);}
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,mob?5:7,mob?4:5),new THREE.MeshBasicMaterial({color:0xeefbff,transparent:true,opacity:.92,depthWrite:false}),JET.length);drops.frustumCulled=false;drops.name='front6:drops';drops.renderOrder=6;G.add(drops);
  const ringT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(const [r,w,a] of [[54,5,.95],[38,3,.5]]){g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=w;g.beginPath();g.arc(64,64,r,0,6.284);g.stroke();}return new THREE.CanvasTexture(c);})();
  const DUCK=[];/* [obj, x0, z0, r, w, ph, y0] */
  const rings=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ringT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),RIP.length+8);rings.frustumCulled=false;rings.name='front6:rings';rings.renderOrder=6;G.add(rings);
  const m4=new THREE.Matrix4(),q0=new THREE.Quaternion(),qF=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),v3=new THREE.Vector3(),s3=new THREE.Vector3(),col=new THREE.Color();

  /* ── โมเดล ── */
  const fit=(src,H)=>{const m=src.clone(true);m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3()),g=new THREE.Group();m.position.set(-(b.min.x+sz.x/2),-b.min.y,-(b.min.z+sz.z/2));g.add(m);g.scale.setScalar(H/(sz.y||1));return g;};
  const lit=(o,k)=>o.traverse(x=>{if(x.isMesh){x.castShadow=!mob;const M=x.material;if(M&&!M.__f6){M.__f6=1;M.metalness=0;M.roughness=Math.max(.55,M.roughness||0);if(k){M.emissive=new THREE.Color(0xffe2b8);M.emissiveMap=M.map;M.emissiveIntensity=k;}}}});
  const load=(n,fn)=>{try{L.load(V(n+'.glb'),g=>{try{fn(g.scene);}catch(e){console.log('front6',n,e&&e.message);}},undefined,()=>{});}catch(e){}};
  const SIDE=HW-1,GLOW=[];
  const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,32);gr.addColorStop(0,'rgba(255,214,246,1)');gr.addColorStop(.35,'rgba(255,170,230,.45)');gr.addColorStop(1,'rgba(255,150,220,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  const LZ=mob?[118,150,182]:[118,134,150,166,182],UZ=mob?[126,158]:[126,142,158,174];
  for(const z of LZ)for(const sx of [-1,1])OBS5.c.push([sx*SIDE,z,.8]);for(const z of UZ)for(const sx of [-1,1])OBS5.c.push([sx*SIDE,z,.9]);
  load('flamp',src=>{lit(src,.22);const H=5.4;for(const z of LZ)for(const sx of [-1,1]){const g=fit(src,H);g.position.set(sx*SIDE,Y,z);g.name='front6:lamp';G.add(g);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(sx*SIDE,Y+H*.8,z);s.scale.set(3.2,3.2,1);s.name='front6:glow';G.add(s);GLOW.push([s,z*.3+sx]);}});
  load('furn',src=>{lit(src,.08);for(const z of UZ)for(const sx of [-1,1]){const g=fit(src,2.9);g.position.set(sx*SIDE,Y,z);g.rotation.y=z*.7+sx;g.name='front6:urn';G.add(g);}});
  load('fbridge',src=>{lit(src,.08);src.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(src),sz=b.getSize(new THREE.Vector3());BR.forEach((z,i)=>{for(const u of (i?[-1,0,1]:[-1,1])){const g=new THREE.Group(),m=src.clone(true);m.position.set(-(b.min.x+sz.x/2),-b.min.y,-(b.min.z+sz.z/2));g.add(m);g.scale.setScalar(BK);g.position.set(u*UL,Y-BS,z);g.name='front6:bridge';G.add(g);}});});
  const SP=[[-5.2,.22,1.35],[4.6,.7,1.3],[-3.4,.5,1.25],[5.4,.38,1.4],[-5.6,.78,1.3]];
  load('fduck',src=>{lit(src,.1);MED.forEach(([cx,cz,r],k)=>{const d=SP[k%SP.length],g=fit(src,d[2]);g.name='front6:duck';G.add(g);DUCK.push([g,d[0],cz+(d[1]-.5)*r*1.5,1.2+k*.25,.3+k*.05,k*1.7,WY-.2]);});if(!mob){const g=fit(src,1.15);g.name='front6:duck';G.add(g);DUCK.push([g,5.8,MED[0][1]+6.5,.9,.42,4.1,WY-.17]);const g2=fit(src,1.2);g2.name='front6:duck';G.add(g2);DUCK.push([g2,-8.5,(ZH+Z0)/2+1,.7,.36,2.2,WY-.18]);}});
  load('fking',src=>{lit(src,.1);const g=fit(src,1.95),s=MED[Math.min(2,MED.length-1)];g.name='front6:duck';G.add(g);DUCK.push([g,-4.2,s[1]-4.5,1.5,.24,2.6,WY-.25]);});

  /* ── ของประดับหน้าลานชุดเดิม (ช่อลูกโป่ง รถไอศกรีม กังหันลม) ที่ตอนนี้ตรงนั้นเป็นน้ำ → ย้ายมาตั้งริมทางเดิน · กองหิมะที่จมน้ำ → ซ่อน ── */
  const MOVE={balloons:[[-SIDE,104.5,.5],[SIDE,104.5,-.5]],cart:[[SIDE+.8,110,-1.1]],pinwheel:[[-SIDE,108,.4],[-SIDE,111,-.3],[SIDE,114.5,.6],[-SIDE,114,.2],[SIDE,100.6,-.4]]};let sweepT=0,sweepN=0;
  for(const k in MOVE)for(const p of MOVE[k])OBS5.c.push([p[0],p[1],k==='cart'?1.4:.8]);
  const inWet=(x,z)=>Math.abs(x)<HW+1&&z>ZC-.5&&z<ZB;
  function sweep(){for(const o of sc.children){const n=o.name||'';if(!n.startsWith('play6:')||o.userData.f6)continue;const k=n.slice(6);
      if(MOVE[k]&&o.position.z>ZC-1){const p=MOVE[k].find(q=>!q.used);if(p){p.used=1;o.userData.f6=1;o.position.set(p[0],Y,p[1]);o.rotation.y=p[2];}}
      else if(k==='mounds'&&o.isInstancedMesh){o.userData.f6=1;const e=new THREE.Vector3(),m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);e.setFromMatrixPosition(m);if(inWet(e.x,e.z)){m.makeScale(0,0,0);o.setMatrixAt(i,m);}}o.instanceMatrix.needsUpdate=true;}}}

  /* ── ขยับทุกเฟรม ── */
  let T=0;
  function tick(dt){dt=Math.min(.05,dt||0);T+=dt;
    if(sweepN<40&&(sweepT-=dt)<=0){sweepT=1.5;sweepN++;try{sweep();}catch(e){}}
    for(let i=0;i<CT.length;i++){const t=CT[i],o=i%2;t.offset.x=(o?-1:1)*T*(o?.05:.035);t.offset.y=T*(o?.028:.06);}tintM.opacity=.18+Math.sin(T*1.3)*.03;
    for(let i=0;i<JET.length;i++){const j=JET[i],u=(T/j[6]*.72+j[7])%1,t=u*j[6],k=.55+.75*Math.sin(Math.PI*u);v3.set(j[0]+j[3]*t,j[1]+j[4]*t-.5*GR*t*t,j[2]+j[5]*t);s3.set(k,k*1.25,k);m4.compose(v3,q0,s3);drops.setMatrixAt(i,m4);}
    drops.instanceMatrix.needsUpdate=true;
    let n=0;for(const r of RIP){const u=(T*.8+r[3])%1,k=(.5+u*2.4)*r[2];v3.set(r[0],WY+.03,r[1]);s3.set(k,k,1);m4.compose(v3,qF,s3);rings.setMatrixAt(n,m4);const a=(1-u)*.8;rings.setColorAt(n,col.setRGB(a,a,a));n++;}
    for(const d of DUCK){const a=T*d[4]+d[5],x=d[1]+Math.cos(a)*d[3],z=d[2]+Math.sin(a*.83)*d[3]*1.5,dx=-Math.sin(a)*d[3],dz=Math.cos(a*.83)*.83*d[3]*1.5;d[0].position.set(x,d[6]+Math.sin(T*2.1+d[5])*.05,z);d[0].rotation.set(Math.sin(T*1.7+d[5])*.06,Math.atan2(dx,dz)+F6.DR,Math.sin(T*1.3+d[5])*.05);
      if(n<rings.count){const u=(T*.6+d[5])%1,k=1.1+u*1.6;v3.set(x,WY+.03,z);s3.set(k,k,1);m4.compose(v3,qF,s3);rings.setMatrixAt(n,m4);const al=(1-u)*.5;rings.setColorAt(n,col.setRGB(al,al,al));n++;}}
    for(;n<rings.count;n++){m4.makeScale(0,0,0);rings.setMatrixAt(n,m4);}
    rings.instanceMatrix.needsUpdate=true;if(rings.instanceColor)rings.instanceColor.needsUpdate=true;
    for(const g of GLOW){const k=3+Math.sin(T*2.2+g[1])*.35;g[0].scale.set(k,k,1);}
  }
  tick(0);
  return tick;
}
