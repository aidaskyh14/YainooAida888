/* fix140 🎅 ครัวซานต้าชุมชน — หน้าจอในหน้าเนเบอร์ฮูด · fix142: กันกดรัว (หน้าต่างเพิ่งเด้งยังไม่รับปุ่ม · แตะนอกหน้าต่างไม่ปิด) · fix141: เรียกระบบ 'skitchen' (เดิมใช้ชื่อ 'santa' ชนกับซานต้าในนคร → เมนูไม่ขึ้น)
   หน้านี้แค่แสดงผลที่เซิร์ฟเวอร์ส่งมา (เมนู วัตถุดิบ ของในกระเป๋า ผลการทำ) · กติกาทั้งหมดอยู่ฝั่งเซิร์ฟเวอร์
   world/santaKitchenCfg = เปิด/ปิด (ฟังตลอดเพื่อโชว์/ซ่อนปุ่ม) · world/santaKitchen = อันดับชุมชน (ฟังเฉพาะตอนเปิดหน้าครัว) */
const H=parent.__HOST;if(!H)throw new Error('กรุณาเข้าเกมจากหน้าล็อกอิน');
const D=document,$=id=>D.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('en-US');
const IM=n=>'images/'+n;const DISH=k=>IM('s5-santadish-'+String(k).replace(/\D/g,'')+'.webp');
const CAT=H.catalog||[],catBy=k=>CAT.find(c=>c.k===k);
const ingName=a=>a==='squid'?'ปลาหมึก':(catBy(a)?.n||a);const ingImg=a=>{const c=catBy(a==='squid'?'sq-pink':a);return c&&c.i?IM(c.i):'';};
const S={guard:0,on:false,ready:false,open:false,view:'menu',st:null,world:null,wr:false,busy:false,loading:false,err:'',k:null,q:1,stopW:null};
let root=null,fab=null,pillT=0;
/* ฉากหมู่บ้าน 3D ที่อยู่ข้างหลัง (ถ้ามี): รอโหลดเสร็จก่อนค่อยโชว์ปุ่ม · เปิดหน้าครัวทับ = สั่งฉากพักวาด (ไม่กินเครื่อง) */
const zoneWin=()=>{try{const f=window.__s4f;const w=f&&f.contentWindow;return w&&w.document?w:null;}catch(e){return null;}};
const T0=Date.now();
const zoneReady=()=>{try{const f=window.__s4f;if(!f||f.tagName!=='IFRAME')return true;if(Date.now()-T0>92000)return true;/* หน้าโหลดของโซนปิดเองที่ 90 วิ */
 const w=zoneWin();if(!w)return false;if(w.__ready)return true;if(String(w.location.href).slice(0,5)==='about'||w.document.readyState==='loading')return false;
 const l=w.document.getElementById('load');if(!l)return true;const cs=w.getComputedStyle(l);return +cs.opacity<.5||l.classList.contains('done')||cs.display==='none';}catch(e){return true;}};
const zoneHold=on=>{try{const w=zoneWin();if(w&&w.S4LOOP&&typeof w.S4LOOP.hold==='function')w.S4LOOP.hold('santa',!!on);}catch(e){}};

