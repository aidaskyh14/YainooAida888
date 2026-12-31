/* fix146 🥚✨📜🎟️ หน้าจอ: เอฟเฟกต์ฟักไข่แบบใหม่ (ล้มเหลว / แตกทอง) · ปุ่มรับกุศลแตกทอง · ภารกิจจับกวางประจำวัน · สลากกวางเรนเดียร์ที่ตลาดสวน
   กติกา/โอกาส/เพดาน อยู่ที่เซิร์ฟเวอร์ทั้งหมด — ไฟล์นี้มีแต่หน้าจอ แสดงเฉพาะสิ่งที่เซิร์ฟเวอร์ส่งมา · ไม่มีอะไรวิ่งค้างตอนไม่ได้เปิดหน้าต่าง */
const I=n=>'images/'+n+'.webp',img=(n,c)=>'<img'+(c?' class="'+c+'"':'')+' src="'+I(n)+'" alt="">';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),nf=n=>Number(n||0).toLocaleString('en-US');
const LTN={stocking:'ถุงเท้านำโชค',ginger:'ขนมปังขิงนำโชค',ornament:'ลูกบอลประดับนำโชค',bell:'กระดิ่งนำโชค',gift:'กล่องของขวัญนำโชค',snowflake:'เกล็ดหิมะนำโชค',treestar:'ดาวยอดต้นสนนำโชค',globe:'ลูกแก้วหิมะนำโชค'};
const CSS=`
.sp-fx{position:relative;height:190px;display:grid;place-items:center;overflow:visible}
.sp-fx img.egg{width:130px;height:150px;object-fit:contain;position:relative;z-index:2}
.sp-fx.fail img.egg{animation:spShake .5s ease-in-out 2,spDrop .5s 1s ease-in forwards}
.sp-fx.fail::after{content:"";position:absolute;left:50%;bottom:8px;width:150px;height:34px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(150,120,100,.45),transparent);opacity:0;animation:spDust 1s 1s ease-out forwards}
.sp-fx.gold img.egg{animation:spGlow 1.1s ease-in-out,spPop .45s 1.1s ease-in forwards;filter:drop-shadow(0 0 14px #ffd84a)}
.sp-fx.gold img.burst{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;mix-blend-mode:screen;opacity:0;z-index:1;animation:spBurst 1.1s 1.2s ease-out forwards;pointer-events:none}
.sp-fx.gold img.ban{position:absolute;left:50%;top:50%;width:230px;transform:translate(-50%,-50%) scale(0);z-index:3;animation:spBan .5s 1.55s cubic-bezier(.3,1.6,.5,1) forwards}
.sp-fx.gold b.gt{position:absolute;left:0;right:0;top:50%;transform:translateY(-58%) scale(0);z-index:4;font:700 19px Itim,Mali,sans-serif;color:#8a1a10;text-shadow:0 1px 0 #fff3b0;animation:spBanT .5s 1.6s cubic-bezier(.3,1.6,.5,1) forwards}
.sp-coin{position:absolute;left:50%;top:50%;font-size:20px;z-index:2;opacity:0;animation:spCoin 1s 1.25s ease-out forwards}
@keyframes spShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}
@keyframes spDrop{to{transform:translateY(14px) rotate(6deg)}}
@keyframes spDust{0%{opacity:0;transform:translateX(-50%) scale(.4)}40%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1.6)}}
@keyframes spGlow{0%,100%{transform:scale(1) rotate(0)}20%{transform:scale(1.04) rotate(-6deg)}40%{transform:scale(1.07) rotate(6deg)}60%{transform:scale(1.1) rotate(-7deg)}80%{transform:scale(1.14) rotate(7deg)}}
@keyframes spPop{to{transform:scale(1.5);opacity:0}}
@keyframes spBurst{0%{opacity:0;transform:scale(.3)}25%{opacity:1}100%{opacity:0;transform:scale(1.5)}}
@keyframes spBan{to{transform:translate(-50%,-50%) scale(1)}}@keyframes spBanT{to{transform:translateY(-58%) scale(1)}}
@keyframes spCoin{0%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy)))}}
.sp-sub{font:600 12px Mali,sans-serif;opacity:.8;margin:2px 0 8px}
.sp-ex{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0 10px}.sp-ex span{display:inline-flex;align-items:center;gap:3px;background:#fff;border-radius:99px;padding:2px 9px 2px 4px;box-shadow:0 0 0 1.5px #edc9a6;font:700 12px Mali}.sp-ex img{width:26px;height:26px;object-fit:contain}
.sp-ms{background:#fff;border-radius:16px;padding:8px 10px;margin-top:8px;box-shadow:0 0 0 1.5px #edc9a6;text-align:left;display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center}
.sp-ms p{margin:0 0 4px;font:700 12.5px Mali}.sp-ms .bar{height:8px;border-radius:99px;background:#f3dcc0;overflow:hidden}.sp-ms .bar i{display:block;height:100%;background:linear-gradient(90deg,#8fe3a0,#1f9d55);border-radius:99px}
.sp-ms .rw{font:700 13px Itim,Mali;color:#8a1a10;text-align:center;white-space:nowrap}.sp-ms .rw img{width:40px;height:40px;transform:rotate(-12deg)}
.sp-dl{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}.sp-dl span{position:relative;width:40px;height:40px;border-radius:12px;background:#fdf1e2;box-shadow:0 0 0 1.5px #edc9a6;display:grid;place-items:center}.sp-dl img{width:34px;height:34px;object-fit:contain}.sp-dl span.got{background:#e3f7e6;box-shadow:0 0 0 2px #1f9d55}.sp-dl span.got::after{content:"✓";position:absolute;right:-4px;top:-6px;background:#1f9d55;color:#fff;border-radius:50%;width:16px;height:16px;font:700 11px/16px sans-serif;text-align:center}
.sp-gb{border:0;border-radius:999px;padding:5px 14px;font:700 12px Mali;color:#7a2b08;background:linear-gradient(180deg,#fff0a8,#f6c33b 55%,#c98512);box-shadow:0 3px 0 #8a5a08;cursor:pointer}.sp-gb:active{transform:translateY(2px);box-shadow:0 1px 0 #8a5a08}.sp-gb[disabled]{filter:grayscale(.9);opacity:.6;pointer-events:none}
.sp-hd{position:relative;height:70px;display:grid;place-items:center;margin:-4px 0 2px;pointer-events:none}.sp-hd img{position:absolute;height:92px;top:-14px;left:50%;transform:translateX(-50%);opacity:.95}.sp-hd b{position:relative;font:700 16px Itim,Mali;color:#8a1a10;text-shadow:0 1px 0 #fff3b0}
.lt-fab{position:fixed;left:10px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:11;width:62px;height:62px;border-radius:50%;border:0;padding:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,#FFF6E6,#ffe2b0);box-shadow:0 0 0 3px #E7B43A,0 6px 14px rgba(60,10,40,.35);display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
.lt-fab img{width:50px;height:50px;object-fit:contain;pointer-events:none}.lt-fab:active{transform:scale(.94)}
.lt-page{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;font-family:Mali,'Noto Sans Thai',system-ui,sans-serif;color:#5a2a12;background:radial-gradient(120% 70% at 50% 0%,#a81624 0%,#7a0d16 45%,#3d060c 100%);-webkit-user-select:none;user-select:none;touch-action:manipulation}
.lt-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 4px;color:#ffe7a8}.lt-top b{font:700 16px Itim,Mali;flex:1;text-align:center}
.lt-x{width:32px;height:32px;border-radius:50%;border:2px solid #f6c33b;background:#fff;font-size:13px;color:#7a2b08}
.lt-body{box-sizing:border-box;flex:1;min-height:0;overflow-y:auto;padding:0 8px 6px;width:100%;display:flex;flex-direction:column;align-items:center}
.lt-have{flex:none;display:flex;gap:4px 6px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:6px;max-width:100%}.lt-or{font:700 10.5px Mali;color:#ffe7a8}
.lt-pay{display:inline-flex;align-items:center;gap:3px;border:0;background:rgba(255,246,226,.72);border-radius:99px;padding:2px 9px 2px 4px;font:700 11px Mali;color:#5a2a12;box-shadow:0 0 0 1.5px rgba(246,195,59,.6);white-space:nowrap;opacity:.78}.lt-pay.on{background:#fff6e2;opacity:1;box-shadow:0 0 0 2.5px #2fd06c,0 2px 6px rgba(0,0,0,.3)}.lt-pay.on::after{content:"✓";color:#17a34f;font-size:12px;margin-left:1px}
.lt-pay img{width:20px;height:20px;object-fit:contain}.lt-pay b{font-weight:700}.lt-pay b.low{color:#d4202c}.lt-pay i{font-style:normal;font-size:14px;line-height:20px}.lt-pay u{text-decoration:none;opacity:.6;margin:0 1px}
.lt-cnt{min-width:32px;font:700 11px Mali;color:#ffe7a8;white-space:nowrap}
.lt-grid{flex:none;display:grid;grid-template-columns:repeat(10,var(--cw,32px));gap:2px;background:linear-gradient(145deg,#ffe48a,#d89a1f 45%,#ffe9a6 70%,#c98a12);padding:6px;border-radius:14px;box-shadow:0 6px 16px rgba(0,0,0,.4)}
.lt-c{position:relative;width:var(--cw,32px);height:var(--ch,48px);border:0;border-radius:5px;padding:0 0 7%;background:url(images/s5-lt-closed.webp) center/100% 100% no-repeat;color:#a3121c;font:700 calc(var(--cw,32px)*.3) Itim,Mali;display:grid;place-items:center;overflow:hidden}
.lt-c:active{transform:scale(.93)}.lt-c.op{background-image:url(images/s5-lt-open.webp);padding:0 0 4%;color:#5a2a12}.lt-c.op.me{box-shadow:0 0 0 2px #2fd06c}
.lt-c.new{animation:ltNew .5s cubic-bezier(.3,1.6,.5,1)}@keyframes ltNew{0%{transform:scale(.3) rotate(-14deg)}100%{transform:none}}
.lt-c .pz{line-height:1;display:block;width:64%;max-width:calc(var(--ch,48px)*.46)}.lt-c .pz img{width:100%;aspect-ratio:1;object-fit:contain;display:block}
.lt-c .wm{position:absolute;left:-30%;right:-30%;top:75%;transform:translateY(-50%) rotate(-9deg);font:700 calc(var(--cw,32px)*.2) Mali;color:rgba(110,40,8,.78);text-shadow:0 0 2px #fff6dc,0 0 2px #fff6dc;white-space:nowrap;text-align:center;pointer-events:none;overflow:hidden}
.lt-c.sel{outline:3px solid #fff;outline-offset:-1px;z-index:1;animation:ltSel .6s ease-in-out infinite alternate}@keyframes ltSel{to{filter:brightness(1.35)}}
.lt-coin{display:grid;place-items:center;width:100%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fffbe0,#ffd84a 45%,#e39a12 80%,#b36b05);box-shadow:inset 0 0 0 1.5px #fff3b0,0 1px 2px rgba(120,60,0,.5);color:#a3121c;font:700 .82em Itim,Mali;letter-spacing:-.3px}
.lt-coin.c3000{background:radial-gradient(circle at 35% 28%,#fff,#ffd0d6 40%,#ff6b7d 78%,#c81e33);color:#fff;text-shadow:0 1px 1px #7a0d16}
.lt-coin.c5000{background:conic-gradient(from 20deg,#ff8aa6,#ffd84a,#8fe3a0,#7fd0f5,#c9a6ff,#ff8aa6);color:#fff;text-shadow:0 1px 2px #5a2a12}
.lt-coin.big{width:92px;font-size:30px;box-shadow:inset 0 0 0 4px #fff3b0,0 4px 10px rgba(120,60,0,.45)}
.lt-note{flex:none;font:600 10.5px Mali;color:#ffe7a8;text-align:center;margin:5px 0 0;opacity:.9}
.lt-foot{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:6px 10px calc(8px + env(safe-area-inset-bottom,0px));background:rgba(40,4,8,.55)}
.lt-fb{position:relative;justify-self:start;border:2px solid #f6c33b;background:linear-gradient(180deg,#fff6e2,#ffe9c2);border-radius:14px;min-width:54px;height:44px;padding:0 8px;font:700 10px Mali;color:#7a2b08;display:grid;place-items:center;line-height:1.05;box-shadow:0 3px 0 #8a5a08}
.lt-fb:active{transform:translateY(2px);box-shadow:0 1px 0 #8a5a08}.lt-fb i{font-style:normal;font-size:18px;line-height:1}.lt-fb.r{justify-self:end}
.lt-fb em{position:absolute;right:-5px;top:-6px;font:700 11px Mali;font-style:normal;background:#ff3b5c;color:#fff;border-radius:99px;padding:0 6px;line-height:17px;border:1.5px solid #fff;animation:ltSel .7s ease-in-out infinite alternate}
#ltGo{font-size:14px;padding:9px 20px;white-space:nowrap}
.lt-rk{display:grid;grid-template-columns:24px 1fr auto;gap:6px;align-items:center;padding:6px 2px;border-bottom:1px dashed #e2bf85;font:600 13px Mali}.lt-rk:last-child{border:0}.lt-rk b{font-family:Itim,Mali;font-size:15px}
.lt-sub{grid-column:2/4;background:#fff;border-radius:10px;padding:5px 9px;border:1px solid #f0d9b0;font-size:11.5px}.lt-sub div{display:flex;justify-content:space-between}
.lt-pend{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed #e2bf85;font:600 12.5px Mali}.lt-pend:last-child{border:0}.lt-pend img{width:44px;height:44px;object-fit:contain}.lt-pend .lt-coin{width:40px;font-size:14px}
/* เปิดซอง */
.lt-rv{position:relative;height:190px;display:grid;place-items:center}
.lt-tk{position:relative;width:118px;height:176px}
.lt-tk img.cl,.lt-tk img.op{position:absolute;inset:0;width:100%;height:100%;object-fit:fill}
.lt-tk img.cl{animation:ltShake .75s ease-in-out,ltGone .28s .78s ease-in forwards}
.lt-tk b.no{position:absolute;left:0;right:0;top:36%;text-align:center;font:700 26px Itim,Mali;color:#a3121c;animation:ltShake .75s ease-in-out,ltGone .28s .78s ease-in forwards}
.lt-tk img.op{opacity:0;animation:ltOpen .4s .95s cubic-bezier(.3,1.5,.5,1) forwards}
.lt-tk .pzb{position:absolute;left:50%;top:60%;width:72px;height:72px;margin:-36px 0 0 -36px;display:grid;place-items:center;transform:scale(0);animation:ltPrize .5s 1.2s cubic-bezier(.3,1.7,.5,1) forwards}
.lt-tk .pzb img{width:72px;height:72px;object-fit:contain}.lt-tk .pzb .lt-coin.big{width:70px;font-size:24px}
.lt-rv::before{content:"";position:absolute;left:50%;top:50%;width:230px;height:230px;margin:-115px 0 0 -115px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,120,.9),rgba(255,226,120,0));opacity:0;animation:ltGlow 1s .85s ease-out forwards}
.lt-rt{opacity:0;animation:ltFade .35s 1.45s ease-out forwards}
@keyframes ltShake{0%,100%{transform:rotate(0)}12%{transform:rotate(-7deg)}28%{transform:rotate(7deg)}44%{transform:rotate(-9deg) scale(1.03)}60%{transform:rotate(9deg) scale(1.05)}76%{transform:rotate(-6deg) scale(1.07)}90%{transform:rotate(5deg) scale(1.08)}}
@keyframes ltGone{to{transform:scale(1.35) rotate(8deg);opacity:0}}
@keyframes ltOpen{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:none}}
@keyframes ltPrize{to{transform:scale(1)}}@keyframes ltGlow{0%{opacity:0;transform:scale(.4)}35%{opacity:1}100%{opacity:.35;transform:scale(1.15)}}@keyframes ltFade{to{opacity:1}}
`;
function css(D=document){if(D.getElementById('sp146css'))return;const s=D.createElement('style');s.id='sp146css';s.textContent=CSS;D.head.appendChild(s);}
/* ════════ 🥚 ผลฟักไข่แบบใหม่ ════════ */
const extras=h=>(h.lt||h.shard)?'<div class="sp-ex">'+(h.lt?'<span>'+img('s5-lt-'+h.lt)+'+1 🎟️</span>':'')+(h.shard?'<span>'+img('s5-gf-fishshard')+'+1 🐟</span>':'')+'</div>':'';
export async function goldClaim(Host,K,btn,after){if(btn){if(btn.disabled)return;btn.disabled=true;}try{const r=await Host.cloud('rdmission',{type:'goldClaim'});if(r&&r.gold){K.xmPill('<i>✨</i><b>+'+nf(r.gold.merit)+' 🪷</b>','good',3600);if(btn){const b=btn.getBoundingClientRect();K.xmBurst(b.left+b.width/2,b.top,document,['🪙','✨','🪙','⭐','🪙']);}}}catch(e){K.xmPill('<i>⚠️</i>'+esc(e&&e.message||'ลองใหม่อีกครั้ง'),'bad',3200);if(btn)btn.disabled=false;}if(after)after();}
/** คืน true = แสดงผลเองแล้ว (ล้มเหลว/แตกทอง) · ผลปกติ = แสดงของแถมเป็นเม็ดเล็กแล้วให้หน้าต่างเดิมทำงานต่อ */
export function hatchReward(h,K,Host,after){css();if(!h)return false;
 if(h.kind==='fail'){const c=K.xmCard('<div class="sp-fx fail">'+img('s5-egg-broken','egg')+'</div><div class="tm">ไข่แตกเสียแล้ว 🥲</div><div class="sp-sub">ฟักไม่สำเร็จ ลองใหม่นะ</div>'+extras(h)+'<button class="xm-btn" id="spOk">💔</button>');c.el.querySelector('#spOk').onclick=()=>c.close();return true;}
 if(h.kind==='gold'){const coins=Array.from({length:10},(_,i)=>{const a=Math.PI*2*i/10,r=90+Math.random()*40;return '<span class="sp-coin" style="--dx:'+Math.round(Math.cos(a)*r)+'px;--dy:'+Math.round(Math.sin(a)*r)+'px">🪙</span>';}).join('');
  const c=K.xmCard('<div class="sp-fx gold">'+img('s5-egg-burst','burst')+img('s5-egg-gold','egg')+coins+img('s5-egg-banner','ban')+'<b class="gt">แตกทอง!</b></div><div class="tm" style="font-size:30px">+'+nf(h.merit)+' 🪷</div>'+extras(h)+'<button class="xm-btn" id="spGet" disabled>กดรับ ✨</button>',document,false);
  const b=c.el.querySelector('#spGet');setTimeout(()=>{if(b.isConnected)b.disabled=false;},1900);b.onclick=async()=>{await goldClaim(Host,K,b,after);c.close();};return true;}
 if(h.lt)K.xmPill(img('s5-lt-'+h.lt)+'<b>+1</b> 🎟️','good',3400);if(h.shard)K.xmPill(img('s5-gf-fishshard')+'<b>+1</b> 🐟','good',3400);return false;}
