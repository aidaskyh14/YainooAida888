/* ===== s6duck7 🦆 ตกเป็ดที่สระเป็ดน้อยนำโชค (ฝั่งหน้าเกม · อยู่ในหน้านคร) =====
   ปุ่มมีแค่ที่จำเป็น: "ตกเป็ด" (โผล่เมื่อยืนริมสระ) → "เหวี่ยงเบ็ด" + "เลิกตก" → แถบจังหวะ → การ์ดผล · ไม่มีแถบตัวเลข/คำอธิบายบังจอ
   ผลทุกอย่างเซิร์ฟเวอร์ตัดสิน (หักเบ็ด 5 ชิ้น · ชนิดเป็ด · เนื้อเป็ด) หน้านี้แค่แสดงผล · กันกดรัวทุกปุ่ม */
(function(){const boot=function(){
const H=parent.__HOST,F=()=>document.getElementById('s4f'),c3d=m=>{try{F().contentWindow.postMessage({city:{c:'duck',...m}},'*');}catch(e){}};
const NAME={yellow:'เป็ดเหลือง',pink:'เป็ดชมพูติดโบว์',blue:'เป็ดกะลาสี',orange:'เป็ดส้มผ้าพันคอ',purple:'เป็ดม่วงดวงดาว',pearl:'เป็ดมุก',rainbow:'เป็ดสายรุ้ง',gold:'เป็ดราชาทอง'};
const css=document.createElement('style');css.textContent=`
#dkDock{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 64px);z-index:34;display:none;justify-content:center;gap:8px;pointer-events:none;font-family:inherit}
#dkDock.on{display:flex}
#dkDock button{pointer-events:auto;border:0;border-radius:999px;font:800 1rem inherit;font-family:inherit;padding:.72rem 1.5rem;color:#fff;background:linear-gradient(180deg,#ffa24d,#ff7a1f);box-shadow:0 4px 0 #c95a10,0 8px 18px rgba(0,0,0,.28);border:2px solid #fff}
#dkDock button:disabled{background:#c9c2b8;box-shadow:0 4px 0 #a39c92;color:#fff}
#dkDock #dkQuit{background:#fffdf6;color:#5a3716;box-shadow:0 4px 0 #d9c9ae,0 8px 18px rgba(0,0,0,.2);padding:.72rem 1.05rem;font-weight:700}
#dkBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 132px);width:min(86vw,420px);z-index:36;display:none;background:rgba(43,29,58,.9);border-radius:18px;padding:10px 14px 14px;color:#fff;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none}
#dkBar.on{display:block}#dkBar p{margin:0 0 8px;font-size:.9rem;font-weight:800}
#dkTrk{position:relative;height:26px;border-radius:13px;background:linear-gradient(90deg,#ff6b6b,#ffd166 30%,#ffd166 70%,#ff6b6b);overflow:hidden;border:2px solid #fff}
#dkZone{position:absolute;top:0;bottom:0;background:#34d17a;box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}
#dkNdl{position:absolute;top:-3px;bottom:-3px;width:6px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px #2b1d3a}
#dkTap{position:fixed;inset:0;z-index:35;display:none}#dkTap.on{display:block}
#dkCard{position:fixed;inset:0;z-index:90;display:none;place-items:center;padding:16px;background:rgba(28,18,48,.62)}#dkCard.on{display:grid}
#dkCard>div{background:#fffdf6;border-radius:22px;padding:14px 16px;max-width:236px;width:100%;text-align:center;box-shadow:0 14px 44px rgba(0,0,0,.4);animation:dkIn .32s cubic-bezier(.2,1.5,.4,1)}
#dkCard img.d{width:104px;height:104px;object-fit:contain}
#dkCard h2{margin:2px 0;font-size:1.03rem;color:#3b2a4a}#dkCard.bad h2{color:#c0392b}
#dkCard .m{display:inline-flex;align-items:center;gap:6px;background:#fff0c9;border-radius:999px;padding:5px 14px 5px 8px;font-weight:800;font-size:.9rem;margin:5px 0 10px;color:#5a3716}
#dkCard .m img{width:28px;height:28px;object-fit:contain}
#dkCard p{margin:2px 0 10px;font-size:.84rem;line-height:1.45;color:#5a4a66}
#dkCard button{border:0;background:#34b36b;color:#fff;border-radius:14px;padding:10px 22px;font:800 .95rem inherit;font-family:inherit;box-shadow:0 4px 0 #23864e}
@keyframes dkIn{from{transform:scale(.6);opacity:0}}
#dkToast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 56px);transform:translateX(-50%);z-index:95;background:rgba(43,29,58,.92);color:#fff;border-radius:999px;padding:.45rem 1rem;font-weight:700;font-size:.82rem;max-width:88vw;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}
body.driving #dkDock,body.driving #dkBar{display:none!important}`;document.head.appendChild(css);
const box=document.createElement('div');box.innerHTML='<div id="dkDock"><button id="dkGo">🦆 ตกเป็ด</button><button id="dkQuit" hidden>เลิกตก</button></div><div id="dkTap"></div><div id="dkBar"><p>🦆 เป็ดกินเบ็ด! แตะจอตอนเข็มอยู่ในช่องสีเขียว</p><div id="dkTrk"><div id="dkZone"></div><div id="dkNdl"></div></div></div><div id="dkCard"><div></div></div><div id="dkToast"></div>';document.body.appendChild(box);
const $=s=>document.querySelector(s),dock=$('#dkDock'),go=$('#dkGo'),quit=$('#dkQuit'),bar=$('#dkBar'),tap=$('#dkTap'),card=$('#dkCard');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=(m,ms=2600)=>{const t=$('#dkToast');t.textContent=m;t.style.opacity=1;clearTimeout(t._t);t._t=setTimeout(()=>{t.style.opacity=0;},ms);};
/* สถานะ: off → going → ready → casting → wait → bar → pulling → card → ready */
let mode='off',near=false,busy=false,C=null,off=0,biteAt=0,raf=0,pos=null,rod='bamboo',lastPres=0,lastDuck=null,timer=0;
const sNow=()=>Date.now()+off;
function paint(){const show=mode!=='off'||near;dock.classList.toggle('on',show&&mode!=='bar'&&mode!=='pulling'&&mode!=='card');go.disabled=busy||!(mode==='off'||mode==='ready');go.textContent=mode==='off'?'🦆 ตกเป็ด':mode==='going'?'กำลังเดินไปริมสระ…':mode==='ready'?'🎣 เหวี่ยงเบ็ด':'🎣 กำลังตก…';quit.hidden=mode!=='ready';}
function presence(force){if(!pos)return;const n=Date.now();if(!force&&n-lastPres<10000)return;lastPres=n;try{H.cloudRaw('city',{type:'move',x:pos.x,z:pos.z,tx:pos.x,tz:pos.z,f:mode==='off'?'':rod,dk:lastDuck?lastDuck.id:'',dkAt:lastDuck?lastDuck.at:0}).catch(()=>{});}catch(e){}}
function showCard(html,bad,then){card.classList.toggle('bad',!!bad);card.firstChild.innerHTML=html+'<br><button id="dkOk">'+(bad?'โอเค':'เก็บเข้ากระเป๋า')+'</button>';card.classList.add('on');let done=false;$('#dkOk').onclick=()=>{if(done)return;done=true;card.classList.remove('on');then&&then();};}
function noRod(){showCard('<div style="font-size:34px;line-height:1.1">🎣</div><h2>ตกเป็ดไม่ได้</h2><p>เบ็ดตกปลาของคุณมีไม่เพียงพอ<br>ต้องใช้เบ็ด 5 ชิ้นต่อการตก 1 ครั้ง</p>',true,()=>{paint();});}
function endBar(){cancelAnimationFrame(raf);raf=0;clearTimeout(timer);bar.classList.remove('on');tap.classList.remove('on');}
function needle(){if(mode!=='bar'||!C)return;const t=sNow()-C.bite,ph=(((t%C.period)+C.period)%C.period)/C.period,x=(ph<.5?ph*2:2-ph*2)*100;$('#dkNdl').style.left=x+'%';if(t>C.limit){endBar();mode='card';c3d({a:'result',hit:false});setTimeout(()=>showCard('<div style="font-size:34px;line-height:1.1">💦</div><h2>เป็ดหนีไปแล้ว!</h2><p>ช้าไปนิดเดียว ลองใหม่อีกทีนะ</p>',true,()=>{mode='ready';paint();}),700);paint();return;}raf=requestAnimationFrame(needle);}
async function cast(){if(busy||mode!=='ready')return;busy=true;mode='casting';paint();let out=null;try{out=await H.cloud('city',{type:'duckCast'});}catch(e){busy=false;mode='ready';paint();const m=String((e&&e.message)||'');if(/เบ็ดตกปลาของคุณมีไม่เพียงพอ/.test(m))noRod();else toast(m||'เหวี่ยงเบ็ดไม่ได้ ลองใหม่อีกที');return;}
 busy=false;C=out&&out.dk;if(!C||!Number.isFinite(C.bite)){mode='ready';paint();toast('เหวี่ยงเบ็ดไม่ได้ ลองใหม่อีกที');return;}if(Number.isFinite(out.serverNow))off=out.serverNow-Date.now();rod=C.rod||rod;mode='wait';paint();const wait=Math.max(1400,C.bite-sNow());c3d({a:'cast',in:wait,rod});presence(true);
 clearTimeout(timer);timer=setTimeout(()=>{if(mode!=='wait')return;mode='bar';$('#dkZone').style.left=C.zone+'%';$('#dkZone').style.width=C.width+'%';bar.classList.add('on');tap.classList.add('on');paint();needle();},wait);}
async function pull(lag){if(mode!=='bar'||busy)return;const at=Math.round(sNow()-(lag>0&&lag<400?lag:0));busy=true;endBar();mode='pulling';paint();c3d({a:'tug'});let res=null;try{const out=await H.cloud('city',{type:'duckPull',at});res=out&&out.dk;}catch(e){res=null;toast(String((e&&e.message)||'ลองใหม่อีกที'));}
 busy=false;mode='card';paint();const d=res&&res.hit&&res.duck;c3d({a:'result',hit:!!d,duck:d?d.id:''});
 if(d){lastDuck={id:d.id,at:Date.now()};presence(false);setTimeout(()=>showCard('<img class="d" src="images/s6duck-'+esc(d.id)+'.webp" alt=""><h2>'+esc(NAME[d.id]||d.n||'เป็ด')+'</h2><div class="m"><img src="images/s6duck-meat.webp" alt="">เนื้อเป็ด +'+(d.meat|0)+'</div>',false,()=>{mode='ready';paint();}),1050);}
 else setTimeout(()=>showCard('<div style="font-size:34px;line-height:1.1">💦</div><h2>เป็ดหนีไปแล้ว!</h2><p>จังหวะไม่ตรงช่องเขียว ลองใหม่อีกทีนะ</p>',true,()=>{mode='ready';paint();}),750);}
function stop(tell){endBar();if(mode==='off')return;mode='off';busy=false;C=null;if(tell)c3d({a:'stop'});presence(true);pos=null;paint();}
go.onclick=()=>{if(busy)return;if(mode==='off'){mode='going';paint();c3d({a:'start'});setTimeout(()=>{if(mode==='going'){mode='off';paint();}},7000);}else if(mode==='ready')cast();};
quit.onclick=()=>stop(true);tap.addEventListener('pointerdown',e=>{e.preventDefault();/* ภาพกระตุกตอนคนเยอะ: ใช้เวลาที่นิ้วแตะจริง ไม่ใช่เวลาที่โค้ดได้คิวทำงาน */let lag=0;try{lag=performance.now()-e.timeStamp;}catch(_){}pull(lag);});
/* โหลดรูปเป็ด 8 ชนิด + เนื้อเป็ดไว้ก่อน (ครั้งเดียว ตอนเดินมาถึงสระ) → การ์ดผลขึ้นพร้อมรูปทันที ไม่มีช่องว่างกะพริบ */let pre=null;const preload=()=>{if(pre)return;pre=[...Object.keys(NAME).map(k=>'images/s6duck-'+k+'.webp'),'images/s6duck-meat.webp'].map(u=>{const im=new Image();im.decoding='async';im.src=u;return im;});};
window.duckMsg=m=>{if(m.ev==='near'){near=!!m.on;if(near)preload();paint();}else if(m.ev==='ready'){if(mode!=='going')return;pos={x:m.x,z:m.z};if(m.rod)rod=m.rod;mode='ready';paint();presence(true);}else if(m.ev==='stop'){stop(false);}};
/* เป็ดแถมจากการตกหมึก: การ์ดใบเดียวกัน (ปิดแล้วไม่แตะสถานะตกเป็ด) */window.duckBonus=d=>{try{if(!d||!NAME[d.id]||card.classList.contains('on'))return;showCard('<div style="font:800 13px/1.3 Mali,sans-serif;color:#b8791f;margin-bottom:2px">🍀 โชคดี! มีเป็ดติดเบ็ดมาด้วย</div><img class="d" src="images/s6duck-'+esc(d.id)+'.webp" alt=""><h2>'+esc(NAME[d.id])+'</h2><div class="m"><img src="images/s6duck-meat.webp" alt="">เนื้อเป็ด +'+(d.meat|0)+'</div>',false,null);}catch(e){}};
window.__dkDock={state:()=>({mode,near,busy,bar:C&&mode==='bar'?{zone:C.zone,width:C.width,period:C.period,bite:C.bite,off}:null}),pull,cast};
};/* แท็กสคริปต์อยู่ใน <head> → รอให้หน้ามี body ก่อน */if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);})();
