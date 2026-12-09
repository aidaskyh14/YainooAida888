/* fix139 🎁 ลานกล่องของขวัญถึงซานต้า — ส่วนหน้าฟาร์ม (ปุ่มวางกล่อง · แผ่นเลือกกล่อง · ส่งรูปให้ซานต้า)
   ตัววาดกล่องอยู่ในฉาก 3D (farm3d: window.__gy) · ไฟล์นี้ใช้ตัวแปรของหน้าสวน (S) + parent.__HOST
   กล่องได้จากยัยหนูส่งให้เท่านั้น · วางแล้วย้าย/เก็บไม่ได้ · กล่องละ 1 รูป ส่งได้ครั้งเดียว · รูปไม่ถูกเก็บไว้ในเครื่อง ไม่มีใครเปิดดูได้นอกจากยัยหนูในศูนย์แอดมิน */
import {xmCss,xmPill,xmSheet,xmCard,xmBurst} from './xmas-ui.js?h=882cabab';
const H=parent.__HOST,D=document,CN=['','แดง','ชมพู','ฟ้า','เขียว'],IMG=c=>'images/s5-gift-'+c+'.webp';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F3=()=>{try{const f=D.getElementById('f3d');return f&&f.contentWindow||null;}catch(e){return null;}},GY=()=>{const w=F3();try{return w&&w.__gy||null;}catch(e){return null;}};
const bag=()=>{try{return (S.bag&&S.bag.item)||{};}catch(e){return {};}},have=()=>[1,2,3,4].map(c=>Math.max(0,Math.floor(Number(bag()['giftbox'+c])||0))),total=()=>have().reduce((a,b)=>a+b,0);
const me=()=>{try{return String(H.uid||'');}catch(e){return '';}},myName=()=>{try{return JSON.parse(H.get('s3user')||'{}').name||'ฉัน';}catch(e){return 'ฉัน';}};
const pill=(html,cls,ms)=>{try{return xmPill(html,cls||'',ms||3200,D);}catch(e){return null;}},gimg=c=>'<img src="'+IMG(c)+'" alt="">';
const hold=on=>{try{const w=F3();w&&w.S4LOOP&&w.S4LOOP.hold('gift',!!on);}catch(e){}};
const CSS=`
#gyBtn{position:fixed;left:8px;bottom:calc(132px + env(safe-area-inset-bottom,0px));z-index:40;border:0;background:#FFF8EF;border-radius:50%;width:52px;height:52px;padding:0;display:grid;place-items:center;box-shadow:0 0 0 2.5px #E7B43A,0 4px 0 rgba(70,45,30,.22);cursor:pointer;animation:gyBob .8s ease-in-out 6 alternate}
#gyBtn img{width:42px;height:42px;object-fit:contain}#gyBtn em{position:absolute;right:-5px;top:-5px;font:700 12.5px/20px Mali,"Sukhumvit Set",sans-serif;font-style:normal;background:#D23B4A;color:#fff;border-radius:99px;min-width:20px;padding:0 5px;box-sizing:border-box;text-align:center;box-shadow:0 0 0 2px #FFF8EF}
@keyframes gyBob{to{transform:translateY(-3px)}}
#gyBar{position:fixed;left:0;right:0;bottom:0;z-index:9700;margin:0 auto;max-width:560px;box-sizing:border-box;background:#FFF8EF;border-radius:20px 20px 0 0;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -3px 0 #E7B43A,0 -8px 20px rgba(0,0,0,.22);font:700 13px/1.3 Mali,"Sukhumvit Set",sans-serif;color:#4A2A1E;animation:xmUp .28s ease-out}
#gyBar h3{margin:0 40px 6px 2px;font:700 14.5px Mali,sans-serif}
#gyBar .x{position:absolute;right:8px;top:6px;border:0;background:#f6dfe5;border-radius:50%;width:32px;height:32px;font:700 13px Mali;color:#a03a58;cursor:pointer}
#gyBar .rw{display:flex;gap:8px;align-items:stretch}
.gy-opts{display:grid;grid-template-columns:repeat(4,48px);gap:6px;flex:none}
.gy-opt{position:relative;border:0;border-radius:14px;background:#fff;padding:0;box-shadow:0 0 0 2px #E6D9C8;font:700 11.5px Mali,sans-serif;color:#4A2A1E;display:grid;place-items:center;cursor:pointer;height:50px}
.gy-opt img{width:38px;height:38px;object-fit:contain}.gy-opt b{position:absolute;right:-3px;bottom:-3px;background:#4A2A1E;color:#fff;border-radius:99px;min-width:18px;line-height:18px;padding:0 4px;box-sizing:border-box;font-size:11px}
.gy-opt.on{box-shadow:0 0 0 3px #23875F}.gy-opt:disabled{background:#F3ECE2;box-shadow:none;cursor:default}.gy-opt:disabled img{opacity:.35}.gy-opt:disabled b{background:#B9AA9C}
.gy-go{width:100%;border:0;border-radius:26px;min-height:52px;background:#D23B4A;color:#fff;font:700 18px Mali,sans-serif;box-shadow:0 4px 0 #962634;cursor:pointer}.gy-go:disabled{opacity:.45;box-shadow:none}
#gyBar .gy-go{flex:1;min-width:0;min-height:50px;border-radius:16px;font-size:15px;line-height:1.2;padding:0 6px;box-shadow:0 3px 0 #962634}#gyBar .gy-go:disabled{background:#B9AA9C;opacity:1;box-shadow:none}
.gy-note{margin:8px 0 0;font-size:12.5px;text-align:center;color:#5E4436}
.gy-pick{position:relative;width:100%;height:190px;border:0;border-radius:18px;background:#FBEFE0;box-shadow:inset 0 0 0 2.5px #E3CFB2;font:700 15px Mali,sans-serif;color:#5E4436;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;overflow:hidden;margin-bottom:10px}
.gy-pick img.pv{position:absolute;inset:6px;width:calc(100% - 12px);height:calc(100% - 12px);object-fit:contain;border-radius:12px;background:#FBEFE0}
.gy-pick span.re{position:absolute;right:8px;bottom:8px;background:rgba(74,42,30,.82);color:#fff;border-radius:99px;padding:2px 10px;font-size:12.5px}
.gy-cf{position:relative;width:150px;height:150px;border-radius:20px;background:#FBEFE0;box-shadow:inset 0 0 0 2.5px #E3CFB2;margin:2px auto 10px;overflow:visible}
.gy-cf img.pv{width:100%;height:100%;object-fit:cover;border-radius:20px}.gy-cf img.bx{position:absolute;right:-16px;bottom:-12px;width:58px;height:58px;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(70,45,30,.3))}
.gy-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.gy-two button{border:0;border-radius:26px;min-height:52px;font:700 16px Mali,sans-serif;cursor:pointer}.gy-two .no{background:#fff;color:#4A2A1E;box-shadow:0 0 0 2.5px #E6D9C8}.gy-two .yes{background:#D23B4A;color:#fff;box-shadow:0 4px 0 #962634;font-size:17px}.gy-two button:disabled{opacity:.45}
@media(prefers-reduced-motion:reduce){#gyBtn,#gyBar{animation:none}}
`;
let YARD=null,unsub=null,here=false,placing=false,pick=-1,col=0,busy=false,bar=null,btn=null,applyT=0,lastApply=0,awayAt=0,sheetOpen=false;
const css=()=>{xmCss(D);if(D.getElementById('gyCss'))return;const s=D.createElement('style');s.id='gyCss';s.textContent=CSS;D.head.appendChild(s);};
/* ── ข้อมูลลาน: ฟังเฉพาะตอนอยู่บ้านยัยหนู · ส่งเข้าฉากไม่ถี่กว่า 1 ครั้ง/1.2 วิ ── */
const apply=()=>{applyT=0;lastApply=Date.now();const g=GY();if(g)try{g.set(YARD,me());}catch(e){}};
const applySoon=now=>{if(now){clearTimeout(applyT);apply();return;}if(applyT)return;applyT=setTimeout(apply,Math.max(60,1200-(Date.now()-lastApply)));};
const listen=()=>{if(unsub||!H||!H.watchWorld)return;try{unsub=H.watchWorld('giftYard',d=>{YARD=d&&d.b?d:{v:1,n:0,b:{}};applySoon();});}catch(e){unsub=null;}};
const unlisten=()=>{try{unsub&&unsub();}catch(e){}unsub=null;};
/* ── ปุ่มลอย "วางกล่อง" (ขึ้นเมื่ออยู่บ้านยัยหนูและมีกล่องในกระเป๋า) ── */
const drawBtn=()=>{const n=here&&!placing&&!sheetOpen?total():0;if(!n){if(btn){btn.remove();btn=null;}return;}
  if(!btn){css();btn=D.createElement('button');btn.id='gyBtn';btn.setAttribute('aria-label','วางกล่องของขวัญ');btn.onclick=openBar;D.body.appendChild(btn);btn.dataset.n='';}
  if(btn.dataset.n!==String(n)){btn.dataset.n=String(n);const c=have().findIndex(v=>v>0)+1;btn.innerHTML=gimg(c||1)+'<em>'+(n>99?'99+':n)+'</em>';}};