export function goldButton(box,V,K,Host,after){css();if(!box||!V||!V.gold||!(V.gold.n>0))return;const b=document.createElement('button');b.className='sp-gb';b.id='spGold';b.innerHTML='✨🥚 รับ +'+nf(V.gold.merit);b.onclick=()=>goldClaim(Host,K,b,after);box.appendChild(b);}
/* ════════ 📜 ภารกิจจับกวางประจำวัน ════════ */
let MBUSY=false;
export const missionBtnHtml=()=>'<button class="xm-ib" id="spMis" aria-label="ภารกิจจับกวาง"><span style="font-size:22px;line-height:1">📜</span></button>';
export function missionWire(D,Host,K){const b=D.getElementById('spMis');if(b)b.onclick=()=>missionSheet(Host,K);}
export async function missionAuto(Host,K){try{const r=await Host.cloud('rdmission',{type:'status'});if(r&&r.rm&&!r.rm.seen){await missionSheet(Host,K,r);Host.cloud('rdmission',{type:'seen'}).catch(()=>{});}}catch(e){}}
export async function missionSheet(Host,K,first){css();if(document.getElementById('spMisBox'))return;let r=first;if(!r){try{r=await Host.cloud('rdmission',{type:'status'});}catch(e){K.xmPill('<i>⚠️</i>'+esc(e&&e.message||'ลองใหม่อีกครั้ง'),'bad',3200);return;}}if(!r||!r.rm)return;
 const sh=K.xmSheet('<div id="spMisBox"></div>'),box=sh.el.querySelector('#spMisBox');
 const draw=rm=>{const T=['จับกวางอะไรก็ได้ 3 ตัว','จับกวางตามรูปให้ครบ 3 ชนิด','จับกวางตามรูปให้ครบ 5 ชนิด'];
  box.innerHTML='<div class="sp-hd">'+img('s5-m-scroll')+'<b>ภารกิจจับกวางวันนี้</b></div>'+rm.m.map((m,i)=>'<div class="sp-ms"><div><p>'+(i+1)+'. '+T[i]+'</p>'+(m.list?'<div class="sp-dl">'+m.list.map(d=>'<span class="'+(d.got?'got':'')+'" title="'+esc(d.n)+'">'+img('s5-rd-'+d.k)+'</span>').join('')+'</div>':'<div class="bar"><i style="width:'+Math.min(100,m.have/m.need*100)+'%"></i></div>')+'<div style="font:600 11px Mali;opacity:.75;margin-top:2px">'+m.have+' / '+m.need+'</div></div><div class="rw">'+(m.claimed?img('s5-m-seal'):'+'+nf(m.r)+' 🪷'+(m.done?'<br><button class="sp-gb" data-c="'+(i+1)+'">กดรับ</button>':''))+'</div></div>').join('')
   +'<div class="sp-ms" style="background:linear-gradient(180deg,#fff0a8,#ffd66b)"><div style="display:flex;gap:8px;align-items:center">'+img('s5-m-chest')+'<p style="margin:0">ทำครบทั้ง 3 ภารกิจ<br><span style="font:600 11px Mali">+'+nf(rm.all.r)+' 🪷 และ 🧩 ×'+rm.all.jig+'</span></p></div><div class="rw">'+(rm.all.claimed?img('s5-m-seal'):rm.all.done?'<button class="sp-gb" data-c="a">กดรับ</button>':'🔒')+'</div></div><div style="font:600 10.5px Mali;opacity:.7;text-align:center;margin-top:8px">ภารกิจเริ่มใหม่ทุกเที่ยงคืน 🌙</div>';
  const ch=box.querySelector('.sp-ms img[src*="m-chest"]');if(ch)ch.style.cssText='width:46px;height:46px;object-fit:contain';
  box.querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{if(MBUSY)return;MBUSY=true;b.disabled=true;try{const o=await Host.cloud('rdmission',{type:'claim',i:b.dataset.c==='a'?'a':+b.dataset.c});if(o&&o.claimed){const q=b.getBoundingClientRect();K.xmBurst(q.left+q.width/2,q.top);K.xmPill('<i>🎉</i><b>+'+nf(o.claimed.merit)+' 🪷</b>'+(o.claimed.jig?' '+img('s5-jig-'+o.claimed.jig.c)+'<b>×'+o.claimed.jig.n+'</b>':''),'good',3800);}if(o&&o.rm)draw(o.rm);}catch(e){K.xmPill('<i>⚠️</i>'+esc(e&&e.message||'ลองใหม่อีกครั้ง'),'bad',3200);b.disabled=false;}finally{MBUSY=false;}});};
 draw(r.rm);}