function css(){if($('skCss'))return;const s=D.createElement('style');s.id='skCss';s.textContent=`
.sk-fab{all:unset;visibility:visible;box-sizing:border-box;position:fixed;z-index:7;left:10px;top:calc(env(safe-area-inset-top,0px) + 184px);width:60px;height:60px;border-radius:50%;background:#FFF8EF;box-shadow:0 0 0 3px #E7B43A,0 5px 0 rgba(70,40,10,.25);display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:skPop .45s cubic-bezier(.3,1.4,.5,1) 1}
.sk-fab img{width:52px;height:52px;object-fit:contain;pointer-events:none}.sk-fab:active{transform:translateY(3px)}.sk-fab[hidden]{display:none}
body.s4sheet .sk-fab,body.s4dedit .sk-fab{display:none}
.sk-page{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#FDF1E3 url(${IM('s5-sk-bg.webp')}) center top/cover no-repeat;font-family:Mali,system-ui,sans-serif;color:#4A2A1E;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.sk-page[hidden]{display:none}.sk-page *{box-sizing:border-box}
.sk-hd{position:relative;flex:none;height:min(33.3vw,150px);background:#1F5A44 url(${IM('s5-sk-banner.webp')}) center/cover no-repeat;border-radius:0 0 22px 22px;box-shadow:0 3px 0 #E7B43A;margin-top:env(safe-area-inset-top,0px)}
.sk-hd h1{position:absolute;left:30%;right:38%;top:50%;transform:translateY(-50%);margin:0;text-align:center;font-size:clamp(14px,4.4vw,22px);line-height:1.25;font-weight:700;color:#FFF8EF;text-shadow:0 2px 0 rgba(0,0,0,.35)}
.sk-x{all:unset;box-sizing:border-box;position:absolute;right:8px;top:8px;width:44px;height:44px;border-radius:50%;background:#FFF8EF;color:#A03A58;font:700 18px Mali,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2.5px #E7B43A,0 3px 0 rgba(0,0,0,.2);cursor:pointer}
.sk-bk{right:auto;left:8px;color:#1F5A44;font-size:24px}
.sk-x[hidden],.sk-foot[hidden],.sk-st[hidden],.sk-red[hidden]{display:none!important}
.sk-body{flex:1 1 0;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:10px max(12px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 14px) max(12px,env(safe-area-inset-left,0px))}
.sk-wrap{max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.sk-strip{background:#FFF8EF;border-radius:18px;padding:8px 8px 8px 14px;box-shadow:0 0 0 2px #E7B43A;display:flex;align-items:center;gap:10px}
.sk-strip .sk-nm{font-size:13px;color:#5E4436;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk-strip .sk-tt{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}
.sk-red{all:unset;box-sizing:border-box;flex:none;min-height:44px;display:flex;align-items:center;justify-content:center;padding:0 14px;border-radius:22px;background:#D23B4A;color:#fff;font:700 14px Mali,sans-serif;box-shadow:0 3px 0 #962634;cursor:pointer;white-space:nowrap}
.sk-red:active{transform:translateY(2px);box-shadow:0 1px 0 #962634}.sk-red[disabled]{background:#C9B8AE;box-shadow:0 3px 0 #A89488;cursor:default}
.sk-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:520px){.sk-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-height:480px){.sk-hd{height:84px}.sk-top img{width:64px;height:64px}.sk-gar{display:none}.sk-sheet{padding-top:14px}}
.sk-card{all:unset;box-sizing:border-box;position:relative;background:#fff;border-radius:18px;padding:8px 6px 10px;box-shadow:0 0 0 2px #EAD9C2,0 4px 0 #EAD9C2;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:132px;cursor:pointer;text-align:center}
.sk-card:active{transform:translateY(3px);box-shadow:0 0 0 2px #EAD9C2,0 1px 0 #EAD9C2}
.sk-card img{width:74px;height:74px;object-fit:contain;pointer-events:none}.sk-card .sk-n{font-size:13.5px;font-weight:700;line-height:1.25}
.sk-card.sk-no img{filter:grayscale(.7);opacity:.75}
.sk-chip{border-radius:99px;padding:1px 9px;font-size:12.5px;font-weight:700;line-height:20px;background:#FCE9C6;color:#7A4B00;white-space:nowrap}
.sk-chip.sk-g{background:#EFE7E1;color:#6E5A50}
.sk-own{position:absolute;left:6px;top:6px;min-width:26px;height:22px;padding:0 6px;border-radius:11px;background:#1F5A44;color:#fff;font-size:12px;font-weight:700;line-height:22px;font-variant-numeric:tabular-nums}
.sk-note{background:#FFF8EF;border-radius:16px;padding:10px 14px;box-shadow:0 0 0 2px #E7B43A;font-size:14px;font-weight:700;text-align:center;line-height:1.5}
.sk-veil{position:fixed;inset:0;z-index:61;background:rgba(60,40,30,.55);display:flex;flex-direction:column;justify-content:flex-end;font-family:Mali,system-ui,sans-serif;color:#4A2A1E;touch-action:manipulation}
.sk-veil.sk-c{justify-content:center;align-items:center;padding:16px}.sk-veil *{box-sizing:border-box}
.sk-sheet{position:relative;background:#FFF8EF;border-radius:26px 26px 0 0;box-shadow:0 -4px 0 #E7B43A;padding:54px max(14px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 16px) max(14px,env(safe-area-inset-left,0px));max-height:calc(100% - 52px);overflow:visible;display:flex;flex-direction:column;gap:10px;animation:skUp .22s ease-out 1;width:100%;max-width:560px;margin:0 auto}
.sk-sh{min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:2px 3px 3px;margin:0 -3px}
.sk-act{flex:none;display:flex;flex-direction:column;gap:10px}
.sk-gar{position:absolute;left:50%;top:-44px;width:min(74%,300px);transform:translateX(-50%);pointer-events:none}
.sk-top{display:flex;align-items:center;gap:12px}.sk-top img{width:96px;height:96px;object-fit:contain;flex:none}.sk-top h2{margin:0;font-size:19px;line-height:1.3;font-weight:700}
.sk-sx{all:unset;box-sizing:border-box;align-self:flex-start;flex:none;width:44px;height:44px;border-radius:50%;background:#F6DFE5;color:#A03A58;font:700 16px Mali,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer}
.sk-row{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:5px 12px 5px 8px;box-shadow:0 0 0 2px #EAD9C2;font-size:14.5px;font-weight:700;min-height:44px}
.sk-row img{width:32px;height:32px;object-fit:contain;flex:none}.sk-row .sk-a{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sk-row .sk-u{font-weight:500;color:#5E4436;font-variant-numeric:tabular-nums;white-space:nowrap}.sk-row .sk-h{min-width:74px;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;color:#17603F}.sk-row .sk-h.sk-bad{color:#B3261E}
.sk-step{display:flex;align-items:center;justify-content:center;gap:18px}
.sk-st{all:unset;box-sizing:border-box;width:52px;height:52px;border-radius:50%;background:#fff;box-shadow:0 0 0 2.5px #E7B43A,0 3px 0 #E7B43A;font:700 26px Mali,sans-serif;color:#4A2A1E;display:flex;align-items:center;justify-content:center;cursor:pointer}
.sk-st:active{transform:translateY(2px)}.sk-st[disabled]{opacity:.35;cursor:default}
.sk-q{min-width:96px;text-align:center;font-size:30px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}
.sk-go{min-height:56px;font-size:18px;border-radius:28px;width:100%}
.sk-res{position:relative;background:#FFF8EF;border-radius:26px;padding:18px 16px 16px;box-shadow:0 0 0 3px #E7B43A,0 8px 0 rgba(40,30,25,.25);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;width:100%;max-width:360px;animation:skPop .32s cubic-bezier(.3,1.4,.5,1) 1;overflow:hidden}
.sk-res .sk-big{width:150px;height:150px;object-fit:contain}.sk-res h2{margin:0;font-size:22px;font-weight:700;line-height:1.3}
.sk-res .sk-gd{font-size:16px;font-weight:700;color:#17603F}.sk-res .sk-bd{background:#EFE7E1;border-radius:14px;padding:5px 14px;font-size:13.5px;font-weight:700;color:#6E5A50}
.sk-res .sk-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%;margin-top:6px}
.sk-wht{all:unset;box-sizing:border-box;min-height:50px;border-radius:25px;background:#fff;box-shadow:0 0 0 2.5px #E6D9C8;font:700 15px Mali,sans-serif;text-align:center;cursor:pointer;display:flex;align-items:center;justify-content:center}
.sk-dot{position:absolute;top:-12px;width:9px;height:9px;border-radius:50%;animation:skFall 1.3s ease-in 1 forwards;pointer-events:none}
.sk-pill{position:fixed;z-index:70;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);max-width:min(92vw,420px);background:#FFF8EF;border-radius:26px;min-height:48px;padding:6px 16px 6px 8px;box-shadow:0 0 0 2.5px #E7B43A,0 4px 0 rgba(70,45,30,.18);display:flex;align-items:center;gap:10px;font:700 14px/1.35 Mali,system-ui,sans-serif;color:#4A2A1E;animation:skDrop .28s cubic-bezier(.3,1.4,.5,1) 1;pointer-events:none}
.sk-pill img{width:36px;height:36px;object-fit:contain;flex:none}
.sk-pod{display:flex;align-items:flex-end;gap:8px}
.sk-pd{flex:1 1 0;min-width:0;background:#fff;border-radius:18px 18px 10px 10px;box-shadow:0 0 0 2px #EAD9C2,0 4px 0 #EAD9C2;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;padding:6px 4px 10px;text-align:center}
.sk-pd.sk-f{background:#FFF8EF;box-shadow:0 0 0 2.5px #E7B43A,0 4px 0 #E7B43A}.sk-pd img{object-fit:contain}
.sk-pd .sk-n{font-size:13.5px;font-weight:700;line-height:1.25;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sk-pd .sk-p{font-size:15px;font-weight:700;color:#17603F;font-variant-numeric:tabular-nums}.sk-pd .sk-t{font-size:12.5px;color:#5E4436;font-variant-numeric:tabular-nums}
.sk-rk{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;min-height:48px;padding:4px 12px;box-shadow:0 0 0 2px #EAD9C2;font-size:14.5px;font-weight:700}
.sk-rk.sk-me{background:#FFF3D6;box-shadow:0 0 0 2.5px #E7B43A}.sk-rk .sk-i{flex:none;width:28px;text-align:center;color:#5E4436;font-variant-numeric:tabular-nums}.sk-rk .sk-a{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sk-rk .sk-p{flex:none;color:#17603F;font-variant-numeric:tabular-nums;white-space:nowrap}.sk-rk .sk-t{flex:none;min-width:62px;text-align:right;font-weight:500;color:#5E4436;font-variant-numeric:tabular-nums;white-space:nowrap}
.sk-foot{flex:none;background:#FFF8EF;box-shadow:0 -3px 0 #E7B43A;border-radius:22px 22px 0 0;padding:10px max(14px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 12px) max(14px,env(safe-area-inset-left,0px));display:flex;align-items:center;gap:10px}
.sk-foot .sk-b{flex:none;min-width:44px;height:44px;padding:0 6px;border-radius:22px;background:#D23B4A;color:#fff;font-size:18px;font-weight:700;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
.sk-foot .sk-fx{flex:1 1 0;min-width:0}.sk-foot .sk-fx b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk-foot .sk-fx span{font-size:13px;color:#5E4436;font-variant-numeric:tabular-nums}
@keyframes skPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
@keyframes skUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
@keyframes skDrop{from{transform:translate(-50%,-30px);opacity:0}to{transform:translateX(-50%);opacity:1}}
@keyframes skFall{to{transform:translateY(420px) rotate(260deg);opacity:0}}
@media(prefers-reduced-motion:reduce){.sk-fab,.sk-sheet,.sk-res,.sk-pill{animation:none}.sk-dot{display:none}}`;D.head.appendChild(s);}