/* ── แผ่นเลือกกล่อง (ไม่บังฉาก: แตะลานเลือกจุดได้) ── */
function drawBar(){if(!bar)return;const hv=have();if(!hv[col-1])col=hv.findIndex(v=>v>0)+1;
  bar.querySelector('.gy-opts').innerHTML=[1,2,3,4].map(c=>'<button class="gy-opt'+(c===col?' on':'')+'" data-c="'+c+'"'+(hv[c-1]?'':' disabled')+' aria-label="กล่องสี'+CN[c]+' มี '+hv[c-1]+'">'+gimg(c)+'<b>'+(hv[c-1]>99?'99+':hv[c-1])+'</b></button>').join('');
  bar.querySelectorAll('.gy-opt').forEach(b=>b.onclick=()=>{if(busy)return;col=+b.dataset.c;const g=GY();if(g){g.mode(col);g.ghost(pick,col);}drawBar();});
  const go=bar.querySelector('.gy-go');go.disabled=busy||!col||pick<0;go.textContent=busy?'กำลังวาง…':pick<0?'แตะช่องว่างในลานก่อนน้า 👆':'วางตรงนี้เลย 🎁';}
function openBar(){if(placing||busy)return;const g=GY();if(!g||!g.here())return;if(!total()){pill('<i>🎁</i>ยังไม่มีกล่องของขวัญน้า รอซานต้ายัยหนูส่งให้ก่อน','',3200);return;}css();placing=true;col=have().findIndex(v=>v>0)+1;
  pick=-1;g.mode(col);g.ghost(-1,col);
  /* อยู่ไกลลาน → พากล้องไปฝั่งที่มีช่องว่างเยอะกว่า · อยู่ใกล้อยู่แล้วไม่ขยับกล้อง */try{const st=g.stat();if(Math.hypot(st.view[0]-st.center[0],st.view[1]-st.center[1]-2.5)>15)g.go(g.side());g.zoom(23);}catch(e){}
  bar=D.createElement('div');bar.id='gyBar';bar.innerHTML='<button class="x" aria-label="ปิด">✕</button><h3>เลือกสี แล้วแตะช่องว่างสีเขียวในลานน้า 🎄</h3><div class="rw"><div class="gy-opts"></div><button class="gy-go"></button></div>';
  D.body.appendChild(bar);bar.querySelector('.x').onclick=closeBar;bar.querySelector('.gy-go').onclick=put;drawBar();drawBtn();}
