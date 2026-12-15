/* fix135 ❄️ หน้าจอระบบคริสต์มาสชุดใหญ่ (แจ้งเตือนเม็ดเล็ก · ผลึกน้ำแข็ง · ของหาย · แถบโล่/ปาหิมะ/ห้องฟักไข่ในคอกกวาง · คราฟที่ตลาด)
   กติกา/ตัวเลขทั้งหมดอยู่ที่เซิร์ฟเวอร์ — ไฟล์นี้มีแต่หน้าจอ · ตัวหนังสือน้อย ใช้รูป/อีโมจิ */
import * as S5P from './s5plus-ui.js?h=cfc12823';/* fix146 */
const I=n=>'images/'+n+'.webp';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});
const mmss=ms=>{const t=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0');};
export const TILE_N=['แดง','ชมพู','ส้ม','เหลือง','เขียว','ฟ้า','น้ำเงิน','ม่วง','ขาว','ครีม','น้ำตาล','ทอง'];
export const NY_IMG={candy:'s5ny-candy',bat:'s5ny-bat',candle:'s5ny-candle',web:'s5ny-web',hat:'s5ny-hat',broom:'s5ny-broom',pumpkin:'s5ny-pumpkin',cauldron:'s5ny-cauldron'};
const CSS=`
.xm-pills{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9800;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:max-content;max-width:94vw}
.xm-pill{display:flex;align-items:center;gap:7px;background:#FFF8F1;border-radius:999px;padding:5px 14px 5px 7px;box-shadow:0 0 0 2px #FFC2D4,0 6px 16px rgba(60,10,40,.22);font:700 16px/1.2 Mali,"Sukhumvit Set",sans-serif;color:#5a2a1e;animation:xmIn .45s cubic-bezier(.3,1.5,.6,1);white-space:nowrap}
.xm-pill img{width:34px;height:34px;object-fit:contain}.xm-pill i{font-style:normal;font-size:24px;line-height:34px;min-width:34px;text-align:center}
.xm-pill.bad b{color:#D2475F}.xm-pill.good b{color:#2f9e5a}.xm-pill.out{opacity:0;transform:translateY(-8px);transition:.35s}
@keyframes xmIn{0%{transform:scale(.4) translateY(-14px);opacity:0}100%{transform:none;opacity:1}}
.xm-chips{position:fixed;right:8px;top:34%;z-index:9300;display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.xm-chip{display:flex;align-items:center;gap:5px;border:0;background:#FFF8F1;border-radius:999px;padding:3px 10px 3px 4px;box-shadow:0 0 0 2px #E7B43A,0 4px 10px rgba(60,10,40,.25);font:700 13px Mali,sans-serif;color:#5a2a1e;cursor:pointer}
.xm-chip img{width:30px;height:30px;object-fit:contain}.xm-chip.go{background:linear-gradient(#ff8aa6,#e2456a);color:#fff;box-shadow:0 0 0 2px #fff,0 4px 10px rgba(60,10,40,.3);animation:xmBob .9s ease-in-out infinite alternate}
@keyframes xmBob{to{transform:translateY(-3px)}}
.xm-veil{position:fixed;inset:0;z-index:9750;background:rgba(40,6,20,.55);display:grid;place-items:center;padding:16px;animation:xmFade .2s}
@keyframes xmFade{from{opacity:0}}
.xm-card{width:min(100%,21rem);background:#FFF8EF;border-radius:26px;padding:16px 16px 14px;box-shadow:0 0 0 4px #E7B43A,0 14px 34px rgba(0,0,0,.4);font:700 15px/1.35 Mali,"Sukhumvit Set",sans-serif;color:#5a2a1e;text-align:center;position:relative;animation:xmIn .4s cubic-bezier(.3,1.4,.6,1)}
.xm-card .x{position:absolute;right:8px;top:8px;border:0;background:#f6dfe5;border-radius:50%;width:32px;height:32px;font:700 14px Mali;color:#a03a58;cursor:pointer}
.xm-card .big{width:128px;height:128px;object-fit:contain;display:block;margin:2px auto 6px;filter:drop-shadow(0 6px 8px rgba(60,10,40,.25))}
.xm-card h3{margin:0 0 6px;font:700 19px Mali,sans-serif}.xm-card .tm{font:700 22px Mali,sans-serif;color:#D2475F;margin:4px 0 10px;font-variant-numeric:tabular-nums}
.xm-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.xm-btn{border:0;border-radius:999px;padding:10px 16px;min-height:46px;min-width:46px;font:700 16px Mali,sans-serif;color:#fff;background:linear-gradient(#ff8aa6,#e2456a);box-shadow:0 4px 0 #a82a4b;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.xm-btn img{width:30px;height:30px;object-fit:contain}.xm-btn.y{color:#5a2a00;background:linear-gradient(#ffe9a8,#f5b942);box-shadow:0 4px 0 #c98a1c}.xm-btn.g{background:linear-gradient(#8fe0a8,#3fae6a);box-shadow:0 4px 0 #2c7a45}.xm-btn:disabled{opacity:.4;box-shadow:none}
.xm-sheet{box-sizing:border-box;position:fixed;left:0;right:0;bottom:0;z-index:9760;background:#FFF8EF;border-radius:26px 26px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.35);font:700 14px/1.3 Mali,"Sukhumvit Set",sans-serif;color:#5a2a1e;max-height:88%;overflow:auto;animation:xmUp .28s ease-out;max-width:560px;margin:0 auto}
@keyframes xmUp{from{transform:translateY(40px);opacity:0}}
.xm-sheet h3{margin:0 40px 10px 0;font:700 18px Mali,sans-serif;display:flex;align-items:center;gap:6px}.xm-sheet h3 img{width:34px;height:34px;object-fit:contain}
.xm-sheet .x{position:absolute;right:10px;top:10px;border:0;background:#f6dfe5;border-radius:50%;width:34px;height:34px;font:700 14px Mali;color:#a03a58;cursor:pointer}
.xm-bar{display:flex;gap:6px;align-items:center;margin-top:6px;flex-wrap:nowrap}
.xm-sh{flex:1;min-width:0;display:flex;align-items:center;gap:5px;background:rgba(255,248,239,.93);border:1.5px solid #b9d7f2;border-radius:99px;padding:2px 4px 2px 6px;font-size:11px}
.xm-sh img{width:22px;height:22px;object-fit:contain}.xm-sh .t{flex:1;height:9px;border-radius:99px;background:#e3eef8;overflow:hidden}.xm-sh .t i{display:block;height:100%;background:linear-gradient(90deg,#8fd0ff,#5aa6f0);transition:width .4s}
.xm-ib{flex:none;position:relative;border:0;background:rgba(255,248,239,.95);border-radius:14px;width:42px;height:38px;display:grid;place-items:center;box-shadow:0 0 0 1.5px #edc9a6;cursor:pointer;padding:0}
.xm-ib img{width:30px;height:30px;object-fit:contain}.xm-ib em{position:absolute;right:-4px;top:-5px;font:700 10px Mali;font-style:normal;background:#ff5f86;color:#fff;border-radius:99px;padding:0 5px;line-height:15px}
.xm-ib.mini{width:auto;height:24px;padding:0 8px;border-radius:99px;font:700 11px Mali;color:#2a5d8f;display:flex;gap:3px;align-items:center}.xm-ib.mini img{width:18px;height:18px}
.xm-ice{position:absolute;inset:-2px;background:url(images/s5-rd-icepen.webp) center/contain no-repeat;z-index:5;display:grid;place-items:end center;pointer-events:none;filter:drop-shadow(0 0 6px #bfe6ff)}
.xm-ice b{font:700 11px Mali;background:#2b6cb0;color:#fff;border-radius:99px;padding:0 6px;margin-bottom:2px}
.xm-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:6px 0 10px}
.xm-opt{border:3px solid transparent;border-radius:18px;background:#fff;padding:6px 2px 4px;text-align:center;cursor:pointer;position:relative;font:700 13px Mali;color:#5a2a1e}
.xm-opt img{width:58px;height:58px;object-fit:contain;display:block;margin:0 auto}.xm-opt.on{border-color:#ff5f86;transform:translateY(-2px)}.xm-opt.off{opacity:.4}
.xm-fr{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;max-height:34vh;overflow:auto;margin-bottom:8px}
.xm-fr button{border:2px solid transparent;border-radius:14px;background:#fff;padding:6px 4px;font:700 12px Mali;color:#5a2a1e;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.xm-fr button.on{border-color:#ff5f86;background:#ffe9ef}
.xm-rc{background:#fff;border-radius:20px;padding:10px;margin-bottom:10px;display:grid;grid-template-columns:76px minmax(0,1fr);gap:8px;align-items:center;box-shadow:inset 0 0 0 2px #f3d9df}
.xm-rc>img{width:76px;height:76px;object-fit:contain}.xm-rc h4{margin:0 0 4px;font:700 15px Mali}.xm-rc .have{font-size:12px;color:#a03a58}
.xm-ing{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.xm-ing span{background:#fff8ef;border-radius:10px;text-align:center;font-size:11.5px;padding:2px 0;box-shadow:inset 0 0 0 1.5px #f3d9df}.xm-ing span.no{color:#D2475F;box-shadow:inset 0 0 0 1.5px #ffb3c2}.xm-ing img{width:28px;height:28px;object-fit:contain;display:block;margin:0 auto}
.xm-rc .xm-btn{grid-column:1/-1;padding:7px}
.xm-hatch{position:relative;width:100%;aspect-ratio:900/1300;background:url(images/s5-hatch-bg.jpg) center top/cover;border-radius:18px;overflow:hidden}
.xm-nest{position:absolute;width:21%;aspect-ratio:1;transform:translate(-50%,-62%);display:grid;place-items:center;cursor:pointer;border:0;background:none;padding:0}
.xm-nest img{width:78%;filter:drop-shadow(0 4px 4px rgba(60,20,0,.35))}.xm-nest.wait img{animation:xmWob 2.4s ease-in-out infinite}.xm-nest.done img{animation:xmWob .5s ease-in-out infinite;filter:drop-shadow(0 0 10px #ffe07a)}
.xm-nest b{position:absolute;bottom:-14%;left:50%;transform:translateX(-50%);font:700 11px Mali;background:rgba(90,42,30,.82);color:#fff;border-radius:99px;padding:0 6px;white-space:nowrap}
.xm-nest .plus{width:42%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.75);display:grid;place-items:center;font:700 20px Mali;color:#c98a1c}
@keyframes xmWob{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
.xm-inv{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0 2px}
.xm-inv span{display:flex;align-items:center;gap:3px;background:#fff;border-radius:99px;padding:2px 9px 2px 4px;font-size:13px;box-shadow:inset 0 0 0 1.5px #f3d9df}.xm-inv img{width:26px;height:26px;object-fit:contain}
.xm-burst{position:fixed;z-index:9900;pointer-events:none;font-size:22px;animation:xmBurst .9s ease-out forwards}
@keyframes xmBurst{0%{transform:translate(0,0) scale(.4);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1.3);opacity:0}}
@media(prefers-reduced-motion:reduce){.xm-pill,.xm-card,.xm-sheet,.xm-nest img,.xm-chip.go{animation:none}}
`;
export function xmCss(D=document){if(D.getElementById('xmCss'))return;const s=D.createElement('style');s.id='xmCss';s.textContent=CSS;D.head.appendChild(s);}
/** เม็ดแจ้งเตือนเล็ก ๆ (คิวบนสุดของจอ · หายเอง) */
export function xmPill(html,cls='',ms=3400,D=document){xmCss(D);let box=D.querySelector('.xm-pills');if(!box){box=D.createElement('div');box.className='xm-pills';D.body.appendChild(box);}
 while(box.children.length>=4)box.firstChild.remove();const p=D.createElement('div');p.className='xm-pill '+cls;p.setAttribute('role','status');p.innerHTML=html;box.appendChild(p);setTimeout(()=>{p.classList.add('out');setTimeout(()=>p.remove(),380);},ms);return p;}
const img=n=>'<img src="'+I(n)+'" alt="">';
export function xmBurst(x,y,D=document,list=['✨','⭐','❄️','💖','✨','🎉']){for(let i=0;i<10;i++){const s=D.createElement('span');s.className='xm-burst';s.textContent=list[i%list.length];const a=Math.PI*2*i/10,r=60+Math.random()*50;s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--dx',Math.cos(a)*r+'px');s.style.setProperty('--dy',Math.sin(a)*r+'px');D.body.appendChild(s);setTimeout(()=>s.remove(),950);}}
/** ของที่ได้แถมจากระบบอื่น (ก้อนหิมะ/จิ๊กซอว์/ไข่) → เม็ดเล็ก */
export function xmDrops(x,D=document){if(!x)return;try{if(x.gf)for(const k in x.gf)xmPill(img('s5-gf-'+k)+'<b>+'+x.gf[k]+'</b> 🐟','good',3400,D);if(x.snow)for(let z=1;z<=3;z++)if(x.snow[z])xmPill(img('s5-snow-'+z)+'<b>+'+x.snow[z]+'</b> ⛄','good',3400,D);
 if(x.jig){const ks=Object.keys(x.jig),n=ks.reduce((a,k)=>a+x.jig[k],0);xmPill(ks.slice(0,4).map(k=>img('s5-jig-'+k)).join('')+'<b>+'+n+'</b> 🧩','good',3400,D);}
 if(x.egg)xmPill(img('s5-rd-egg-'+x.egg)+'<b>+1</b> 🥚✨','good',4200,D);}catch(e){}}
/** รายการกุศลที่คนอื่นทำกับเรา → เม็ดเล็ก ไม่บอกชื่อ (คืนรายการที่ยังต้องใช้การ์ดแบบเดิม เช่น ศึกโคมลอย/ตัดคะแนนกวาง) */
export function xmLedger(rows,D=document){const keep=[];for(const r of rows||[]){try{
  if(r.xm==='snow'){if(r.shield)xmPill('<i>🛡️</i>'+img('s5-snow-'+r.size)+'<b>✨</b>','good',3600,D);else xmPill(img('s5-snow-'+r.size)+'<b>−'+fmt(-r.merit)+'</b> 🥲'+(r.x2?' ×2':''),'bad',4200,D);}
  else if(r.xm==='ice'){xmPill(img('s5-ice-crystal')+'<b>🧊 20:00</b>','bad',4200,D);}
  else if(r.xm==='jig'){const ks=Object.keys(r.tiles||{}),n=ks.reduce((a,k)=>a+r.tiles[k],0);if(n)xmPill(ks.slice(0,3).map(k=>img('s5-jig-'+k)).join('')+'<b>+'+n+'</b> 💝','good',4200,D);}
  else if(!r.tw&&!/กวาง|✂/.test(String(r.title||'')+String(r.msg||''))&&Number.isFinite(r.merit)&&r.merit!==0){const e=(String(r.title||'').match(/\p{Extended_Pictographic}/u)||[r.merit<0?'🎭':'🎉'])[0];xmPill('<i>'+e+'</i><b>'+(r.merit>0?'+':'−')+fmt(Math.abs(r.merit))+'</b> '+(r.merit<0?'🥲':'🪷'),r.merit<0?'bad':'good',4200,D);}
  else keep.push(r);}catch(e){keep.push(r);}}return keep;}
export function xmSheet(html,D=document){xmCss(D);const v=D.createElement('div');v.className='xm-veil';v.style.placeItems='end center';v.style.padding='0';v.innerHTML='<div class="xm-sheet" style="position:relative;width:100%"><button class="x" aria-label="ปิด">✕</button>'+html+'</div>';D.body.appendChild(v);const close=()=>v.remove();v.querySelector('.x').onclick=close;v.addEventListener('click',e=>{if(e.target===v)close();});return {el:v.firstChild,close,veil:v};}
export function xmCard(html,D=document,closable=true){xmCss(D);const v=D.createElement('div');v.className='xm-veil';v.innerHTML='<div class="xm-card">'+(closable?'<button class="x" aria-label="ปิด">✕</button>':'')+html+'</div>';D.body.appendChild(v);const close=()=>v.remove();if(closable){v.querySelector('.x').onclick=close;v.addEventListener('click',e=>{if(e.target===v)close();});}return {el:v.firstChild,close,veil:v};}

/* ══════════ ส่วนที่รันบนหน้าหลัก (app.js): ผลึกน้ำแข็ง + ของหาย + แอดมิน ══════════ */
export function startXm(H){const D=document;xmCss(D);let OFF=0,view=null,iceUI=null,iceT=0,pollT=0,busy=false,stopped=false;const now=()=>Date.now()+OFF;
 const chips=D.createElement('div');chips.className='xm-chips';D.body.appendChild(chips);
 const call=async input=>{const sent=Date.now();const o=await H.cloud('xmas',input);if(o&&o.serverNow)OFF=o.serverNow-(sent+Date.now())/2;return o;};
 const evs=o=>{for(const e of (o&&o.ev)||[])if(e.t==='iceAuto')xmPill(img('s5-ice-crystal')+'<b>−'+fmt(e.lost)+'</b> 🥲','bad',4500);};
 async function poll(){if(stopped||busy)return;busy=true;try{const o=await call({type:'status'});if(o){evs(o);if(o.view)onView(o.view);}}catch(e){}busy=false;}
 function later(ms){clearTimeout(pollT);pollT=setTimeout(poll,Math.max(1500,Math.min(ms,5*60000)));}
 function onView(v){view=v;try{window.__xmView=v;}catch(e){}const ic=v&&v.ice;if(!ic){if(iceUI){iceUI.close();iceUI=null;}clearInterval(iceT);paintChips();later(5*60000);return;}
  if(now()<ic.until){if(iceUI){iceUI.close();iceUI=null;}later(ic.until-now()+1200);}else if(ic.dl){iceChoose(ic);later(ic.dl-now()+7500);}else later(2000);paintChips();}
 function iceChoose(ic){if(iceUI)return;const have=(view&&view.warmfire)||0;iceUI=xmCard('<img class="big" src="'+I('s5-rd-icepen')+'" alt=""><div class="tm" id="xmIceT"></div><div class="xm-row"><button class="xm-btn g" id="xmIcePay" '+(have?'':'disabled')+'>'+img('s5-rd-warmfire')+'×'+have+'</button><button class="xm-btn" id="xmIceNo">−30 🪷</button></div>',D,false);
  const tick=()=>{const el=D.getElementById('xmIceT');if(!el){clearInterval(iceT);return;}const left=ic.dl-now();el.textContent='⏳ '+mmss(left);if(left<=0){clearInterval(iceT);if(iceUI){iceUI.close();iceUI=null;}poll();}};clearInterval(iceT);iceT=setInterval(tick,500);tick();
  const go=async pay=>{const b1=D.getElementById('xmIcePay'),b2=D.getElementById('xmIceNo');if(!b1||b1.dataset.busy)return;b1.dataset.busy='1';b1.disabled=b2.disabled=true;try{const o=await call({type:'iceChoose',pay});if(o&&o.ice){clearInterval(iceT);if(iceUI){iceUI.close();iceUI=null;}xmPill(o.ice.paid?img('s5-rd-warmfire')+'<b>🧊→💧</b> ✨':img('s5-ice-crystal')+'<b>−'+fmt(o.ice.lost)+'</b> 🥲',o.ice.paid?'good':'bad',4200);if(o.view)onView(o.view);}}catch(e){try{H.toast(e.message||'ลองใหม่อีกครั้ง');}catch(_){}delete b1.dataset.busy;b1.disabled=!have;b2.disabled=false;}};
  D.getElementById('xmIcePay').onclick=()=>go(true);D.getElementById('xmIceNo').onclick=()=>go(false);}
 /* ── ของหาย ── */
 let L=null,mine={have:0,ret:0},retAt=0,lostT=0;const allGone=()=>!!(L&&L.place==='city'&&(L.found||0)>=(L.total||1));const LK='xmLost:'+(H.uid||'');
 const lostOn=()=>L&&L.id&&!L.stopped&&now()<L.until+(mine.have&&!mine.ret?15000:0)&&!(L.place==='city'&&L.done)&&!(allGone()&&!mine.have)&&!mine.ret;
 async function lostInfo(){if(H.admin)return;try{const o=await call({type:'lostInfo'});if(o&&o.mine)mine=o.mine;}catch(e){}paintChips();}
 function lostPopup(){if(!L)return;const c=xmCard('<img class="big" src="'+I('s5-lost-'+L.k)+'" alt=""><h3>🥺 '+esc(L.n)+'ของยัยหนูหาย!</h3><div class="xm-inv"><span>🔎 '+(L.place==='gps'?'🗺️ แผนที่':'🏙️ นคร'+((L.total||1)>1?' ×'+L.total:''))+'</span><span>💝 +'+fmt(L.merit)+' 🪷</span></div><div class="tm" id="xmLostT"></div>');const t=setInterval(()=>{const el=D.getElementById('xmLostT');if(!el){clearInterval(t);return;}el.textContent='⏳ '+mmss(L.until-now());},500);}
 function onLost(doc){const prev=L;L=doc&&doc.id?doc:null;if(!L){paintChips();return;}
  if(!prev||prev.id!==L.id){mine={have:0,ret:0};let seen='';try{seen=localStorage.getItem(LK)||'';}catch(e){}if(now()<L.until&&!L.stopped&&!L.done&&!allGone()){lostInfo();if(seen!==L.id&&!H.admin){try{localStorage.setItem(LK,L.id);}catch(e){}lostPopup();}}}
  else if((L.ret||0)>(prev.ret||0)&&!H.admin){/* มีคนส่งคืน = เม็ดแจ้งเตือนเล็ก ๆ ให้ทุกคน (ไม่บอกชื่อ) แล้วหายเอง · คนส่งเองเห็นเม็ดรางวัลของตัวเองแทน */const k=L.k,left=(L.total||1)-(L.ret||0);setTimeout(()=>{if(Date.now()-retAt>6000)xmPill(img('s5-lost-'+k)+'<b>มีคนเจอแล้ว</b> 🎉'+(left>0?' <i>🔎×'+left+'</i>':''),'',3800);},700);}
  else if((L.ret||0)>(prev.ret||0)&&H.admin){xmPill(img('s5-lost-'+L.k)+'<b>'+(L.ret||0)+'/'+(L.total||1)+'</b> 🎉','',3800);}
  paintChips();}
 async function lostReturn(btn){if(btn.dataset.busy)return;btn.dataset.busy='1';retAt=Date.now();try{const o=await call({type:'lostReturn'});if(o&&o.returned){mine.ret=1;retAt=Date.now();xmPill(img('s5-lost-'+L.k)+'<b>+'+fmt(o.returned.merit)+'</b> 🪷 💝','good',5000);const r=btn.getBoundingClientRect();xmBurst(r.left+20,r.top+10);}}catch(e){try{H.toast(e.message||'ส่งคืนไม่สำเร็จ');}catch(_){}}delete btn.dataset.busy;paintChips();}
 function paintChips(){clearInterval(lostT);chips.innerHTML='';const ic=view&&view.ice;
  if(ic&&now()<ic.until){const c=D.createElement('button');c.className='xm-chip';c.innerHTML=img('s5-ice-crystal')+'<span></span>';chips.appendChild(c);c.onclick=()=>{try{H.go('reindeer');}catch(e){}};}
  if(lostOn()&&!H.admin){const c=D.createElement('button');if(mine.have){c.className='xm-chip go';c.innerHTML=img('s5-lost-'+L.k)+'ส่งคืนยัยหนู 💝';c.onclick=()=>lostReturn(c);}else{c.className='xm-chip';c.innerHTML=img('s5-lost-'+L.k)+'<span></span>';c.onclick=lostPopup;}c.dataset.lost='1';chips.appendChild(c);}
  if(chips.children.length){const up=()=>{let any=false;for(const c of chips.children){const s=c.querySelector('span');if(!s)continue;any=true;if(c.dataset.lost)s.textContent=mmss(L.until-now());else if(view&&view.ice)s.textContent=mmss(view.ice.until-now());}if(L&&!lostOn()&&chips.querySelector('[data-lost]'))paintChips();if(!any&&!chips.querySelector('[data-lost]'))clearInterval(lostT);};lostT=setInterval(up,1000);up();}}
 /* ── กล่องแอดมิน: ระบบทำของหาย ── */
 function adminBox(el){if(!el)return;const ITEMS=['diary','bow','scarf','glasses','purse','key','umbrella','mitten'];let it=0,place='city';
  const draw=()=>{const on=L&&L.id&&!L.stopped&&now()<L.until&&!L.done;el.innerHTML='<h3 style="margin:0 0 6px">🔎 ระบบทำของหาย</h3>'+(on?'<p style="margin:4px 0">กำลังตามหา: <b>'+esc(L.n)+'</b> · '+(L.place==='gps'?'แผนที่ GPS':'นคร')+' · +'+L.merit+' กุศล · เหลือ '+mmss(L.until-now())+(L.place==='city'?' · เก็บแล้ว '+(L.found||0)+'/'+(L.total||1)+' · ส่งคืน '+(L.ret||0):'')+'</p><button id="xmLStop" class="danger">หยุดรอบนี้</button>':
   '<div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;max-width:420px">'+ITEMS.map((k,i)=>'<button data-i="'+i+'" style="padding:2px;border-radius:12px;border:3px solid '+(i===it?'#ff5f86':'transparent')+';background:#fff"><img src="'+I('s5-lost-'+k)+'" style="width:100%;display:block" alt=""></button>').join('')+'</div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><label>กุศล <input id="xmLM" type="number" min="1" max="20" value="10" style="width:64px"></label><label>เวลา <select id="xmLT"><option value="15">15 นาที</option><option value="30">30 นาที</option><option value="60" selected>1 ชม.</option><option value="120">2 ชม.</option><option value="180">3 ชม.</option></select></label>'
   +'<label><select id="xmLP"><option value="city"'+(place==='city'?' selected':'')+'>ซ่อนในนคร 3 ชิ้น (ชิ้นละ 1 คน)</option><option value="gps"'+(place==='gps'?' selected':'')+'>แผนที่ GPS (ทุกคนเดินหาของตัวเอง)</option></select></label><button id="xmLGo">เริ่ม</button></div>');
   el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{it=+b.dataset.i;place=(el.querySelector('#xmLP')||{}).value||place;draw();});
   const go=el.querySelector('#xmLGo');if(go)go.onclick=async()=>{go.disabled=true;try{const o=await call({type:'lostStart',item:it,merit:Number(el.querySelector('#xmLM').value),mins:Number(el.querySelector('#xmLT').value),place:el.querySelector('#xmLP').value});if(o&&o.lost){L=o.lost;H.toast('🔎 เริ่มแล้ว · ทุกคนในเกมได้รับแจ้ง');}}catch(e){H.toast(e.message||'เริ่มไม่สำเร็จ');}draw();};
   const st=el.querySelector('#xmLStop');if(st)st.onclick=async()=>{st.disabled=true;try{const o=await call({type:'lostStop'});if(o&&o.lost)L=o.lost;}catch(e){H.toast(e.message||'หยุดไม่สำเร็จ');}draw();};};draw();}
 let unLost=null;try{unLost=H.watch(onLost);}catch(e){}
 setTimeout(poll,4500);const vis=()=>{if(!D.hidden)later(1500);};D.addEventListener('visibilitychange',vis);
 return {ledger:rows=>{const k=xmLedger(rows,D);if((rows||[]).some(r=>r.xm==='ice'))later(1500);return k;},drops:x=>xmDrops(x,D),pill:(h,c,ms)=>xmPill(h,c,ms,D),poll,onView,adminBox,lostRefresh:lostInfo,lost:()=>L?{...L,mine:{...mine}}:null,now,
  stop(){stopped=true;clearTimeout(pollT);clearInterval(iceT);clearInterval(lostT);try{unLost&&unLost();}catch(e){}D.removeEventListener('visibilitychange',vis);chips.remove();}};}

/* ══════════ คอกกวาง: แถบโล่ · ปาก้อนหิมะ · ผลึกน้ำแข็ง · ห้องฟักไข่ ══════════ */
export function penTools(Host,opt={}){const D=document;xmCss(D);const S5K={xmPill,xmSheet,xmCard,xmBurst};const bar=D.getElementById('xmbar');if(!bar)return null;bar.className='xm-bar';let V=null,OFF=0,BUSY=false;const now=()=>Date.now()+OFF;
 const call=async(input,quiet)=>{if(BUSY&&!quiet)return null;if(!quiet)BUSY=true;const sent=Date.now();try{const o=await Host.cloud('xmas',input);if(o&&o.serverNow)OFF=o.serverNow-(sent+Date.now())/2;if(o&&o.view){V=o.view;paint();try{parent.__xm&&parent.__xm.onView(o.view);}catch(e){}}return o;}catch(e){if(!quiet)xmPill('<i>⚠️</i>'+esc(e.message||'ลองใหม่อีกครั้ง'),'bad',3200);return null;}finally{if(!quiet)BUSY=false;}};
 function paint(){if(!V)return;const sn=V.snow[0]+V.snow[1]+V.snow[2],eg=V.eggs.reduce((a,b)=>a+b,0),hn=V.hatch.filter(h=>h&&now()>=h.until).length+((V.gold&&V.gold.n)||0);
  bar.innerHTML='<div class="xm-sh">'+img('s5-rd-blanket')+'<b>'+V.sh+'</b><div class="t"><i style="width:'+Math.min(100,V.sh/10)+'%"></i></div>'+(V.blanket?'<button class="xm-ib mini" id="xmBl">+'+img('s5-rd-blanket')+'×'+V.blanket+'</button>':'')+'</div>'
   +'<button class="xm-ib" id="xmSnow">'+img('s5-snow-1')+(sn?'<em>'+sn+'</em>':'')+'</button>'+(V.crystal?'<button class="xm-ib" id="xmIce">'+img('s5-ice-crystal')+'<em>'+V.crystal+'</em></button>':'')
   +'<button class="xm-ib" id="xmEgg">'+img('s5-rd-egg-1')+(hn?'<em>✨</em>':eg?'<em>'+eg+'</em>':'')+'</button>'+S5P.missionBtnHtml();
  const b=D.getElementById('xmBl');if(b)b.onclick=async()=>{const o=await call({type:'blanket'});if(o&&o.shield!==undefined)xmPill(img('s5-rd-blanket')+'<b>🛡️ +100</b>','good');};
  D.getElementById('xmSnow').onclick=()=>throwSheet('snow');const ic=D.getElementById('xmIce');if(ic)ic.onclick=()=>throwSheet('ice');D.getElementById('xmEgg').onclick=hatchSheet;S5P.missionWire(D,Host,S5K);mark();}
 function mark(){try{D.querySelectorAll('.xm-ice').forEach(e=>e.remove());const ic=V&&V.ice;if(!ic)return;const rv=window.__rd&&window.__rd.V,stalls=D.querySelectorAll('#grid .stall');let i=ic.slot;if(rv&&rv.pen&&ic.id){const k=rv.pen.findIndex(d=>d.id===ic.id);if(k>=0)i=k;}const st=stalls[i];if(!st)return;st.style.position='relative';const o=D.createElement('div');o.className='xm-ice';o.innerHTML='<b>'+(now()<ic.until?mmss(ic.until-now()):'🧊')+'</b>';st.appendChild(o);}catch(e){}}
 async function throwSheet(kind){let size=0,to='';const sh=xmSheet('<h3>'+img(kind==='ice'?'s5-ice-crystal':'s5-snow-2')+(kind==='ice'?'แช่แข็งคอกเพื่อน':'ปาก้อนหิมะ')+'</h3>'+(kind==='snow'?'<div class="xm-opts" id="xmSz"></div>':'')+'<div class="xm-fr" id="xmFr">⏳</div><button class="xm-btn" id="xmGo" style="width:100%" disabled>'+(kind==='ice'?'🧊':'⛄💨')+'</button>');
  const drawSz=()=>{const el=sh.el.querySelector('#xmSz');if(!el)return;el.innerHTML=[1,2,3].map(z=>'<div class="xm-opt'+(size===z?' on':'')+(V.snow[z-1]?'':' off')+'" data-z="'+z+'">'+img('s5-snow-'+z)+'×'+V.snow[z-1]+'</div>').join('');el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{if(!V.snow[b.dataset.z-1])return;size=+b.dataset.z;drawSz();ok();});};
  const ok=()=>{sh.el.querySelector('#xmGo').disabled=!(to&&(kind==='ice'?V.crystal>0:size&&V.snow[size-1]>0));};if(kind==='snow'){size=[1,2,3].find(z=>V.snow[z-1]>0)||0;drawSz();}
  let list=[];try{list=await Host.roster()||[];}catch(e){}list=list.filter(p=>p&&p.uid&&p.uid!==Host.uid&&!p.admin);const fr=sh.el.querySelector('#xmFr');if(!fr)return;fr.innerHTML=list.length?list.map(p=>'<button data-u="'+esc(p.uid)+'">'+esc(p.name||'เพื่อน')+'</button>').join(''):'—';
  fr.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{to=b.dataset.u;fr.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');ok();});
  sh.el.querySelector('#xmGo').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;const o=await call(kind==='ice'?{type:'ice',to}:{type:'snow',to,size});if(o&&(o.thrown||o.iced)){const r=btn.getBoundingClientRect();xmBurst(r.left+r.width/2,r.top,D,['❄️','⛄','❄️','💨','❄️']);xmPill(img(kind==='ice'?'s5-ice-crystal':'s5-snow-'+size)+'<b>💨 🎯</b>','good',2600);if(kind==='snow'){drawSz();if(!V.snow[size-1])size=[1,2,3].find(z=>V.snow[z-1]>0)||0;drawSz();}else if(!V.crystal)sh.close();}ok();};}
 /* ห้องฟักไข่ */
 const POS=[[15.5,53.5],[38.3,53.5],[61.7,53.5],[84.4,53.5],[15.5,75.7],[38.3,75.7],[61.7,75.7],[84.4,75.7]];let hT=0;
 function hatchSheet(){const sh=xmSheet('<h3>'+img('s5-rd-egg-4')+'ห้องฟักไข่</h3><div class="xm-hatch" id="xmHatch"></div><div class="xm-inv" id="xmHInv"></div>');
  const draw=()=>{const box=sh.el.querySelector('#xmHatch');if(!box){clearInterval(hT);return;}box.innerHTML=V.hatch.map((h,i)=>{const [x,y]=POS[i];if(!h)return '<button class="xm-nest" data-i="'+i+'" style="left:'+x+'%;top:'+y+'%"><span class="plus">＋</span></button>';const done=now()>=h.until;return '<button class="xm-nest '+(done?'done':'wait')+'" data-i="'+i+'" style="left:'+x+'%;top:'+y+'%">'+img('s5-rd-egg-'+h.c)+'<b>'+(done?'✨':mmss(h.until-now()))+'</b></button>';}).join('');
   sh.el.querySelector('#xmHInv').innerHTML=[1,2,3,4].map(c=>'<span>'+img('s5-rd-egg-'+c)+V.eggs[c-1]+'</span>').join('')+'<span>'+img('s5-boost-hatch')+(V.hboost||0)+'</span>'/* fix143 */+'<span>'+img('s5-ss-card')+V.card+'</span><span>'+img('s5-santa-ticket-1')+V.tickets+'</span><button class="xm-ib mini" id="xmCard" style="height:30px">🍷×10 → '+img('s5-ss-card')+'</button>';
   box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>nest(+b.dataset.i,b));S5P.goldButton(sh.el.querySelector('#xmHInv'),V,S5K,Host,async()=>{await call({type:'status'},true);draw();});const cb=sh.el.querySelector('#xmCard');cb.onclick=async()=>{const o=await call({type:'card'});if(o&&o.card!==undefined){xmPill(img('s5-ss-card')+'<b>+1</b> 🪪','good');draw();}};};
  const tick=()=>{const box=sh.el.querySelector('#xmHatch');if(!box||!box.isConnected){clearInterval(hT);return;}box.querySelectorAll('.xm-nest.wait').forEach(b=>{const h=V.hatch[+b.dataset.i];if(!h)return;if(now()>=h.until)draw();else b.querySelector('b').textContent=mmss(h.until-now());});};clearInterval(hT);hT=setInterval(tick,1000);
  async function nest(i,b){const h=V.hatch[i];if(h){if(now()<h.until){b.animate([{transform:'translate(-50%,-62%) rotate(-8deg)'},{transform:'translate(-50%,-62%) rotate(8deg)'},{transform:'translate(-50%,-62%)'}],{duration:300});/* fix143 */boostCard(i);return;}
    const r=b.getBoundingClientRect();const o=await call({type:'hatchTake',slot:i});if(o&&o.hatched){xmBurst(r.left+r.width/2,r.top+r.height/2);reward(o.hatched);draw();}return;}
   const have=[1,2,3,4].filter(c=>V.eggs[c-1]>0);if(!have.length){xmPill(img('s5-rd-egg-1')+'<b>0</b> 🥲','bad',2200);return;}
   const pk=xmCard('<h3>🥚</h3><div class="xm-opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+[1,2,3,4].map(c=>'<div class="xm-opt'+(V.eggs[c-1]?'':' off')+'" data-c="'+c+'">'+img('s5-rd-egg-'+c)+'×'+V.eggs[c-1]+'<br>⏳'+[0,4,6,8,12][c]+'ชม.</div>').join('')+'</div><div class="xm-inv"><span>'+img('s5-ss-card')+'1</span><span>'+img('s5-santa-ticket-1')+'10</span></div>');
   pk.el.querySelectorAll('[data-c]').forEach(x=>x.onclick=async()=>{const c=+x.dataset.c;if(!V.eggs[c-1]||x.dataset.busy)return;x.dataset.busy='1';const o=await call({type:'hatch',slot:i,c});pk.close();if(o&&o.hatching){xmPill(img('s5-rd-egg-'+c)+'<b>⏳ '+[0,4,6,8,12][c]+' ชม.</b>','good');draw();}});}
  /* fix143 🧪 ขวดอุ่นไข่: แตะไข่ที่กำลังฟัก → มีขวดก็เลือกจำนวนแล้วใช้ · ไม่มีก็บอกว่าไม่มี
     กันนิ้วรัว: ปุ่ม "ใช้" จะติดก็ต่อเมื่อหยุดแตะครบ 0.6 วิหลังหน้าต่างเด้ง (คนที่แตะไข่รัว ๆ จะไม่เผลอใช้ขวด) */function boostCard(i){const h0=V.hatch[i];if(!h0||now()>=h0.until||document.getElementById('xmHb'))return;const H1=3600e3,t0=Date.now();let n=1,busy=false,tm=0,armed=false,lastDown=t0;
   const c=xmCard('<div id="xmHb"></div>',document,false),box=c.el.querySelector('#xmHb'),shut=()=>{clearInterval(tm);clearInterval(am);c.close();};
   /* ใช้ขวดสำเร็จแล้วหน้าต่างปิด: นิ้วที่ยังรัวอยู่ต้องไม่ทะลุไปโดนตะกร้า/ปุ่มข้างใต้ → มีแผ่นใสรับนิ้วไว้จนหยุดแตะ 0.45 วิ (นานสุด 4 วิ) */const soak=()=>{const d=document.createElement('div');d.className='xm-veil';d.style.cssText='background:none;animation:none;z-index:9790';let last=Date.now();const s0=last;d.addEventListener('pointerdown',()=>{last=Date.now();},true);d.addEventListener('touchstart',()=>{last=Date.now();},{capture:true,passive:true});document.body.appendChild(d);const iv=setInterval(()=>{const t=Date.now();if(t-last>=450||t-s0>4000){clearInterval(iv);d.remove();}},100);};
   c.veil.addEventListener('pointerdown',()=>{if(!armed)lastDown=Date.now();},true);c.veil.addEventListener('touchstart',()=>{if(!armed)lastDown=Date.now();},{capture:true,passive:true});
   const am=setInterval(()=>{if(!box.isConnected){clearInterval(am);return;}if(!armed&&Date.now()-lastDown>=600){armed=true;clearInterval(am);const g=box.querySelector('#hbGo,#hbOk');if(g)g.disabled=false;}},100);
   c.veil.addEventListener('click',e=>{if(e.target===c.veil&&armed&&!busy)shut();});
   const left=()=>{const h=V.hatch[i];return h?h.until-now():0;},cap=()=>Math.max(1,Math.min(V.hboost||0,Math.ceil(left()/H1)));
   const time=()=>{const l=left(),a=Math.max(0,l-n*H1);return '⏳ '+mmss(l)+((V.hboost||0)>0?' ➜ '+(a>0?mmss(a):'✨'):'');};
   const paintB=()=>{if(left()<=0){shut();draw();return;}const have=V.hboost||0;n=Math.max(1,Math.min(n,cap()));
    box.innerHTML='<button class="x" id="hbX" aria-label="ปิด">✕</button><h3>🧪 ขวดอุ่นไข่</h3><img class="big" src="'+I('s5-boost-hatch')+'" alt=""'+(have?'':' style="filter:grayscale(1) opacity(.5)"')+'><div class="tm" id="hbT">'+time()+'</div>'
     +(have?'<div class="xm-row" style="align-items:center;margin-bottom:8px"><button class="xm-btn y" id="hbM">−</button><b id="hbN" style="font:700 24px Mali,sans-serif;min-width:64px">×'+n+'</b><button class="xm-btn y" id="hbP">＋</button></div><div class="xm-inv"><span>'+img('s5-boost-hatch')+have+'</span></div><button class="xm-btn" id="hbGo"'+(armed?'':' disabled')+'>💖 ใช้ ×'+n+'</button>'
      :'<div class="tm" style="font-size:18px">ยังไม่มีขวดอุ่นไข่ 🥲</div><button class="xm-btn" id="hbOk"'+(armed?'':' disabled')+'>💖</button>');
    box.querySelector('#hbX').onclick=()=>{if(!busy&&Date.now()-t0>450)shut();};const okb=box.querySelector('#hbOk');if(okb)okb.onclick=()=>{if(armed)shut();};
    if(have){box.querySelector('#hbM').onclick=()=>{if(busy)return;n=Math.max(1,n-1);paintB();};box.querySelector('#hbP').onclick=()=>{if(busy)return;n=Math.min(cap(),n+1);paintB();};
     box.querySelector('#hbGo').onclick=async()=>{if(busy||!armed)return;busy=true;const used=n,o=await call({type:'hatchBoost',slot:i,n:used});busy=false;if(o&&o.boosted){shut();soak();xmPill(img('s5-boost-hatch')+'<b>⏳ −'+used+' ชม.</b>','good');draw();}else if(box.isConnected)paintB();};}};
   tm=setInterval(()=>{if(!box.isConnected){clearInterval(tm);return;}if(left()<=0){shut();draw();return;}const t=box.querySelector('#hbT');if(t&&!busy)t.textContent=time();if((V.hboost||0)>0&&n>cap())paintB();},1000);paintB();}
  function reward(h){if(S5P.hatchReward(h,S5K,Host,async()=>{await call({type:'status'},true);draw();}))return;let body='';if(h.kind==='merit')body='<div class="tm" style="font-size:34px">+'+fmt(h.merit)+' 🪷</div>';else if(h.kind==='meat')body='<img class="big" src="'+I('s5-venison')+'" alt=""><div class="tm">×'+h.q+'</div>';
   else if(h.kind==='jig'){const ks=Object.keys(h.tiles||{});body='<div class="xm-inv">'+ks.map(k=>'<span>'+img('s5-jig-'+k)+'×'+h.tiles[k]+'</span>').join('')+'</div>';}
   else if(h.kind==='snow')body='<div class="xm-inv">'+[1,2,3].filter(z=>h.snow[z]).map(z=>'<span>'+img('s5-snow-'+z)+'×'+h.snow[z]+'</span>').join('')+'</div>';
   else if(h.kind==='ny')body='<img class="big" src="'+I(NY_IMG[h.ny]||'s5ny-candy')+'" alt=""><div class="tm">×'+h.q+'</div>';else if(h.kind==='ticket')body='<img class="big" src="'+I('s5-santa-ticket-'+h.ticket)+'" alt=""><div class="tm">×'+h.q+'</div>';
   else if(h.kind==='deer')body='<img class="big" src="'+I('s5-rd-'+h.deer)+'" alt=""><div class="tm">★★★★ 🥚</div>';
   const c=xmCard('<h3>🎉</h3>'+body+'<button class="xm-btn" id="xmOk">💖</button>');c.el.querySelector('#xmOk').onclick=()=>{c.close();if(h.kind==='deer'&&opt.refresh)opt.refresh();};}
  draw();}
 call({type:'status'},true);S5P.missionAuto(Host,S5K);const iv=setInterval(()=>{if(!D.hidden)mark();},1000);
 return {refresh:()=>call({type:'status'},true),mark,view:()=>V,stop:()=>clearInterval(iv)};}

/* ══════════ ตลาดในสวน: คราฟของกวาง ══════════ */
const CRAFT=[['blanket','ผ้าห่มขนกวาง','s5-rd-blanket','🛡️ +100'],['lantern','โคมส่องกวาง','s5-rd-lantern','🏮 🌙'],['warmfire','ไฟอุ่นละลายน้ำแข็ง','s5-rd-warmfire','🔥 🧊']];
const ING_IMG=p=>{const k=p.split('.').pop();return p.startsWith('halloween.')?(NY_IMG[k]||'s5ny-candy'):'animals-item-'+k;};
export function craftButton(Host){const D=document;xmCss(D);const b=D.createElement('button');b.className='xm-ib';b.id='xmCraftBtn';b.style.cssText='position:fixed;right:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:11;width:58px;height:58px;border-radius:50%;box-shadow:0 0 0 3px #E7B43A,0 6px 14px rgba(60,10,40,.35)';b.innerHTML='<img src="'+I('s5-rd-lantern')+'" style="width:44px;height:44px" alt="คราฟของกวาง">';D.body.appendChild(b);let BUSY=false;
 b.onclick=async()=>{if(BUSY)return;BUSY=true;let v=null;try{const o=await Host.cloud('xmas',{type:'status',full:1});v=o&&o.view;}catch(e){xmPill('<i>⚠️</i>'+esc(e.message||'ลองใหม่'),'bad');}BUSY=false;if(!v||!v.craft)return;
  const sh=xmSheet('<h3>'+img('s5-rd-lantern')+'คราฟของกวาง</h3><div id="xmCr"></div>');
  const draw=()=>{const el=sh.el.querySelector('#xmCr');if(!el)return;el.innerHTML=CRAFT.map(([k,n,im,ef])=>{const r=v.craft[k],ok=Object.values(r.need).every(([q,h])=>h>=q);return '<div class="xm-rc">'+img(im)+'<div><h4>'+n+'</h4><div class="have">'+ef+' · มี '+r.have+'</div></div><div class="xm-ing">'+Object.entries(r.need).map(([p,[q,h]])=>'<span class="'+(h>=q?'':'no')+'">'+img(ING_IMG(p))+q+'</span>').join('')+'</div><button class="xm-btn y" data-k="'+k+'" '+(ok?'':'disabled')+'>คราฟ</button></div>';}).join('');
   el.querySelectorAll('[data-k]').forEach(x=>x.onclick=async()=>{if(BUSY)return;BUSY=true;x.disabled=true;try{const o=await Host.cloud('xmas',{type:'craft',k:x.dataset.k});if(o&&o.crafted){v=o.view;const r=x.getBoundingClientRect();xmBurst(r.left+r.width/2,r.top);xmPill(img(CRAFT.find(c=>c[0]===x.dataset.k)[2])+'<b>+1</b> ✨','good');}}catch(e){xmPill('<i>⚠️</i>'+esc(e.message||'คราฟไม่สำเร็จ'),'bad');}BUSY=false;draw();});};draw();};return b;}