/* เม็ดแจ้งเตือนคริสต์มาส–วันเด็ก (ขึ้นแล้วหายเอง ทีละเม็ด) */
export function skPill(text,icon='s5-sk-bell.webp',ms=2600){css();D.querySelectorAll('.sk-pill').forEach(e=>e.remove());const p=D.createElement('div');p.className='sk-pill s4ov';p.dataset.s4z='1';p.setAttribute('role','status');const im=D.createElement('img');im.alt='';im.src=IM(icon);const t=D.createElement('span');t.textContent=text;p.append(im,t);D.body.appendChild(p);clearTimeout(pillT);pillT=setTimeout(()=>p.remove(),ms);return p;}

const myRank=()=>{const rs=ranks(),id=S.st&&S.st.nbId;const i=id?rs.findIndex(r=>r.id===id):-1;return {rs,i,me:i>=0?rs[i]:null};};
function ranks(){const nb=(S.world&&S.world.nb)||{};return Object.entries(nb).map(([id,v])=>({id,n:String((v&&v.n)||''),t:Number(v&&v.t)||0,p:Number(v&&v.p)||0})).filter(r=>r.t>0||r.p>0).sort((a,b)=>b.p-a.p||b.t-a.t||(a.id<b.id?-1:1));}
const canMake=m=>Math.max(0,Math.min(...m.need.map(n=>Math.floor((Number(n.have)||0)/n.n))));
const maxQ=m=>Math.max(1,Math.min(10,canMake(m)));

