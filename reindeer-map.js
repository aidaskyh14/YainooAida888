/* fix122 🗺️ แผนที่ตามหากวาง (GPS จริง): ตำแหน่งขยับตามการเดินจริงเท่านั้น แตะ/ลากจอไม่ขยับ · กวางมาจากเซิร์ฟเวอร์ ย้ายที่ทุก 15 นาที
   ใช้ตำแหน่งเฉพาะตอนเปิดแผนที่นี้ (ปิดแผนที่/พับจอ = หยุดใช้ GPS ทันที ไม่กินแบต) · ระบบอื่นของเกมไม่ใช้ตำแหน่ง */
import {RD_SHEET} from './reindeer-data.js';import {openCatch} from './reindeer-catch.js';
const I=n=>'images/'+n+'.webp',PPM=5,TILE=1024,TILEH=1024,M=111320;
const CSS=`#rdm{position:fixed;inset:0;z-index:2147481000;overflow:hidden;background:#e9eefb;font-family:Mali,"Sukhumvit Set",Thonburi,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
#rdm *{box-sizing:border-box}#rdm [hidden]{display:none!important}#rdmG{position:absolute;inset:0;background-image:url(${I('s5-rd-map')});background-size:${TILE}px ${TILEH}px;background-repeat:repeat;will-change:background-position}
#rdmL{position:absolute;left:50%;top:50%;width:0;height:0}#rdmL .d{position:absolute;width:0;height:0;cursor:pointer}#rdmL .d .sp{position:absolute;background-repeat:no-repeat;transform-origin:0 0}#rdmL .d .sil{position:absolute;left:-26px;top:-66px;width:52px;height:70px;background:center/contain no-repeat;filter:drop-shadow(0 0 6px rgba(160,120,255,.9))}
#rdmL .d .sh{position:absolute;left:-20px;top:-7px;width:40px;height:14px;border-radius:50%;background:rgba(40,20,50,.28)}#rdmL .d .mk{position:absolute;left:-13px;width:26px;height:26px;background:url(${I('s5-rd-star')}) center/contain no-repeat;animation:rdmB 1.3s ease-in-out infinite}#rdmL .d .hit{position:absolute;left:-34px;top:-96px;width:68px;height:108px}
#rdmL .d.near .mk{filter:drop-shadow(0 0 8px #ffd54a) drop-shadow(0 0 3px #fff)}@keyframes rdmB{50%{transform:translateY(-6px)}}
#rdmR{position:absolute;left:50%;top:50%;border-radius:50%;border:2px dashed rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(240,107,168,.25);transform:translate(-50%,-50%);pointer-events:none}
#rdmMe{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#f06ba8;border:3px solid #fff;box-shadow:0 2px 8px rgba(120,40,80,.45);pointer-events:none}#rdmMe::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:2px solid rgba(240,107,168,.5);animation:rdmP 2s ease-out infinite}@keyframes rdmP{from{transform:scale(.6);opacity:1}to{transform:scale(1.7);opacity:0}}
#rdmA{position:absolute;inset:0;pointer-events:none}#rdmA i{position:absolute;font-style:normal;font-size:12px;font-weight:700;color:#7a2f55;background:rgba(255,255,255,.92);border-radius:999px;padding:3px 9px 3px 7px;box-shadow:0 2px 6px rgba(80,30,60,.25);white-space:nowrap;transform:translate(-50%,-50%)}#rdmA i b{display:inline-block;margin-right:3px}
#rdmX{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:calc(12px + env(safe-area-inset-top,0px));width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:18px;color:#7a2f55;box-shadow:0 2px 8px rgba(80,30,60,.3);z-index:5}
#rdmT{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:86%;background:rgba(255,255,255,.94);color:#7a2f55;font-size:14px;font-weight:700;border-radius:999px;padding:8px 16px;box-shadow:0 2px 10px rgba(80,30,60,.3);text-align:center;z-index:5}
#rdmQ{position:absolute;left:max(12px,env(safe-area-inset-left,0px));top:calc(16px + env(safe-area-inset-top,0px));background:rgba(255,255,255,.9);color:#a0522d;font-size:12px;font-weight:700;border-radius:999px;padding:5px 11px;box-shadow:0 2px 6px rgba(80,30,60,.25);z-index:5}
#rdmP{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;background:rgba(40,16,34,.78);color:#fff}#rdmP b{font-size:20px}#rdmP span{font-size:14px;line-height:1.6;max-width:320px;opacity:.95}#rdmP button{border:0;border-radius:999px;padding:11px 26px;font:inherit;font-size:16px;font-weight:800;background:linear-gradient(#ffe9a8,#f0c14b);color:#6b3a12}#rdmP button.g{background:rgba(255,255,255,.2);color:#fff;font-weight:600;font-size:14px}
#rdmS{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden}#rdmS i{position:absolute;top:-12px;width:7px;height:7px;border-radius:50%;background:#fff;opacity:.85;animation:rdmF linear infinite}@keyframes rdmF{to{transform:translate(28px,105vh)}}`;
let OPEN=false;
export function openMap({Host,goPen,onClose}){if(OPEN)return;OPEN=true;if(!document.getElementById('rdmCss')){const st=document.createElement('style');st.id='rdmCss';st.textContent=CSS;document.head.appendChild(st);}
 const el=document.createElement('div');el.id='rdm';el.innerHTML='<div id="rdmG"></div><div id="rdmR"></div><div id="rdmL"></div><div id="rdmMe"></div><div id="rdmA"></div><div id="rdmS"></div><button id="rdmX" aria-label="ปิดแผนที่">✕</button><div id="rdmQ" hidden></div><div id="rdmT" hidden></div><div id="rdmP" hidden></div>';document.body.appendChild(el);
 const $=s=>el.querySelector(s),G=$('#rdmG'),L=$('#rdmL'),A=$('#rdmA');{let h='';for(let i=0;i<26;i++)h+='<i style="left:'+(i*4.1-4)+'%;animation-duration:'+(7+i%5*1.7)+'s;animation-delay:-'+(i*.83)+'s;width:'+(4+i%3*2)+'px;height:'+(4+i%3*2)+'px"></i>';$('#rdmS').innerHTML=h;}
 /* สถานะ: org = จุดเริ่ม (ลองจิจูด/ละติจูดแรก) · pos = ตำแหน่งจริงล่าสุดเป็นเมตรจากจุดเริ่ม · view = ตำแหน่งที่วาด (ไล่ตามนุ่ม ๆ) */
 const S={alive:true,org:null,pos:null,view:null,acc:0,fixes:0,deer:[],near:35,info:{},pollAt:0,pollPos:null,busy:false,watch:null,perm:'',catching:false,raf:0,tT:0,polls:0,err:''};el.__rdm=S;
 const toast=(m,ms=2600)=>{const t=$('#rdmT');t.textContent=m;t.hidden=false;clearTimeout(S.tT);S.tT=setTimeout(()=>{t.hidden=true;},ms);};
 const mLng=()=>M*Math.cos(Math.round(S.org.lat)*Math.PI/180);
 const here=()=>({lat:S.org.lat+S.pos.y/M,lng:S.org.lng+S.pos.x/mLng()});
 function panel(kind){const P=$('#rdmP');if(!kind){P.hidden=true;S.perm='';return;}S.perm=kind;
  const T={ask:['📍 ขอใช้ตำแหน่งเพื่อตามหากวาง','ใช้เฉพาะตอนเปิดแผนที่นี้เท่านั้น','เปิดตำแหน่ง'],
   denied:['📍 ต้องเปิดตำแหน่งก่อนนะ','iPhone / iPad: ตั้งค่า → ความเป็นส่วนตัวและความปลอดภัย → บริการหาตำแหน่งที่ตั้ง → เปิด แล้วเลือก Safari → "ระหว่างใช้แอป"<br>จากนั้นกลับมากดปุ่มด้านล่าง','ลองอีกครั้ง'],
   none:['📍 เครื่องนี้ใช้ตำแหน่งไม่ได้','แผนที่กวางต้องใช้ GPS ของเครื่อง','ลองอีกครั้ง'],
   wait:['🛰️ กำลังหาสัญญาณ GPS…','ออกไปที่โล่งสักนิดจะจับสัญญาณได้เร็วขึ้น','']}[kind];
  P.innerHTML='<b>'+T[0]+'</b><span>'+T[1]+'</span>'+(T[2]?'<button id="rdmGo">'+T[2]+'</button>':'')+'<button class="g" id="rdmNo">ปิดแผนที่</button>';P.hidden=false;const go=P.querySelector('#rdmGo');if(go)go.onclick=()=>{startWatch(true);};P.querySelector('#rdmNo').onclick=close;}
 function onFix(p){if(!S.alive)return;const c=p.coords,acc=Number(c.accuracy)||0;if(!Number.isFinite(c.latitude)||!Number.isFinite(c.longitude))return;
  if(S.org&&acc>150)return;/* สัญญาณหยาบมาก: ไม่ขยับ (กันตัวกระโดด) */
  if(!S.org){S.org={lat:c.latitude,lng:c.longitude};S.pos={x:0,y:0};S.view={x:0,y:0};}
  else{const x=(c.longitude-S.org.lng)*mLng(),y=(c.latitude-S.org.lat)*M;if(Math.hypot(x-S.pos.x,y-S.pos.y)<Math.max(1.5,Math.min(12,acc*.2)))return;/* ยืนนิ่ง GPS แกว่ง: ไม่ขยับ (สัญญาณยิ่งหยาบยิ่งต้องขยับไกลขึ้น สูงสุด 12 ม.) */S.pos={x,y};}
  S.acc=acc;S.fixes++;{const q=$('#rdmQ');const weak=acc>30;q.hidden=!weak;if(weak)q.textContent='📡 สัญญาณตำแหน่งอ่อน ±'+Math.round(acc)+' ม.';}if(S.perm)panel(null);maybePoll();}
 function onErr(e){if(!S.alive)return;S.err=String(e&&e.code);if(e&&e.code===1){stopWatch();panel('denied');}else if(!S.org)panel('wait');}
 function stopWatch(){if(S.watch!=null){try{navigator.geolocation.clearWatch(S.watch);}catch(e){}S.watch=null;}}
 function startWatch(user){stopWatch();if(!navigator.geolocation){panel('none');return;}if(!S.org)panel('wait');
  try{S.watch=navigator.geolocation.watchPosition(onFix,onErr,{enableHighAccuracy:true,maximumAge:2000,timeout:20000});}catch(e){panel('none');}}
 async function poll(){if(S.busy||!S.alive||!S.org||S.catching)return;S.busy=true;const at={...S.pos},h=here();try{const o=await Host.cloud('reindeer',{type:'spawns',place:'gps',lat:h.lat,lng:h.lng});if(!S.alive)return;S.polls++;
   if(o&&o.closed){close();return;}/* ชั่วโมงไม่มีกวาง: ปิดแผนที่เงียบ ๆ */S.info={...(o||{}),at:Date.now()};S.near=Number(o&&o.near)||35;S.pollAt=Date.now();S.pollPos=at;
   S.deer=((o&&o.gps)||[]).map(d=>({...d,x:at.x+d.dx,y:at.y+d.dy}));draw();}catch(e){S.pollAt=Date.now()-45000;/* เน็ตหลุด: ลองใหม่ใน 15 วิ */}finally{S.busy=false;}}
 function maybePoll(){if(!S.org||S.busy||S.catching)return;const n=Date.now(),moved=S.pollPos?Math.hypot(S.pos.x-S.pollPos.x,S.pos.y-S.pollPos.y):1e9,gone=S.deer.some(d=>d.until&&n>=d.until);if(!S.pollAt||moved>25||n-S.pollAt>60000||gone)poll();}
 function draw(){const have=new Set(S.deer.map(d=>d.id));for(const n of [...L.children])if(!have.has(n.dataset.id))n.remove();
  for(const d of S.deer){if(L.querySelector('[data-id="'+d.id+'"]'))continue;const n=document.createElement('div');n.className='d';n.dataset.id=d.id;const sh=!d.secret&&d.k&&RD_SHEET[d.k]&&RD_SHEET[d.k].idle;let h='<div class="sh"></div>';
   if(sh){const sc=58/180;/* ทุกชีตย่อให้ตัวกวางสูง 180 px เท่ากัน */h+='<div class="sp" style="width:'+sh[0]+'px;height:'+sh[1]+'px;left:'+(-sh[2]*sc)+'px;top:'+(-sh[3]*sc)+'px;transform:scale('+sc+');background-image:url('+I('rd-'+d.k+'-idle')+');background-size:400% 400%"></div><div class="mk" style="top:-92px"></div>';}
   else h+='<div class="sil" style="background-image:url('+I('s5-rd-sil-'+((d.sil|0)%4))+')"></div><div class="mk" style="top:-96px"></div>';
   n.innerHTML=h+'<div class="hit"></div>';n.onclick=ev=>{ev.stopPropagation();tapDeer(d.id);};L.appendChild(n);}}
 function frame(){if(!S.alive)return;S.raf=requestAnimationFrame(frame);if(!S.view)return;S.view.x+=(S.pos.x-S.view.x)*.12;S.view.y+=(S.pos.y-S.view.y)*.12;
  const vx=S.view.x*PPM,vy=-S.view.y*PPM;G.style.backgroundPosition=(-vx%TILE)+'px '+(-vy%TILEH)+'px';L.style.transform='translate('+(-vx)+'px,'+(-vy)+'px)';
  const R=$('#rdmR');R.style.width=R.style.height=(S.near*2*PPM)+'px';const W=el.clientWidth/2,H=el.clientHeight/2,f=Math.floor(performance.now()/120)%16;let arrows='';const far=[];
  for(const n of L.children){const d=S.deer.find(q=>q.id===n.dataset.id);if(!d)continue;n.style.left=(d.x*PPM)+'px';n.style.top=(-d.y*PPM)+'px';const dist=Math.hypot(d.x-S.pos.x,d.y-S.pos.y);d.now=dist;n.classList.toggle('near',dist<=S.near);const sp=n.querySelector('.sp');if(sp){sp.style.backgroundPosition=((f%4)*100/3)+'% '+(Math.floor(f/4)*100/3)+'%';}
   const sx=(d.x-S.view.x)*PPM,sy=-(d.y-S.view.y)*PPM;if(Math.abs(sx)>W-18||Math.abs(sy)>H-30)far.push([dist,sx,sy]);}
  far.sort((a,b)=>a[0]-b[0]);for(const [dist,sx,sy] of far.slice(0,3)){const k=Math.min((W-46)/Math.abs(sx||1),(H-64)/Math.abs(sy||1)),ang=Math.atan2(sy,sx)*180/Math.PI;arrows+='<i style="left:'+(W+sx*k)+'px;top:'+(H+sy*k)+'px"><b style="transform:rotate('+ang+'deg)">➤</b>'+Math.round(dist)+' ม.</i>';}
  if(A.dataset.h!==arrows){A.innerHTML=arrows;A.dataset.h=arrows;}maybePoll();}
 function tapDeer(id){const d=S.deer.find(q=>q.id===id);if(!d||S.catching)return;const dist=Math.hypot(d.x-S.pos.x,d.y-S.pos.y);if(dist>S.near)return toast('🚶 เดินเข้าไปอีก '+Math.max(1,Math.ceil(dist-S.near))+' ม.');
  if(S.info.full)return toast('🔒 คอกกวางเต็มแล้ว');const left=(S.info.at||0)+(S.info.cd||0)-Date.now();if(left>0)return toast('⏱️ พักก่อนนะ อีก '+Math.ceil(left/60000)+' นาที');
  S.catching=true;const h=here();openCatch({Host,spawn:d,place:'gps',geo:{lat:h.lat,lng:h.lng},tickets:S.info.tickets,onDone:()=>{S.catching=false;S.pollAt=0;maybePoll();},goPen:()=>{close();goPen&&goPen();}});}
 const onVis=()=>{if(!S.alive)return;if(document.hidden)stopWatch();else if(S.perm!=='denied'&&S.perm!=='ask')startWatch();};
 function close(){if(!S.alive)return;S.alive=false;OPEN=false;stopWatch();cancelAnimationFrame(S.raf);clearTimeout(S.tT);document.removeEventListener('visibilitychange',onVis);el.remove();onClose&&onClose();}
 $('#rdmX').onclick=close;document.addEventListener('visibilitychange',onVis);S.close=close;S.tap=tapDeer;S.fix=onFix;
 /* ขออนุญาตตำแหน่ง: ถ้าเคยอนุญาตแล้วเริ่มเลย · ถ้ายัง ให้ผู้เล่นกดปุ่มเอง (iPhone ต้องมาจากการกด) */
 (async()=>{let st='';try{st=(await navigator.permissions.query({name:'geolocation'})).state;}catch(e){}if(!S.alive)return;if(!navigator.geolocation)panel('none');else if(st==='granted')startWatch();else if(st==='denied')panel('denied');else panel('ask');})();
 frame();return S;}