/* ════════ 🎟️ สลากกวางเรนเดียร์ (ตลาดสวน) ════════ */
let LH=null,LK=null,LV=null,LBUSY=false,LSEL=-1,LOPEN=-1,LCALM=0,LNEW=-1,LPAY=null;
const pad2=i=>String(i+1).padStart(2,'0');
const coin=(m,big)=>'<span class="lt-coin'+(big?' big':'')+' c'+m+'">'+(m>=1000?(m/1000)+'k':m)+'</span>';
const catImg=(p,CAT)=>{const c=CAT&&CAT[(p.t==='p'?'demon.':'item.')+p.k];return c&&c.i?'<img src="images/'+c.i+'" alt="">':'<span style="font-size:1.3em;line-height:1">'+(p.t==='p'?'🎭':'🎁')+'</span>';};
const prizeIcon=(p,CAT)=>p.t==='m'?coin(p.m):p.t==='d'?img('s5-rd-'+p.k):p.t==='f'?img('s5-gf-'+p.k):catImg(p,CAT);
const prizeText=p=>p.t==='m'?'กุศล +'+nf(p.m):p.t==='d'?esc(p.n):p.t==='f'?'ปลาทอง'+esc(p.n):esc(p.n)+' ×'+nf(p.q);
const prizeImg=(p,CAT)=>p.t==='m'?coin(p.m,true):prizeIcon(p,CAT);
const claimNote=c=>c.deer?(c.deer.inPen?' · เข้าคอกแล้ว':' · รอในกล่องคอก'):c.fishWait?' · ไปดูที่ตู้ปลาได้เลย':'';
export function lottoButton(Host,K,CATALOG){return;/* s6deer: ไม่มีสลากกวางเรนเดียร์แล้ว ปุ่มที่ตลาดไม่ขึ้น */if(!Host||document.getElementById('ltBtn'))return;css();LH=Host;LK=K;const CAT=Object.fromEntries((CATALOG||[]).map(c=>[c.p,c]));
 const b=document.createElement('button');b.id='ltBtn';b.className='lt-fab';b.setAttribute('aria-label','สลากกวางเรนเดียร์');b.innerHTML=img('s5-lt-closed');document.body.appendChild(b);b.onclick=()=>openLotto(CAT);}