function paintFab(){if(!fab)return;if(S.on){const im=fab.firstChild;if(im&&!im.getAttribute('src'))im.src=IM('s5-sk-pot.webp');}fab.hidden=true;/* s6deer: ไม่มีครัวซานต้าแล้ว ปุ่มไม่ขึ้น */}/* รูปปุ่มโหลดเฉพาะตอนครัวเปิด */
function page(){if(root)return root;css();root=D.createElement('div');root.className='sk-page s4ov';root.id='skPage';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','ครัวซานต้าของชุมชน');
 root.innerHTML='<div class="sk-hd"><h1 id="skTitle">ครัวซานต้า</h1><button class="sk-x sk-bk" id="skBack" aria-label="กลับ" hidden>‹</button><button class="sk-x" id="skClose" aria-label="ปิด">✕</button></div><div class="sk-body" id="skBody"><div class="sk-wrap" id="skWrap"></div></div><div class="sk-foot" id="skFoot" hidden></div>';
 D.body.appendChild(root);$('skClose').onclick=closePage;$('skBack').onclick=()=>{S.view='menu';paint();};
 $('skWrap').addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c)return openSheet(c.dataset.k);if(e.target.closest('#skRank')){S.view='rank';paint();$('skBody').scrollTop=0;return;}if(e.target.closest('#skRetry'))return load();});
 $('skFoot').addEventListener('click',e=>{if(e.target.closest('#skGoCook')){S.view='menu';paint();}});return root;}