function closeBar(){placing=false;pick=-1;if(bar){bar.remove();bar=null;}const g=GY();if(g)try{g.mode(0);}catch(e){}drawBtn();}
async function put(){if(busy||!placing)return;if(pick<0||!col){pill('<i>👆</i>แตะจุดว่างในลานก่อนน้า');return;}busy=true;drawBar();const slot=pick,c=col;
  try{await H.cloud('gift',{type:'place',slot,c});try{Object.assign(S,JSON.parse(H.get('s3all-v1')));}catch(e){}
    YARD=YARD&&YARD.b?YARD:{v:1,n:0,b:{}};if(!YARD.b[slot]){YARD.b[slot]={c,u:me(),n:myName(),at:Date.now(),w:0,k:0};YARD.n=Object.keys(YARD.b).length;}applySoon(true);
    pill(gimg(c)+'วางกล่องแล้ว! แตะกล่องเพื่อบอกซานต้าน้า 💌','good',4200);try{xmBurst(innerWidth/2,innerHeight*.45,D,['🎁','✨','⭐','🎄','💖','✨']);}catch(e){}
    busy=false;pick=-1;if(total()>0){const g=GY();if(!have()[col-1])col=have().findIndex(v=>v>0)+1;if(g){g.mode(col);g.ghost(-1,col);}drawBar();}else closeBar();}
  catch(e){busy=false;const m=String(e&&e.message||'วางไม่สำเร็จ ลองใหม่น้า');pill('<i>🙈</i>'+esc(m),'bad',3600);pick=-1;{const g=GY();if(g)g.ghost(-1,col);}drawBar();}}