async function ltCall(input){if(LBUSY&&input.type!=='status')return null;if(input.type!=='status')LBUSY=true;try{const r=await LH.cloud('rdlotto',input);if(r&&r.lt)LV=r.lt;return r;}catch(e){LK.xmPill('<i>⚠️</i>'+esc(e&&e.message||'ลองใหม่อีกครั้ง'),'bad',3400);try{const s=await LH.cloud('rdlotto',{type:'status'});if(s&&s.lt)LV=s.lt;}catch(_){}return null;}finally{if(input.type!=='status')LBUSY=false;}}
async function openLotto(CAT){if(document.getElementById('ltPage'))return;const pg=document.createElement('div');pg.className='lt-page';pg.id='ltPage';pg.innerHTML='<div class="lt-top"><span class="lt-cnt" id="ltCnt"></span><b>🎟️ สลากกวางเรนเดียร์</b><button class="lt-x" id="ltX" aria-label="ปิด">✕</button></div><div class="lt-body" id="ltBody"><div class="lt-note">กำลังเปิดกระดาน…</div></div><div class="lt-foot" id="ltFoot"></div>';document.body.appendChild(pg);
 let iv=0;const body=pg.querySelector('#ltBody');LSEL=-1;LOPEN=-1;LNEW=-1;LPAY=null;
 /* กระดานพอดีจอเสมอ (ไม่ต้องเลื่อนลง): คำนวณขนาดช่องจากพื้นที่ที่เหลือ */
 const fit=()=>{const g=body.querySelector('#ltGrid');if(!g)return;let used=0;for(const c of body.children)if(c!==g)used+=c.offsetHeight+6;const hf=(body.clientHeight-used-12-18-8)/10,cw=Math.max(24,Math.min(46,(body.clientWidth-16-12-18)/10,hf*.82)),ch=Math.max(cw*1.2,Math.min(cw/.67,hf));g.style.setProperty('--cw',cw.toFixed(1)+'px');g.style.setProperty('--ch',ch.toFixed(1)+'px');};
 const close=()=>{clearInterval(iv);removeEventListener('resize',fit);pg.remove();};pg.querySelector('#ltX').onclick=close;addEventListener('resize',fit);
 const draw=()=>{const v=LV;if(!v||!body.isConnected)return;const lowL=v.have.lt<v.cost.lt,lowN=v.have.ny<v.cost.ny,okI=!lowL&&!lowN,okC=v.have.coin>=v.cost.coin;
  /* วิธีจ่าย: ผู้เล่นแตะเลือกเองได้ · ถ้าแบบที่เลือกไว้ไม่พอ จะสลับไปแบบที่พอให้เอง */const pay=LPAY&&(LPAY==='coin'?okC:okI)?LPAY:okI?'item':okC?'coin':(LPAY||'item'),okPay=pay==='coin'?okC:okI;pg.dataset.pay=pay;pg.querySelector('#ltCnt').textContent='🎫 '+v.cnt+'/100';
  body.innerHTML='<div class="lt-have"><button class="lt-pay'+(pay==='item'?' on':'')+'" data-pay="item" aria-label="จ่ายด้วยไอเทม">'+img('s5-lt-bell')+'<b class="'+(lowL?'low':'')+'">'+nf(v.have.lt)+'/'+v.cost.lt+'</b><u>+</u>'+img('s6kd-candy')+'<b class="'+(lowN?'low':'')+'">'+nf(v.have.ny)+'/'+v.cost.ny+'</b></button><span class="lt-or">หรือ</span><button class="lt-pay'+(pay==='coin'?' on':'')+'" data-pay="coin" aria-label="จ่ายด้วยเหรียญวันเด็ก">'+img('s6kd-coin')+'<b class="'+(okC?'':'low')+'">'+nf(v.have.coin)+'/'+v.cost.coin+'</b></button></div>'
   +'<div class="lt-grid" id="ltGrid">'+v.cells.map((c,i)=>c?'<button class="lt-c op'+(c.me?' me':'')+(LNEW===i?' new':'')+'" data-o="'+i+'"><span class="pz">'+prizeIcon(c.p,CAT)+'</span><span class="wm">'+esc(c.n)+'</span></button>':'<button class="lt-c'+(LSEL===i?' sel':'')+'" data-i="'+i+'">'+pad2(i)+'</button>').join('')+'</div>'
   +'<div class="lt-note">'+(v.deerOk?'แตะเลือกวิธีจ่ายด้านบนได้ · กระดานใหม่ทุกเที่ยงคืน':'🦌 ต้องมีกวางในคอกอย่างน้อย '+v.deerNeed+' ตัว ถึงจะเปิดสลากได้')+'</div>';LNEW=-1;
  pg.querySelector('#ltFoot').innerHTML='<button class="lt-fb" id="ltNb" aria-label="แต้มชุมชน"><i>🏘️</i>ชุมชน</button>'
   +'<button class="sp-gb" id="ltGo"'+(LSEL<0||v.full||!v.deerOk||!v.left||!okPay?' disabled':'')+'>'+(v.full?'วันนี้เปิดครบแล้ว 🌙':!v.left?'พรุ่งนี้มาใหม่นะ 🌙':!v.deerOk?'🦌 ต้องมีกวาง '+v.deerNeed+' ตัว':!okPay?(pay==='coin'?'เหรียญวันเด็กไม่พอ':lowL?'ไอเทมสลากไม่พอ':'ไอเทมวันเด็กไม่พอ'):LSEL<0?'แตะเลือกเลขก่อนนะ':'เปิดเลข '+pad2(LSEL)+' 🎟️')+'</button>'
   +(v.pend.length?'<button class="lt-fb r" id="ltPendBtn" aria-label="รางวัลรอกดรับ"><i>🎁</i>รอรับ<em>'+v.pend.length+'</em></button>':'<span></span>');fit();};
 /* กดรัวที่ปุ่มเดิม: ช่วงแรกหลังแผ่นเด้งขึ้น แผ่นยังไม่รับการแตะ (ไม่งั้นแตะครั้งที่ 2 จะปิดแผ่น หรือไปโดนปุ่มในแผ่นโดยไม่ตั้งใจ) */const calm=sh=>{sh.veil.style.pointerEvents='none';setTimeout(()=>{sh.veil.style.pointerEvents='';},380);};
 /* แต้มชุมชน: เปิดจากปุ่มซ้ายล่าง (ไม่ค้างอยู่บนกระดาน) */
 const nbSheet=()=>{if(document.getElementById('ltNbBox'))return;const sh=LK.xmSheet('<h3>🏘️ แต้มชุมชนวันนี้</h3><div id="ltNbBox"></div>'),box=sh.el.querySelector('#ltNbBox');LOPEN=-1;calm(sh);
  const d=()=>{const v=LV;box.innerHTML=(v.nb.length?v.nb.map((gp,i)=>'<div class="lt-rk" data-g="'+i+'"><div>'+(i===0?'👑':i+1)+'</div><div>'+esc(gp.name)+'<div style="font:600 10px Mali;opacity:.6">แตะดูว่าใครทำกี่แต้ม</div></div><b>'+nf(gp.pts)+'</b>'+(LOPEN===i?'<div class="lt-sub">'+gp.by.map(m=>'<div><span>'+esc(m.n)+'</span><b>'+nf(m.pts)+'</b></div>').join('')+'</div>':'')+'</div>').join(''):'<div style="opacity:.6;padding:8px 0">ยังไม่มีชุมชนไหนได้แต้ม</div>')+(v.prev?'<div style="margin-top:8px;font:600 11.5px Mali;opacity:.85">🌙 ชุมชนโชคดีเมื่อวาน: <b>'+esc(v.prev.name)+'</b> ('+nf(v.prev.pts)+' แต้ม)</div>':'')+'<div style="margin-top:6px;font:600 10.5px Mali;opacity:.65">ชุมชนที่แต้มมากที่สุดตอนเที่ยงคืน สมาชิกทุกคนได้รางวัลทางจดหมาย 💌</div>';};
  box.onclick=e=>{const gp=e.target.closest('[data-g]');if(gp){LOPEN=LOPEN===+gp.dataset.g?-1:+gp.dataset.g;d();}};d();};
 const pendSheet=()=>{if(document.getElementById('ltPendBox'))return;const sh=LK.xmSheet('<h3>🎁 รางวัลรอกดรับ</h3><div id="ltPendBox"></div>'),box=sh.el.querySelector('#ltPendBox');calm(sh);
  const d=()=>{const v=LV;if(!v.pend.length){sh.close();return;}box.innerHTML=v.pend.map(p=>'<div class="lt-pend">'+prizeImg(p.p,CAT).replace('lt-coin big','lt-coin')+'<div>เลข '+pad2(p.i)+' · '+prizeText(p.p)+'</div><button class="sp-gb" data-claim="'+esc(p.id)+'">กดรับ</button></div>').join('');};
  box.onclick=async e=>{const cl=e.target.closest('[data-claim]');if(!cl||cl.disabled||performance.now()<LCALM)return;cl.disabled=true;const r=await ltCall({type:'claim',id:cl.dataset.claim});if(r&&r.claimed){const q=cl.getBoundingClientRect();LK.xmBurst(q.left,q.top);LK.xmPill('<i>🎉</i><b>'+prizeText(r.claimed.prize)+'</b>'+claimNote(r.claimed),'good',4200);}LCALM=performance.now()+320;d();draw();};d();};
 pg.addEventListener('click',async e=>{if(e.target.id==='ltX'||performance.now()<LCALM)return;const v=LV;if(!v)return;const py=e.target.closest('.lt-pay');if(py){LPAY=py.dataset.pay;return draw();}const c=e.target.closest('[data-i]');if(c){LSEL=LSEL===+c.dataset.i?-1:+c.dataset.i;return draw();}
  const o=e.target.closest('[data-o]');if(o){const cell=v.cells[+o.dataset.o];if(cell)LK.xmPill('<i>🎟️</i><b>'+esc(cell.n)+'</b> · '+prizeText(cell.p),'good',2600);return;}
  if(e.target.closest('#ltNb'))return nbSheet();if(e.target.closest('#ltPendBtn'))return pendSheet();
  const go=e.target.closest('#ltGo');if(go&&LSEL>=0&&!go.disabled){const i=LSEL;go.disabled=true;const r=await ltCall({type:'pick',i,pay:pg.dataset.pay==='coin'?'coin':'item'});LSEL=-1;if(r&&r.picked){LNEW=i;reveal(r.picked);}draw();}});
 /* เปิดซอง: ตั๋วสั่น → แสงวาบ → กระดาษเปิด → รางวัลเด้ง (ราว 1.5 วิ · ปุ่มกดรับติดหลังจบ) */
 const reveal=pk=>{const c=LK.xmCard('<div class="lt-rv"><div class="lt-tk">'+img('s5-lt-open','op')+img('s5-lt-closed','cl')+'<b class="no">'+pad2(pk.i)+'</b><span class="pzb">'+prizeImg(pk.prize,CAT)+'</span></div></div><div class="tm lt-rt">เลข '+pad2(pk.i)+' · '+prizeText(pk.prize)+'</div><div class="sp-sub lt-rt">'+(pk.pts?'🏘️ แต้มชุมชน +'+pk.pts:'&nbsp;')+'</div><button class="xm-btn" id="ltGet" disabled>กดรับ 🎁</button>',document,false);
  const b=c.el.querySelector('#ltGet'),tk=c.el.querySelector('.lt-tk');setTimeout(()=>{if(tk.isConnected){const q=tk.getBoundingClientRect();LK.xmBurst(q.left+q.width/2,q.top+q.height/2,document,['✨','⭐','🎉','✨','💖','⭐']);}},1000);setTimeout(()=>{if(b.isConnected)b.disabled=false;},1550);
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;const r=await ltCall({type:'claim',id:pk.id});if(r&&r.claimed)LK.xmPill('<i>🎉</i><b>'+prizeText(r.claimed.prize)+'</b>'+claimNote(r.claimed),'good',4200);c.close();LCALM=performance.now()+320;draw();};};
 await ltCall({type:'status'});draw();
 /* คนอื่นเปิดเลขระหว่างที่เราดูอยู่ → อัปเดตกระดานทุก 20 วิ เฉพาะตอนเปิดหน้านี้และจอไม่ถูกซ่อน */iv=setInterval(async()=>{if(!pg.isConnected){clearInterval(iv);return;}if(document.hidden||LBUSY||document.querySelector('.lt-rv'))return;const sel=LSEL;await ltCall({type:'status'});if(LV&&LV.cells[sel])LSEL=-1;draw();},20000);}