async function load(){if(S.loading)return;S.loading=true;S.err='';paint();try{const r=await H.cloud('skitchen',{type:'status'});S.st=r;if(r&&r.on===false){S.on=false;paintFab();closePage();skPill('ครัวซานต้าปิดอยู่น้า 🎅');}}catch(e){S.err=(e&&e.message)||'โหลดไม่สำเร็จ';}S.loading=false;paint();}
export function openPage(){if(S.open||!S.on)return;S.open=true;S.view='menu';hush(350);page().hidden=false;D.body.classList.add('sk-open');zoneHold(true);
 if(!S.stopW&&H.watchWorld)S.stopW=H.watchWorld('santaKitchen',d=>{S.world=d||null;S.wr=true;if(S.open)paintLive();});load();}
export function closePage(){if(!S.open)return;S.open=false;closeSheet();D.querySelectorAll('.sk-veil').forEach(e=>e.remove());if(root)root.hidden=true;D.body.classList.remove('sk-open');zoneHold(false);try{S.stopW&&S.stopW();}catch(e){}S.stopW=null;S.wr=false;}

function stripHtml(){const st=S.st,{i,me}=myRank();if(!st||!st.nbId)return '<div class="sk-note">ต้องมีเนเบอร์ฮูดก่อน ถึงจะช่วยกันทำอาหารได้น้า 🏘️</div><div class="sk-strip"><div style="flex:1 1 0;min-width:0"><div class="sk-nm">ดูว่าชุมชนไหนนำอยู่</div></div><button class="sk-red" id="skRank">🏆 อันดับ</button></div>';
 return '<div class="sk-strip"><div style="flex:1 1 0;min-width:0"><div class="sk-nm">'+esc(st.nbName||'ชุมชนของเรา')+'</div><div class="sk-tt" id="skTot">'+totText(me)+'</div></div><button class="sk-red" id="skRank">🏆 '+(i>=0?'อันดับ '+(i+1):'อันดับ')+'</button></div>';}
const totText=me=>S.wr?'🍽️ '+fmt(me?me.t:0)+' · 🪷 '+fmt(me?me.p:0):'🍽️ … · 🪷 …';
function menuHtml(){const st=S.st;if(S.loading&&!st)return '<div class="sk-note">กำลังเปิดเตา… 🔥</div>';if(S.err&&!st)return '<div class="sk-note">'+esc(S.err)+'<br><button class="sk-red" id="skRetry" style="margin:8px auto 0">ลองอีกครั้ง</button></div>';if(!st)return '';
 return stripHtml()+'<div class="sk-grid">'+(st.menu||[]).map(m=>{const ok=canMake(m)>0&&!!st.nbId;return '<button class="sk-card'+(ok?'':' sk-no')+'" data-k="'+esc(m.k)+'">'+(m.own>0?'<span class="sk-own">×'+fmt(m.own)+'</span>':'')+'<img src="'+DISH(m.k)+'" alt="" loading="lazy" decoding="async"><span class="sk-n">'+esc(m.n)+'</span><span class="sk-chip'+(ok?'':' sk-g')+'">'+(ok?'🪷 +'+fmt(m.m):'ของยังไม่ครบ')+'</span></button>';}).join('')+'</div>';}