/* ── ย่อรูปในเครื่องก่อนส่ง (JPEG เล็ก ๆ) ── */
async function shrink(file){const url=URL.createObjectURL(file);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('bad'));i.src=url;});const W0=im.naturalWidth,H0=im.naturalHeight;if(!(W0>0&&H0>0))throw new Error('bad');
    const draw=(max,q)=>{const k=Math.min(1,max/Math.max(W0,H0)),w=Math.max(1,Math.round(W0*k)),h=Math.max(1,Math.round(H0*k)),c=D.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);return (c.toDataURL('image/jpeg',q).split(',')[1])||'';};
    let big='';for(const [m,q] of [[1080,.78],[960,.7],[800,.64],[640,.58],[480,.5],[360,.45]]){big=draw(m,q);if(big.length<=240000)break;}
    let th='';for(const [m,q] of [[160,.62],[128,.52],[96,.45]]){th=draw(m,q);if(th.length<=15000)break;}
    const ok=v=>v.length>=200&&v.startsWith('/9j/');if(!ok(big)||big.length>290000||!ok(th)||th.length>15900)throw new Error('bad');return {im:big,th};}finally{URL.revokeObjectURL(url);}}
/* ── แตะกล่องของเรา: ใส่รูป 1 รูป → ถามยืนยัน 1 ครั้ง → ส่ง ── */
function openWish(slot,e){if(sheetOpen||busy)return;css();sheetOpen=true;hold(true);drawBtn();let img=null,cf=null;
  const sh=xmSheet('<h3>'+gimg(e.c)+'กระซิบบอกซานต้าหน่อย อยากได้อะไรเอ่ย? 💌</h3><label class="gy-pick"><input type="file" accept="image/*" hidden><svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#8A6B55" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="10" r="1.7"/><path d="M4 17.5l5-5 3.5 3.5 2.5-2.5 5 4.5"/></svg><span class="tx">แตะเพื่อเลือกรูปของที่อยากได้</span></label><button class="gy-go" disabled>ส่งให้ซานต้า 💌</button><p class="gy-note">กล่องละ 1 รูป · ความลับระหว่างเรากับซานต้าเท่านั้น 🤫</p>',D);
  {const t0=Date.now(),gd=ev=>{if(ev.target===sh.veil&&Date.now()-t0<450){ev.stopPropagation();ev.preventDefault();}};D.addEventListener('click',gd,true);setTimeout(()=>D.removeEventListener('click',gd,true),520);} /* กันคลิกตามหลังนิ้วแตะ ไปโดนฉากหลังแล้วปิดเอง */
  const done=()=>{if(!sheetOpen)return;sheetOpen=false;img=null;try{cf&&cf.close();}catch(x){}hold(false);drawBtn();},close0=sh.close;sh.close=()=>{close0();done();};
  sh.el.querySelector('.x').onclick=()=>{if(!busy)sh.close();};sh.veil.addEventListener('click',ev=>{if(ev.target===sh.veil)done();});
  const inp=sh.el.querySelector('input'),lab=sh.el.querySelector('.gy-pick'),go=sh.el.querySelector('.gy-go');
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;lab.querySelector('.tx').textContent='กำลังเตรียมรูป…';
    try{img=await shrink(f);lab.querySelectorAll('.pv,.re').forEach(n=>n.remove());const p=D.createElement('img');p.className='pv';p.alt='รูปที่เลือก';p.src='data:image/jpeg;base64,'+img.im;lab.appendChild(p);const r=D.createElement('span');r.className='re';r.textContent='แตะเพื่อเปลี่ยนรูป';lab.appendChild(r);go.disabled=false;}
    catch(x){img=null;go.disabled=true;lab.querySelectorAll('.pv,.re').forEach(n=>n.remove());pill('<i>🙈</i>รูปนี้ใช้ไม่ได้ ลองเลือกรูปอื่นน้า','bad');}
    lab.querySelector('.tx').textContent='แตะเพื่อเลือกรูปของที่อยากได้';};
  go.onclick=()=>{if(!img||busy||cf)return;
    cf=xmCard('<div class="gy-cf"><img class="pv" alt="" src="data:image/jpeg;base64,'+img.th+'"><img class="bx" alt="" src="'+IMG(e.c)+'"></div><h3>ส่งรูปนี้ให้ซานตาคลอสเลยน้า? 🎅</h3><div style="font-size:13.5px;color:#5E4436">ส่งได้ครั้งเดียวต่อกล่อง ส่งแล้วเปลี่ยนไม่ได้แล้วน้า</div><div class="gy-two"><button class="no">ขอเลือกใหม่</button><button class="yes">ส่งเลย 💌</button></div>',D,false);
    const no=cf.el.querySelector('.no'),yes=cf.el.querySelector('.yes'),shut=()=>{try{cf.close();}catch(x){}cf=null;};no.onclick=()=>{if(!busy)shut();};
    yes.onclick=async()=>{if(busy||!img)return;busy=true;yes.disabled=no.disabled=true;yes.textContent='กำลังส่ง…';
      try{await H.cloud('gift',{type:'wish',slot,th:img.th,im:img.im});busy=false;if(YARD&&YARD.b&&YARD.b[slot])YARD.b[slot].w=1;applySoon(true);shut();sh.close();pill('<i>💌</i>ซานต้ารับคำขอแล้ว ✨ รอลุ้นน้า','good',4200);try{xmBurst(innerWidth/2,innerHeight*.4,D,['💌','✨','⭐','🎅','💖','✨']);}catch(x){}}
      catch(x){busy=false;const m=String(x&&x.message||'ส่งไม่สำเร็จ ลองใหม่น้า');pill('<i>🙈</i>'+esc(m),'bad',3800);if(/ส่งรูปให้ซานต้าไปแล้ว/.test(m)){if(YARD&&YARD.b&&YARD.b[slot])YARD.b[slot].w=1;applySoon(true);shut();sh.close();}else{yes.disabled=no.disabled=false;yes.textContent='ส่งเลย 💌';}}};};}