function rankHtml(){const {rs,i}=myRank(),id=S.st&&S.st.nbId;if(!S.wr)return '<div class="sk-note">กำลังนับคะแนน… 🏆</div>';if(!rs.length)return '<div class="sk-note">ยังไม่มีชุมชนไหนทำสำเร็จเลย มาเป็นที่ 1 กันน้า 🎄</div>';
 const pod=(r,n,h,w)=>r?'<div class="sk-pd'+(n===1?' sk-f':'')+'" style="min-height:'+h+'px"><img src="'+IM('s5-sk-cup-'+n+'.webp')+'" alt="อันดับ '+n+'" style="width:'+w+'px;height:'+w+'px"><div class="sk-n">'+esc(r.n)+'</div><div class="sk-p">🪷 '+fmt(r.p)+'</div><div class="sk-t">🍽️ '+fmt(r.t)+'</div></div>':'<div style="flex:1 1 0"></div>';
 return '<div class="sk-pod">'+pod(rs[1],2,150,64)+pod(rs[0],1,178,84)+pod(rs[2],3,138,58)+'</div>'+rs.slice(3).map((r,j)=>'<div class="sk-rk'+(r.id===id?' sk-me':'')+'"><span class="sk-i">'+(j+4)+'</span><span class="sk-a">'+esc(r.n)+'</span><span class="sk-p">🪷 '+fmt(r.p)+'</span><span class="sk-t">🍽️ '+fmt(r.t)+'</span></div>').join('');}
function footHtml(){const {rs,i,me}=myRank(),st=S.st;if(!st||!st.nbId||!S.wr)return '';const go='<button class="sk-red" id="skGoCook">ไปทำ 🎄</button>';
 if(!me)return '<div class="sk-b">–</div><div class="sk-fx"><b>'+esc(st.nbName||'ชุมชนของเรา')+'</b><span>ยังไม่มีถาดเลย ไปทำกันน้า</span></div>'+go;
 const up=i>0?rs[i-1]:null;return '<div class="sk-b">'+(i+1)+'</div><div class="sk-fx"><b>'+esc(st.nbName||me.n)+'</b><span>🪷 '+fmt(me.p)+' · 🍽️ '+fmt(me.t)+(up?' · อีก 🪷 '+fmt(up.p-me.p+1)+' ขึ้นอันดับ '+i:' · นำอยู่ 🎉')+'</span></div>'+go;}
function paint(){if(!root||!S.open)return;const rk=S.view==='rank';$('skTitle').textContent=rk?'อันดับชุมชน':'ครัวซานต้า';$('skBack').hidden=!rk;$('skWrap').innerHTML=rk?rankHtml():menuHtml();const f=$('skFoot'),fh=rk?footHtml():'';f.hidden=!fh;f.innerHTML=fh;}
/* ข้อมูลอันดับขยับ (คนอื่นทำ): อัปเดตเฉพาะส่วนที่เกี่ยว ไม่วาดการ์ดเมนูใหม่ทั้งหน้า (ไม่กระตุกตอนกำลังกด) */
function paintLive(){if(!root||!S.open)return;if(S.view==='rank')return paint();const t=$('skTot'),b=$('skRank');if(!t||!b||!S.st||!S.st.nbId)return;const {i,me}=myRank();t.textContent=totText(me);b.textContent='🏆 '+(i>=0?'อันดับ '+(i+1):'อันดับ');}