/* ── ฉาก 3D เรียกกลับมา ── */
window.__GY={ready(){if(YARD)applySoon(true);},
  pick(slot,why){if(!placing||busy)return;if(slot<0){if(why==='blocked')pill('<i>🙈</i>ตรงนั้นมีของวางอยู่น้า ลองจุดอื่น');else if(why==='full')pill('<i>🎁</i>ตรงนั้นซ้อนเต็มแล้วน้า ลองจุดอื่น');return;}pick=slot;const g=GY();if(g)g.ghost(slot,col);drawBar();},
  box(slot){if(placing||sheetOpen)return;const e=YARD&&YARD.b&&YARD.b[slot];if(!e)return;const nm='<b>'+esc(e.n||'ผู้เล่น')+'</b>';
    if(e.u===me()){if(e.k)pill('<i>🎅</i>เย้! ซานต้าส่งของขวัญกล่องนี้ให้แล้ว ผู้โชคดี ⭐','good',4000);else if(e.w)pill('<i>💌</i>ซานต้ารับคำขอกล่องนี้แล้ว ✨ รอลุ้นน้า','',3600);else openWish(slot,e);return;}
    if(e.k)pill(gimg(e.c)+'⭐ '+nm+' เป็นผู้โชคดี ซานต้าส่งของขวัญให้แล้ว','good',3800);else pill(gimg(e.c)+'กล่องของ '+nm+' · ข้างในเป็นความลับ 🤫','',3400);}};
/* ── เฝ้าดูว่าอยู่บ้านยัยหนูไหม (เบา: 0.7 วิ/ครั้ง ไม่ทำตอนพับจอ) ── */
setInterval(()=>{if(D.hidden)return;const g=GY(),h=!!(g&&g.here());if(h){awayAt=0;if(!here){here=true;listen();if(YARD)applySoon(true);}}
  else if(here){if(!awayAt)awayAt=Date.now();if(Date.now()-awayAt>2500){here=false;awayAt=0;unlisten();if(placing)closeBar();}}drawBtn();},700);
window.__gyUI={state:()=>({here,placing,pick,col,busy,n:YARD?Object.keys(YARD.b||{}).length:-1,have:have(),sheetOpen,listening:!!unsub}),open:openBar,close:closeBar};