/* ── หน้าต่างทำอาหาร ── */
let sheet=null;
/* fix142 กันกดรัว: S.guard = เวลาที่ปุ่มในหน้าครัวเริ่มรับนิ้วอีกครั้ง (หน้าต่างเพิ่งเด้ง/เพิ่งปิด = ยังไม่รับ กันนิ้วที่รัวอยู่ไปโดนปุ่มที่โผล่มาใต้นิ้ว) */
const hush=ms=>{S.guard=Date.now()+ms;},quiet=()=>Date.now()<S.guard;
function closeSheet(){if(sheet){sheet.remove();sheet=null;hush(350);}S.k=null;}
function openSheet(k){if(S.busy||sheet||!S.st||quiet())return;const m=(S.st.menu||[]).find(x=>x.k===k);if(!m)return;if(!S.st.nbId){skPill('ต้องมีเนเบอร์ฮูดก่อนน้า 🏘️');return;}
 S.k=k;S.q=Math.min(Math.max(1,S.q|0),maxQ(m));sheet=D.createElement('div');sheet.className='sk-veil s4ov';sheet.innerHTML='<div class="sk-sheet" role="dialog" aria-label="ทำอาหาร"><img class="sk-gar" src="'+IM('s5-sk-garland.webp')+'" alt=""><div id="skSh" class="sk-sh"></div><div id="skAct" class="sk-act"></div></div>';D.body.appendChild(sheet);
 hush(400);sheet.addEventListener('click',e=>{if(e.target===sheet)return;/* แตะนอกหน้าต่าง = ไม่ปิด (ปิดด้วยปุ่ม ✕) */const b=e.target.closest('[data-a]');if(!b||b.disabled||S.busy||quiet())return;const a=b.dataset.a;if(a==='x')return closeSheet();const mm=(S.st.menu||[]).find(x=>x.k===S.k);if(!mm)return closeSheet();
  if(a==='-'){S.q=Math.max(1,S.q-1);paintSheet();}else if(a==='+'){S.q=Math.min(maxQ(mm),S.q+1);paintSheet();}else if(a==='go')cook();});paintSheet();}
function paintSheet(){const el=$('skSh');if(!el||!S.st)return;const m=(S.st.menu||[]).find(x=>x.k===S.k);if(!m)return closeSheet();const mx=maxQ(m),can=canMake(m)>=S.q;S.q=Math.min(Math.max(1,S.q),mx);
 el.innerHTML='<div class="sk-top"><img src="'+DISH(m.k)+'" alt=""><div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:6px;align-items:flex-start"><h2>'+esc(m.n)+'</h2><span class="sk-chip">🪷 +'+fmt(m.m)+' ต่อถาด</span>'+(m.own>0?'<span class="sk-chip sk-g">ในกระเป๋า ×'+fmt(m.own)+'</span>':'')+'</div><button class="sk-sx" data-a="x" aria-label="ปิด">✕</button></div>'
  +'<div style="display:flex;flex-direction:column;gap:7px;margin-top:10px">'+m.need.map(n=>{const use=n.n*S.q,bad=(Number(n.have)||0)<use,im=ingImg(n.a);return '<div class="sk-row">'+(im?'<img src="'+im+'" alt="" loading="lazy">':'')+'<span class="sk-a">'+esc(ingName(n.a))+'</span><span class="sk-u">ใช้ '+fmt(use)+'</span><span class="sk-h'+(bad?' sk-bad':'')+'">มี '+fmt(n.have)+'</span></div>';}).join('')+'</div>'
  ;const act=$('skAct');if(act)act.innerHTML='<div class="sk-step"><button class="sk-st" data-a="-" aria-label="ลดจำนวน"'+(S.q<=1||S.busy?' disabled':'')+'>−</button><div class="sk-q" id="skQ">'+S.q+' ถาด</div><button class="sk-st" data-a="+" aria-label="เพิ่มจำนวน"'+(S.q>=mx||S.busy?' disabled':'')+'>+</button></div>'
  +'<button class="sk-red sk-go" data-a="go" id="skGo"'+(can&&!S.busy?'':' disabled')+'>'+(S.busy?'กำลังทำ… 🍳':can?'ลงมือทำ '+S.q+' ถาด 🎄':'วัตถุดิบยังไม่ครบน้า')+'</button>';}
async function cook(){if(S.busy||!S.k||!S.st)return;const k=S.k,q=S.q;S.busy=true;paintSheet();let r=null,err='';
 try{r=await H.cloud('skitchen',{type:'cook',k,q});}catch(e){err=(e&&e.message)||'ทำรายการไม่สำเร็จ ลองใหม่น้า';}
 S.busy=false;
 if(r&&r.cooked){S.st={...S.st,...r};paint();paintSheet();result(r.cooked);}
 else{if(sheet)paintSheet();skPill(err||'ทำรายการไม่สำเร็จ ลองใหม่น้า','s5-sk-fail.webp',3200);if(/ปิด/.test(err)){S.on=false;paintFab();closePage();}else if(!/กำลังทำรายการ/.test(err)){try{const s2=await H.cloud('skitchen',{type:'status'});if(s2&&S.open){S.st=s2;paint();if(sheet)paintSheet();}}catch(e){}}}}
function result(o){D.querySelectorAll('.sk-veil.sk-c').forEach(e=>e.remove());const v=D.createElement('div');v.className='sk-veil sk-c s4ov';const win=o.ok>0;
 v.innerHTML='<div class="sk-res" role="dialog" aria-label="ผลการทำอาหาร"><img class="sk-big" src="'+IM(win?'s5-sk-win.webp':'s5-sk-fail.webp')+'" alt="">'+(win?'<h2>เย้! สำเร็จ '+fmt(o.ok)+' ถาด 🎄</h2><div class="sk-gd">🪷 +'+fmt(o.gain)+' · ได้เมนูเข้ากระเป๋า ×'+fmt(o.ok)+'</div>'+(o.bad?'<div class="sk-bd">ไหม้ไป '+fmt(o.bad)+' ถาด ❄️</div>':''):'<h2>อุ๊ย… ไหม้หมดเลย ❄️</h2><div class="sk-bd">พลาด '+fmt(o.bad)+' ถาด · ไม่เป็นไร ลองใหม่น้า</div>')+'<div class="sk-two"><button class="sk-wht" data-r="x">ปิด</button><button class="sk-red" data-r="again">ทำอีก 🎅</button></div></div>';
 if(win){const card=v.firstChild,C=['#D23B4A','#23875F','#E7B43A','#fff'];for(let i=0;i<14;i++){const d=D.createElement('i');d.className='sk-dot';d.style.left=(6+i*6.6)+'%';d.style.background=C[i%4];d.style.animationDelay=(i%5)*.09+'s';card.appendChild(d);}}
 hush(400);v.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b||quiet())return;/* ปิดได้ด้วยปุ่มเท่านั้น และต้องหลังการ์ดขึ้น 0.4 วิ */v.remove();if(b.dataset.r==='x')closeSheet();});D.body.appendChild(v);}

/* ── เริ่มทำงาน: ปุ่มหม้อซานต้าโผล่เฉพาะตอนยัยหนูเปิดครัว ── */
function boot(){css();fab=D.createElement('button');fab.type='button';fab.className='sk-fab s4ov';fab.id='skBtn';fab.hidden=true;fab.setAttribute('aria-label','ครัวซานต้า');fab.innerHTML='<img alt="">';fab.onclick=()=>openPage();D.body.appendChild(fab);
 let tries=0;(function waitZone(){if(zoneReady()||++tries>200){S.ready=true;paintFab();return;}setTimeout(waitZone,500);})();
 let first=true,got=false;const stop=H.watchWorld?H.watchWorld('santaKitchenCfg',d=>{got=true;const on=!!(d&&d.on===true),was=S.on;S.on=on;paintFab();if(!on&&S.open){closePage();skPill('ครัวซานต้าปิดแล้วน้า 🎅');}else if(on&&!was&&!first)skPill('ครัวซานต้าเปิดแล้ว มาช่วยกันทำอาหารน้า 🎅','s5-sk-pot.webp',3200);first=false;}):null;
 /* สำรอง: ถ้าสัญญาณสดเงียบเกิน 6 วิ (เน็ตสะดุด) → ถามเซิร์ฟเวอร์ตรง ๆ 1 ครั้งว่าครัวเปิดไหม */
 const fb=setTimeout(async()=>{if(got||S.on)return;try{const r=await H.cloud('skitchen',{type:'status'});if(!got&&r&&r.on===true){S.on=true;S.st=r;paintFab();}}catch(e){}},6000);
 addEventListener('pagehide',()=>{clearTimeout(fb);try{stop&&stop();}catch(e){}try{S.stopW&&S.stopW();}catch(e){}},{once:true});
 window.__sk={state:()=>({guard:Math.max(0,S.guard-Date.now()),on:S.on,ready:S.ready,open:S.open,view:S.view,busy:S.busy,loading:S.loading,k:S.k,q:S.q,nbId:S.st&&S.st.nbId,menu:S.st&&S.st.menu?S.st.menu.length:0,listening:!!S.stopW,ranks:ranks().length}),open:openPage,close:closePage,pill:skPill};}
if(D.body)boot();else D.addEventListener('DOMContentLoaded',boot,{once:true});
