import {quantity,inventoryIssues,inventoryView,assertInventory} from './inventory-integrity.js?v=ss3-fix17&h=3eda517a';
import {BOXES,getBoxCount} from './loot-box-catalog.js?v=ss4-nakorn1&h=d1b4b962';
import {lurePen} from './bird-lure-engine.js?v=ss3-fix17&h=0d1af33c';
import {showLootBoxes} from './loot-boxes.js?v=ss4-nakorn1&h=a1400466';
import {observeGameplay} from './campaign-progress.js?v=ss3-fix17&h=ebff3bd7';
import {getFunctions,httpsCallable,connectFunctionsEmulator} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';
import { deliverAdminGift } from './admin-mail.js?v=ss3-recovery6&h=a11eb208';
import { refillAdminInventory, consolidatePending } from './admin-inventory.js?v=ss3-recovery6&h=6c90d59e';
import {startRumors} from './rumor-ui.js?v=ss4-nakorn1&h=4c94484b';
import {startAlerts} from './alerts-ui.js?v=ss4-nakorn1&h=bc73e3e0';
import {startTreeWar} from './tw-alerts.js?v=ss3-fix19&h=f3341317';
import {startDemon} from './demon-ui.js?v=ss3-fix23b&h=8f923cc5';
import './mahakusal-ui.js?v=ss3-fix18&h=ce6a98e4';import './atm-ui.js?v=ss3-fix24&h=d48ae17e';/* fix19 🏧 *//* fix17c: เปิดกล่องมหากุศลจากกระเป๋าได้ทุกหน้า */
import {RUMOR_GOOD,RUMOR_BAD} from './rumor-engine.js?v=ss4-nakorn1&h=a1c6ba70';
// ในสวนของยัยหนู ซีซั่น 3 — ชุดที่ 1 (รากฐาน)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, getDoc, getDocFromServer, getDocs, setDoc, updateDoc, deleteDoc, collection, query, orderBy, limit, writeBatch, runTransaction, increment, serverTimestamp, Timestamp, FieldPath, addDoc, where, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { SplitSaveStore } from './save-store.js?v=ss4-nakorn1&h=abd818ce';
import { splitGame,joinGame } from './save-schema.js?v=ss3-fix17&h=eef4832b';
import { installBackupUI } from './save-backup.js?v=ss3-fix17&h=e8ae1e0b';
import { CATALOG } from './catalog.js?v=ss4-nakorn1&h=22dad8d3';

const firebaseConfig = {
  apiKey: 'AIzaSyAwg72Kj2gMsv9cOCCwmLiEY6CioF_1b64',
  authDomain: 'yainoo-ghost-farm.firebaseapp.com',
  projectId: 'yainoo-ghost-farm',
  storageBucket: 'yainoo-ghost-farm.firebasestorage.app',
  messagingSenderId: '223708504826',
  appId: '1:223708504826:web:8f0f71ebf84cb6c4545f43'
};
const SAVE_VERSION = 1;
const SAVE_EVERY_MS = 30000;          // รวบบันทึกทุก 30 วิ
const SIZE_WARN = 200 * 1024;          // เตือนแอดมินเมื่อเซฟเกิน 200KB
const SIZE_BLOCK = 800 * 1024;         // ไม่ยอมบันทึกเกิน 800KB (เพดาน Firestore 1MB)
const MAIL_DAYS = 60;                  // ซองในไปรษณีย์หมดอายุ 60 วัน

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const functions=getFunctions(app,'us-central1');
const db = getFirestore(app);
const CAT = Object.fromEntries(CATALOG.map(c => [c.k, c]));
/* s6gone 🧹 ของที่ตัดออกจากเกมแล้ว (ระบบกวางเรนเดียร์ · ก้อนหิมะ/ผลึกน้ำแข็ง · ของดูแลกวาง · สลากกวาง · เมนูกวาง · ของแต่งธีมกวาง · กวางน้อยจมูกแดง · ขวดอุ่นไข่กวาง · สตูว์หมึกกวาง) ติดธง x=1 → ไม่แสดงในกระเป๋า · หน้าขาย · ให้ของเพื่อน · ส่งของ/ตรวจของในศูนย์แอดมิน */for(const c of CATALOG)if((/กวาง/.test(c.g||'')&&c.k!=='sscard')||c.k==='decor-s5h_ydeer2'||c.k==='hatchboost'||c.k==='santadish6')c.x=1;
const IMG = n => /^(data:|https?:|\.\.\/)/.test(String(n||''))?n:'images/' + n;
const COIN_IMG = IMG('s6kd-coin.webp');

// ---------- เครื่องมือหน้าจอ ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
let store;
let campaignConfig={},campaignStop=null,campaignBoxes=[];
const BASE_PARTS=['inventory','wallet','animals-char','animals-city','module-s4deco-nb'];/* fix129nb *//* ของแต่งที่วางในเนเบอร์ฮูดต้องนับทุกหน้า (ฟาร์ม · ขายของ) *//* animals-city: รถ/สามี/ลูก ต้องรู้ที่ฟาร์ม (โรงจอด บ้านสามี) */
const SCREEN_PARTS={
 loading:[],farm:['animals-farmdrops','animals-prank','farm-settings','farm-1','farm-2','farm-3','farm-4','module-s3fg-col','module-s3by-entry','house','animals-barn','module-s3forest-v1','outings','module-s4deco-farm'],/* S4: บ้าน/โรงเรือน/เครื่องดื่มป่า ทำงานในหน้าฟาร์ม 3D */
 house:['house'],backyard:['backyard','module-s3by-entry','module-s4deco-hamster'],forest:['module-s3forest-v1'],
 barn:['animals-barn'],birds:['animals-birds','module-s4deco-safari'],dog:['animals-dog','module-s4deco-dog'],pets:['animals-dog','module-s4deco-dog','catpen','module-s4deco-cat','backyard','module-s3by-entry','module-s4deco-hamster','module-s4deco-pets'],/* fix119app */alpaca:['animals-alpaca','module-s4deco-alpaca'],
 catpen:['catpen','module-s4deco-cat'],safari:['inventory','wallet','animals-safari'],shop:['animals-market'],outings:['outings','house'],
 goldfish:['animals-city'],/* fix146 */duckqueen:[],/* s6dq */reindeer:[],kidfly:[],/* s8kf */jigsaw:[],tug:[],/* fix164 */boat:[],phrai:['animals-alpaca'],/* fix50 */neighborhood:['module-s4deco-nb','module-s4deco-farm'],treewar:[],funrun:[],farmshop:['animals-farmshop'],fishing:['animals-fishing'],
 minigames:['animals-minigames'],campaigns:['animals-campaigns'],topspenders:[],city:['animals-city']/* S4 นครยัยหนู */
};
const sceneSubscriptions=new Set();
let sceneVersion=0,campaignJobs=[];
function stopSceneSubscriptions(){sceneVersion++;for(const stop of sceneSubscriptions)stop();sceneSubscriptions.clear();campaignConfig={};S.campaignConfigAt=0;}
function sceneWatch(ref,fn){const version=sceneVersion;let stop=onSnapshot(ref,snap=>{if(version===sceneVersion)fn(snap.exists()?snap.data():null);},e=>{if(version===sceneVersion)showSave(e.message,true);});sceneSubscriptions.add(stop);return()=>{stop();sceneSubscriptions.delete(stop);};}
// Server-synced clock: offset learned from any cloud response's serverNow (or serverClockCloud when none seen yet).
let rumorStop=null,serverOffset=0,clockSyncedAt=0,clockSync=null,cloudFlushing=false,campaignKick=null;
function noteServerNow(serverNow,sentAt){if(!Number.isFinite(serverNow)||!Number.isFinite(sentAt))return;const recv=Date.now();if(recv-sentAt>20000)return;serverOffset=Math.round(serverNow-(sentAt+recv)/2);clockSyncedAt=recv;}
const serverNow=()=>Date.now()+serverOffset;
function syncClock(){
 if(clockSyncedAt&&Date.now()-clockSyncedAt<30*60000)return Promise.resolve(serverOffset);
 if(clockSync)return clockSync;
 clockSync=(async()=>{const sent=Date.now();try{const out=(await httpsCallable(functions,'serverClockCloud')({})).data;noteServerNow(out?.serverNow,sent);}catch(e){}if(!clockSyncedAt||Date.now()-clockSyncedAt>=30*60000)clockSyncedAt=Date.now()-25*60000;clockSync=null;return serverOffset;})();
 return clockSync;
}
function queueGameplay(before,after,source,boxes){
 const increased=(a,b)=>Object.entries(b||{}).some(([k,v])=>typeof v==='number'&&v>(a?.[k]||0));
 const pet=['barn','birds','dog','alpaca','catpen'].includes(source);
 const craft=['farm','house','backyard'].includes(source);
 const stockChanged=pet&&JSON.stringify(before.bag)!==JSON.stringify(after.bag);
 const meritChanged=pet&&(after.merit||0)>(before.merit||0);
 if(meritChanged&&typeof petEarnBuf==='number')petEarnBuf=Math.min(250,petEarnBuf+(after.merit||0)-(before.merit||0));/* fix17 🎭 ตั๋วดร็อปจากการดูแลสัตว์ (สุ่มบนเซิร์ฟเวอร์ตอนออกจากหน้าสัตว์) */
 const craftChanged=craft&&['food','gfood','wine','flower','hedge','crop'].some(k=>increased(before.bag?.[k],after.bag?.[k]));
 // `at` is the device clock; the server offset is applied when the job is scored.
 const petEarn=craft&&((after.hedgeEarn||0)>(before.hedgeEarn||0)||(after.ham?.earn||0)>(before.ham?.earn||0));
 if(boxes.length||stockChanged||meritChanged||craftChanged||petEarn)campaignJobs.push({before:clone(before),after:clone(after),source,boxes,petEarn,at:Date.now()});
}
const CAMPAIGN_SOURCES={pet:['barn','birds','dog','alpaca','catpen','house','backyard'],cook:['farm','house','backyard'],pump:['farm','house','backyard'],mkd:['birds']};
// A cached config is only trusted for a job after the fetch when every campaign that job could score is already running.
function configCovers(cfg,job,now){const ids=job.boxes?.length?['box']:Object.keys(CAMPAIGN_SOURCES).filter(id=>CAMPAIGN_SOURCES[id].includes(job.source)&&(id!=='pet'||!['house','backyard'].includes(job.source)||job.petEarn));return ids.every(id=>cfg?.[id]?.start&&cfg[id].start<=now&&now<cfg[id].end);}
async function prepareGameplay(){
 if(!campaignJobs.length)return;
 let jobs=campaignJobs.slice();
 await store.loadIds(['animals-campaigns']);
 await syncClock();
 const jobNow=job=>Number.isFinite(job.at)?job.at+serverOffset:job.now;
 const age=Date.now()-(S.campaignConfigAt||0),stale=!S.campaignConfigAt||age>=60000;
 const uncovered=jobs.findIndex(j=>(j.at??j.now)>=(S.campaignConfigAt||0)&&!configCovers(campaignConfig,j,jobNow(j)));
 if(stale||(uncovered>=0&&age>=5000)){const cfg=await getDoc(doc(db,'world','campaigns'));campaignConfig=cfg.exists()?cfg.data():{};S.campaignConfigAt=Date.now();}
 else if(uncovered>=0){
   // A campaign may have started after the cached read: score these jobs after a fresh read instead of dropping them.
   jobs=jobs.slice(0,uncovered);
   if(!campaignKick)campaignKick=setTimeout(()=>{campaignKick=null;if(campaignJobs.length&&S.user&&!S.blocked){S.dirty.add('g');flush().catch(()=>{});}},5000-age);
   if(!jobs.length)return;
 }
 let progress=clone(S.P.g.sub?.campaigns||joinGame(store.parts.values()).sub?.campaigns||{});
 for(const job of jobs){
   const before=clone(job.before),after=clone(job.after);before.sub ||= {};before.sub.campaigns=progress;
   observeGameplay(before,after,job.source,campaignConfig,jobNow(job),job.boxes);
   progress=after.sub.campaigns;
   for(const[k,n]of Object.entries(after.bag?.halloween||{})){const added=n-(job.after.bag?.halloween?.[k]||0);if(added>0){S.P.g.bag.halloween ||= {};S.P.g.bag.halloween[k]=(S.P.g.bag.halloween[k]||0)+added;}}
 }
 S.P.g.sub ||= {};S.P.g.sub.campaigns=progress;
 store.activeIds.add('animals-campaigns');campaignJobs.splice(0,jobs.length);
}
/* Pending merit changes from other players' games (players/{uid}/ledger), applied by the server on any action. */
/* fix128 🦌✂️ โดนตัดคะแนนจากคนจับกวางชั้น 3–4: การ์ดเล็ก ๆ · ปิดเองใน 45 วิ · กดรับทราบหรือ ✕ ก็ได้ (หักแล้วไม่ว่ากดหรือไม่) */function rdCutCard(rc){/* fix130 การ์ดเล็กบรรทัดเดียว */const total=rc.reduce((a,r)=>a+Math.abs(Number(r.merit)||0),0),nd=rc.some(r=>/ไม่มีกวาง/.test(String(r.msg||'')));const box=document.createElement('div');box.className='rdCutCard';box.setAttribute('role','status');box.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9700;display:flex;align-items:center;gap:10px;box-sizing:border-box;width:min(88vw,300px);background:#FFF8F1;border-radius:999px;padding:7px 8px;box-shadow:0 0 0 2px #FFC2D4,0 6px 16px rgba(60,10,40,.22);font-family:Mali,sans-serif';box.innerHTML='<div style="flex:none;width:40px;height:40px;border-radius:50%;background:#FFE3EA;display:grid;place-items:center;font-size:21px">🦌</div><div style="flex:1;min-width:0;line-height:1.25"><b style="display:block;color:#D2475F;font-size:16px">−'+fmt(total)+' คะแนน ✂️</b><small style="display:block;color:#a2546a;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(nd?'×2 เพราะไม่มีกวางในคอก':'มีคนจับกวางได้ แล้วตัดคุณ 🥲')+(rc.length>1?' · '+rc.length+' ครั้ง':'')+'</small></div><button data-ok style="flex:none;border:0;border-radius:99px;padding:6px 12px;font:700 12px Mali,sans-serif;color:#fff;background:linear-gradient(#F0728A,#D2475F);cursor:pointer">โอเค</button>';const rm=()=>box.remove();box.querySelector('[data-ok]').onclick=rm;document.body.appendChild(box);setTimeout(rm,45000);}
/* fix147 🎅 ซานต้าลงโทษ (ศึกเอลฟ์ชิงดาว ปีนไม่ถึง 15%): การ์ดน่ารัก · กด ✕ หรือรับทราบก็ได้ (เซิร์ฟเวอร์หักไปแล้วก่อนโชว์) */function phPenCard(pp){const total=pp.reduce((a,r)=>a+Math.abs(Number(r.merit)||0),0);document.querySelectorAll('.phPenCard').forEach(e=>e.remove());const box=document.createElement('div');box.className='phPenCard';box.setAttribute('role','alertdialog');box.style.cssText='position:fixed;inset:0;z-index:9650;display:grid;place-items:center;padding:16px;background:rgba(8,14,50,.62)';
  box.innerHTML='<div style="position:relative;width:min(100%,20rem);box-sizing:border-box;text-align:center;background:linear-gradient(180deg,#f6fbff,#dff0ff);color:#27456b;border-radius:1.4rem;padding:1.1rem 1rem 1rem;box-shadow:0 0 0 3px #fff,0 0 0 6px #8ccbf5,0 14px 34px rgba(0,0,0,.5);font-family:Mali,sans-serif"><button data-x="1" aria-label="ปิด" style="position:absolute;right:-.5rem;top:-.5rem;width:2rem;height:2rem;border-radius:50%;border:2px solid #fff;background:#ff8fab;color:#fff;font-weight:700;font-size:.95rem;line-height:1;padding:0;cursor:pointer">✕</button><div style="font-size:3.2rem;line-height:1.1">🎅❄️</div><h3 style="margin:.2rem 0 .3rem;font:400 1.25rem Itim,Mali,sans-serif;color:#c0392b">ซานต้าลงโทษ!</h3><p style="font-size:.86rem;line-height:1.7;margin:.2rem 0 .55rem;text-wrap:balance">คุณไม่มีความสามารถที่จะปีนเสา<wbr>ถึง 15% ของรอบนี้<br>ซานต้าจึงขอลงโทษคุณ<wbr>ด้วยการหักแต้มกุศล</p><div style="display:inline-block;font:400 1.5rem Itim,Mali,sans-serif;color:#fff;background:linear-gradient(180deg,#ff7b8f,#d83a55);border-radius:999px;padding:.1rem 1.1rem;box-shadow:0 3px 0 #a12a40">−'+fmt(total)+' แต้ม</div><button data-ok="1" style="display:block;width:100%;margin-top:.8rem;border:0;border-radius:999px;padding:.6rem;font:800 .95rem Mali,sans-serif;color:#fff;background:linear-gradient(180deg,#5cc0ff,#2f86d8);box-shadow:0 3px 0 #1c5fa3;cursor:pointer">รับทราบค่ะ 🥺</button></div>';
  const close=()=>box.remove();box.querySelector('[data-ok]').onclick=close;box.querySelector('[data-x]').onclick=close;document.body.appendChild(box);}
function showLedger(rows){{const pp=rows.filter(r=>r&&r.tw==='phpen');if(pp.length){phPenCard(pp);rows=rows.filter(r=>!pp.includes(r));if(!rows.length){try{setTimeout(()=>window.__s4bell.refresh('quiet'),1500);}catch(e){}return;}}}{const rc=rows.filter(r=>String(r.title||'').startsWith('🦌✂️'));if(rc.length){rdCutCard(rc);rows=rows.filter(r=>!rc.includes(r));if(!rows.length){try{setTimeout(()=>window.__s4bell.refresh('quiet'),1500);}catch(e){}return;}}}/* fix19 🌳 ศึกโคมลอย: โดนปล้น/ตัด = การ์ดค้างจนกว่าจะกดรับทราบ *//* fix36 */try{setTimeout(()=>window.__s4bell.refresh('quiet'),1500);}catch(e){}
  const tw=rows.filter(r=>r.tw==='rob'||r.tw==='cut');if(tw.length){const box=document.createElement('div');box.setAttribute('role','alertdialog');box.style.cssText='position:fixed;inset:0;z-index:9600;display:grid;place-items:center;padding:16px;background:rgba(10,4,20,.6);overflow:auto';
    box.innerHTML='<div style="width:min(100%,22rem);background:#FFFBF5;color:#5a3b2c;border-radius:1.2rem;padding:1rem;box-shadow:0 0 0 3px #FF9DB8,0 0 28px rgba(255,120,160,.6);font-family:Mali,sans-serif">'+tw.map(r=>`<h3 style="margin:0 0 .3rem;font:400 1.2rem Itim,Mali,sans-serif;color:#B02A44">${esc(r.title||'')}</h3><p style="font-size:.8rem;line-height:1.6;margin:.2rem 0">${esc(r.msg||'')}</p>${r.lines?.length?`<ul style="margin:.4rem 0;padding-left:1.1rem;font-size:.85rem;font-weight:700;color:#B02A44">${r.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}${r.payKey?`<button data-pay="${esc(r.payKey)}" style="display:block;width:100%;margin-top:.4rem;border:0;border-radius:999px;padding:.5rem;font:800 .85rem Mali,sans-serif;color:#5a3b2c;background:linear-gradient(180deg,#FFE9A8,#F0BF55);cursor:pointer">💰 ขอชำระเป็นแต้ม (${fmt(r.payMerit||1)} กุศล)</button>`:''}`).join('<hr style="border:0;border-top:1px dashed #F3C9D3;margin:.6rem 0">')+'<button data-ok="1" style="display:block;width:100%;margin-top:.6rem;border:0;border-radius:999px;padding:.55rem;font:800 .9rem Mali,sans-serif;color:#fff;background:linear-gradient(180deg,#E8566E,#B02A44);cursor:pointer">รับทราบ</button></div>';
    box.querySelector('[data-ok]').onclick=()=>box.remove();/* fix35 💰 ขอชำระเป็นแต้ม: ยืนยัน → จ่าย 10 ล้านกุศล ของที่ถูกปล้นรอบนี้กลับเข้ากระเป๋า · ยกเลิก = ยอมถูกปล้น */box.querySelectorAll('[data-pay]').forEach(b=>{b.onclick=()=>{const key=b.dataset.pay,amt=fmt(10000000);const card=box.firstElementChild;card.innerHTML='<h3 style="margin:0 0 .3rem;font:400 1.2rem Itim,Mali,sans-serif;color:#B02A44">💰 ขอชำระเป็นแต้ม</h3><p style="font-size:.9rem;line-height:1.7;margin:.2rem 0">ต้องการชำระ <b>'+amt+' แต้มกุศล</b> เพื่อไม่ให้ถูกปล้นเสบียงรอบนี้หรือไม่?<br><small style="opacity:.8">ยืนยันแล้ว ของทุกอย่างที่ถูกปล้นรอบนี้ตามรายการจะกลับเข้ากระเป๋าเหมือนเดิม · ยกเลิก = ยอมปล่อยให้ถูกปล้น</small></p><button data-yes="1" style="display:block;width:100%;margin-top:.6rem;border:0;border-radius:999px;padding:.55rem;font:800 .9rem Mali,sans-serif;color:#fff;background:linear-gradient(180deg,#53c27a,#2e8b57);cursor:pointer">✅ ยืนยันชำระ '+amt+' กุศล</button><button data-no="1" style="display:block;width:100%;margin-top:.5rem;border:0;border-radius:999px;padding:.5rem;font:800 .85rem Mali,sans-serif;color:#5a3b2c;background:#f3e3d3;cursor:pointer">ยกเลิก (ยอมให้ถูกปล้น)</button>';card.querySelector('[data-no]').onclick=()=>box.remove();const yb=card.querySelector('[data-yes]');yb.onclick=async()=>{if(yb.disabled)return;yb.disabled=true;yb.textContent='⏳ กำลังชำระ…';try{const r=await cloudAction('treewar',{type:'robPay',key});card.innerHTML='<h3 style="margin:0 0 .3rem;font:400 1.2rem Itim,Mali,sans-serif;color:#2e8b57">✅ ชำระแล้ว ของกลับเข้ากระเป๋า</h3><p style="font-size:.85rem;margin:.2rem 0">หักกุศล −'+fmt(r.paid||1)+' · เหลือ '+fmt(r.merit||0)+'</p>'+((r.back||[]).length?'<ul style="margin:.4rem 0;padding-left:1.1rem;font-size:.85rem;font-weight:700;color:#2e8b57">'+r.back.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'')+'<button data-ok2="1" style="display:block;width:100%;margin-top:.6rem;border:0;border-radius:999px;padding:.55rem;font:800 .9rem Mali,sans-serif;color:#fff;background:linear-gradient(180deg,#E8566E,#B02A44);cursor:pointer">รับทราบ</button>';card.querySelector('[data-ok2]').onclick=()=>box.remove();}catch(err){yb.disabled=false;yb.textContent='✅ ยืนยันชำระ '+amt+' กุศล';toast(thaiError(err));}};};});document.body.appendChild(box);rows=rows.filter(r=>!tw.includes(r));if(!rows.length)return;}
const box=document.createElement('div');box.setAttribute('role','status');box.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9999;width:min(92vw,360px);background:#2A2140;color:#fff;border-radius:16px;padding:10px 14px;box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:14px;line-height:1.45;cursor:pointer';
  box.innerHTML='<b style="display:block;color:#FFE9A8;margin-bottom:4px">✨ ปรับกุศลจากกิจกรรม</b>'+rows.map(r=>`<div style="margin-top:4px"><b style="color:${r.merit<0?'#FFB0A8':'#9BF0C8'}">${r.merit>0?'+':''}${fmt(r.merit)}</b> ${esc(r.title||'')}${r.msg?`<br><small style="opacity:.85">${esc(r.msg)}</small>`:''}</div>`).join('')+'<small style="display:block;opacity:.6;margin-top:6px">แตะเพื่อปิด</small>';
  box.onclick=()=>box.remove();document.body.appendChild(box);setTimeout(()=>box.remove(),9000);}
let toastT;
/* fix117nb *//* fix117cap */function nbNoticeShow(nt,uid){if(!nt||!nt.id||!nt.title)return false;const key='nbnt:'+uid;let seen=null;try{seen=localStorage.getItem(key);}catch(e){}if(seen===nt.id)return false;if(Date.now()-(Number(nt.at)||0)>14*864e5)return false;try{localStorage.setItem(key,nt.id);}catch(e){}
  modal(`<h2>${esc(nt.title)}</h2><p>${esc(nt.msg||'')}</p><p class="note">มีจดหมายแจ้งในตู้ไปรษณีย์ด้วยนะคะ</p>`);
  try{getDoc(playerRef()).then(p=>{if(p.exists()&&S.P){S.P.mailCount=p.data().mailCount||0;if('nb' in p.data())S.P.nb=p.data().nb;refreshBar();}}).catch(()=>{});}catch(e){}return true;}
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }
function modal(html, acts = [{ t: 'ตกลง' }]) {
  const c = $('#mcard'); c.innerHTML = html + '<div class="acts"></div>'; const a = c.querySelector('.acts');
  acts.forEach(x => { const b = document.createElement('button'); b.className = 'btn ' + (x.c || ''); b.textContent = x.t; b.onclick = async () => { if (!x.keep) closeModal(); if (x.f) await x.f(); }; a.appendChild(b); });
  $('#modal').classList.add('on');
}
function closeModal() { $('#modal').classList.remove('on'); }
function busy(btn, on, label) { if (!btn) return; btn.disabled = on; if (label) btn.textContent = label; }
function thaiError(e) {
  const c = (e && e.code) || '';
  if (c.includes('email-already-in-use')) return 'ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found') || c.includes('invalid-email')) return 'ชื่อหรือรหัสผ่านไม่ถูกต้อง';
  if (c.includes('weak-password')) return 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว';
  if (c.includes('too-many-requests')) return 'ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่';
  if (c.includes('network') || c.includes('unavailable')) return 'อินเทอร์เน็ตหลุด ตรวจสอบเน็ตแล้วลองใหม่';
  if (c.includes('permission-denied')) return 'ไม่มีสิทธิ์ทำรายการนี้';
  /* fix17e: ข้อความภาษาไทยจากระบบหลังบ้านบอกสาเหตุจริง → แสดงเลย */
  if (e && typeof e.message === 'string' && /[\u0E00-\u0E7F]/.test(e.message)) return e.message;
  return 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง' + (c ? ' (' + c.replace('functions/', '') + ')' : '');
}

// ---------- ล้างแคชเก่าของซีซั่น 2 ----------
async function cleanOldCaches() {
  try { if ('serviceWorker' in navigator) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { }
  try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch (e) { }
  try { let g=null;try{g=sessionStorage.getItem('s4go');}catch(_){}localStorage.clear(); sessionStorage.clear();if(g)try{sessionStorage.setItem('s4go',g);}catch(_){} } catch (e) { }   // ซีซั่น 3 ไม่เก็บอะไรในเครื่อง · fix29: เก็บ s4go (fix28 กลับหน้าเดิมหลังอัปเดต)
}

// ---------- ชื่อผู้เล่น -> บัญชี ----------
async function emailFor(name) {
  const data = new TextEncoder().encode(name.trim().toLowerCase());
  const h = await crypto.subtle.digest('SHA-256', data);
  return 'p' + [...new Uint8Array(h)].slice(0, 20).map(b => b.toString(16).padStart(2, '0')).join('') + '@yainoo.game';
}
function checkName(n) {
  n = n.trim();
  if (n.length < 2) return 'ชื่อสั้นเกินไป (อย่างน้อย 2 ตัว)';
  if (n.length > 10) return 'ชื่อยาวเกินไป (ไม่เกิน 10 ตัว)';
  if (/[<>"'\\/]/.test(n)) return 'ชื่อมีตัวอักษรพิเศษที่ใช้ไม่ได้';
  return '';
}

// ---------- สถานะ ----------
const S = { user: null, admin: false, settings: { open: false }, sessionId: '', P: null, dirty: new Set(), blocked: false, saving: false, timer: null };
const newSession = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function defaultPlayer(name) {
  return { v: SAVE_VERSION, name, approval: 'pending', kusal: 0, coins: 0, bag: {}, mailCount: 0, level: 1, createdAt: serverTimestamp(), lastLogin: serverTimestamp(), session: '', by: '' };
}

// ---------- ระบบเซฟ ----------
// หลัก: เปลี่ยนค่าในเครื่องทันที -> จดว่าช่องไหนเปลี่ยน -> รวบส่งทุก 30 วิ และตอนพับแอป
// ของสำคัญใช้ critical() ส่งทันทีแบบสำเร็จหมดหรือไม่เกิดเลย
// แยกเซฟตามระบบใน players/{uid}/saves ไม่เก็บเกมรวมในเอกสารผู้เล่น
// เล่นได้ทีละ 1 เครื่อง: ทุกการบันทึกแนบรหัสเครื่อง กฎ Firebase ปฏิเสธเครื่องเก่า
const playerRef = () => doc(db, 'players', S.user.uid);
let cloudSaveTimer;
function change(field) {
  if(field === 'g' && S.P?.g)refillAdminInventory(S.P.g,S.admin,CATALOG);
  S.dirty.add(field); showSave('กำลังบันทึกบนคลาวด์…');
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(() => flush().catch(() => {}), 0);
}
function addItem(key, n) { S.P.bag[key] = Math.max(0, (S.P.bag[key] || 0) + n); if (!S.P.bag[key]) delete S.P.bag[key]; change('bag'); }
function sizeOf(o) { return new Blob([JSON.stringify(o)]).size; }
let saveDotT;
function showSave(t, bad) { if(!S.P&&!S.user)return;/* fix37: ยังไม่เข้าเกม ไม่ต้องโชว์ */const d = $('#saveDot');if(!d)return; d.hidden = false; d.textContent = t; d.classList.toggle('bad', !!bad); clearTimeout(saveDotT); /* fix160: ทุกข้อความหายเอง · แตะเพื่อปิดได้ */ d.onclick = () => { d.hidden = true; }; saveDotT = setTimeout(() => d.hidden = true, (!bad && t.includes('✓')) ? 1500 : bad ? 5000 : 2600); }
async function flush() {
  if (!S.user || !S.P || S.blocked || (!S.dirty.size && !campaignJobs.length)) return;
  if (S.saving) { await S.saving; return flush(); }
  if (S.claiming) { await S.claiming.catch(()=>{}); return flush(); }
  // Campaign progress must not be written while a cloud action (which may also write it) is in flight.
  if(cloudPromise&&!cloudFlushing){await cloudPromise.catch(()=>{});return flush();}
  if(S.preparing){await S.preparing;return flush();}
  // fix16: บันทึกของในเกมก่อนเสมอ (ขาย/วาง/ให้อาหารสัตว์ ต้องไม่หายถ้ารีเฟรชเร็ว) แล้วค่อยนับคะแนนแคมเปญเป็นรอบถัดไป
  if (S.dirty.size) {
    const fields = [...S.dirty]; S.dirty.clear();
    const snapshot = {...S.P, g: clone(S.P.g)};
    S.saving = store.save(snapshot, fields);
    try { await S.saving; showSave('บันทึกแล้ว ✓'); }
    catch (e) { fields.forEach(f => S.dirty.add(f)); onSaveError(e); throw e; }
    finally { S.saving = false; if (S.frame && !S.blocked && !S.dirty.size) S.frame.style.pointerEvents = ''; }
  }
  if (campaignJobs.length && !S.blocked && !campaignKick) {
    const before = campaignJobs.length;
    S.preparing=prepareGameplay();try{await S.preparing;}finally{S.preparing=null;}
    if (campaignJobs.length < before) { S.dirty.add('g'); return flush(); }
  }
}
let staleRuns=0;
async function resyncParts(ids,why){/* fix38 🔀 */
  try{showSave('🔄 รวมข้อมูลจากคลาวด์ ('+(ids?ids.join(', '):'ทั้งหมด')+')…');const merged=await store.resync(ids,S.P.g);S.P.g=merged;window.__meritBase=undefined;S.dirty.add('g');
    try{window.__s4logReload('🔀 รวมเซฟ: '+(why||'')+' '+(ids?ids.join(','):'all'));}catch(_){}
    try{if(ids&&ids.some(id=>!/^module-/.test(id))&&typeof sceneApplyLive==='function')sceneApplyLive();}catch(_){}
    showSave('🔄 รวมข้อมูลล่าสุดแล้ว');return true;}
  catch(err){console.warn('fix38 resync',err);showSave(err.message||'รวมข้อมูลไม่สำเร็จ',true);return false;}
}
function onSaveError(e) {
  if (e.code === 'save/stale') { if (++staleRuns > 6) { staleRuns = 0; otherDevice(e); return; } resyncParts(e.ids, 'rev ไม่ตรง').then(ok => { if (ok) setTimeout(() => { flush().catch(() => {}); staleRuns = Math.max(0, staleRuns - 1); }, 300); }); return; }
  if (e.code === 'save/conflict') { otherDevice(e); return; }
  if ((e.code || '').includes('permission-denied')) { showSave('Firebase ไม่อนุญาตให้บันทึก ตรวจ Rules ก่อนเล่นต่อ', true); return; }
  /* fix29: ด่านกันกุศล/กระเป๋าหายฟ้อง = ค่าในเครื่องเพี้ยน → ดึงค่าจริงจากคลาวด์กลับมา แล้วโหลดหน้าใหม่ (ไม่ค้าง ไม่เด้งเตือนซ้ำ) */
  if (e.code === 'save/merit-guard' || e.code === 'save/inv-guard') { try { const live = joinGame(store.parts.values()); if (e.code === 'save/merit-guard') S.P.g.merit = Number(live.merit) || 0; else { S.P.g.bag = live.bag || {}; if (live.sub) for (const id of ['barn','birds','dog','alpaca']) if (live.sub[id] && S.P.g.sub && S.P.g.sub[id]) for (const f of ['stock','food','vault','bag']) if (live.sub[id][f] !== undefined) S.P.g.sub[id][f] = live.sub[id][f]; } window.__meritBase = undefined; window.__gameRead = -1; console.warn('fix29 ซิงก์จากคลาวด์หลังด่านฟ้อง', e.code); showSave('🔄 ซิงก์ข้อมูลล่าสุดแล้ว', false); setTimeout(() => { try { reloadScreen(); } catch (_) {} flush().catch(() => {}); }, 300); } catch (_) { showSave(e.message, true); } return; }
  if ((e.code || '').startsWith('save/')) { showSave(e.message, true); return; }
  showSave('ยังบันทึกไม่ได้ จะลองใหม่อัตโนมัติ', true);
}
/* fix38 📱 รับช่วงเซฟมาเครื่องนี้โดยไม่โหลดหน้า: ตั้ง session เป็นของเรา → ดึงทุกส่วนจากคลาวด์มารวม 3 ทางกับของในเครื่อง → ส่งของค้างจากหน้า 3D → เซฟ */
async function reclaimHere(){
  try{showSave('🔄 กำลังรับช่วงเซฟมาที่เครื่องนี้…');await updateDoc(playerRef(),{session:S.sessionId,by:S.sessionId,lastLogin:serverTimestamp()});
    const merged=await store.resync(null,S.P.g);S.P.g=merged;window.__meritBase=undefined;S.blocked=false;S.dirty.add('g');staleRuns=0;
    try{if(S.frame)S.frame.style.pointerEvents='';}catch(_){}startSaver();try{flushFrames();}catch(_){}await flush();
    try{window.__s4logReload('📱 รับช่วงเซฟมาเครื่องนี้ (เก็บของที่จัดไว้)');}catch(_){}toast('✅ เล่นต่อที่เครื่องนี้ได้แล้ว ของที่จัดไว้ยังอยู่ครบ');
    try{if(typeof sceneApplyLive==='function'&&!sceneApplyLive())reloadScreen('หลังรับช่วงเซฟ');}catch(_){}}
  catch(e){console.warn('fix38 reclaim',e);showSave((e&&e.message)||'รับช่วงเซฟไม่สำเร็จ กำลังโหลดใหม่',true);setTimeout(()=>location.reload(),900);}
}
function otherDevice(err) {
  S.blocked = true; clearInterval(S.timer);
  try{window.__s4logReload('📱 เครื่องอื่น/เซฟชน: '+String((err&&err.message)||'').slice(0,60));}catch(_){}
  /* fix38: ตรวจก่อนว่า session บนคลาวด์เป็นของใคร (เป็นของเราเอง = ชนที่ rev ไม่ใช่เครื่องอื่น → รวมใหม่แล้วเล่นต่อได้เลย) */
  getDoc(playerRef()).then(snap=>{const ses=snap.exists()?snap.data().session:null;if(ses===S.sessionId){S.blocked=false;startSaver();resyncParts(null,'session ตรง rev ไม่ตรง').then(ok=>{if(ok)flush().catch(()=>{});});return;}
    modal('<h2>📱 บัญชีนี้เปิดอยู่ที่เครื่องอื่น</h2><p>เล่นได้ทีละ 1 เครื่อง เครื่องนี้หยุดบันทึกไว้ก่อน เพื่อไม่ให้เซฟทับกันจนของหาย</p><p class="note">กด "เล่นที่เครื่องนี้ต่อ" ระบบจะรับช่วงเซฟมาเครื่องนี้ รวมของล่าสุดจากคลาวด์กับของที่จัดไว้บนเครื่องนี้ให้ (ไม่หาย) · เครื่องอื่นจะหยุดบันทึกแทน</p>',
      [{ t: 'ออกจากระบบ', c: 'gray', f: () => signOut(auth) }, { t: 'เล่นที่เครื่องนี้ต่อ (เก็บของที่จัดไว้)', f: () => reclaimHere() }]);}).catch(()=>{
    modal('<h2>📱 บัญชีนี้เปิดอยู่ที่เครื่องอื่น</h2><p>เล่นได้ทีละ 1 เครื่อง เครื่องนี้หยุดบันทึกไว้ก่อน</p>',[{ t: 'ออกจากระบบ', c: 'gray', f: () => signOut(auth) }, { t: 'เล่นที่เครื่องนี้ต่อ (เก็บของที่จัดไว้)', f: () => reclaimHere() }]);});
}
async function critical(fn, okMsg) {
  // ส่งค่าที่ค้างก่อน แล้วทำรายการสำคัญใน transaction เดียว
  await flush();
  try { const r = await runTransaction(db, fn); if (okMsg) toast(okMsg); return r; }
  catch (e) { if ((e.code || '').includes('permission-denied')) otherDevice(); else if (e.thai) toast(e.thai); else toast(thaiError(e)); throw e; }
}
/* fix38 🛟 ให้หน้าในทุกชั้น (scr-* → farm3d/zone3d …) ส่งของที่ค้างใน s4store มาก่อน แล้วค่อยเซฟ (pagehide ของหน้านอกวิ่งก่อนหน้าใน) */
function flushFrames(root){try{const w=root||(S.frame&&S.frame.contentWindow);if(!w)return;try{if(typeof w.__s4storeFlush==='function')w.__s4storeFlush();}catch(e){}let fr=[];try{fr=[...w.document.querySelectorAll('iframe')];}catch(e){}for(const f of fr){try{if(f.contentWindow)flushFrames(f.contentWindow);}catch(e){}}}catch(e){}}
window.__flushFrames=flushFrames;
function flushNow(){try{flushFrames();}catch(e){}clearTimeout(cloudSaveTimer);return flush().catch(()=>{});}
let saverHooked=false;
function startSaver() {
  clearInterval(S.timer); S.timer = setInterval(() => flush().catch(() => {}), SAVE_EVERY_MS);
  if(saverHooked)return;saverHooked=true;/* fix38: ผูกตัวฟังครั้งเดียว (เรียกซ้ำตอนรับช่วงเซฟได้) */
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNow(); });
  window.addEventListener('pagehide', () => flushNow());
  // fix16: ปิด/รีเฟรชหน้าก่อนบันทึกเสร็จ → เตือนก่อน (กันขายแล้วสัตว์กลับมา / วางแล้วหาย)
  window.addEventListener('beforeunload', e => { try { frameSave(); } catch (_) {} try{flushFrames();}catch(_){} if (S.user && !S.blocked && (S.dirty.size || S.saving || S.claiming || cloudPromise)) { flush().catch(() => {}); e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('online', () => flush().catch(() => {}));
}

// ---------- เข้าเกม ----------
async function loadSettings() {
  try { const s = await getDoc(doc(db, 'settings', 'global')); S.settings = s.exists() ? s.data() : { open: false }; } catch (e) { S.settings = { open: false }; }
  S4_CLOSED = S.settings.s4open !== true;
}
async function enter(user) {
  S.user = user; S.sessionId = newSession();cloudPending.clear();cloudSequences.clear();campaignBoxes=[];
  let stage='ตรวจบัญชีและสิทธิ์แอดมิน';
  try {
    const [adm, snap] = await Promise.all([getDoc(doc(db, 'admins', user.uid)), getDoc(playerRef())]);
    S.admin = !!(adm && adm.exists());
    // ซีซั่น 4 ยังไม่เปิด: ผู้เล่นทั่วไปออกจากระบบทันที (ไม่มีการเขียนข้อมูลใดๆ) · แอดมินเข้าได้ตามปกติ
    if (S4_CLOSED && !S.admin) await loadSettings();
    if (S4_CLOSED && !S.admin && !(S.pendingName && !snap.exists())) { S.user = null; s4Closed = true; await signOut(auth).catch(() => {}); return; }/* fix33s: สมัครใหม่ตอนปิดซีซั่น → สร้างบัญชีรออนุมัติก่อน */
    stage='เปิดข้อมูลบัญชีบนคลาวด์';
    if (!snap.exists()) {
      const name = S.pendingName || 'ผู้เล่น';
      const p = defaultPlayer(name); p.session = S.sessionId; p.by = S.sessionId;
      await setDoc(playerRef(), p); S.P = { ...p, bag: {} };
    } else {
      S.P = snap.data(); S.P.bag = S.P.bag || {};
      await updateDoc(playerRef(), { session: S.sessionId, by: S.sessionId, lastLogin: serverTimestamp() });
    }
    S.pendingName = '';
    if(!S.admin && S.P.approval && S.P.approval !== 'approved'){renderApproval();return;}
    if(S.admin)watchPendingMembers();
    stage='โหลดกระเป๋าและเงินจากคลาวด์';
    store = new SplitSaveStore(db, user.uid, S.sessionId);/* fix35b 📉 */window.__call=(name,data)=>httpsCallable(functions,name)(data).then(r=>r.data);window.__meritLog=(()=>{let last=0;return info=>{const now=Date.now();if(now-last<2500&&!info.blocked)return;last=now;try{httpsCallable(functions,'meritLogCloud')({...info,screen:String(S.screen||'').slice(0,40),session:S.sessionId}).catch(()=>{});}catch(e){}};})();
    S.P = await store.load(S.P,{ids:BASE_PARTS});
    stage='ตรวจความถูกต้องของจำนวนของ';
    if(inventoryIssues(S.P.g).length)await cloudAction('integrity',{type:'repair'});
    stage='ตรวจและเติมกระเป๋าแอดมิน';
    const consolidated = consolidatePending(S.P.g,{"wool": "sub.alpaca.bag.wool", "wool-gold": "sub.alpaca.bag.wool-gold", "ameat": "sub.alpaca.bag.ameat", "ameat-p": "sub.alpaca.bag.ameat-p", "rawwool": "sub.alpaca.bag.rawwool", "rawwool-gold": "sub.alpaca.bag.rawwool-gold", "yarn-white": "sub.alpaca.bag.yarn-white", "yarn-pink": "sub.alpaca.bag.yarn-pink", "yarn-blue": "sub.alpaca.bag.yarn-blue", "scarf-red": "sub.alpaca.bag.scarf-red", "beanie-blue": "sub.alpaca.bag.beanie-blue", "plush-mini": "sub.alpaca.bag.plush-mini", "afood0": "sub.alpaca.bag.afood0", "afood1": "sub.alpaca.bag.afood1", "afood2": "sub.alpaca.bag.afood2"});
    /* fix36 🎁 ของที่พักไว้ใน pend เพราะตอนกดรับเกมยังไม่รู้จัก (เช่น รถขุดเจาะ) → แคตตาล็อกรุ่นนี้รู้จักแล้ว ย้ายเข้ากระเป๋า */const redeemed=(()=>{try{const P=S.P.g.pend||{};const map={};for(const k of Object.keys(P)){const c=CAT[k];if(c&&c.p&&!c.p.startsWith('pend.'))map[k]=(c.p.startsWith('sub.')?'':'bag.')+c.p;}const names=Object.keys(map).map(k=>CAT[k].n+' ×'+P[k]);if(!names.length)return false;const ok=consolidatePending(S.P.g,map);if(ok)setTimeout(()=>{try{toast('🎁 ของที่รอไว้เข้ากระเป๋าแล้ว: '+names.join(', ').slice(0,120));}catch(e){}},4500);return ok;}catch(e){console.warn('pend',e&&e.message);return false;}})();
    let retired=false;for(const k of ['w1','w2','w3','w4','w5','w6'])if(k in (S.P.g.bag?.gfood||{})){delete S.P.g.bag.gfood[k];retired=true;}
    const refilled = refillAdminInventory(S.P.g,S.admin,CATALOG);
    if(consolidated || refilled || retired || redeemed){stage='บันทึกกระเป๋าแอดมินบนคลาวด์';await store.save(S.P,['g']);}
    campaignJobs=[];stopSceneSubscriptions();
    stage='เปิดหน้าโหลดสวน';
    startSaver();await loadSettings();if(!S.admin&&!S.settings.open){renderClosed();return;}
    stage='ตรวจกุศลที่รอปรับจากเกมอื่น';{const _l=await cloudAction('ledger',{type:'status'}).catch(()=>null);/* fix130 🦌 แจ้งยอดหักระบบกวางตอนเข้าเกม (สั้น ๆ) */setTimeout(()=>rdLossToast(_l),2500);if(!window.__rdTick)window.__rdTick=setInterval(()=>{if(document.hidden||!S.user)return;cloudAction('ledger',{type:'status'}).then(rdLossToast).catch(()=>{});},30*60000);}
    /* S4 3.2: ทุกคน (ยกเว้นแอดมิน) ต้องสุ่มตัวละครครั้งเดียวก่อนเข้าสวน · ผลออกจากเซิร์ฟเวอร์และบันทึกก่อนเล่นอนิเมชัน */stage='สุ่มตัวละคร';if(!S.admin){const c0=S.P.g?.sub?.char;if(!c0||!c0.tribe)await s4RollScreen();}
    renderGame('loading');
    /* fix36 🔔 */setTimeout(()=>{try{window.__s4bell.refresh(true);}catch(e){}},2500);setInterval(()=>{try{window.__s4bell.refresh();}catch(e){}},5*60000);
    // fix15 ข่าวลือ: ฟังเอกสารของตัวเองเอกสารเดียว (แอดมินไม่รับข่าวลือ)
    watchRumors();watchAlerts();watchGameOpen();
  } catch (e) {
    clearInterval(S.timer);
    const message=e?.message||'ไม่พบรายละเอียด',code=e?.code||'ไม่ระบุรหัส';
    $('#app').innerHTML = `<div class="boot"><div style="text-align:center;padding:1rem;max-width:90vw"><h3>ยังเปิดสวนไม่ได้</h3><p>${esc(thaiError(e))}</p><p style="font-size:13px;overflow-wrap:anywhere">ติดขั้นตอน: ${esc(stage)}<br>รหัส: ${esc(code)}<br>${esc(message)}</p><p style="font-size:12px">ถ่ายภาพหน้านี้เพื่อให้ตรวจสาเหตุได้</p><button class="btn" onclick="location.reload()">ลองใหม่</button></div></div>`;
  }
}

// ---------- หน้าล็อกอิน ซีซั่น 5 (วิดีโอคริสต์มาส + วาดวงกลมเปิดกรอบ) · ช่วงรอเปิดซีซั่น 5: ผู้เล่นเข้าไม่ได้ แอดมินเท่านั้น ----------
let S4_CLOSED = true;/* S4: แอดมินกดเปิดในศูนย์แอดมิน (settings/global.s4open) */   // เปิดซีซั่น 5 แล้ว เปลี่ยนเป็น false
const S4_CLOSED_MSG = 'ซีซั่น 6 เร็ว ๆ นี้น๊า อย่ามาส่องบ่อย';
const HOF = { /* s6: ผู้ชนะซีซั่น 5 (ยัยหนูส่งมา 28 ธ.ค.) · ช่องที่ 3 = เลเวลจิ๊กซอว์ */5: { d: '4 – 28 ธ.ค. 2569', r: [['ไหม', '2,618,086.29377', 130], ['มิลิน', '2,465,121.98966', 130], ['เอมมี', '1,361,580.82237', 130]] }, 4: { d: '9 – 28 พ.ย. 2569', r: [['มิลิน', '1,547,166,854,725'], ['ไหม', '1,352,499,652,490'], ['เอมมี', '718,275,434,809']] },/* ซีซั่น 4: 3 อันดับแรก (ยัยหนูส่งมา 30 พ.ย.) */ 3: { d: '9 – 30 ต.ค. 2569', r: [['Orn', '17,574,185,545'], ['Milin', '14,281,819,499'], ['Porpla', '13,564,468,060']] },
  2: { d: '4 ก.ย. – 2 ต.ค. 2569', r: [['Porpla', '7,850,112'], ['Kongkwan', '7,496,899'], ['Earn', '6,838,263']] },
  1: { d: '7 – 26 ส.ค. 2569', r: [['Earn', '369,245'], ['Porpla', '359,478'], ['Kongkwan', '341,483']] } };
let waterOn = false, s4Closed = false;
function renderLogin() {
  /* ซีซัน 5: วิดีโอคริสต์มาสเต็มจอ · ไม่มีปุ่มเข้าสวน — วาดนิ้วเป็นวงกลม (หรือแตะรัว 5 ครั้ง) ที่ท้องฟ้าขวาบน กรอบล็อกอินจึงปรากฏ */
  $('#app').innerHTML = `<div class="s5l s6l" id="s4l">
    <img class="s5l-pic" src="images/s6-login-poster.webp" alt="ในสวนของยัยหนู ซีซั่น 6">
    <video class="s5l-pic s5l-vid" id="s4vid" src="images/s6-login-loop.mp4" poster="images/s6-login-poster.webp" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>
    <canvas class="s5l-fx" id="s4fx"></canvas><div class="s5l-vign"></div>
    <button class="s5l-hof" id="hofBtn" aria-label="หอเกียรติยศ">🏆</button>
    <div class="s5l-zone" id="lstart"></div><div class="s5l-flash" id="s5flash"></div>
    <div class="s5l-tro" id="s4tro" role="dialog" aria-label="หอเกียรติยศ"><h3>🏆 หอเกียรติยศ</h3>
      <div class="s5l-seg" id="s4seg"><button data-s="5">ซีซั่น 5</button><button data-s="4">ซีซั่น 4</button><button data-s="3">ซีซั่น 3</button><button data-s="2">ซีซั่น 2</button><button data-s="1">ซีซั่น 1</button></div>
      <div class="s5l-dates" id="hofD"></div><div class="s5l-rows" id="pod"></div></div>
    <div class="s5l-msg" id="s4msg"></div>
    <main class="s5l-card" id="lcard"><button class="s5l-close" id="lclose" aria-label="ปิด">✕</button><div class="s5l-ribbon">🌸 ยินดีต้อนรับ 🎈</div>
      <label class="s5l-lab" for="ln">ชื่อในเกม</label><div class="s5l-field"><span>🌱</span><input id="ln" placeholder="ชื่อในเกม" autocomplete="username" maxlength="10"></div>
      <label class="s5l-lab" for="lp">รหัสผ่าน</label><div class="s5l-field"><span>🔑</span><input id="lp" type="password" placeholder="รหัสผ่าน" autocomplete="current-password"></div>
      <div id="lp2w" hidden><label class="s5l-lab" for="lp2">ยืนยันรหัสผ่าน</label><div class="s5l-field"><span>🔁</span><input id="lp2" type="password" placeholder="ยืนยันรหัส" autocomplete="new-password"></div></div>
      <div class="s5l-err" id="lerr"></div>
      <button class="s5l-go" id="lgo">🍑 เข้าสวนเลย</button><button class="s5l-go s5l-reg" id="lreg">✨ สมัครสมาชิกใหม่</button><p class="s5l-foot" id="lfoot">ลืมรหัสผ่าน? ทักแอดมินได้เลยจ้า</p></main>
  </div>`;
  const card = $('#lcard'), go = $('#lgo'), start = $('#lstart'), msgEl = $('#s4msg'), tro = $('#s4tro'); let hofOn = false;
  let msgT = 0;
  const showMsg = () => { msgEl.textContent = S4_CLOSED_MSG; msgEl.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => msgEl.classList.remove('on'), 3200); };
  const FX = s4LoginFx();
  const openCard = (x, y) => { if (card.classList.contains('open')) return; tro.classList.remove('on'); hofOn = false; const r = card.getBoundingClientRect(); FX.light(x ?? r.left + r.width / 2, y ?? r.top + r.height / 2); card.classList.add('open'); start.classList.add('hide'); };
  /* ท่าเปิด: วาดวงกลม (กวาดมุมรอบจุดกึ่งกลางเส้น ≥ ~300°) หรือแตะรัว 5 ครั้งใน 2.5 วิ · ช่วงปิดซีซั่น = ขึ้นข้อความ (แอดมิน: กดค้าง 3 วิ) */
  const isCircle = p => { if (p.length < 10) return false; let cx = 0, cy = 0; for (const q of p) { cx += q[0]; cy += q[1]; } cx /= p.length; cy /= p.length; let rs = 0; for (const q of p) rs += Math.hypot(q[0] - cx, q[1] - cy); if (rs / p.length < 16) return false; let sw = 0, pa = Math.atan2(p[0][1] - cy, p[0][0] - cx); for (let i = 1; i < p.length; i++) { const a = Math.atan2(p[i][1] - cy, p[i][0] - cx); let d = a - pa; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; sw += d; pa = a; } return Math.abs(sw) >= 5.2; };
  const trigger = (x, y) => openCard(x, y);/* s6: วาดวงกลม/แตะ 3 ครั้ง เปิดกรอบล็อกอินได้เสมอ เหมือนซีซั่น 5 */
  let path = null, holdT = 0; const TAPS = [];
  start.addEventListener('pointerdown', e => { path = [[e.clientX, e.clientY]]; try { start.setPointerCapture(e.pointerId); } catch (_) {} clearTimeout(holdT); if (S4_CLOSED) holdT = setTimeout(() => { path = null; openCard(e.clientX, e.clientY); }, 3000); });
  start.addEventListener('pointermove', e => { if (!path) return; const l = path[path.length - 1]; if (Math.hypot(e.clientX - l[0], e.clientY - l[1]) < 4) return; if (path.length > 6) clearTimeout(holdT); path.push([e.clientX, e.clientY]); FX.trail(e.clientX, e.clientY); if (path.length > 400) path.shift();
    if (isCircle(path)) { let cx = 0, cy = 0; for (const q of path) { cx += q[0]; cy += q[1]; } cx /= path.length; cy /= path.length; path = null; clearTimeout(holdT); trigger(cx, cy); } });
  const endP = () => { clearTimeout(holdT); if (path && path.length < 4) { const n = performance.now(), q = path[path.length - 1]; TAPS.push(n); while (TAPS.length && n - TAPS[0] > 2500) TAPS.shift(); if (TAPS.length >= 3) { TAPS.length = 0; trigger(q[0], q[1]); } } path = null; };
  start.addEventListener('pointerup', endP); start.addEventListener('pointercancel', endP); start.addEventListener('contextmenu', e => e.preventDefault());
  $('#lclose').onclick = () => { card.classList.remove('open'); start.classList.remove('hide'); };
  // หอเกียรติยศ
  const showHof = n => { const x = HOF[n], M = ['🥇', '🥈', '🥉']; $('#hofD').textContent = x.d;
    $('#pod').innerHTML = x.r && x.r.length ? x.r.map((r, i) => `<div class="s5l-row r${i + 1}"><span class="md">${M[i]}</span><b>${esc(r[0])}</b>${r[2] ? `<i class="s6l-jg">🧩 Lv.${r[2] | 0}</i>` : ''}<small>${esc(r[1])}</small></div>`).join('') : '<div class="s5l-wait">⏳ รอสรุปผลตอนปิดซีซั่น</div>';
    document.querySelectorAll('#s4seg button').forEach(b => b.classList.toggle('on', b.dataset.s == n)); };
  $('#hofBtn').onclick = e => { e.stopPropagation(); hofOn = !tro.classList.contains('on'); if (hofOn) { card.classList.remove('open'); start.classList.remove('hide'); } tro.classList.toggle('on', hofOn); if (hofOn) showHof(5); };
  document.querySelectorAll('#s4seg button').forEach(b => b.onclick = () => showHof(b.dataset.s));
  $('#s4l').addEventListener('pointerdown', e => { if (hofOn && !e.target.closest('#s4tro,#hofBtn')) { tro.classList.remove('on'); hofOn = false; } });
  const doGo = async () => {
    const name = $('#ln').value.trim(), pw = $('#lp').value, err = $('#lerr');
    const bad = checkName(name); if (bad) { err.textContent = '🐷 ' + bad; return; }
    if (pw.length < 6) { err.textContent = '🐷 รหัสผ่านต้องมีอย่างน้อย 6 ตัวนะ'; return; }
    err.textContent = ''; busy(go, true, 'กำลังเข้าสวน…');
    try { const email = await emailFor(name); await signInWithEmailAndPassword(auth, email, pw); }
    catch (e) { err.textContent = '🐷 ' + thaiError(e); busy(go, false, '🍑 เข้าสวนเลย'); }
  };
  go.onclick = doGo;
  /* สมัครสมาชิกใหม่ (กดปุ่มครั้งแรก = เปิดช่องยืนยันรหัส · ครั้งที่สอง = สมัคร) */
  const reg = $('#lreg'); let regMode = false;
  const setMode = m => { regMode = m; $('#lp2w').hidden = !m; go.hidden = m; reg.textContent = m ? '✨ สมัครเลย' : '✨ สมัครสมาชิกใหม่'; $('#lfoot').innerHTML = m ? 'มีบัญชีแล้ว? <a href="#" id="lback">กลับไปเข้าสวน</a>' : 'ลืมรหัสผ่าน? ทักแอดมินได้เลยจ้า'; card.querySelector('.s5l-ribbon').textContent = m ? '✨ สมัครสมาชิก' : '🎄 ยินดีต้อนรับ 🎁'; $('#lerr').textContent = ''; const b = $('#lback'); if (b) b.onclick = e => { e.preventDefault(); setMode(false); }; };
  const doReg = async () => {
    const name = $('#ln').value.trim(), pw = $('#lp').value, pw2 = $('#lp2').value, err = $('#lerr');
    const bad = checkName(name); if (bad) { err.textContent = '🐷 ' + bad; return; }
    if (pw.length < 6) { err.textContent = '🐷 รหัสผ่านต้องมีอย่างน้อย 6 ตัวนะ'; return; }
    if (pw !== pw2) { err.textContent = '🐷 รหัสผ่านสองช่องไม่ตรงกัน'; return; }
    err.textContent = ''; busy(reg, true, 'กำลังสมัคร…');
    try { const email = await emailFor(name); S.pendingName = name; await createUserWithEmailAndPassword(auth, email, pw); }
    catch (e) { S.pendingName = ''; err.textContent = '🐷 ' + thaiError(e); busy(reg, false, '✨ สมัครเลย'); }
  };
  reg.onclick = () => { if (!regMode) { setMode(true); $('#lp2').focus(); } else doReg(); };
  card.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { if (regMode) doReg(); else doGo(); } }));
  if (s4Closed) { s4Closed = false; setTimeout(showMsg, 400); }
}
// เอฟเฟกต์หน้าล็อกอิน ซีซัน 5: หิมะเบา ๆ · ประกายตามนิ้ว · แสงวาบ+ประกายตอนกรอบปรากฏ · ออกจากหน้านี้แล้วหยุดเอง · เครื่องประหยัดข้อมูล/ลดการเคลื่อนไหว = ไม่เล่นวิดีโอ
function s4LoginFx() {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SAVE = navigator.connection && navigator.connection.saveData;
  const v = $('#s4vid');
  if (SAVE || RM) v.remove(); else { v.addEventListener('playing', () => v.classList.add('on'), { once: true }); const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  const vis = () => { if (!v.isConnected) { document.removeEventListener('visibilitychange', vis); return; } if (document.hidden) v.pause(); else v.play().catch(() => {}); };
  if (v.isConnected) document.addEventListener('visibilitychange', vis);
  const cv = $('#s4fx'), g = cv.getContext('2d'); let W = 0, H = 0, D = 1, SN = [];
  const size = () => { if (!cv.isConnected) { removeEventListener('resize', size); return; } D = Math.min(devicePixelRatio || 1, 1.75); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); SN = Array.from({ length: W < 500 ? 30 : 46 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2, s: 18 + Math.random() * 40, p: Math.random() * 6 })); };
  size(); addEventListener('resize', size);
  const TR = [], SP = []; let last = performance.now();
  const frame = now => { if (!cv.isConnected) return; requestAnimationFrame(frame); if (document.hidden) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; const rc = cv.getBoundingClientRect(); g.clearRect(0, 0, W, H);
    for (let i = TR.length - 1; i >= 0; i--) { const q = TR[i]; q.life -= dt * 1.8; if (q.life <= 0) { TR.splice(i, 1); continue; } g.fillStyle = 'rgba(255,226,140,' + q.life + ')'; g.beginPath(); g.arc(q.x - rc.left, q.y - rc.top, 2 + 4 * q.life, 0, 6.3); g.fill(); }
    for (let i = SP.length - 1; i >= 0; i--) { const q = SP[i]; q.life -= dt * q.k; if (q.life <= 0) { SP.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 1.8; q.vy = q.vy * (1 - dt * 1.8) - 8 * dt; const X = q.x - rc.left, Y = q.y - rc.top, R2 = q.r * (.6 + q.life); g.fillStyle = 'rgba(255,240,190,' + (q.life * .35) + ')'; g.beginPath(); g.arc(X, Y, R2 * 2.4, 0, 6.3); g.fill(); g.fillStyle = 'rgba(255,255,255,' + q.life + ')'; g.beginPath(); g.arc(X, Y, R2 * .7, 0, 6.3); g.fill(); }
    if (!RM) { g.fillStyle = 'rgba(255,255,255,.85)'; for (const p of SN) { p.y += p.s * dt; p.x += Math.sin(now / 900 + p.p) * 12 * dt; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); } } };
  requestAnimationFrame(frame);
  return { trail(x, y) { if (TR.length < 160) TR.push({ x, y, life: 1 }); },
    light(x, y) { const f = $('#s5flash'), st = $('#s4l'); if (f && st) { const r = st.getBoundingClientRect(); f.style.left = (x - r.left) + 'px'; f.style.top = (y - r.top) + 'px'; f.classList.remove('lit'); void f.offsetWidth; f.classList.add('lit'); } for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, s = 90 + Math.random() * 300; SP.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 1, k: .5 + Math.random() * .7, r: 1.5 + Math.random() * 3 }); } } };
}
function startWater() {
  // น้ำกระเซ็น + ประกายน้ำ เป็นภาพเคลื่อนไหวในเครื่องล้วน ไม่แตะฐานข้อมูล
  if (waterOn || matchMedia('(prefers-reduced-motion: reduce)').matches) return; waterOn = true;
  const c = $('#water'); if (!c) { waterOn = false; return; } const x = c.getContext('2d');
  let W, H, drops = [], rings = [], glints = [];
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 26; i++) glints.push({ x: rnd(0, 1), y: rnd(.55, 1), p: rnd(0, 6.28), s: rnd(.6, 2.2) });
  let last = 0, acc = 0;
  const tick = t => {
    if (!document.getElementById('water')) { waterOn = false; return; }
    const dt = Math.min((t - last) / 16.7, 3); last = t; acc += dt;
    if (acc > 9) { acc = 0; const sx = rnd(0, W), sy = rnd(H * .62, H * .97); for (let i = 0; i < (rnd(6, 12) | 0); i++) drops.push({ x: sx, y: sy, vx: rnd(-1.4, 1.4), vy: rnd(-5.5, -2.5), r: rnd(1.5, 4), life: 1 }); rings.push({ x: sx, y: sy + 4, r: 2, a: .7 }); }
    x.clearRect(0, 0, W, H);
    for (const g of glints) { g.p += .05 * dt; const a = Math.max(0, Math.sin(g.p)) * .85; if (a < .05) continue; const gx = g.x * W, gy = g.y * H, s = g.s * 2.2;
      x.fillStyle = 'rgba(255,255,255,' + a + ')'; x.beginPath(); x.moveTo(gx, gy - s * 2); x.lineTo(gx + s * .5, gy); x.lineTo(gx, gy + s * 2); x.lineTo(gx - s * .5, gy); x.fill();
      x.beginPath(); x.moveTo(gx - s * 2, gy); x.lineTo(gx, gy + s * .5); x.lineTo(gx + s * 2, gy); x.lineTo(gx, gy - s * .5); x.fill(); }
    rings = rings.filter(r => r.a > .02); for (const r of rings) { r.r += .9 * dt; r.a *= Math.pow(.95, dt); x.strokeStyle = 'rgba(255,255,255,' + r.a + ')'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(r.x, r.y, r.r * 1.8, r.r * .55, 0, 0, 6.283); x.stroke(); }
    drops = drops.filter(d => d.life > 0 && d.y < H + 10);
    for (const d of drops) { d.vy += .18 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= .012 * dt; x.fillStyle = 'rgba(235,250,255,' + (d.life * .9) + ')'; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.283); x.fill(); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(t => { last = t; tick(t); });
}

// ---------- เกมปิดอยู่ ----------
let approvalStop=null,pendingStop=null,pendingCount=0;
function renderApproval(){
 clearInterval(S.timer);S.frame=null;stopSceneSubscriptions();approvalStop?.();
 const rejected=S.P.approval==='rejected';
 $('#app').innerHTML=`<div class="home"><div class="soon"><h2>${rejected?'คำขอสมัครยังไม่ได้รับอนุมัติ':'📋 สมัครสำเร็จ รอยัยหนูอนุมัติ'}</h2><p>ชื่อ ${esc(S.P.name)} · กระเป๋าและเงินเริ่มต้นเป็นศูนย์</p><p>เมื่ออนุมัติแล้ว ระบบจะเปิดสวนให้เมื่อเกมเปิด ไม่ต้องสมัครใหม่</p><button class="btn" id="approvalRetry">ตรวจสถานะอีกครั้ง</button> <button class="btn gray" id="approvalOut">ออกจากระบบ</button></div></div>`;
 $('#approvalRetry').onclick=()=>enter(S.user);$('#approvalOut').onclick=()=>{approvalStop?.();approvalStop=null;signOut(auth);};
 approvalStop=onSnapshot(playerRef(),snap=>{if(snap.exists()&&snap.data().approval==='approved'){approvalStop?.();approvalStop=null;enter(S.user);} });
}
function watchPendingMembers(){pendingStop?.();pendingStop=onSnapshot(query(collection(db,'players'),where('approval','==','pending'),limit(200)),snap=>{pendingCount=snap.size;const b=document.querySelector('[data-t="approvals"]');if(b)b.textContent='📋 สมาชิกใหม่ ('+pendingCount+')';if(A.tab==='send'&&A.sendLoaded&&document.querySelector('#gT')){A.captureSend?.();A.players=null;A.sendLoaded=false;tabSend();}});}
async function tabApprovals(){
 const B=$('#aBody');B.innerHTML='<div class="box">กำลังอ่านคำขอสมัคร…</div>';
 try{const ps=await loadPlayers(true);B.innerHTML=`<div class="box"><h3>📋 รออนุมัติ (${ps.filter(p=>p.approval==='pending').length})</h3>${ps.filter(p=>p.approval==='pending').map(p=>`<div class="row"><div style="flex:1"><b>${esc(p.name)}</b><small style="display:block">สมัคร ${p.createdAt?.toDate?.().toLocaleString('th-TH')||'-'}</small></div><button class="btn sm" data-approve="${p.uid}">อนุมัติ</button><button class="btn sm gray" data-reject="${p.uid}">ไม่อนุมัติ</button></div>`).join('')||'<p>ไม่มีคำขอรออยู่</p>'}</div><div class="box"><h3>ประวัติการอนุมัติ</h3>${ps.filter(p=>p.approval&&p.approval!=='pending').map(p=>`<p>${esc(p.name)} · ${p.approval==='approved'?'อนุมัติแล้ว':'ไม่อนุมัติ'} · ${p.approvedAt?.toDate?.().toLocaleString('th-TH')||'-'}</p>`).join('')||'<p>ยังไม่มีรายการ</p>'}</div>`;
 const decide=async(uid,status)=>{try{await updateDoc(doc(db,'players',uid),{approval:status,approvedAt:serverTimestamp(),approvedBy:S.user.uid});A.players=null;A.sendLoaded=false;if(status==='rejected'){A.sel.delete(uid);if(A.packs)delete A.packs[uid];}toast(status==='approved'?'อนุมัติแล้ว สมาชิกเข้าเล่นได้เมื่อเกมเปิด':'บันทึกไม่อนุมัติแล้ว');tabApprovals();}catch(e){toast(thaiError(e));}};
 B.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>decide(b.dataset.approve,'approved'));B.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>decide(b.dataset.reject,'rejected'));
 }catch(e){B.textContent=thaiError(e);}
}
/* S4 ข้อ 158: แอดมินกดปิดเกม → ผู้เล่นทุกคนที่อยู่ในเกมเห็นหน้าแจ้งเตือนทันที (ฟัง settings/global สด) · เปิดใหม่แล้วโหลดเกมให้เอง */
let gameOpenStop=null,emergencyShown=false;
function watchGameOpen(){if(S.admin)return;gameOpenStop?.();gameOpenStop=onSnapshot(doc(db,'settings','global'),snap=>{const open=snap.exists()?!!snap.data().open:false;if(!open&&!emergencyShown)showEmergency();else if(open&&emergencyShown)location.reload();},()=>{});}
function showEmergency(){emergencyShown=true;try{frameSave(true);}catch(e){}try{if(S.frame)blankScene();}catch(e){}
  let o=document.getElementById('s4emerg');if(!o){o=document.createElement('div');o.id='s4emerg';document.body.appendChild(o);}
  o.innerHTML=`<style>#s4emerg{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 30%,#3a2a5e,#1b1433 70%);font-family:Mali,sans-serif;color:#fff;text-align:center;padding:24px}
  #s4emerg .card{position:relative;z-index:2;max-width:360px;width:100%;background:rgba(255,248,236,.96);color:#5a3e2b;border-radius:28px;padding:22px 20px 24px;box-shadow:0 20px 60px rgba(0,0,0,.45);border:4px solid #fff}
  #s4emerg img{width:150px;height:150px;object-fit:contain;display:block;margin:0 auto 8px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.25))}
  #s4emerg h2{margin:.2rem 0 .6rem;font-size:1.25rem;color:#c0392b}#s4emerg p{margin:.35rem 0;font-size:1rem;line-height:1.55}#s4emerg small{display:block;margin-top:.9rem;color:#9a7a68;font-size:.8rem}
  #s4emerg .lan{position:absolute;width:26px;height:34px;border-radius:8px 8px 10px 10px;background:linear-gradient(#ffd27a,#ff9a3c);opacity:.85;animation:s4lan 7s linear infinite;box-shadow:0 0 18px #ffb347}@keyframes s4lan{from{transform:translateY(110vh)}to{transform:translateY(-20vh)}}</style>
  ${[12,28,55,72,88].map((x,i)=>`<i class="lan" style="left:${x}%;animation-delay:${-i*1.6}s"></i>`).join('')}
  <div class="card"><img src="${IMG('honey-face-oops.webp')}" alt=""><h2>⛔ ปิดเกมชั่วคราว</h2><p>ยัยหนู สั่งปิดเกมฉุกเฉิน<br>รบกวนออกจากหน้านี้ตอนนี้ด้วยค่ะ</p><p>หากเกมกลับมาปกติแล้ว<br>ยัยหนู จะแจ้งในกลุ่มแชตค่ะ</p><small>หน้านี้จะเปิดเกมให้เองเมื่อยัยหนูเปิดเกมอีกครั้ง</small></div>`;}
/* S4 3.2 หน้าสุ่มตัวละคร: ลูกเต๋าหมุน → เผยตัวละคร → ชุดเริ่มต้นเข้าตู้ · กดซ้ำ/รีเฟรชได้ผลเดิม (เซิร์ฟเวอร์จำไว้) */
const S4TRIBE={pink:['💗','ชมพู','#f06ba8','punk'],mint:['💚','หัวเขียว','#5cc9a0','m01'],red:['❤️','หัวแดง','#e0554f','r01'],bob:['🖤','ผมบ็อบดำ','#5d5d7a','b01']};
function s4RollScreen(){return new Promise(resolve=>{
  /* หน้าสุ่มตัวละคร (3.2) แบบเวที 3D: โมเดลจริง 4 ตัวในกรอบ roll3d · ชื่อ/ปุ่มอยู่หน้าแม่ · ผลออกจากเซิร์ฟเวอร์ก่อนแล้วค่อยให้ไฟหยุด */
  const app=$('#app');app.innerHTML=`<div id="s4roll" style="position:fixed;inset:0;background:#140a1f;overflow:hidden">
   <style>#s4roll iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#140a1f}#s4roll .top{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 14px);text-align:center;color:#fff;pointer-events:none;text-shadow:0 2px 8px rgba(0,0,0,.6)}#s4roll .top h2{margin:0;font-size:1.35rem;letter-spacing:.02em}#s4roll .top p{margin:.25rem 14px 0;font-size:.78rem;opacity:.85}
   #s4roll .bot{position:absolute;left:0;right:0;bottom:0;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 16px);background:linear-gradient(transparent,rgba(20,10,31,.92) 40%);text-align:center}
   #s4roll .plate{display:none;margin:0 auto 12px;width:min(88vw,360px);background:linear-gradient(#fff6d6,#f3c86a);border:3px solid #fff;border-radius:20px;padding:10px 14px;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 30px rgba(255,210,122,.5);animation:s4plate .5s cubic-bezier(.2,1.4,.4,1)}@keyframes s4plate{from{transform:translateY(30px) scale(.7);opacity:0}to{transform:none;opacity:1}}#s4roll .plate b{display:block;font-size:1.25rem;color:#5a2a3c}#s4roll .plate small{color:#7a4a5c;font-size:.78rem}
   #s4roll .btn{width:min(88vw,360px);font-size:1.1rem;padding:14px;border-radius:18px;border:0;background:linear-gradient(#fff3c4,#e8b64c);color:#4a2333;font-weight:800;box-shadow:0 5px 0 #b9852a,0 10px 24px rgba(0,0,0,.4)}#s4roll .btn:disabled{opacity:.6}#s4roll .btn:active{transform:translateY(3px);box-shadow:0 2px 0 #b9852a}
   #s4roll .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:.9rem;background:#140a1f;transition:opacity .4s}#s4roll .ld.off{opacity:0;pointer-events:none}</style>
   <iframe src="roll3d/index.html?h=e2c7eeb5" allow="autoplay" title="เวที"></iframe><div class="ld" id="s4rollLd">✨ กำลังเตรียมเวที…</div>
   <div class="top"><h2>🎲 สุ่มตัวละครของคุณ</h2><p>ทุกคนสุ่มได้ครั้งเดียว · ตัวละครที่ได้จะอยู่กับคุณไปตลอด (เปลี่ยนได้ด้วยบัตรศัลยกรรมเท่านั้น)</p></div>
   <div class="bot"><div class="plate" id="s4res"></div><button class="btn" id="s4rollBtn" disabled>กำลังโหลด…</button></div></div>`;
  const btn=$('#s4rollBtn'),ifr=app.querySelector('#s4roll iframe'),ld=$('#s4rollLd');let ready=false,done=false,tribe=null;
  const stageOk=()=>{if(ready)return;ready=true;ld.classList.add('off');btn.disabled=false;btn.textContent='🎲 ทอยลูกเต๋า';};
  const showResult=()=>{if(done||!tribe)return;done=true;const T=S4TRIBE[tribe];const r=$('#s4res');r.style.display='block';r.innerHTML=`<b>${T[0]} ตัวละคร${T[1]}</b><small>ได้ชุดเริ่มต้นเข้าตู้เสื้อผ้าแล้ว · ไปแต่งตัวได้ที่ตู้ในห้องนอน</small>`;btn.disabled=false;btn.textContent='🌾 เข้าสวนเลย';btn.onclick=()=>{removeEventListener('message',onMsg);resolve(tribe);};};
  const onMsg=e=>{const m=e.data&&e.data.s4roll;if(!m)return;if(m.t==='ready')stageOk();else if(m.t==='fail')stageOk();else if(m.t==='done')showResult();};
  addEventListener('message',onMsg);setTimeout(stageOk,12000);/* เวทีโหลดช้า/ไม่ได้ ก็ยังสุ่มได้ */
  const send=m=>{try{ifr.contentWindow.postMessage({s4roll:m},'*');}catch(e){}};
  btn.onclick=async()=>{btn.disabled=true;btn.textContent='กำลังสุ่ม…';send({t:'spin'});const t0=Date.now();
   let out=null;try{out=await cloudAction('char',{type:'roll'});}catch(e){btn.disabled=false;btn.textContent='ลองอีกครั้ง';toast(thaiError(e));return;}
   const v=out&&out.view;tribe=v&&v.tribe;if(!tribe){btn.disabled=false;btn.textContent='ลองอีกครั้ง';toast('สุ่มไม่สำเร็จ ลองใหม่');return;}
   setTimeout(()=>{send({t:'stop',tribe});setTimeout(showResult,6500);/* ถ้าเวทีไม่ตอบ ก็โชว์ผลเอง */},Math.max(0,1800-(Date.now()-t0)));};
});}
function renderClosed() {
  $('#app').innerHTML = `<div class="home"><div class="soon"><h2>🌙 สวนกำลังจะเปิด</h2><p>ยัยหนูกำลังเตรียมซีซั่น 6 อยู่ เข้าระบบไว้แล้ว รอประกาศในกลุ่มได้เลย</p>
    <div class="grid2"><button class="tile" id="tMail"><span>📮</span>ไปรษณีย์</button><button class="tile" id="tOut"><span>🚪</span>ออกจากระบบ</button></div></div></div>`;
  $('#tMail').onclick = openMail; $('#tOut').onclick = logout;
}
function refreshBar() { }
async function logout() {
  // Save everything (page state, queued campaign points, any in-flight cloud action) before signing out.
  if(cloudPromise)await cloudPromise;
  frameSave();
  try { await flush(); }
  catch (e) {
    if(!S.blocked){
      const leave=await new Promise(done=>modal('<h2>⚠️ ยังบันทึกไม่สำเร็จ</h2><p>ถ้าออกตอนนี้ ของที่เพิ่งทำอาจหายได้</p><p class="note">'+esc(e.message||thaiError(e))+'</p>',[{t:'ออกเลย',c:'gray',f:()=>done(true)},{t:'ลองบันทึกใหม่',f:()=>done(false)}]));
      if(!leave)return logout();
    }
  }
  stopSceneSubscriptions();rumorStop?.();rumorStop=null;alertStop?.();alertStop=null;twStop?.();twStop=null;nbInvStop?.();nbInvStop=null;S.frame=null;await signOut(auth);
}

// ---------- โฮสต์เกม: แต่ละหน้าเกมโหลดใน iframe และเซฟผ่านตัวกลางนี้ ----------
const GAME_KEY = 's3all-v1';
// g คือภาพข้อมูลในหน่วยความจำเพื่อรองรับหน้าชุด 2–3 เดิม; ฐานข้อมูลแยกเอกสารแล้ว
const MATS = { 'ข้าวโพด': 'crop.corn', 'ฟักทอง': 'crop.pumpkin', 'แตงโม': 'crop.watermelon', 'แตงกวา': 'crop.cucumber', 'แครอท': 'crop.carrot', 'องุ่น': 'crop.grape', 'สตรอว์เบอร์รี': 'crop.strawberry', 'เห็ดไขลาน': 'crop.mushroom', 'มันฝรั่ง': 'crop.potato', 'ขนเม่น': 'hedge.quills', 'หางเม่น': 'hedge.tail', 'ชีส': 'product.cheese', 'กล้วย': 'crop.banana', 'นมวัว': 'product.milk', 'ไข่ไก่': 'product.egg', 'เกล็ดปลาจันทร์': 'product.scale', 'หญ้าฟ้า':'grass.blue','หญ้าแดง':'grass.red','หญ้าเขียว':'grass.green','หญ้าเหลือง':'grass.yellow','หญ้าชมพู':'grass.pink','เดซี่':'flower.daisy','กุหลาบ':'flower.rose','อัญชัน':'flower.butterflypea','ทานตะวัน':'flower.sunflower','ดอกบัว':'flower.lotus','กล้วยไม้':'flower.orchid','ทิวลิป':'flower.tulip','ลาเวนเดอร์':'flower.lavender','ดาวเรือง':'flower.marigold','ไฮเดรนเยีย':'flower.hydrangea','ลีลาวดี':'flower.plumeria','ชบา':'flower.hibiscus' };
const SUBS = {
  ...{"s3safari1": {"id": "safari", "maps": {"bag.c-waterspinach": "bag.crop.waterspinach", "bag.c-lettuce": "bag.crop.lettuce", "bag.c-mango": "bag.crop.mango", "bag.c-chili": "bag.crop.chili", "bag.c-pumpkin": "bag.crop.pumpkin", "bag.c-lychee": "bag.crop.lychee", "bag.c-strawberry": "bag.crop.strawberry", "bag.c-grape": "bag.crop.grape", "bag.c-banana": "bag.crop.banana", "bag.c-gooseberry": "bag.crop.gooseberry", "bag.c-carrot": "bag.crop.carrot", "bag.c-corn": "bag.crop.corn", "bag.c-mushroom": "bag.crop.mushroom", "bag.c-melon": "bag.crop.melon", "bag.c-bamboo": "bag.crop.bamboo", "bag.c-plankton": "bag.crop.plankton", "bag.c-potato": "bag.crop.potato", "bag.c-cucumber": "bag.crop.cucumber", "bag.c-watermelon": "bag.crop.watermelon", "bag.c-cabbage": "bag.crop.cabbage", "bag.c-pea": "bag.crop.pea", "bag.c-tomato": "bag.crop.tomato", "bag.a-egg": "bag.product.egg", "bag.a-feather": "bag.product.feather", "bag.a-drumstick": "bag.product.drumstick", "bag.a-fishmeat": "bag.product.fishmeat", "bag.a-roe": "bag.product.roe", "bag.a-scale": "bag.product.scale", "bag.a-truffle": "bag.product.truffle", "bag.a-pork": "bag.product.pork", "bag.a-trotter": "bag.product.trotter", "bag.a-milk": "bag.product.milk", "bag.a-cheese": "bag.product.cheese", "bag.a-cream": "bag.product.cream", "bag.b-ostrich-egg": "bag.bird.ostrich-egg", "bag.b-ostrich-feather": "bag.bird.ostrich-feather", "bag.b-dodo-egg": "bag.bird.dodo-egg", "bag.b-dodo-feather": "bag.bird.dodo-feather", "bag.b-dodo-pebble": "bag.bird.dodo-pebble", "bag.f-0": "bag.food.ข้าวผัดไข่", "bag.f-1": "bag.food.ซุปฟักทอง", "bag.f-2": "bag.food.ปลาย่างซอสมะม่วง", "bag.f-3": "bag.food.สตูว์รวมมิตร", "bag.f-4": "bag.food.ไข่อบชีส", "bag.f-5": "bag.food.น่องไก่อบครีม", "bag.f-6": "bag.food.ขนมลิ้นจี่มะยม", "bag.f-7": "bag.food.จานรวมมิตร", "bag.f-8": "bag.food.ออมเล็ตโรซี่", "bag.f-9": "bag.food.ไข่อบอัญชัน", "bag.f-10": "bag.food.ไข่ตุ๋นหกบุปผา", "bag.f-11": "bag.food.ไข่ย่างสปาฟลาวเวอร์", "bag.fl-daisy": "bag.flower.daisy", "bag.fl-rose": "bag.flower.rose", "bag.fl-butterflypea": "bag.flower.butterflypea", "bag.fl-sunflower": "bag.flower.sunflower", "bag.fl-lotus": "bag.flower.lotus", "bag.fl-orchid": "bag.flower.orchid", "bag.fl-tulip": "bag.flower.tulip", "bag.fl-lavender": "bag.flower.lavender", "bag.fl-marigold": "bag.flower.marigold", "bag.fl-hydrangea": "bag.flower.hydrangea", "bag.fl-plumeria": "bag.flower.plumeria", "bag.fl-hibiscus": "bag.flower.hibiscus", "bag.w-moon": "bag.wine.moon", "bag.w-rose": "bag.wine.rose", "bag.w-blood": "bag.wine.blood", "bag.w-eclipse": "bag.wine.eclipse", "bag.h-fang": "bag.hedge.fang", "bag.h-quills": "bag.hedge.quills", "bag.h-claw": "bag.hedge.claw", "bag.h-tail": "bag.hedge.tail"}, "fresh": {"merit": 0, "bag": {}, "tasks": {}, "sel": 1, "stats": {"runs": 0, "wins": 0, "fails": 0, "merit": 0}, "log": []}}, "s3market1": {"id": "market", "maps": {"bag.rose": "bag.wine.rose", "bag.moon": "bag.wine.moon", "bag.blood": "bag.wine.blood", "bag.eclipse": "bag.wine.eclipse"}, "fresh": {"lots": [], "bag": {}, "news": [], "modes": [], "divGot": {}, "mailSeen": 0, "mail": []}}},
  's3barn3': { id: 'barn', maps: { items: 'bag.item', bag: 'bag.product' } },
  's3birds1': { id: 'birds', maps: { bag: 'bag.bird' }, mats: MATS },
  's3dog-v1': { id: 'dog', maps: { 'bag.item': 'bag.item', 'bag.grass': 'bag.grass', 'bag.product': 'bag.product', 'bag.crop': 'bag.crop' } },
  's3alpaca-v1': { id: 'alpaca', flat: true }
};
/* fix27: ผสานตัวเลขในกระเป๋าแบบส่วนต่าง: base=ที่หน้าอ่านไป cur=ที่มีจริงตอนนี้ scr=ที่หน้าส่งมา → ถ้ามีคนอื่นเปลี่ยนระหว่างนั้น ใช้ cur+(scr-base) */const INV_SUBKEYS=['stock','bag','items'];function invDelta(base,cur,scr,label){let n=0;const walk=(b,c,o,path)=>{const keys=new Set([...Object.keys(b||{}),...Object.keys(c||{}),...Object.keys(o||{})]);for(const k of keys){const bv=b?b[k]:undefined,cv=c?c[k]:undefined,ov=o?o[k]:undefined;const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);if(isObj(bv)||isObj(cv)||isObj(ov)){if(typeof ov==='number'||typeof cv==='number'||typeof bv==='number')continue;if(cv===undefined&&ov===undefined)continue;if(!isObj(o[k]))o[k]={};walk(isObj(bv)?bv:{},isObj(cv)?cv:{},o[k],path+k+'.');continue;}if(Array.isArray(bv)||Array.isArray(cv)||Array.isArray(ov))continue;if([bv,cv,ov].some(x=>x!=null&&typeof x!=='number'))continue;const bn=Number(bv)||0,cn=Number(cv)||0;/* เฉพาะกรณีมีของ 'เพิ่ม' เข้ามาจากทางอื่นระหว่างเปิดหน้า → บวกเพิ่มให้ ไม่มีทางลดต่ำกว่าที่หน้าส่งมา */if(cn>bn){const sn=Number(ov)||0,nv=sn+(cn-bn);o[k]=nv;n++;console.warn('fix27 '+label+' '+path+k+': อ่านไป '+bn+' ตอนนี้ '+cn+' หน้าส่ง '+sn+' → '+nv);}}};try{if(scr&&typeof scr==='object')walk(base||{},cur||{},scr,'');}catch(e){console.warn('fix27 invDelta',e&&e.message);}return n;}
/* fix29: ด่านกันกระเป๋าหายยกใบ — นับจำนวนของทั้งหมด (กระเป๋า + stock/food/vault/bag ของโมดูล) */function invTotal(g){let t=0,k=0;const w=o=>{for(const v of Object.values(o||{})){if(v&&typeof v==='object'&&!Array.isArray(v))w(v);else if(typeof v==='number'&&v>0){t+=v;k++;}}};try{w(g&&g.bag);for(const id of ['barn','birds','dog','alpaca']){const u=g&&g.sub&&g.sub[id];if(u)for(const f of ['stock','food','vault','bag'])if(u[f]&&typeof u[f]==='object')w(u[f]);}}catch(e){}return {t,k};}function invWipe(before,after,label){try{const a=invTotal(before),b=invTotal(after);if(a.t>=20&&b.t<a.t*.4){console.warn('fix29 กันกระเป๋าหาย: '+label,a,'→',b);return true;}}catch(e){}return false;}window.__invBase=null;function invSnap(g){try{const o={bag:clone(g.bag||{}),sub:{}};for(const id in (g.sub||{})){const u=g.sub[id];if(!u||typeof u!=='object')continue;const t={};for(const k of INV_SUBKEYS)if(u[k]&&typeof u[k]==='object')t[k]=clone(u[k]);if(Object.keys(t).length)o.sub[id]=t;}return o;}catch(e){return null;}}
const getp = (o, path) => path.split('.').reduce((t, k) => t == null ? undefined : t[k], o);
const setp = (o, path, v) => { const ks = path.split('.'); let t = o; while (ks.length > 1) { const x = ks.shift(); if (!t[x] || typeof t[x] !== 'object') t[x] = {}; t = t[x]; } t[ks[0]] = v; };
const delp = (o, path) => { const ks = path.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a && a[k], o); if (t) delete t[last]; };
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const FLAT = CATALOG.filter(c => !c.p.startsWith('pend.') && !c.p.startsWith('sub.'));
function subGet(K) {
  const C = SUBS[K], G = inventoryView(S.P.g || {}); const sub = clone((G.sub && G.sub[C.id]) || C.fresh); if (!sub) return null;
  sub.merit = G.merit || 0;window.__subMeritBase=Number(G.merit)||0;/* fix26 */(window.__subMeritBaseById=window.__subMeritBaseById||{})[C.id]=Number(G.merit)||0;(window.__subRead=window.__subRead||{})[C.id]=sceneGen;/* fix29: ฐานกุศลแยกต่อโมดูล + ทำเครื่องหมายว่าอ่านแล้ว */
  for (const a in C.maps || {}) setp(sub, a, clone(getp(G, C.maps[a])) ?? (C.maps[a].startsWith('bag.')&&C.maps[a].split('.').length>2?0:{}));
  if (C.mats) { sub.mats = {}; for (const n in C.mats) sub.mats[n] = getp(G, 'bag.' + C.mats[n]) || 0; }
  if (C.flat) { sub.bag = sub.bag || {}; for (const c of FLAT) { const v = getp(G, 'bag.' + c.p); if (v) sub.bag[c.k] = v; else delete sub.bag[c.k]; } }
  window.__subInvBase=window.__subInvBase||{};window.__subInvBase[C.id]=invSnap({bag:{},sub:{[C.id]:sub}}).sub[C.id]||{};try{window.__subInvBase[C.id].__maps={};for(const a in C.maps||{})window.__subInvBase[C.id].__maps[a]=clone(getp(sub,a));if(C.mats)window.__subInvBase[C.id].__mats=clone(sub.mats);}catch(e){}/* fix27 */
  return JSON.stringify(sub);
}
// ---- Barn save guards: placed animals may only disappear through a sell/clear the page declared this session ----
const BARN_LIFE_DAYS={chicken:3,fish:3,pig:7,cow:12},BARN_SELL={chicken:5,fish:5,pig:10,cow:20};
const barnReleases=new Set();let barnReloadAt=0;
const barnKey=(t,i,a)=>t+':'+i+':'+(a&&a.born);
function refuseBarn(message,reload){
  showSave(message,true);
  if(reload&&Date.now()-barnReloadAt>3000){barnReloadAt=Date.now();setTimeout(reload,50);}
  throw Object.assign(new Error(message),{code:'save/barn-guard'});
}
function guardBarn(G,o,nowMs){
  if(store&&store.partial&&store.loadedIds&&!store.loadedIds.has('animals-barn'))
    refuseBarn('ข้อมูลโรงเรือนยังโหลดไม่ครบ ไม่บันทึกทับ กำลังโหลดใหม่…',()=>store.loadIds(['animals-barn']).then(()=>{const j=joinGame([...store.parts.values()].filter(p=>p.path?.[0]==='sub'&&p.path?.[1]==='barn'));if(j.sub?.barn){S.P.g.sub ||= {};S.P.g.sub.barn=Object.assign(S.P.g.sub.barn||{},j.sub.barn);}reloadScreen();}).catch(e=>showSave(e.message||'โหลดโรงเรือนไม่สำเร็จ',true)));
  const prev=G.sub?.barn?.animals;if(!prev||typeof prev!=='object')return;
  const lost=[];let sellValue=0;
  for(const [t,slots] of Object.entries(prev)){
    if(!Array.isArray(slots))continue;
    slots.forEach((a,i)=>{
      if(!a)return;const next=o.animals?.[t]?.[i];if(next&&next.born===a.born)return;
      const declared=barnReleases.has(barnKey(t,i,a)),expired=a.born+(BARN_LIFE_DAYS[t]||0)*864e5<=nowMs;
      if(!declared&&!expired){lost.push([t,i,a]);sellValue+=BARN_SELL[t]||0;}
    });
  }
  // Older cached pages do not declare sells; a sale still shows as the matching merit gain in the same save.
  const meritGain=typeof o.merit==='number'?o.merit-(G.merit||0):0;
  if(lost.length&&!(meritGain>0&&meritGain>=sellValue))refuseBarn('ไม่บันทึก: สัตว์ในโรงเรือนจะหายโดยไม่ได้ขาย/ปล่อย กำลังโหลดข้อมูลล่าสุด…',reloadScreen);
  for(const [t,slots] of Object.entries(prev))if(Array.isArray(slots))slots.forEach((a,i)=>{const next=o.animals?.[t]?.[i];if(a&&!(next&&next.born===a.born))barnReleases.delete(barnKey(t,i,a));});
}
function subSet(K, v, scope) {
  const before = JSON.stringify(S.P.g), prior=clone(S.P.g);
  const C = SUBS[K]; let o;
  // fix13: a page may only save the module part its own screen loaded.
  if (scope && !scope.includes('animals-'+C.id)) throw new Error('หน้านี้ไม่ได้เปิดข้อมูลส่วนนี้ ไม่บันทึกทับ'); try { o = JSON.parse(v); } catch (e) { throw new Error('ข้อมูลเซฟของหน้านี้ไม่ถูกต้อง ยังไม่ได้บันทึก'); }
  const G = clone(S.P.g || {}); G.sub = G.sub || {}; const first = !G.sub[C.id];
  if (C.id === 'barn') guardBarn(G, o, typeof serverNow === 'function' ? serverNow() : Date.now());
  /* fix29: หน้าโมดูลต้องอ่านสำเร็จก่อน จึงเขียนทับได้ */if(!first&&(!window.__subRead||window.__subRead[C.id]!==sceneGen)){console.warn('fix29: หน้า '+C.id+' ยังไม่ได้อ่านเซฟ ไม่บันทึกทับ → โหลดใหม่');try{if(Date.now()-(window.__fix29ReloadAt||0)>3000){window.__fix29ReloadAt=Date.now();setTimeout(reloadScreen,50);}}catch(e){}return;}
  if (!first && typeof o.merit === 'number') {const BM=window.__subMeritBaseById||{},base=typeof BM[C.id]==='number'?BM[C.id]:(Number(G.merit)||0),cur=Number(G.merit)||0,d=Number(o.merit)-base;let nv=Math.max(0,cur+(Number.isFinite(d)?d:0));if(nv<cur&&((cur>=1e5&&nv<cur*.5)||(cur>=1e3&&nv<=0))){console.warn('fix29 กันกุศลหาย (โมดูล '+C.id+')',{cur,seen:o.merit,base,nv});nv=cur;}G.merit=nv;BM[C.id]=Number(o.merit);window.__subMeritBase=Number(o.merit);/* fix29: ฐานแยกต่อโมดูล = ค่าที่หน้าถือ */}
  delete o.merit;
  
  
  /* fix27: ส่วนต่าง */const SB=(window.__subInvBase||{})[C.id];if(SB&&!first){try{for(const a in C.maps||{}){const bv=SB.__maps?SB.__maps[a]:undefined,cv=getp(G,C.maps[a]),ov=getp(o,a);if(ov&&typeof ov==='object'&&!Array.isArray(ov))invDelta(bv,cv,ov,C.id+'.'+a);else if(typeof ov==='number'||typeof cv==='number'){const bn=Number(bv)||0,cn=Number(cv)||0;if(cn>bn){const nv=(Number(ov)||0)+(cn-bn);setp(o,a,nv);console.warn('fix27 '+C.id+'.'+a+' → '+nv);}}}if(C.mats&&o.mats){const curM={};for(const n in C.mats)curM[n]=getp(G,'bag.'+C.mats[n])||0;invDelta(SB.__mats,curM,o.mats,C.id+'.mats');}for(const k of INV_SUBKEYS){if(Object.keys(C.maps||{}).some(a=>a===k||a.startsWith(k+'.')))continue;if(o[k]&&typeof o[k]==='object')invDelta(SB[k],G.sub[C.id]&&G.sub[C.id][k],o[k],C.id+'.'+k);}}catch(e){console.warn('fix27 sub',e&&e.message);}const snap=invSnap({bag:{},sub:{[C.id]:o}}).sub[C.id]||{};snap.__maps={};for(const a in C.maps||{})snap.__maps[a]=clone(getp(o,a));snap.__mats=clone(o.mats);window.__subInvBase[C.id]=snap;}
  for (const a in C.maps || {}) { if (!first) setp(G, C.maps[a], getp(o, a) ?? (C.maps[a].startsWith('bag.')&&C.maps[a].split('.').length>2?0:{})); delp(o, a); }
  if (C.mats) { if (!first) for (const n in C.mats) setp(G, 'bag.' + C.mats[n], (o.mats || {})[n] || 0); delete o.mats; }
  if (C.flat) { /* fix29: กระเป๋าหลักผ่านหน้าอัลปาก้า = ส่วนต่าง (เดิมเซฟทั้งใบแบบค่าสัมบูรณ์ → ของที่เข้ามาระหว่างเปิดหน้าหาย/เป็น 0) */const FB=(SB&&SB.bag)||null;for (const c of FLAT) { if (!first && o.bag) { const ov=o.bag[c.k],bv=FB?FB[c.k]:undefined,cv=getp(G,'bag.'+c.p);if(!(ov===undefined&&bv===undefined)){const sn=Number(ov)||0,bn=Number(bv)||0,cn=Number(cv)||0;const nv=Math.max(sn,sn+(cn-bn));if(nv!==cn){if(cn>bn)console.warn('fix29 alpaca '+c.p+': อ่านไป '+bn+' ตอนนี้ '+cn+' หน้าส่ง '+sn+' → '+nv);setp(G,'bag.'+c.p,nv);}}} if (o.bag) delete o.bag[c.k]; } }
  if (first && G.sub[C.id] === undefined) { G.sub[C.id] = o; assertInventory(G,prior); S.P.g=G; queueGameplay(prior,G,C.id,campaignBoxes.splice(0)); change('g'); setTimeout(reloadScreen, 50); return; }
  G.sub[C.id] = Object.assign(G.sub[C.id] || {}, o);/* fix29 */if(invWipe(prior,G,'โมดูล '+C.id)){showSave('🛡️ ข้อมูลกระเป๋าในหน้านี้ไม่ตรงกับล่าสุด กำลังโหลดใหม่…',true);try{if(Date.now()-(window.__fix29ReloadAt||0)>3000){window.__fix29ReloadAt=Date.now();setTimeout(reloadScreen,50);}}catch(e){}return;}assertInventory(G,prior);S.P.g=G;queueGameplay(prior,G,C.id,campaignBoxes.splice(0)); if (before !== JSON.stringify(G)) change('g');
}
const SCREENS = {duckqueen:'🦆 เป็ดฟ้าพญาไอ',/* s6dq */goldfish:'🐟 ปลาทอง 2027',/* fix146 */kidfly:'✈️ บินเพื่อเด็ก',/* s8kf */jigsaw:'🧩 จิ๊กซอว์',tug:'🛷 ศึกชักเย่อเลื่อนซานต้า',reindeer:'🦌 กวางเรนเดียร์',city:'🏙️ นครยัยหนู',neighborhood:'🏘️ เนเบอร์ฮูด',campaigns:'🏅 แคมเปญ',fishing:'🎣 ตกปลา',farmshop:'🛒 แผงขายหน้าบ้าน',boat:'🚗 แข่งรถของเล่น',phrai:'🧝 ศึกเอลฟ์ชิงดาว',/* fix50 */ safari: '🔬 วิจัยซาฟารี', shop: '🏪 ตลาดสวน', loading: '', farm: '', house: '', backyard: '🏡 หลังบ้าน', forest: '🌲 ป่าต้องห้าม', barn: '🐔 โรงเรือนสัตว์ภาคการเกษตร', birds: '🦒 ซาฟารี', catpen: '🐱 สวนแมว', dog: '🐶 สวนหมา', pets: '🐾 สวนสัตว์เลี้ยง', alpaca: '🦙 ทุ่งอัลปาก้า' };
const LS_CAP = 128 * 1024;
// lastSetError: the latest failed Host.set/subSet (cleared at the start of every set). frameSave(true) throws it.
let lastSetError = null;
function setFailed(e) { if (!(e instanceof Error)) e = new Error(String(e || 'บันทึกไม่สำเร็จ')); e.hostSet = true; lastSetError = e; showSave(e.message || 'บันทึกไม่สำเร็จ', true); return e; }
function frameSave(strict) {
  lastSetError = null; let err = null;
  try { const w = S.frame && S.frame.contentWindow; if (w) w.eval('if(typeof save==="function")save()'); }
  catch (e) { if (e && e.name !== 'SecurityError') err = e; }
  err = lastSetError || err; if (err && !err.hostSet) setFailed(err);
  if (err && strict) throw err;
  return err;
}
const CLOUD_HANDLERS={loyd:'loyDolphinCloud',/* fix51 🐬 */phrai:'phraiActionCloud',/* fix50 🌊 */loyg:'loyGiantCloud',/* fix45 🐉 */loy:'loyActionCloud',/* fix36 🪷 */kidfly:'kidflyActionCloud',/* s8kf ✈️ */dq:'duckQueenCloud',/* s6dq 🦆👑 */reindeer:'reindeerActionCloud',/* fix122 */gift:'giftActionCloud',/* fix138 */goldfish:'goldfishCloud',rdmission:'rdMissionCloud',rdlotto:'rdLottoCloud',tug:'tugCloud',/* fix146 */xgacha:'xmasGachaCloud',/* fix144 */skitchen:'santaKitchenCloud',/* fix140 *//* fix141 */xmas:'xmasActionCloud',/* fix135 */santa:'santaActionCloud',/* fix121 */mine:'mineActionCloud',/* fix30 เหมือง */squid:'squidActionCloud',char:'charActionCloud',city:'cityActionCloud',pageant:'pageantActionCloud',rumor:'rumorActionCloud',nb:'nbActionCloud',funrun:'funrunActionCloud',integrity:'inventoryIntegrityCloud',craft:'craftActionCloud',hwmini:'hwminiActionCloud',safari:'safariActionCloud',boxes:'boxesActionCloud',drops:'dropsActionCloud',birdbox:'birdboxActionCloud',farm:'farmActionCloud',friends:'friendsActionCloud',market:'marketActionCloud',minigames:'minigamesActionCloud',kang:'kangActionCloud',campaigns:'campaignsActionCloud',events:'eventsActionCloud',fishing:'fishingActionCloud',boat:'boatActionCloud',farmshop:'farmshopActionCloud',outings:'outingsActionCloud',ledger:'ledgerCloud',demon:'demonActionCloud',mahakusal:'mahakusalActionCloud',atm:'atmActionCloud',treewar:'treeWarActionCloud',alpaca:'alpacaActionCloud'};
const cloudPending=new Map(),cloudSequences=new Map();
let cloudBusy=false,cloudPromise=null,cloudCurStatus=false,cloudUserWait=false;/* fix59 */
let apiCheckedSession='';
async function checkApi(){if(apiCheckedSession===S.sessionId)return;try{const status=(await httpsCallable(functions,'gameApiStatus')({})).data;if(status.release!=='ss3-recovery6')throw new Error('รุ่นระบบกลางไม่ตรงกับเว็บ กรุณาติดตั้ง cloud-update.zip รุ่น recovery6 ให้ครบ');apiCheckedSession=S.sessionId;}catch(e){if(e.code)throw new Error('ยังตรวจรุ่นระบบกลางไม่ได้ กรุณา deploy Cloud Functions ทั้งชุด recovery6: '+(e.message||e.code));throw e;}}
const nbReportBuf={};let nbReportTimer=0;
async function flushNbReport(){nbReportTimer=0;if(!S.user||S.blocked)return;for(const kind of Object.keys(nbReportBuf)){let n=nbReportBuf[kind];while(n>0){const part=Math.min(50,n);try{await httpsCallable(functions,'nbActionCloud')({input:{type:'report',kind,n:part}});}catch(e){nbReportBuf[kind]=n;if(!nbReportTimer)nbReportTimer=setTimeout(flushNbReport,60000);return;}n-=part;}delete nbReportBuf[kind];}}
globalThis.addEventListener?.('pagehide',()=>{if(Object.keys(nbReportBuf).length)flushNbReport();});
// fix15: รายการที่ทำจากหน้าต่างลอยของ Host (ข่าวลือ) เปลี่ยนกุศล/กระเป๋าโดยหน้าเกมไม่รู้ตัว
// บันทึกหน้าเกมก่อน · ระหว่างทำรายการไม่รับการบันทึกจากหน้าเกมเดิม · เสร็จแล้วโหลดหน้าเกมใหม่ให้ใช้ข้อมูลล่าสุด (แบบเดียวกับกล่องสุ่ม)
async function sceneSafeAction(system,input){
 if(cloudPromise)await cloudPromise;
 if(!S.frame||!S.screen)return cloudAction(system,input);
 frameSave(true);await flush();
 const H=window.__HOST,saved={set:H.set,del:H.del,get:H.get};let doc=null,frozen=true,reloading=false;try{doc=S.frame.contentDocument||null;}catch(e){}
 const thaw=()=>{if(!frozen)return;frozen=false;H.set=saved.set;H.del=saved.del;H.get=saved.get;};
 H.set=()=>{};H.del=()=>{};
 H.get=function(k){let d=null;try{d=S.frame?.contentDocument||null;}catch(e){}if(frozen&&reloading&&d&&d!==doc&&d.URL!=='about:blank')thaw();return saved.get.call(H,k);};
 let changed=false;
 try{const out=await cloudAction(system,input);changed=true;return out;}
 finally{if(!changed||!S.frame||!S.screen)thaw();else{reloading=true;let done=false;const fin=()=>{if(done)return;done=true;thaw();};S.frame.addEventListener('load',fin,{once:true});setTimeout(fin,20000);reloadScreen();}}
}
const hwOpen=()=>{try{return !!S.frame?.contentWindow?.__hwOpen;}catch(e){return false;}};/* fix16: มินิเกมลอยกระทงเปิดอยู่ (หน้าสัตว์หยุดบันทึก รอโหลดใหม่ตอนปิดเกม) */
const RUMOR_HOLD=new Set(['funrun','minigames','boat','phrai','fishing','loading']);// ไม่เด้งข่าวลือระหว่างแข่ง/เล่นมินิเกม รอออกจากหน้านั้นก่อน
/* fix15f แจ้งเตือนทุกหน้า: ยาพิษที่โดนสาด · นางเงือก (เช็กอิน/จ้างออก) — อ่าน gameViews ของตัวเองเท่านั้น */
let alertStop=null,demonStop=null,twStop=null;let cityStop=null;let nbInvStop=null,nbInvSeen=-1;/* fix29 */
/* fix20: โดนไอเทมปีศาจ (ตัดสินอัตโนมัติ/เลือกตราหีบ/ส่งต่อหัวใจ) ไม่โหลดหน้าใหม่แล้ว — ผู้เล่นทำต่อได้ ไม่เด้งกลับหน้าแรก
   หน้าเกมยังถือกุศลเลขเดิม: เก็บส่วนต่างไว้ใน meritShift แล้วบวกคืนตอนหน้าเกมบันทึก (และหักออกตอนหน้าเกมอ่าน) ให้ตรงกับเซิร์ฟเวอร์เสมอ
   ถ้ามีของระเบิดออกจากกระเป๋า (ของในกระเป๋าเปลี่ยน) ค่อยโหลดหน้าใหม่แบบเดิม */
let meritShift=0;
const stableStr=v=>v&&typeof v==='object'?(Array.isArray(v)?'['+v.map(stableStr).join(',')+']':'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stableStr(v[k])).join(',')+'}'):JSON.stringify(v)??'null';
const gNoMerit=()=>{const g=S.P?.g;if(!g)return '';const {merit:_m,...rest}=g;return stableStr(rest);};
async function demonQuiet(sys,input){if(cloudPromise)await cloudPromise;if(!S.frame||!S.screen||S.navigating)return sceneSafeAction(sys,input);
 frameSave(true);await flush();
 const H=window.__HOST,held=H?{set:H.set,del:H.del}:null;if(H){H.set=()=>{};H.del=()=>{};}
 const m0=Number(S.P?.g?.merit)||0,g0=gNoMerit(),frame=S.frame,scr=S.screen;let out,thaw=true;
 try{out=await cloudAction(sys,input);
  /* ของในเกมเปลี่ยนนอกจากกุศล (ระเบิด / รายการค้างที่ส่งซ้ำ) หรือกำลังย้ายหน้า → ปลดหน้าเดิมทิ้งแล้วโหลดใหม่แบบเดิม (หน้าเดิมบันทึกทับไม่ได้อีก) */
  if(out?.boom?.length||gNoMerit()!==g0||S.navigating||S.frame!==frame||S.screen!==scr){thaw=false;reloadScreen();return out;}
  const d=(Number(S.P?.g?.merit)||0)-m0;
  if(d){let put=false;try{put=frame.contentWindow.eval('(function(d){if(typeof S==="object"&&S&&typeof S.merit==="number"){S.merit=S.merit+d;try{if(typeof pts==="number")pts=Math.max(0,pts+d);}catch(e){}try{var el=document.getElementById("ptsv");if(el)el.textContent=(Math.round(S.merit*1e5)/1e5).toLocaleString("en-US",{maximumFractionDigits:5});}catch(e){}return true;}return false;})('+d+')')===true;}catch(e){}
   if(!put)meritShift+=d;}
 }catch(e){throw e;}finally{if(thaw&&H&&held){H.set=held.set;H.del=held.del;}}
 return out;}
function watchAlerts(){alertStop?.();alertStop=null;demonStop?.();demonStop=null;twStop?.();twStop=null;cityStop?.();cityStop=null;nbInvStop?.();nbInvStop=null;nbInvSeen=-1;if(!S.user){try{if(window.__xm){window.__xm.stop();window.__xm=null;}}catch(e){}return;}
 /* fix29: คำเชิญเนเบอร์ฮูดถึงผู้รับทุกหน้า (เดิมฟังเฉพาะตอนเปิดหน้าชุมชน) */if(!S.admin)nbInvStop=onSnapshot(doc(db,'nbInvites',S.user.uid),snap=>{try{try{nbNoticeShow(snap.exists()?snap.data().notice:null,S.user.uid);}catch(e){}const n=((snap.exists()&&snap.data().list)||[]).filter(x=>x&&x.nb).length;const g=document.getElementById('gnav');if(g){g.classList.toggle('nbinv',n>0);g.title=n?'มีคำเชิญเนเบอร์ฮูด '+n+' รายการ':'';}if(nbInvSeen>=0&&n>nbInvSeen&&S.screen!=='neighborhood'&&!RUMOR_HOLD.has(S.screen))toast('💌 มีคำเชิญเข้าเนเบอร์ฮูดใหม่ · แตะ 🗺️ → 🏘️ เนเบอร์ฮูด → 📨 คำเชิญที่ได้รับ');nbInvSeen=n;}catch(e){}},()=>{});
 /* S4 นครยัยหนู: งานแต่ง/หย่า/นับถอยหลังประกวด เห็นทุกคนทุกหน้า (เอกสารเดียว เปลี่ยนเฉพาะมีเหตุการณ์) */cityStop=onSnapshot(doc(db,'world','city'),snap=>s4CityEvents(snap.exists()?snap.data():null),()=>{});
 /* fix19 🌳 ศึกโคมลอย: ทุกคน (รวมแอดมิน) */
 twStop=startTreeWar({watchState:fn=>onSnapshot(doc(db,'world','treeWar'),snap=>fn(snap.exists()?snap.data():null),()=>{}),watchMine:fn=>onSnapshot(doc(db,'players',S.user.uid,'gameViews','treeWar'),snap=>fn(snap.exists()?snap.data():null),()=>{}),call:input=>httpsCallable(functions,'treeWarActionCloud')({input}).then(r=>r.data),now:()=>Date.now()+serverOffset,toast,screen:()=>S.screen,go:n=>goScreen(n),ledger:()=>sceneSafeAction('ledger',{type:'login'}),hold:()=>RUMOR_HOLD.has(S.screen)||S.navigating||hwOpen()});
 /* fix136 *//* fix135 ❄️ ผลึกน้ำแข็ง/ของหาย/เม็ดแจ้งเตือน */try{if(window.__xm)window.__xm.stop();}catch(e){}import('./xmas-ui.js?h=77d031cf').then(m=>{window.__xm=m.startXm({cloud:cloudAction,toast,uid:S.user.uid,admin:!!S.admin,go:n=>goScreen(n),watch:fn=>onSnapshot(doc(db,'world','lost'),sn=>fn(sn.exists()?sn.data():null),()=>{})});}).catch(e=>console.log('xm',e&&e.message));
 if(S.admin)return;
 /* fix17 🎭 ไอเทมปีศาจ: ฝั่งคนโดน + กระเป๋า 48 ชม. (อ่าน gameViews/demon ของตัวเองเท่านั้น) */
 demonStop=startDemon({watch:(name,fn)=>onSnapshot(doc(db,'players',S.user.uid,'gameViews',name),snap=>fn(snap.exists()?snap.data():null),()=>{}),act:(sys,input)=>hwOpen()||RUMOR_HOLD.has(S.screen)||S.navigating?cloudAction(sys,input):sys==='demon'&&['settle','sync','seal','pass'].includes(input?.type)&&S.frame&&S.screen?demonQuiet(sys,input):sceneSafeAction(sys,input),now:()=>Date.now()+serverOffset,game:()=>S.P?.g,x17:()=>S.P?.x17||{},uid:S.user.uid,roster:async()=>(await httpsCallable(functions,'gameRoster')({})).data,screen:()=>S.screen});
 alertStop=startAlerts({watch:(name,fn)=>onSnapshot(doc(db,'players',S.user.uid,'gameViews',name),snap=>fn(snap.exists()?snap.data():null),()=>{}),act:(sys,input)=>{/* fix16: ไม่โหลดหน้าใหม่ตอนแค่ "เห็นยาพิษ" หรือระหว่างมินิเกม/แข่ง (หน้าพวกนั้นไม่ได้บันทึกทับ) */return input?.type==='poison-seen'||hwOpen()||RUMOR_HOLD.has(S.screen)?cloudAction(sys,input):sceneSafeAction(sys,input);},now:()=>Date.now()+serverOffset,toast,game:()=>S.P?.g,x17:()=>S.P?.x17||{},screen:()=>S.screen,go:n=>goScreen(n)});}
function watchRumors(){rumorStop?.();rumorStop=null;if(!S.user)return;
 rumorStop=startRumors({watch:fn=>onSnapshot(doc(db,'rumors',S.user.uid),snap=>fn(snap.exists()?snap.data():null),()=>{}),act:input=>sceneSafeAction('rumor',input),paused:()=>RUMOR_HOLD.has(S.screen)||S.navigating||hwOpen(),game:()=>S.P.g||{},coins:()=>S.P.coins||0,now:()=>Date.now()+serverOffset});}
/* fix16: ระหว่างฉากเรียกคลาวด์ (เช่น เตาทำอาหาร) กันการแตะในฉากชั่วคราว ไม่ให้วาง/ขายสัตว์แล้วถูกผลจากคลาวด์ทับจนหาย */
async function sceneCloud(system,input){let shield=document.getElementById('cloudShield');
 if(!shield){shield=document.createElement('div');shield.id='cloudShield';shield.style.cssText='position:fixed;inset:0;z-index:2147483000;background:transparent;cursor:progress';shield.setAttribute('aria-hidden','true');}
 const quiet=input&&input.type==='status'||!['backyard','house','catpen','dog','pets','alpaca','barn','birds'].includes(S.screen);if(!quiet)document.body.appendChild(shield);
 try{return await cloudAction(system,input);}finally{if(!quiet)shield.remove();}}
/* fix130 🦌 แจ้งยอดหักระบบกวางสั้น ๆ (ตอนเข้าเกม + ระหว่างไม่อยู่ + ทุก 30 นาทีที่เปิดเกมค้าง) */function rdLossToast(r){try{if(!r)return;const n=(Number(r.rdLost)||0)+(Number(r.rdOff)||0);if(!(n>0))return;const e=r.rdEv||{},why=r.rdOff>0&&!(r.rdLost>0)?'ระหว่างที่ไม่อยู่ · ไม่มีกวาง/กวางหิว':e.empty?'ไม่มีกวางในคอก':e.frozen?'คอกหนาวจนแข็ง':'กวางหิว';toast('🦌 −'+n.toLocaleString('en-US',{maximumFractionDigits:2})+' กุศล · '+why);}catch(x){}}
async function cloudAction(system,input) {
  if(!S.user||S.blocked)throw new Error('กรุณาเข้าเกมใหม่');
  if(cloudBusy){/* fix59 🚦 เช็คสถานะเบื้องหลังกับรายการที่ผู้เล่นกด ไม่ชนกันอีก: รอคิวแทนขึ้น error (กดรายการซ้อนรายการยังปฏิเสธเหมือนเดิม กันกดซ้ำ) */const st59=!!(input&&input.type==='status');if(!st59&&(!cloudCurStatus||cloudUserWait))throw new Error('กำลังทำรายการก่อนหน้า กรุณารอสักครู่');if(!st59)cloudUserWait=true;try{for(let i59=0;i59<80&&cloudBusy;i59++){try{await cloudPromise;}catch(e){}}}finally{if(!st59)cloudUserWait=false;}if(cloudBusy)throw new Error('กำลังทำรายการก่อนหน้า กรุณารอสักครู่');}
  cloudCurStatus=!!(input&&input.type==='status');
  if(!CLOUD_HANDLERS[system])throw new Error('ไม่พบระบบที่เรียก');
  let finishCloud;cloudPromise=new Promise(resolve=>{finishCloud=resolve;});cloudBusy=true;if(input.type!=='status')showSave('กำลังบันทึกรายการ…');
  try {
    await checkApi();
    if(S.dirty.size||S.saving){cloudFlushing=true;try{await flush();}finally{cloudFlushing=false;}}
    let pending=cloudPending.get(system);
    const recover=pending&&JSON.stringify(pending.input)!==JSON.stringify(input);
    if(!pending) {
      if(!cloudSequences.has(system)) {
        const gate=await getDoc(doc(db,'players',S.user.uid,'actionGates',system));
        cloudSequences.set(system,gate.exists()?gate.data().seq:0);
      }
      pending={input,seq:cloudSequences.get(system)+1,id:crypto.randomUUID(),session:S.sessionId};
      cloudPending.set(system,pending);
    }
    for(let attempt=0;attempt<(recover?2:1);attempt++){
    const sentAt=Date.now(),response=(await httpsCallable(functions,CLOUD_HANDLERS[system],{timeout:25000})(pending)).data;/* fix35: รอไม่เกิน 25 วิ (เดิม 70) */noteServerNow(response.serverNow,sentAt);
    store.accept(response.actorParts||[]);
    Object.assign(S.P,response.meta||{});S.P.g=joinGame(store.parts.values());
    cloudSequences.set(system,response.seq);cloudPending.delete(system);
    {let la135=response.ledgerApplied||[];/* fix135 ของที่คนอื่นทำกับเรา = เม็ดแจ้งเตือนเล็ก ไม่บอกชื่อ */try{if(la135.length&&window.__xm)la135=window.__xm.ledger(la135);}catch(e){}if(la135.length&&typeof showLedger==='function')showLedger(la135);try{if(response.xm&&window.__xm)window.__xm.drops(response.xm);}catch(e){}/* fix146 */try{if(response.mission&&window.__xm)window.__xm.pill('<i>📜</i><b>ภารกิจ '+response.mission.m+' · '+response.mission.have+'/'+response.mission.need+'</b>','good',3200);}catch(e){}}
    if(recover&&attempt===0){pending={input,seq:response.seq+1,id:crypto.randomUUID(),session:S.sessionId};cloudPending.set(system,pending);continue;}
    if(input.type!=='status')showSave('บันทึกแล้ว ✓');if(system==='city'&&input.type==='divorce'){try{for(const f of document.querySelectorAll('iframe')){const w=f.contentWindow;if(w&&typeof w.s4HusbandSync==='function')w.s4HusbandSync();}}catch(e){}}return response;
    }
  } catch(e) {
    const c=e.code||'';
    if(!['functions/unavailable','functions/deadline-exceeded','functions/internal','functions/unknown'].includes(c)){
      cloudPending.delete(system);if(c==='functions/aborted')cloudSequences.delete(system);
    }
    if(input.type!=='status')showSave(e.message||'ยังยืนยันการบันทึกไม่ได้',true);throw e;
  } finally {cloudBusy=false;finishCloud();cloudPromise=null;if(S.frame&&!S.blocked)S.frame.style.pointerEvents='';}
}
const HOST_BASE = {
  /* S4 นครยัยหนู: เอกสารโลก/ตำแหน่งคนในนคร/การประกวด (ฟังเฉพาะตอนอยู่ในหน้านคร) · แอดมินเรียกตรง */
  cityDrive:()=>{const d=S4CITY.drive;S4CITY.drive=null;return d;},/* ส่วน ⑤: ฉากขับรถใช้ครั้งเดียวต่อการเข้า */
  watchCity:fn=>sceneWatch(doc(db,'world','city'),fn),watchPageant:fn=>sceneWatch(doc(db,'world','pageant'),fn),watchVotes:fn=>sceneWatch(doc(db,'world','vote'),fn),/* fix37 🗳️ */watchKrathongs:fn=>sceneWatch(doc(db,'world','krathongs'),fn),/* fix36 🪷 */
  watchPresence:fn=>{const version=sceneVersion;const stop=onSnapshot(query(collection(db,'cityPresence'),where('exp','>',Date.now())),snap=>{if(version===sceneVersion)fn(snap.docs.map(d=>d.data()));},e=>{});sceneSubscriptions.add(stop);return()=>{stop();sceneSubscriptions.delete(stop);};},
  cityAdmin:input=>httpsCallable(functions,'cityAdminCloud')({input}).then(r=>r.data),pageantAdmin:input=>httpsCallable(functions,'pageantAdminCloud')({input}).then(r=>r.data),pageantView:()=>httpsCallable(functions,'pageantActionCloud')({raw:true,input:{}}).then(r=>r.data),
  isAdmin:()=>!!S.admin,myName:()=>S.P?.name||S.user?.displayName||'ผู้เล่น',myUid:()=>S.user?.uid||'',
  watchLures:fn=>sceneWatch(doc(db,'birdAdmissions',S.user.uid),state=>fn({birds:lurePen([],state?.birds||[],serverNow())})),
  // Loot boxes open over the live scene (no blank frame). While the overlay owns the inventory the old
  // scene is frozen: its saves are dropped so a stale copy can never write box counts back; it reloads after close.
  openBoxes:async (kind,opt)=>{const H=window.__HOST;let frozen=null;
    // The freeze ends as soon as the reloaded scene (a new document) first reads the Host, not at its slower load event.
    const freeze=()=>{if(frozen)return;let doc=null;try{doc=S.frame?.contentDocument||null;}catch(e){}frozen={set:H.set,del:H.del,get:H.get,doc};H.set=()=>{};H.del=()=>{};
      H.get=function(k){let d=null;try{d=S.frame?.contentDocument||null;}catch(e){}if(frozen&&reloading&&d&&d!==frozen.doc&&d.URL!=='about:blank')thaw();return (frozen?frozen.get:H.get).call(H,k);};stopSceneSubscriptions();};
    let reloading=false;
    const thaw=()=>{if(!frozen)return;H.set=frozen.set;H.del=frozen.del;H.get=frozen.get;frozen=null;reloading=false;};
    const refreshScene=()=>{if(!frozen)return;if(!S.frame||!S.screen){thaw();return;}reloading=true;let done=false;const fin=()=>{if(done)return;done=true;thaw();};S.frame.addEventListener('load',fin,{once:true});setTimeout(fin,20000);reloadScreen();};
    /* fix17c 📦 กล่องมหากุศล: เปิดจากกระเป๋าได้เลยทุกหน้า (หน้าฉากหยุดบันทึกระหว่างเปิด แล้วโหลดใหม่ให้ตรง) · คราฟอยู่ห้องใต้ดิน */
    /* fix19 🏧 ตู้ ATM: เปิดทับฉากแบบเดียวกับกล่องมหากุศล (ฉากหยุดบันทึกระหว่างโอน แล้วโหลดใหม่) */
    if(kind==='atm'){if(cloudPromise)await cloudPromise;frameSave(true);await flush();
      return window.atmOpen?.({toast,bank:(opt&&opt.bank)||'lotus',uid:S.user?.uid,cloud:(sys,input)=>{if(input?.type!=='status')freeze();return cloudAction(sys,input);},roster:async()=>(await httpsCallable(functions,'gameRoster')({})).data,onClose:ch=>{if(ch||frozen)refreshScene();/* fix59: ตั้ง PIN/ทำรายการแล้วปิด → ฉากอ่านค่าล่าสุดเสมอ */else thaw();}});}
    if(kind==='mahakusal'){if(cloudPromise)await cloudPromise;frameSave(true);await flush();
      return window.mkOpenMenu?.({toast,cloud:(sys,input)=>{if(input?.type!=='status')freeze();return cloudAction(sys,input);},onClose:ch=>{if(ch||frozen)refreshScene();/* fix59: ตั้ง PIN/ทำรายการแล้วปิด → ฉากอ่านค่าล่าสุดเสมอ */else thaw();}});}
    return showLootBoxes(kind,{commit:async()=>{if(cloudPromise)await cloudPromise;frameSave(true);await flush();},game:()=>S.P.g,
      open:input=>{freeze();return cloudAction('boxes',input);},
      refresh:()=>{if(!frozen)return;if(!S.frame||!S.screen){thaw();return;}reloading=true;let done=false;const fin=()=>{if(done)return;done=true;thaw();};S.frame.addEventListener('load',fin,{once:true});setTimeout(fin,20000);reloadScreen();}});},
  isAdmin(){return !!S.admin;},
  openAtm(bank){return HOST_BASE.openBoxes('atm',{bank:bank==='moon'?'moon':'lotus'});},
  catalogItem(path){return CATALOG.find(c=>c.p===path.replace(/^bag\./,''));},
  catalogName(name){return CATALOG.find(c=>c.n===name||c.k===name);},
  get catalog(){return CATALOG;},
  boxList(){const mk=Number(S.P.g?.bag?.box?.mahakusal);return [...BOXES.map(b=>({id:b.id,image:b.image,name:CAT[b.key].n,count:getBoxCount(S.P.g,b)})),{id:'mahakusal',image:'mahakusal-box.webp',name:'กล่องสุ่มมหากุศล',count:Number.isSafeInteger(mk)&&mk>0?mk:0}];},/* fix17c: กระเป๋าแท็บกล่องสุ่มแสดงกล่องมหากุศลด้วย */
  async commit(){frameSave(true);await flush();if(S.blocked)throw setFailed(new Error('เครื่องนี้หยุดบันทึกแล้ว ของยังไม่เปลี่ยน'));},
  watchGameView(system,fn){return sceneWatch(doc(db,'players',S.user.uid,'gameViews',system),fn);},
  recordCampaignBox(reward){if(campaignBoxes.length<10000)campaignBoxes.push({...reward});},
  get admin() { return S.admin; },
  get coins(){return S.P?.coins||0;},
  openAdmin(){if(S.admin)openAdminOverlay();},
  get uid() { return S.user?.uid||''; },
  serverNow(){return serverNow();},
  cloud:sceneCloud,
  // fix15: ตัดขนอัลปาก้า/เก็บดอกไม้ทำในหน้าเกม แจ้งยอดให้เควสต์เนเบอร์ฮูดแบบรวมเป็นชุด (ไม่เกินทุก 20 วินาที)
  nbReport(kind,n){if(!['shear','flower','mkdiaper','decor'].includes(kind)||!(n>0))return;nbReportBuf[kind]=(nbReportBuf[kind]||0)+Math.floor(n);if(!nbReportTimer)nbReportTimer=setTimeout(flushNbReport,20000);},
  roster:async()=>{const rows=(await httpsCallable(functions,'gameRoster')({})).data;return rows;},
  /* fix17: เรียกคลาวด์แบบไม่ผ่านประตูลำดับรายการ (ฝนกุศล: ฟองทอง/คะแนนสด) · ข้อมูลส่วนตัวฝั่งเซิร์ฟเวอร์ (x17) */
  cloudRaw:(system,input)=>CLOUD_HANDLERS[system]?httpsCallable(functions,CLOUD_HANDLERS[system])({raw:true,input}).then(r=>r.data):Promise.reject(new Error('ไม่พบระบบที่เรียก')),
  x17:()=>JSON.parse(JSON.stringify(S.P?.x17||{})),
  watchWorld(system,fn){return sceneWatch(doc(db,'world',system),fn);},
  // fix14 แรลลี่กระทง: ตำแหน่งระหว่างวิ่ง (เขียนเฉพาะของตัวเอง) และเหตุการณ์ไอเทม
  frPublish(game,data){if(!S.user)return;try{setDoc(doc(db,'funrunLive',String(game),'p',S.user.uid),JSON.parse(JSON.stringify(data||{}))).catch(()=>{});}catch(e){}},
  /* S4 ข้อ 180/181 เยี่ยมบ้านเรียลไทม์: presence/{owner}/v/{uid} เขียนเฉพาะของตัวเอง (ฝั่งหน้าฟาร์มคุมความถี่ ≤1 ครั้ง/1.2 วิ เฉพาะตอนขยับ · นิ่งทุก 25 วิ) · ออก = ลบ · อ่านด้วย 1 listener ต่อฟาร์ม */
  prWrite(owner,data){if(!S.user||!owner)return;try{setDoc(doc(db,'presence',String(owner),'v',S.user.uid),{...JSON.parse(JSON.stringify(data||{})),t:Date.now()}).catch(()=>{});}catch(e){}},
  /* S4: ชุด/เผ่าของเจ้าบ้าน ให้ผู้เยี่ยมเห็นตัวเจ้าบ้านยืนอยู่แม้เจ้าบ้านไม่ออนไลน์ · 1 อ่านต่อการเยี่ยม */
  pubChar(uid){if(!S.user||!uid)return Promise.resolve(null);try{return getDoc(doc(db,'players',String(uid),'public','char')).then(s=>s.exists()?s.data():null).catch(()=>null);}catch(e){return Promise.resolve(null);}},
  prLeave(owner){if(!S.user||!owner)return;try{deleteDoc(doc(db,'presence',String(owner),'v',S.user.uid)).catch(()=>{});}catch(e){}},
  prWatch(owner,fn){const version=sceneVersion;const a=onSnapshot(collection(db,'presence',String(owner),'v'),snap=>{if(version===sceneVersion)fn(snap.docs.map(d=>({uid:d.id,...d.data()})));},()=>{});sceneSubscriptions.add(a);return()=>{a();sceneSubscriptions.delete(a);};},
  frEvent(game,ev){if(!S.user)return;try{addDoc(collection(db,'funrunLive',String(game),'ev'),{...JSON.parse(JSON.stringify(ev||{})),from:S.user.uid}).catch(()=>{});}catch(e){}},
  frWatch(game,onPlayers,onEvent){const version=sceneVersion,start=Date.now()-5000;
    const a=onSnapshot(collection(db,'funrunLive',String(game),'p'),snap=>{if(version===sceneVersion)onPlayers(snap.docs.map(d=>({uid:d.id,...d.data()})));},()=>{});
    const b=onSnapshot(collection(db,'funrunLive',String(game),'ev'),snap=>{if(version!==sceneVersion)return;for(const ch of snap.docChanges())if(ch.type==='added'){const e=ch.doc.data();if((e.at||0)>=start)onEvent({id:ch.doc.id,...e});}},()=>{});
    sceneSubscriptions.add(a);sceneSubscriptions.add(b);return()=>{a();b();sceneSubscriptions.delete(a);sceneSubscriptions.delete(b);};},
  watchNb(id,fn){return sceneWatch(doc(db,'neighborhoods',String(id)),fn);},
  /* fix15: คำเชิญเนเบอร์ฮูดของตัวเอง (nbInvites/{uid}) แบบสด */
  watchNbInv(fn){if(!S.user)return()=>{};return sceneWatch(doc(db,'nbInvites',S.user.uid),fn);},
  watchNbDay(id,day,fn){return sceneWatch(doc(db,'neighborhoods',String(id),'days',String(day)),fn);},
  get(k) {
    if (k === GAME_KEY) { if(S.P?.g)refillAdminInventory(S.P.g,S.admin,CATALOG);if(!S.P?.g)return null;const v=inventoryView(S.P.g);if(meritShift&&typeof v==='object')v.merit=(Number(v.merit)||0)-meritShift;window.__meritBase=Number(S.P.g.merit)||0;/* fix21 */window.__invBase=invSnap(v);/* fix27 */window.__gameRead=sceneGen;/* fix29 */return JSON.stringify(v); }
    if (SUBS[k]) { if(S.P?.g)refillAdminInventory(S.P.g,S.admin,CATALOG);return S.P?subGet(k):null; }
    if (k === 's3user') return JSON.stringify({ name: S.P ? S.P.name : '', admin: S.admin, uid: S.user ? S.user.uid : '' });/* fix38: uid ให้ s4store แยกสำรองต่อบัญชี */
    const L = S.P && S.P.g && S.P.g._ls; /* fix43: จำโปรไฟล์ของจำเป็นของเลย์เอาต์ตอนอ่าน (ก่อนชิ้นใหม่ถูกเขียนทับ) */if(L&&/^s4deco-[^#]+$/.test(k)&&k in L){try{const MP=window.__s4mustProfHost||(window.__s4mustProfHost={});if(!MP[k]){const m=JSON.parse(L[k]||'{}');const lk=Object.keys(m).find(q=>/layout|decor/.test(q));let raw=lk?m[lk]:null;if(raw&&typeof raw==='object'&&raw.$chunks){let out='';for(let i=1;i<=raw.$chunks;i++){const p=L[k+'#'+lk+'#'+i];if(typeof p!=='string'){out=null;break;}out+=p;}raw=out;}if(typeof raw==='string'){const c={veg:0,house:0,barn:0,stall:0,mailbox:0,plot:0};const a=JSON.parse(raw);const rows=Array.isArray(a)?a:(a&&Array.isArray(a.d)?a.d:[]);const gh=rows.filter(r=>Array.isArray(r)&&r[0]==='ghouse');for(const r of rows){if(!Array.isArray(r))continue;const t=r[0];if(t in c&&t!=='veg')c[t]++;if(t==='plot'){const x=+r[1],z=+r[2];if(!gh.some(g=>{const q=(+g[3]||0)%2,gw=q?8:11,gd=q?11:8;/* fix160 */return x>=+g[1]&&z>=+g[2]&&x+3<=+g[1]+gw&&z+3<=+g[2]+gd;}))c.veg++;}}MP[k]=c;}}}catch(e){}}return L && k in L ? L[k] : null;
  },
  set(k, v) { lastSetError = null; try { hostSet(k, v); } catch (e) { throw setFailed(e); } },
  get lastSetError() { return lastSetError; },
  /* fix43: หน้า 3D ถามว่าส่วนเซฟโมดูลนี้มีอยู่ไหม — hasPart = ที่โหลดไว้ในเครื่อง · partExists = อ่านจากเซิร์ฟเวอร์ตรง ๆ (กันสร้างฟาร์มเริ่มต้นทับของจริง) */
  hasPart(k){try{const id='module-'+encodeURIComponent(String(k)).replaceAll('.','%2E');return !!((store&&store.parts&&store.parts.has(id))||(S.P&&S.P.g&&S.P.g._ls&&(k in S.P.g._ls)));}catch(e){return false;}},
  partExists(k){if(!S.user)return Promise.reject(new Error('ยังไม่ได้เข้าสู่ระบบ'));const id='module-'+encodeURIComponent(String(k)).replaceAll('.','%2E');return getDocFromServer(doc(db,'players',S.user.uid,'saves',id)).then(d=>d.exists());},
  del(k) { const L = S.P && S.P.g && S.P.g._ls; if (L && k in L) {s4ChunkEnsure(k);/* fix129save */ delete L[k]; change('g'); } },
  serverNow:()=>serverNow(),
  syncClock:()=>syncClock(),
  cloudIdle:()=>cloudPromise?cloudPromise.catch(()=>{}):Promise.resolve(),/* fix38: รอให้รายการก่อนหน้าเสร็จ */
  cloudBusy:()=>!!cloudBusy,
  barnRelease(type,slot,born){if(barnReleases.size<200)barnReleases.add(type+':'+slot+':'+born);},
  openMail: () => openMail(), logout: () => logout(), mailCount: () => (S.P && S.P.mailCount) || 0,
  ask(title, body, okLabel, fn) { const acts = [{ t: okLabel ? 'ยกเลิก' : 'ปิด', c: 'gray' }]; if (okLabel) acts.push({ t: okLabel, f: fn }); modal(`<h2>${title}</h2><div>${body}</div>${okLabel ? '' : '<p class="note">ของยังไม่พอ เก็บเพิ่มอีกนิดนะ</p>'}`, acts); }
};
// fix13: every scene document gets its own Host handle, tagged with a generation and the part ids its screen loaded.
// When the scene is retired (navigation, reload, admin overlay) the handle stops saving, so a page that is still running
// (slow unload, timers) can never write its stale snapshot into the parts of the next screen.
let sceneGen=0,staleSaves=0;
function sceneHost(ids){
  const gen=++sceneGen,scope=ids?[...ids]:null,h=Object.create(HOST_BASE);
  /* fix119 🐾 หน้ารวมสัตว์เลี้ยง: แผงที่เปิดอยู่บันทึกได้เฉพาะส่วนของชนิดตัวเอง (เหมือนตอนแยกหน้า) ส่วนของชนิดอื่นไม่ถูกแตะ */const petsScope=()=>{if(!scope||S.screen!=='pets')return scope;const own=SCREEN_PARTS[window.__petsSrc]||SCREEN_PARTS.dog,oth=[...SCREEN_PARTS.dog,...SCREEN_PARTS.catpen,...SCREEN_PARTS.backyard].filter(id=>!own.includes(id));return scope.filter(id=>!oth.includes(id));};
  h.set=function(k,v){if(gen!==sceneGen){staleSaves++;return;}lastSetError=null;try{hostSet(k,v,petsScope());}catch(e){throw setFailed(e);}};
  h.del=function(k){if(gen!==sceneGen){staleSaves++;return;}HOST_BASE.del(k);};
  return h;
}
window.__HOST = sceneHost(null);
window.__rdCatch=async o=>{return;/* s6cut: ไม่มีระบบจับกวางแล้ว */try{const m=await import('./reindeer-catch.js');m.openCatch({Host:window.__HOST,goPen:()=>{try{goScreen('reindeer');}catch(e){}},...o});}catch(e){console.log('rdCatch',e&&e.message);}};/* fix122 */
/* fix129save */const s4PartId=k=>'module-'+encodeURIComponent(String(k)).replaceAll('.','%2E');
function s4ChunkIds(g){const out=[];try{const L=(g&&g._ls)||{};for(const [k,v] of Object.entries(L)){if(!/^s4deco-/.test(k)||k.includes('#'))continue;let m=null;try{m=JSON.parse(v||'{}');}catch(e){}if(!m||typeof m!=='object')continue;for(const [kk,x] of Object.entries(m))if(x&&typeof x==='object'&&x.$chunks>0)for(let i=1;i<=Math.min(40,Number(x.$chunks)||0);i++)out.push(s4PartId(k+'#'+kk+'#'+i));}}catch(e){}return out;}
function s4ChunkEnsure(k){try{if(!store||!store.activeIds||!/^s4deco-[^#]*#/.test(k))return;const id=s4PartId(k);if(store.activeIds.has(id))return;if(store.loadedIds.has(id)){store.activeIds.add(id);return;}const A=store.activeIds;store.loadIds([id]).then(()=>{if(store.activeIds===A){A.add(id);change('g');}}).catch(e=>console.warn('s4chunk',e&&e.message));}catch(e){}}
function hostSet(k, v, scope) {
    if (!S.P || S.blocked) { setFailed(new Error(S.blocked ? 'เครื่องนี้หยุดบันทึกแล้ว ของยังไม่เปลี่ยน' : 'ยังโหลดเซฟไม่เสร็จ ของยังไม่เปลี่ยน')); return; }
    if (k === GAME_KEY) { /* fix29: หน้าต้องอ่านเซฟสำเร็จก่อน จึงเขียนทับได้ */if(window.__gameRead!==sceneGen){/* fix36: ครั้งแรกซิงก์ค่าเข้าหน้าที่เปิดอยู่ (ไม่โหลดทั้งหน้า = ไม่เด้ง) · ซ้ำภายใน 10 วิ ค่อยโหลดใหม่ */const now=Date.now();const again=now-(window.__fix29SyncAt||0)<10000;window.__fix29SyncAt=now;console.warn('fix29: หน้านี้ยังไม่ได้อ่านเซฟ ไม่บันทึกทับ → '+(again?'โหลดใหม่':'ซิงก์ค่า'));try{if(!again){if(!sceneApplyLive()){if(now-(window.__fix29ReloadAt||0)>3000){window.__fix29ReloadAt=now;setTimeout(()=>reloadScreen('fix29 หน้ายังไม่อ่านเซฟ (ซิงก์ไม่ได้)'),50);}}}else if(now-(window.__fix29ReloadAt||0)>3000){window.__fix29ReloadAt=now;setTimeout(()=>reloadScreen('fix29 หน้ายังไม่อ่านเซฟ ซ้ำ'),50);}}catch(e){}return;}let o; try { o = JSON.parse(v); } catch (e) { throw new Error('ข้อมูลเซฟของหน้านี้ไม่ถูกต้อง ยังไม่ได้บันทึก'); }if(meritShift&&o&&typeof o==='object')o.merit=(Number(o.merit)||0)+meritShift;/* fix20: กุศลที่เซิร์ฟเวอร์หักระหว่างที่หน้านี้ไม่ได้โหลดใหม่ */ /* fix29: กุศลเป็นส่วนต่างจากค่าที่หน้าอ่านไป (ชุดเดียว · แทน fix21 ที่ซ้อน 3 ชุดแล้วหักกันเอง) */{const cur=Number(S.P.g.merit)||0,seen=Number(o.merit);if(!Number.isFinite(seen)){o.merit=cur;}else{const base=typeof window.__meritBase==='number'?window.__meritBase:cur;const d=seen-base;let nv=Math.round(Math.max(0,cur+d)*1e5)/1e5;if(nv<cur&&((cur>=1e5&&nv<cur*.5)||(cur>=1e3&&nv<=0))){console.warn('fix29 กันกุศลหาย (เงียบ)',{cur,seen,base,nv});nv=cur;}if(base!==cur)console.warn('fix29 กุศลเปลี่ยนระหว่างเปิดหน้า',base,'→',cur,'ส่วนต่างจากหน้า',d);o.merit=nv;window.__meritBase=seen;}}if(S.screen==='farm')o.farms=S.P.g.farms;const ls = S.P.g && S.P.g._ls; if(ls)o._ls=ls;else delete o._ls; if (JSON.stringify(S.P.g) === JSON.stringify(o)) return; o.sub ||= {};if(S.P.g.sub?.campaigns)o.sub.campaigns=clone(S.P.g.sub.campaigns);else delete o.sub.campaigns;/* S4 ตัวละคร: เซิร์ฟเวอร์เป็นเจ้าของ sub.char · bag.outfit · บัตรศัลยกรรม (หน้าในเกมห้ามเขียนทับด้วยสำเนาเก่า) */if(S.P.g.sub?.char)o.sub.char=clone(S.P.g.sub.char);else delete o.sub.char;if(o.bag||S.P.g.bag?.outfit){o.bag ||= {};if(S.P.g.bag?.outfit)o.bag.outfit=clone(S.P.g.bag.outfit);else delete o.bag.outfit;if(o.bag.item||S.P.g.bag?.item?.surgery!=null){o.bag.item ||= {};if(S.P.g.bag?.item?.surgery!=null)o.bag.item.surgery=S.P.g.bag.item.surgery;else delete o.bag.item.surgery;}}/* fix27: กระเป๋า/สต็อก เป็นส่วนต่าง */{const B=window.__invBase;if(B){const sent=invSnap(o);if(o.bag)invDelta(B.bag,S.P.g.bag,o.bag,'กระเป๋า');for(const id in (o.sub||{})){const u=o.sub[id];if(!u||typeof u!=='object')continue;for(const k of INV_SUBKEYS){if(u[k]&&typeof u[k]==='object')invDelta(B.sub&&B.sub[id]&&B.sub[id][k],S.P.g.sub&&S.P.g.sub[id]&&S.P.g.sub[id][k],u[k],id+'.'+k);}}if(sent)window.__invBase=sent;}}const merged=store.mergeProjection(S.P.g,o,scope);/* fix29 */if(invWipe(S.P.g,merged,S.screen||'หน้าเกม')){showSave('🛡️ ข้อมูลกระเป๋าในหน้านี้ไม่ตรงกับล่าสุด กำลังโหลดใหม่…',true);try{if(Date.now()-(window.__fix29ReloadAt||0)>3000){window.__fix29ReloadAt=Date.now();setTimeout(reloadScreen,50);}}catch(e){}return;}assertInventory(merged,S.P.g);queueGameplay(S.P.g,merged,S.screen==='pets'?(window.__petsSrc||'dog'):S.screen,campaignBoxes.splice(0));S.P.g = merged; change('g'); return; }
    if (k === 's3user') return;
    if (SUBS[k]) { subSet(k, v, scope); return; }
    if(/^s4deco-[^#]*#/.test(k))s4ChunkEnsure(k);/* fix129save */
    if (new TextEncoder().encode(String(v)).length > LS_CAP) { showSave('ข้อมูล '+k+' ใหญ่เกินขอบเขต ยังไม่ได้บันทึก', true); throw new Error('ข้อมูลระบบใหญ่เกินขอบเขต'); }
    S.P.g = S.P.g || {}; S.P.g._ls = S.P.g._ls || {};
    if(/^s4deco-/.test(k)&&!k.includes('#')){try{const cntL=x=>{try{const m=JSON.parse(x||'{}');const lk=Object.keys(m).find(q=>/layout|decor/.test(q));if(lk&&m[lk]&&typeof m[lk]==='object'&&m[lk].$chunks)return -1;/* fix36: เลย์เอาต์ถูกแบ่งชิ้น (s4store ตรวจเอง) */const a=lk?JSON.parse(m[lk]):null;return Array.isArray(a)?a.length:(a&&Array.isArray(a.d)?a.d.length:0);}catch(e){return 0;}};/* fix43: ของจำเป็น (แปลงผักนอกกรีนเฮาส์/บ้าน/โรงนา/แผง/ตู้) ลดลง → ไม่รับ ไม่ว่าโหมดไหน · เลย์เอาต์แบ่งชิ้น: ต่อชิ้นจาก _ls (ชิ้นใหม่ถูกเขียนก่อนคีย์หลักเสมอ) */
    /* fix160: ชุดที่ s4store อนุมัติแล้ว (ระบบจัดเอง/สวนเดิม) มากับ $sys ค่าใหม่ → ไม่กันซ้ำ */let sys160=false;try{const HS=window.__s4hostSys||(window.__s4hostSys={});if(!(k in HS)){try{HS[k]=JSON.parse(S.P.g._ls[k]||'{}').$sys||'';}catch(e){HS[k]='';}}const y=JSON.parse(v||'{}').$sys||'';if(y&&y!==HS[k]){sys160=true;HS[k]=y;}}catch(e){}
    try{const MP=window.__s4mustProfHost||(window.__s4mustProfHost={});const rowsOf=x=>{try{const m=JSON.parse(x||'{}');const lk=Object.keys(m).find(q=>/layout|decor/.test(q));if(!lk)return null;let raw=m[lk];if(raw&&typeof raw==='object'&&raw.$chunks){let out='';for(let i=1;i<=raw.$chunks;i++){const p=S.P.g._ls[k+'#'+lk+'#'+i];if(typeof p!=='string')return null;out+=p;}raw=out;}return raw;}catch(e){return null;}};
      const prof=x=>{const raw=rowsOf(x);if(raw==null)return null;const c={veg:0,house:0,barn:0,stall:0,mailbox:0,plot:0};const a=JSON.parse(raw);const rows=Array.isArray(a)?a:(a&&Array.isArray(a.d)?a.d:[]);const gh=rows.filter(r=>Array.isArray(r)&&r[0]==='ghouse');for(const r of rows){if(!Array.isArray(r))continue;const t=r[0];if(t in c&&t!=='veg')c[t]++;if(t==='plot'){const x=+r[1],z=+r[2];if(!gh.some(g=>{const q=(+g[3]||0)%2,gw=q?8:11,gd=q?11:8;/* fix160 */return x>=+g[1]&&z>=+g[2]&&x+3<=+g[1]+gw&&z+3<=+g[2]+gd;}))c.veg++;}}return c;};
      const nm=prof(v);if(nm){const om=MP[k]||prof(S.P.g._ls[k]);if(om&&(om.plot||om.house)&&nm.plot+nm.house>0){const bad=[];for(const q of ['veg','house','barn','stall','mailbox'])if(nm[q]<om[q]&&!(q==='veg'&&(nm[q]>=24||(om[q]>24&&nm[q]>=23)))/* fix45 */)bad.push(q+' '+om[q]+'→'+nm[q]);if(bad.length&&!sys160){console.warn('host: ไม่บันทึกเลย์เอาต์ '+k+' ของจำเป็นหาย: '+bad.join(' · '));window.__s4hostMustBlocked=(window.__s4hostMustBlocked||0)+1;window.__s4hostBlocked=(window.__s4hostBlocked||0)+1;return;}}MP[k]=nm;}}catch(e){}
    const o=cntL(S.P.g._ls[k]),n=cntL(v);let ue=false;try{ue=JSON.parse(v||'{}').$edit==='1';}catch(e){}/* fix41: ชุดจากโหมดแต่ง = ตั้งใจ */if(!ue&&!sys160&&o>=15&&n>=0&&n<o*.6){/* fix36: ยอมเมื่อยืนยันซ้ำ (จำนวนเท่าเดิม ≥3 ครั้ง ห่าง ≥6 วิ) */const B=window.__s4hostBlk||(window.__s4hostBlk={});const b=B[k],now=Date.now();if(b&&Math.abs(b.n-n)<=Math.max(2,n*.05)){if(now-b.at>=6000){b.times++;b.at=now;}if(b.times>=3){console.warn('host: ยอมบันทึกเลย์เอาต์ '+k+' ตามที่จัดใหม่ (ยืนยันซ้ำ)',o,'→',n);delete B[k];}else{window.__s4hostBlocked=(window.__s4hostBlocked||0)+1;return;}}else{B[k]={n,at:now,times:1};console.warn('host: ไม่บันทึกเลย์เอาต์ '+k+' ของหาย '+o+'→'+n);window.__s4hostBlocked=(window.__s4hostBlocked||0)+1;return;}}}catch(e){}}
    S.P.g._ls[k] = String(v); change('g');
}
/* fix36 🔔 กระดิ่งกุศลลด · fix37: การ์ดแจ้งเตือนน่ารัก มีรูปไอเทม/ไอคอน เด้งใต้กระดิ่ง ไม่บังจอ · แตะ = รายการย้อนหลัง (มีรูป) */
window.__s4bell=(()=>{const PIC=w=>/กล่องดนตรี/.test(w)?'images/prank-musicbox.webp':/นาฬิกา/.test(w)?'images/prank-hourglass.webp':/หีบ/.test(w)?'images/prank-coffin.webp':/หัวใจ/.test(w)?'images/prank-heart.webp':/ขวด|ยาพิษ|ของแกล้ง|โดนปา/.test(w)?'images/s6mk-poison-1.webp':/แกล้ง|ปีศาจ|จอมแสบ/.test(w)?'images/prank-bat.webp':null;
 const ICON=w=>/ระเบิด/.test(w)?'💥':/ปีศาจ|จอมแสบ|หีบของขวัญ|หีบของเล่น|กล่องดนตรี|นาฬิกาทราย|หัวใจทับทิม|แกล้ง/.test(w)?'😈':/ปล้น/.test(w)?'🏴‍☠️':/ตัด/.test(w)?'🪓':/ขวด|ยาพิษ|ของแกล้ง|โดนปา/.test(w)?'❄️':/โคม|ศึก/.test(w)?'🏮':/นคร|ของขวัญ|แต่งงาน/.test(w)?'🏙️':/เรือ|แข่ง/.test(w)?'🚣':'📉';
 const TITLE=w=>/ระเบิดคาตัว/.test(w)?'ระเบิดคาตัว!':/โดนแกล้ง/.test(w)?'โดนแกล้งแล้ว!':/ปล้น/.test(w)?'โดนปล้น!':/ตัด/.test(w)?'โดนตัดต้นไม้!':/ขวด|ยาพิษ|ของแกล้ง|โดนปา/.test(w)?'โดนของแกล้ง!':'กุศลถูกหัก';
 const seenKey=()=>'s4bell-seen-'+(S.user&&S.user.uid||'');let rows=[],lastAt=0;
 const label=x=>{let txt='',d=x.delta;if(x.note)txt=x.note;else if(x.why&&x.why.length){const w=x.why[0];txt=w.t+' '+(w.msg||'');d=w.m||x.delta;}else txt=x.src==='client'?'กุศลลดจากเครื่องผู้เล่น ('+(x.system||'หน้าเกม')+')':'ระบบ '+(x.system||'')+' '+(x.type||'');
  const parts=txt.split(': ');const sub=(parts.length>1?parts.slice(1).join(': '):txt).replace(/^[^\wก-๙]+/,'');return {i:ICON(txt),t:TITLE(txt),sub,d,pic:PIC(txt)};};
 const css=()=>{if(document.getElementById('s4bellCss'))return;const st=document.createElement('style');st.id='s4bellCss';st.textContent='#s4bell{position:fixed;left:.5rem;top:calc(env(safe-area-inset-top,0px) + 2.9rem);z-index:69;width:32px;height:32px;border-radius:50%;border:2px solid #fff;background:linear-gradient(180deg,#ffd1e6,#ff9cc6);color:#7a1f47;font-size:15px;line-height:1;padding:0;display:none;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(255,126,182,.4)}#s4bell i{position:absolute;top:-5px;right:-5px;min-width:17px;height:17px;border-radius:9px;background:#ff4d6d;color:#fff;font:800 10px/17px Mali,sans-serif;font-style:normal;padding:0 4px;display:none;border:2px solid #fff}#s4bell.ring{animation:s4ring .6s ease}@keyframes s4ring{0%,100%{transform:rotate(0)}25%{transform:rotate(-18deg)}50%{transform:rotate(14deg)}75%{transform:rotate(-8deg)}}'+
  '.s4bcard{position:fixed;left:.5rem;z-index:70;display:flex;align-items:center;gap:8px;max-width:min(78vw,300px);background:linear-gradient(135deg,#fff7fb,#ffe4f0);border:2px solid #ffb3d1;border-radius:18px;padding:6px 10px 6px 6px;box-shadow:0 6px 18px rgba(176,42,91,.18);font-family:Mali,sans-serif;color:#5a2a44;transform:translateX(-110%);transition:transform .35s cubic-bezier(.2,1.2,.4,1),opacity .3s;opacity:0;cursor:pointer}.s4bcard.on{transform:none;opacity:1}.s4bcard .pc{width:40px;height:40px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;flex:none;overflow:hidden;border:1.5px solid #ffd3e6}.s4bcard .pc img{width:100%;height:100%;object-fit:contain}.s4bcard b{display:block;font-size:.85rem;line-height:1.2}.s4bcard small{display:block;font-size:.72rem;color:#9a5d7c;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}.s4bcard .amt{color:#B02A44;font-weight:800;font-size:.8rem}'+
  '.s4brow{display:flex;gap:.55rem;align-items:center;padding:.4rem 0;border-bottom:1px dashed rgba(176,42,91,.15)}.s4brow .pc{width:40px;height:40px;border-radius:12px;background:#fff0f6;display:flex;align-items:center;justify-content:center;font-size:20px;flex:none;overflow:hidden;border:1.5px solid #ffd3e6}.s4brow .pc img{width:100%;height:100%;object-fit:contain}.s4brow .tx{flex:1;min-width:0;font-size:.86rem}.s4brow .tx small{display:block;font-size:.74rem;color:#9a5d7c}.s4brow .amt{color:#B02A44;font-weight:800;white-space:nowrap}';document.head.appendChild(st);};
 const el=()=>{let b=$('#s4bell');if(b)return b;css();b=document.createElement('button');b.id='s4bell';b.type='button';b.setAttribute('aria-label','ประวัติกุศลลด');b.innerHTML='🔔<i></i>';b.onclick=()=>open();document.body.appendChild(b);return b;};
 const unseen=()=>{let seen=0;try{seen=Number(localStorage.getItem(seenKey()))||0;}catch(e){}return rows.filter(x=>x.ms>seen);};
 const draw=()=>{const b=el();const u=unseen();b.style.display=rows.length?'flex':'none';const dot=b.querySelector('i');dot.style.display=u.length?'block':'none';dot.textContent=u.length>9?'9+':String(u.length);};
 const pic=L=>'<span class="pc">'+(L.pic?'<img src="'+L.pic+'" alt="" onerror="this.replaceWith(document.createTextNode(\''+L.i+'\'))">':L.i)+'</span>';
 const open=()=>{try{localStorage.setItem(seenKey(),String(Date.now()));}catch(e){}draw();css();const html='<h2>🔔 กุศลที่ถูกหัก</h2><p class="note" style="font-size:.82rem">โดนแกล้ง · ระเบิดคาตัวจากไอเทมจอมแสบที่ถือเกิน 48 ชม. · โดนตัด/ปล้น · อื่น ๆ (ย้อนหลัง 30 รายการ)</p>'+(rows.length?rows.slice(0,30).map(x=>{const L=label(x);return '<div class="s4brow">'+pic(L)+'<div class="tx"><b>'+esc(L.t)+'</b> <span class="amt">'+(L.d>0?'+':'')+fmt(L.d)+'</span><small>'+esc(L.sub.slice(0,90))+'</small><small>'+esc(new Date(x.ms).toLocaleString('th-TH',{hour12:false,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))+' · กุศล '+fmt(x.from)+' → '+fmt(x.to)+'</small></div></div>';}).join(''):'<p style="text-align:center">ยังไม่มีรายการ 🎉</p>');modal(html);};
 const card=(L,x,i)=>{css();const c=document.createElement('div');c.className='s4bcard';c.style.top='calc(env(safe-area-inset-top,0px) + '+(5.4+i*3.6)+'rem)';c.innerHTML=pic(L)+'<div style="min-width:0"><b>'+L.i+' '+esc(L.t)+' <span class="amt">'+(L.d>0?'+':'')+fmt(L.d)+'</span></b><small>'+esc(L.sub.slice(0,60))+'</small></div>';c.onclick=()=>{c.remove();open();};document.body.appendChild(c);requestAnimationFrame(()=>c.classList.add('on'));setTimeout(()=>{c.classList.remove('on');setTimeout(()=>c.remove(),400);},5200+i*400);};
 const notify=u=>{/* การ์ดเล็กน่ารัก ไม่บังวิว: ไม่เกิน 3 ใบ เรียงใต้กระดิ่ง */const top=u.slice(0,3);top.forEach((x,i)=>setTimeout(()=>{try{const b=el();b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');card(label(x),x,i);}catch(e){}},700+i*450));};
 const refresh=async(force)=>{try{if(!S.user||!window.__call)return;const now=Date.now();if(!force&&now-lastAt<5*60000)return;lastAt=now;const r=await window.__call('meritHistoryCloud',{});const had=new Set(rows.map(x=>x.ms));rows=((r&&r.rows)||[]).filter(x=>x&&x.ms>=1796339763000/* fix120s5 */);draw();const fresh=unseen().filter(x=>!had.has(x.ms));if(fresh.length&&(force!=='quiet'))notify(fresh);}catch(e){}};
 window.__s4bellDemo=()=>{rows=[{ms:Date.now(),delta:-123456,from:9000000,to:8876544,note:'😈 โดนแกล้ง: ไอเทมจอมแสบในสวน −123,456'},{ms:Date.now()-1,delta:-100000,from:9100000,to:9000000,note:'💥 ระเบิดคาตัว: กล่องดนตรีหมู ×1 (ถือไว้เกิน 48 ชม. ไม่ส่งออก)'},{ms:Date.now()-2,delta:-50000,from:9150000,to:9100000,why:[{t:'🏴‍☠️ โดนปล้นเสบียง',msg:'ศึกโคมลอย บ้านดอกบัว',m:-50000}]}];draw();notify(rows);};
 return {refresh,open,rows:()=>rows,draw,label};})();
function renderGame(screen) {
  if (!document.getElementById('scr')) {
    $('#app').innerHTML = `<div id="gbar" class="gbar" hidden><button id="gback">🌱 กลับฟาร์ม</button><button id="gnav" aria-label="ทางลัดไประบบอื่น">🗺️</button><b id="gttl"></b></div><iframe id="scr" title="ในสวนของยัยหนู"></iframe><div id="ov" class="ov" hidden></div><div id="s4navP" hidden></div>`;
    $('#gback').onclick = () => goScreen('farm');
    /* S4 ข้อ 40: ทุกหน้ามีทางลัดไประบบอื่นตรง ไม่ต้องผ่านฟาร์มหลัก */
    $('#gnav').onclick = () => { const P=$('#s4navP'); if(!P.hidden){P.hidden=true;return;}
      const SYS=[['farm','🌾','ฟาร์ม'],['house','🏠','บ้าน'],['backyard','🍳','หลังบ้าน'],['barn','🐔','โรงเรือนสัตว์'],['birds','🦒','ซาฟารี'],['pets','🐾','สัตว์เลี้ยง'],/* s6cut-nav: ตัดกวางเรนเดียร์ออกจากเมนูไปที่ */['jigsaw','🧩','จิ๊กซอว์'],['goldfish','🐟','ปลาทอง 2027'],/* fix146 */['duckqueen','🦆','เป็ดฟ้าพญาไอ'],/* s6dq */['alpaca','🦙','ทุ่งอัลปาก้า'],['kidfly','✈️','บินเพื่อเด็ก'],/* s8kf */['fishing','🎣','ตกปลา'],['shop','📈','ตลาดสวน'],['neighborhood','🏘️','เนเบอร์ฮูด'],['boat','🚗','แข่งรถของเล่น'],['phrai','🧝','ศึกเอลฟ์ชิงดาว'],/* fix50 */['campaigns','🏅','แคมเปญ']];
      P.innerHTML='<div class="s4navB"><h3>🗺️ ไปที่…</h3><div class="s4navG">'+SYS.map(x=>'<button data-g="'+x[0]+'"><i>'+x[1]+'</i><span>'+x[2]+'</span></button>').join('')+'</div></div>';P.hidden=false;
      P.onclick=e=>{const b=e.target.closest('[data-g]');if(b){P.hidden=true;goScreen(b.dataset.g);}else if(e.target===P)P.hidden=true;}; };
    S.frame = $('#scr');
  }
  try{const g=sessionStorage.getItem('s4go');if(g){sessionStorage.removeItem('s4go');screen=g;}}catch(e){}/* fix28 */
  goScreen(screen);
}
/* fix18: อัปเดตอัตโนมัติ — เทียบแฮช app.js ใน index.html กับตัวที่กำลังรัน */
let __upd=null;async function __updCheck(){try{const me=(import.meta.url.match(/h=([0-9a-f]{8})/)||[])[1];if(!me)return;const t=await fetch('index.html?_='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'');const h=(t.match(/app\.js\?[^"']*h=([0-9a-f]{8})/)||[])[1];if(h&&h!==me){if(!__upd){__upd=h;try{toast('🆕 มีเวอร์ชันใหม่ จะอัปเดตให้ตอนเปลี่ยนหน้า');}catch(e){}}}}catch(e){}}
setTimeout(__updCheck,60000);setInterval(__updCheck,300000);
async function goScreen(n) {
  /* fix119 🐾 สวนหมา/สวนแมว = หน้ารวมสัตว์เลี้ยง (เปิดแผงของชนิดที่กดมา) */if(n==='dog'||n==='catpen'){try{sessionStorage.setItem('petsSp',n==='dog'?'dog':'cat');}catch(e){}n='pets';}
  if(__upd){try{sessionStorage.setItem('s4go',n);window.__s4logReload('อัปเดตเวอร์ชันใหม่ → '+n);}catch(e){}location.reload();return;}/* fix30: แอดมินก็อัปเดต */
  /* S4: ซีซั่นลอยกระทงไม่มีแรลลี่ (แรลลี่ฟักทองอยู่เฉพาะโหมดฮาโลวีน) */if(n==='funrun'){toast('🪷 ซีซั่นนี้ไม่มีแรลลี่นะ');return;}/* s7dq: จิ๊กซอว์เปิดใหม่ */
  if(n==='reindeer'||n==='tug'){toast('🎈 กิจกรรมนี้ปิดไปแล้วนะ');return;}/* s6cut-go */if (n === 'admin') { if (S.admin) openAdminOverlay(); return; }
  if (n === 'login') { logout(); return; }
  /* S4 นครยัยหนู: ผ่านประตูก่อน (ชุด 5 · บ้าน Lv.2 · รถ · น้ำมัน) → ฉากรถวิ่ง → เข้านคร */if(n==='city'&&S.screen!=='city'&&!S4CITY.pass){return s4CityGo();}if(n==='city')S4CITY.pass=false;
  /* S4: หน้า 2D ซีซัน 3 ของบ้าน/ป่า/โรงเรือน ไม่ใช่หน้าที่ผู้เล่นเข้าได้อีก (ระบบอยู่ในฟาร์ม 3D แล้ว) */
  if (n === 'house' || n === 'forest' || n === 'barn') { try{const f=S.frame&&S.frame.contentWindow;if(n==='house'&&f&&f.__S4B&&f.__S4B.house)return f.__S4B.house();if(n==='barn'&&f&&f.__S4B&&f.__S4B.zone)return f.__S4B.zone('barn');if(n==='forest'&&f&&f.__S4B&&f.__S4B.hact)return f.__S4B.hact('drinks');}catch(e){} toast('🌾 ระบบนี้อยู่ในฟาร์มแล้ว แตะที่อาคารในสวนได้เลย'); return; }
  if (!(n in SCREENS)) { toast('🚧 ส่วนนี้จะเปิดในอัปเดตถัดไป'); return; }
  if (S.navigating) return; S.navigating = true;
  if(S.frame)S.frame.style.pointerEvents='none';
  const prevIds=store&&store.activeIds?[...store.activeIds]:null;let retired=false;
  try {
    if(cloudPromise)await cloudPromise;try{flushFrames();}catch(e){}frameSave();await flush();/* fix38: ส่งของค้างหน้า 3D ก่อน */
    const ids=[...BASE_PARTS,...SCREEN_PARTS[n]];
    await store.loadIds(ids); // read the next screen's parts while the current page still owns the save scope
    // fix13: close the old page first (its Host handle stops saving, frame goes to about:blank and we wait for it),
    // save what it wrote before that, and only then switch the save scope to the new screen.
    try{flushFrames();}catch(e){}frameSave();retired=true;const nav=await blankScene();await flush();await petFlush();
    S.P.g=await store.loadIds(ids);{/* fix129save ชิ้นเลย์เอาต์ที่แบ่งไว้ ต้องโหลด+บันทึกด้วย */const ex=s4ChunkIds(S.P.g).filter(id=>!ids.includes(id));if(ex.length){ids.push(...ex);S.P.g=await store.loadIds(ids);}}store.activate(ids);if(inventoryIssues(S.P.g).length)await cloudAction('integrity',{type:'repair'});
    stopSceneSubscriptions();S.screen=n;
    const t=SCREENS[n];$('#gbar').hidden=!t;$('#gttl').textContent=t;document.body.classList.toggle('sub',!!t);
    showScene(n,ids,nav,'');
  }catch(e){toast(e.message||thaiError(e));if(retired){S.navigating=false;if(prevIds)store.activate(prevIds);reloadScreen();}}
  finally{S.navigating=false;if(S.frame&&!S.blocked)S.frame.style.pointerEvents='';}
}
/* fix17 🎭 ตั๋วดร็อปจากการดูแลสัตว์: สะสมกุศลที่ได้จากหน้าสัตว์ แล้วสุ่มบนเซิร์ฟเวอร์ตอนออกจากหน้า (หน้าเก่าปิดแล้ว ไม่ทับกระเป๋า) */
var petEarnBuf=0;
async function petFlush(){if(petEarnBuf<5000||!S.user||S.admin)return;const earned=Math.floor(petEarnBuf);petEarnBuf=0;try{await cloudAction('demon',{type:'petRoll',earned});}catch(e){}}
// Retire the scene in the frame: new inert Host handle (old page's saves are refused), navigate to about:blank and wait
// until the old document is gone (or 4 s; the refused handle already protects the save). Resolves with a navigation token.
let sceneNav=0;
/* fix38 🧭 เปลี่ยนหน้าใน iframe แบบไม่สร้างประวัติย้อนกลับ (ปัดขอบจอ/ปุ่มย้อนกลับจะไม่เด้งไปหน้าก่อน) */
function frameGo(f,url){S.frameUrl=url;let done=false;try{const w=f&&f.contentWindow;if(w&&w.location&&typeof w.location.replace==='function'){w.location.replace(url==='about:blank'?'about:blank':new URL(url,location.href).href);done=true;}}catch(e){}if(!done)f.src=url;}
function blankScene(){
  const nav=++sceneNav,f=S.frame;window.__HOST=sceneHost([]);
  let cur='';try{cur=S.frameUrl||(f&&typeof f.getAttribute==='function'&&f.getAttribute('src'))||'';}catch(e){}
  if(!f||typeof f.addEventListener!=='function'||!cur||cur==='about:blank'){if(f)frameGo(f,'about:blank');return Promise.resolve(nav);}
  return new Promise(done=>{
    let timer=0;
    const end=()=>{clearTimeout(timer);f.removeEventListener('load',onLoad);done(nav);};
    const onLoad=()=>{let href='';try{href=f.contentWindow.location.href;}catch(e){}if(href==='about:blank')end();};
    f.addEventListener('load',onLoad);timer=setTimeout(end,4000);frameGo(f,'about:blank');
  });
}
// Show a screen with a fresh Host handle scoped to the parts that screen loaded; a newer navigation wins.
function showScene(screen,ids,nav,extra){if(nav!==sceneNav||!S.frame)return false;meritShift=0;window.__HOST=sceneHost(ids);
  /* S4 ข้อ 119: เข้าหน้าใดก็ตามจากทางลัด → หน้าโหลด % ขึ้นทันที (ไม่มีจอเขียวว่าง) · หน้า 3D ส่งตัวเลขต่อเอง (s4zload) · หน้าธรรมดาปิดเมื่อโหลดเสร็จ */
  const L=window.__s4ld;if(L&&screen!=='loading'&&screen!=='farm'&&!L.on){try{L.show();L.set(8,'🚶 กำลังเดินไป…');}catch(e){}
    const f=S.frame;const onld=()=>{setTimeout(()=>{try{const w=f.contentWindow;if(L.on&&!(w&&w.__s4zl)&&!window.__s4zl)L.finish();}catch(e){if(L.on)L.finish();}},1200);};f.addEventListener('load',onld,{once:true});setTimeout(()=>{if(L.on&&!window.__s4zl)L.finish();},25000);}
  window.__s4zl=0;
  frameGo(S.frame,'scr-'+screen+'.html?v=ss4-nakorn1&h=b7ef5b8f'+extra);return true;}
/* S4 P1: หลังทำรายการคลาวด์ ไม่โหลดหน้าฉากใหม่ทั้งหน้า (ฟาร์ม 3D โหลด 10–60 วิ ทำให้กล่องสุ่ม/ATM ช้าและค้าง)
   → ส่งค่าล่าสุดเข้าหน้าที่เปิดอยู่แทน (__s4reload ใน scr-farm/scr-house/scr-forest + ฉาก 3D อ่านผ่าน bridge เอง) · โหลดใหม่เฉพาะหน้าที่ไม่รองรับ */
function sceneApplyLive(){try{const w=S.frame&&S.frame.contentWindow;if(!w)return false;let ok=false;
  const doc=w.document;if(w.__s4reload){w.__s4reload();ok=true;}
  for(const f of doc.querySelectorAll('iframe')){try{const c=f.contentWindow;if(c&&c.__s4reload){c.__s4reload();}}catch(e){}}
  try{if(typeof w.render==='function'&&ok)w.render();}catch(e){}
  return ok;}catch(e){return false;}}
/* fix36 🩺 จดเหตุผลที่หน้าโหลดใหม่ (ดูย้อนหลังได้ใน 🔍 ตรวจกุศล/เมนู) */window.__s4logReload=function(why){try{const L=JSON.parse(localStorage.getItem('s4-reloadlog')||'[]');L.push({t:Date.now(),s:S.screen||'',w:String(why||'').slice(0,80)});while(L.length>40)L.shift();localStorage.setItem('s4-reloadlog',JSON.stringify(L));}catch(e){}};
function reloadScreen(why) { try{window.__s4logReload(why||(new Error().stack||'').split('\n')[2]||'reloadScreen');}catch(e){} if (S.navigating) return; if(sceneApplyLive()){try{S.frame.dispatchEvent(new Event('load'));}catch(e){}return;} stopSceneSubscriptions();if (!S.frame || !S.screen) return;try{flushFrames();}catch(e){}/* fix38 */const screen=S.screen,ids=store&&store.activeIds?[...store.activeIds]:null;blankScene().then(nav=>showScene(screen,ids,nav,'&r=' + Date.now())); }
window.addEventListener('message', e => { if (e.data && e.data.go && S.frame && e.source === S.frame.contentWindow) goScreen(e.data.go); });
window.addEventListener('message', e => { if (e.data && e.data.petsSrc && S.frame && e.source === S.frame.contentWindow && S.screen==='pets' && ['dog','catpen','backyard'].includes(e.data.petsSrc)) window.__petsSrc = e.data.petsSrc; });
async function openAdminOverlay() { A.sendLoaded=false;try{await checkApi();if(cloudPromise)await cloudPromise;frameSave();await flush();stopSceneSubscriptions();if(S.frame)blankScene();const o=$('#ov');o.hidden=false;renderAdmin();}catch(e){toast(e.message||thaiError(e));} }
function itemsHtml(items) {
  return Object.entries(items || {}).map(([k, n]) => { const c = CAT[k]; return `<span>${c ? `<img src="${IMG(c.i)}" alt="">` : '🎁'}${esc(c ? c.n : k)} ×${fmt(n)}</span>`; }).join('');
}
function openBag() {
  const list = Object.entries(S.P.bag).filter(([, n]) => n > 0);
  modal(`<h2>🎒 กระเป๋า</h2>${list.length ? `<div class="items">${itemsHtml(Object.fromEntries(list))}</div>` : '<p class="note">กระเป๋ายังว่าง</p>'}`);
}

// ---------- ไปรษณีย์ ----------
// แต่ละซองคือ 1 เอกสาร กดรับ = เพิ่มของเข้ากระเป๋า + ลบซอง ในรายการเดียวกัน (รับซ้ำไม่ได้)
async function openMail(keep) {
  if(cloudPromise)await cloudPromise;
  // fix15f: เปิดซ้ำหลังกดรับ → ไม่แสดงหน้า "กำลังเปิดตู้…" และคงตำแหน่งที่เลื่อนไว้
  const mc=$('#mcard'),top=keep&&mc?mc.scrollTop:0;
  if(!keep)modal('<h2>📮 ไปรษณีย์</h2><p class="note">กำลังเปิดตู้…</p>', [{ t: 'ปิด', c: 'gray' }]);
  let docs = [];
  try { const q = query(collection(db, 'mail', S.user.uid, 'items'), orderBy('createdAt', 'desc'), limit(60)); docs = (await getDocs(q)).docs; }
  catch (e) { modal(`<h2>📮 ไปรษณีย์</h2><p>${thaiError(e)}</p>`); return; }
  const now = Date.now(), live = [], expired = [];
  docs.forEach(d => { const g = d.data(); (g.expireAt && g.expireAt.toMillis() < now ? expired : live).push({ id: d.id, ...g }); });
  expired.forEach(g => deleteDoc(doc(db, 'mail', S.user.uid, 'items', g.id)).catch(() => { }));
  // A page of 60 envelopes is not the full mailbox count. Keep the cloud counter.
  if (!live.length) { modal('<h2>📮 ไปรษณีย์</h2><p class="note">ยังไม่มีของในไปรษณีย์</p>'); return; }
  /* S4 ข้อ 138: หน้าไปรษณีย์ใหม่ — แท็บตามที่มา (แอดมิน/ระบบ/เพื่อน/มินิเกม) · การ์ดมีรูปของ · ตัวหนังสือน้อย */
  const srcOf=g=>{const id=String(g.id||''),fr=String(g.from||'');if(fr==='ยัยหนู'||/^[A-Za-z0-9]{15,}-\d+$/.test(id))return 'admin';if(fr==='เนเบอร์ฮูด'||/^nb-gift/.test(id))return 'friend';if(/^(boat|fishing|kang|gacha|br-|funrun|mg-|solo|minigame|tw-|treewar|bs-|mole|witch|candy|basket|pk-)/.test(id))return 'game';return 'system';};
  live.forEach(g=>g._src=srcOf(g));
  const TABS=[['all','📮 ทั้งหมด'],['admin','👑 ยัยหนู'],['system','🪷 ระบบ'],['friend','🎁 เพื่อน'],['game','🎮 มินิเกม']];
  const tab=(keep&&window.__mailTab)||'all';window.__mailTab=tab;
  const shown=tab==='all'?live:live.filter(g=>g._src===tab);
  const cnt=k=>k==='all'?live.length:live.filter(g=>g._src===k).length;
  const SRC_ICON={admin:'👑',system:'🪷',friend:'🎁',game:'🎮'};
  const card=g=>`<div class="mail2 ${g._src}"><div class="mh"><span class="ic">${esc(g.icon||SRC_ICON[g._src]||'🎁')}</span><div class="mt"><b>${esc(g.title)}</b>${g.msg?`<small>${esc(g.msg)}</small>`:''}</div></div>
    <div class="mi">${g.kusal?`<span class="chip k">🪷 ${fmt(g.kusal)}</span>`:''}${g.coins?`<span class="chip"><img src="${COIN_IMG}" alt="">×${fmt(g.coins)}</span>`:''}${Object.entries(g.items||{}).map(([k,n])=>{const c=CAT[k];return `<span class="chip">${c?`<img src="${IMG(c.i)}" alt="">`:'🎁'}<u>${esc(c?c.n:k)}</u>×${fmt(n)}</span>`;}).join('')}</div>
    <button class="btn sm" data-id="${g.id}">กดรับ</button></div>`;
  const html='<h2>📮 ไปรษณีย์ <small style="font-weight:600;color:#9a7a68">'+live.length+' ซอง</small></h2><div class="mtabs">'+TABS.map(([k,t])=>`<button class="${k===tab?'on':''}" data-mt="${k}">${t}${cnt(k)?`<em>${cnt(k)}</em>`:''}</button>`).join('')+'</div>'
    +(shown.length?shown.map(card).join(''):'<p class="note" style="text-align:center">ไม่มีซองในหมวดนี้</p>')
    +(shown.length>1?`<button class="btn" id="mAll" style="width:100%;margin:.4rem 0">🎁 รับทั้งหมดในหมวดนี้ (${shown.length} ซอง)</button>`:'')
    +`<p class="note">กดรับแล้วซองหายทันที · ซองทั่วไปหมดอายุใน ${MAIL_DAYS} วัน</p>`;
  modal(html, [{ t: 'ปิด', c: 'gray' }]);if(top)$('#mcard').scrollTop=top;
  $('#mcard').querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{window.__mailTab=b.dataset.mt;openMail(true);});
  $('#mcard').querySelectorAll('[data-id]').forEach(b => b.onclick = () => claim(b.dataset.id, b));
  const all=$('#mAll');if(all)all.onclick=async()=>{all.disabled=true;all.textContent='กำลังรับ…';let n=0;for(const g of shown){const ok=await claim(g.id,null,true);if(ok===false)break;n++;all.textContent='กำลังรับ… '+n+'/'+shown.length;}if(!hwOpen())reloadScreen();toast('🎒 รับแล้ว '+n+' ซอง เข้ากระเป๋าเรียบร้อย');refreshBar();openMail(true);};
}
/* S4 ข้อ 137: เอฟเฟกต์ของบินเข้ากระเป๋า (จากปุ่มที่กด → มุมซ้ายบน) */
function flyToBag(from,icon){try{const r=from&&from.getBoundingClientRect?from.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};for(let i=0;i<5;i++){const e=document.createElement('span');e.textContent=icon||'🎁';e.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;z-index:10000;font-size:22px;pointer-events:none;transition:all .75s cubic-bezier(.3,-.2,.6,1);transform:translate(-50%,-50%) scale(1)`;document.body.appendChild(e);setTimeout(()=>{e.style.left=(28+i*4)+'px';e.style.top=(24+i*2)+'px';e.style.opacity='0';e.style.transform='translate(-50%,-50%) scale(.4)';},40+i*70);setTimeout(()=>e.remove(),1000);}}catch(e){}}
function gpath(k) { const c = CAT[k], p = c ? c.p : 'pend.' + k; return p.startsWith('pend.') || p.startsWith('sub.') ? 'g.' + p : 'g.bag.' + p; }
function addPath(o, path, n) { const ks = path.split('.'); let t = o; while (ks.length > 1) { const x = ks.shift(); t[x] = t[x] || {}; t = t[x]; } t[ks[0]] = (t[ks[0]] || 0) + n; }
async function claim(id, btn, quiet) {
  busy(btn, true, 'กำลังรับ…'); if(cloudPromise)await cloudPromise;frameSave();
  const mref = doc(db, 'mail', S.user.uid, 'items', id);
  let got;
  // fix16: ระหว่างรับของ หยุดรับเซฟจากหน้าฉาก (ตัวจับเวลาสัตว์) ไม่ให้บันทึกชนกันจนของหาย · เสร็จแล้วโหลดฉากใหม่
  const H=window.__HOST,held=H?{set:H.set,del:H.del}:null;let release;
  try {
    await flush();
    if(H){H.set=()=>{};H.del=()=>{};}
    S.claiming=new Promise(r=>{release=r;});
    got = await store.claimMail(mref, (game, mail) => {
      const release=mail.escrowRelease;if(release&&game.sub?.minigames?.escrows?.[release.system]?.round===release.round)delete game.sub.minigames.escrows[release.system];
      /* fix36 🎁 ซองมีของตกแต่งที่หน้าเกมรุ่นนี้ยังไม่รู้จัก → ไม่รับ (ของอยู่ในซองต่อ) ให้รีเฟรชก่อน */{const unk=Object.keys(mail.items||{}).filter(k=>/^decor-/.test(k)&&!CAT[k]);if(unk.length)throw Object.assign(new Error('old-client'),{thai:'ซองนี้มีของรุ่นใหม่ ('+unk.length+' ชิ้น) กรุณารีเฟรชหน้าเกม 1 ครั้งแล้วค่อยกดรับ'});}
      if (mail.kusal) game.merit = Math.round(((game.merit || 0) + mail.kusal)*1e5)/1e5;
      for (const [k,n] of Object.entries(mail.items || {})) addPath(game, gpath(k).slice(2), n);
      {let dn=0;for(const [k,n] of Object.entries(mail.items||{}))if(/^decor-/.test(k))dn+=Math.max(0,Number(n)||0);if(dn)setTimeout(()=>{try{window.__HOST?.nbReport?.('decor',dn);}catch(e){}},0);}/* S4 ภารกิจชุมชน: ได้ของแต่งจากจดหมาย */
      refillAdminInventory(game,S.admin,CATALOG);
    });
  } catch (e) { busy(btn, false, 'กดรับ'); if (e.code === 'save/conflict') otherDevice(); else if (e.thai) { toast(e.thai); if(!quiet)openMail(true); } else toast(thaiError(e)); return false; }
  finally { if(H&&held){H.set=held.set;H.del=held.del;} S.claiming=null; release?.(); }
  // ส่งขึ้นระบบสำเร็จแล้ว จึงเพิ่มในเครื่องให้ตรงกัน
  S.P.coins += got.coins || 0; S.P.mailCount = Math.max(0, S.P.mailCount - 1);
  S.P.g=joinGame(store.parts.values());
  refillAdminInventory(S.P.g,S.admin,CATALOG);
  flyToBag(btn||$('#mAll'),got.kusal?'✨':'🎁');
  if(quiet)return true;
  if(!hwOpen())reloadScreen();
  toast('รับแล้ว เข้ากระเป๋าเรียบร้อย'); refreshBar(); openMail(true);return true;
}

// ---------- ศูนย์แอดมิน ----------
const A = { tab: 'send', players: null, sel: new Set(), gift: { title: 'ของขวัญจากยัยหนู', msg: '', icon: '🎁', kusal: 0, coins: 0, items: {} }, q: '' };
async function loadPlayers(force) {
  if (A.players && !force) return A.players;
  const snap = await getDocs(collection(db, 'players'));
  A.players = snap.docs.map(d=>{const data=d.data();return {uid:d.id,...data,g:{merit:data.displayMerit??data.g?.merit??0},_size:data.maxPartBytes||sizeOf(data)};});
  A.players.sort((a,b)=>(a.name||'').localeCompare(b.name||'','th'));
  return A.players;
}
function renderAdmin() {
  const host = $('#ov') && !$('#ov').hidden ? $('#ov') : $('#app');
  host.innerHTML = `<div class="home" style="background:#FFF4EA"><div class="page">
    <div class="row"><button class="btn sm gray" id="aBack">‹ กลับ</button><b style="font-size:1.05rem">👑 ศูนย์แอดมิน</b></div>
    <div class="atabs">${[['approvals', '📋 สมาชิกใหม่ ('+pendingCount+')'], ['send', '🎁 ส่งของ'], ['nb', '🏘️ เนเบอร์ฮูด'], ['rumor', '📰 ข่าวลือ'], ['demon', '🎭 บันทึกแกล้ง'], ['atm', '🏧 ATM'], ['stats', '📊 สถิติ'], ['char', '🎭 ตัวละครผู้เล่น'], ['city', '🏙️ นคร/ประกวด'], ['players', '👥 ผู้เล่น'], ['reset', '🧹 เริ่มศูนย์'], ['inventory', '🎒 ตรวจของ'], ['backup', '💾 สำรอง/กู้คืน'], ['settings', '⚙️ ตั้งค่าเกม'], /* s6deer: ไม่มีแท็บครัวซานต้า */['kf', '✈️ บินเพื่อเด็ก'], /* s8kf */['dq', '🦆 เป็ดฟ้าพญาไอ'], ['jig7', '🧩 จิ๊กซอว์'], /* s6dq */['gfevent', '🐟 สรุปปลาทอง']/* s6cut: ไม่มีแท็บชักเย่อ */].map(([k, t]) => `<button data-t="${k}" class="${A.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div id="aBody"></div></div></div>`;
  $('#aBack').onclick = () => { const o = $('#ov'); if (o && !o.hidden) { o.hidden = true; o.innerHTML = ''; reloadScreen(); } else renderClosed(); };
  document.querySelectorAll('.atabs button').forEach(b => b.onclick = () => { A.tab = b.dataset.t; renderAdmin(); });
  A.fresh=true;({ approvals: tabApprovals, send: tabSend, nb: tabNb, rumor: tabRumor, demon: tabDemon, atm: tabAtm, stats: tabStats, char: tabChar, city: tabCity, players: tabPlayers, reset: tabReset, inventory: tabInventory, backup: tabBackup, settings: tabSettings, santa: tabSanta, kf: tabKf, /* s8kf */dq: tabDq, jig7: tabJig7, /* s6dq */gfevent: tabGfEvent, tug: tabTug })[A.tab]();
}
/* fix15f: แท็บแอดมินวาดตัวเองซ้ำ (กดเพิ่มของ/เลือกคน/อนุมัติ) → คงตำแหน่งที่เลื่อนไว้ ทั้งหน้าและรายการย่อย */
const ADMIN_LISTS=['.as-pick','.as-chips','.ppl','.news'];
function keepAdminScroll(fn){return async(...a)=>{const fresh=A.fresh;A.fresh=false;if(fresh)return fn(...a);
  const ov=$('#ov'),host=ov&&!ov.hidden?ov:(document.scrollingElement||document.documentElement),top=host.scrollTop,body=$('#aBody'),inner=ADMIN_LISTS.map(q=>body?.querySelector(q)?.scrollTop||0);
  const out=await fn(...a);host.scrollTop=top;const b2=$('#aBody');ADMIN_LISTS.forEach((q,i)=>{const e=b2?.querySelector(q);if(e&&inner[i])e.scrollTop=inner[i];});return out;};}
/* fix17 🎭 บันทึกการแกล้งด้วยไอเทมปีศาจ — เห็นเฉพาะแอดมิน (ผู้เล่นไม่มีทางรู้ว่าใครแกล้ง) */
/* fix19 🏧 ATM: บันทึกการโอนทั้งหมด · เปิด/ปิดตู้ · ล้าง PIN ให้คนที่ลืม (บัตรส่งได้จากแท็บ 🎁 ส่งของ หมวด "บัตร ATM") */

const S4CITY={going:false};
async function s4CityGo(){/* s8kf ✈️ แตะเครื่องบิน → ถามก่อนว่าไปนครหรือกิจกรรมบินเพื่อเด็ก */{const pk=String(window.__S4PICKCAR||'');if(/^plane[1-5]$/.test(pk)&&!window.__s8go){s8PlaneAsk(pk);return;}window.__s8go=false;}S4CITY.going=true;try{let st=await cloudAction('city',{type:'status'});if(st.sync)st=await cloudAction('city',{type:'sync'});const e=st.view.entry;const W=st.world||{};
  if(W.open===false&&!S.admin){modal('<h2>⛔ นครปิดอยู่</h2><div>ยัยหนูปิดนครชั่วคราว รอประกาศเปิดนะ</div>');return;}
  if(!e.ok){/* ส่วน ⑤: เช็คลิสต์มีไอคอน ✓/✗ */const hasCar=!!((st.view.cars||[]).length||st.view.car);/* s6entry7 🥂 ขาดแค่เครื่องบินในชั่วโมงไฮโซ → ขึ้นป้ายชั่วโมงไฮโซ */if(e.hiso&&hasCar&&!e.planes&&e.outfits>=e.need.outfits&&(e.free||e.fuel>=(e.hourFuel||e.need.fuelMin))){s6Hiso(false);return;}const rows=[['images/outfit-kdparade.webp','ชุดวันเด็ก','คอลเลกชันวันเด็ก · มี '+e.outfits+'/'+e.need.outfits+' ชุด',e.outfits>=e.need.outfits],/* s6entry7 */['images/s4-car-plane1.webp','ยานพาหนะ',e.hiso?(e.planes?'มีเครื่องบินแล้ว':'🥂 ชั่วโมงไฮโซ 06:00–17:00 เข้าได้เฉพาะเครื่องบิน · รถเข้าได้หลัง 17:00 น.'):(hasCar?'มีแล้ว':'ยังไม่มี · รถ / รถขุดเจาะ / เครื่องบิน (ได้จากยัยหนู)'),e.hiso?!!e.planes:hasCar],['images/city-item-fuel.webp','น้ำมัน',e.free?'วันนี้ฟรี':e.fuel+'/'+(e.hourFuel||e.need.fuelMin)+' แกลลอน',e.free||e.fuel>=(e.hourFuel||e.need.fuelMin)]/* fix29: เกณฑ์ตามชั่วโมง */];
   modal('<div style="text-align:center"><h2 style="margin:0 0 6px">🏙️ ยังเข้านครไม่ได้</h2><div style="font-size:.85rem;color:#7a4a5a">ยังขาดของตามรายการนี้</div></div><div style="margin-top:8px;display:grid;gap:6px">'+rows.map(([im,n,v,ok])=>'<div style="display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:14px;background:'+(ok?'rgba(120,220,160,.18)':'rgba(255,120,150,.16)')+';border:1.5px solid '+(ok?'#8fd9a8':'#ff9bb5')+'"><img src="'+im+'" style="width:30px;height:30px;object-fit:contain"><div style="flex:1;text-align:left"><b>'+n+'</b><div style="font-size:.82rem">'+esc(v)+'</div></div><span style="font-size:1.1rem">'+(ok?'✅':'❌')+'</span></div>').join('')+'</div>');return;}
  let carK=window.__S4PICKCAR||st.view.car||(st.view.cars||[])[0]||'yellow';const s6Pick=!!window.__S4PICKCAR;window.__S4PICKCAR=null;/* s6entry7 🥂 ชั่วโมงไฮโซ: กดไปนครจากเมนูแล้วมีเครื่องบิน → ใช้เครื่องบินให้เอง · แตะรถ หรือไม่มีเครื่องบิน → ป้ายชั่วโมงไฮโซ */if(e.hiso&&!/^plane[1-5]$/.test(carK)){const pl6=(st.view.cars||[]).find(k=>/^plane[1-5]$/.test(k));if(pl6&&!s6Pick)carK=pl6;else{s6Hiso(!!pl6);return;}}
  const go=async()=>{/* ส่วน ⑤: ไม่ใช้อีโมจิแล้ว → ฉากขับรถ 3D อยู่ในหน้านคร (city3d ?drive=) โหลดเมืองระหว่างขับ */try{const r=await cloudAction('city',{type:'enter',car:carK});/* fix35 ⛏️ รถขุดเจาะ: เล่นแอนิเมชันขุดลงดินในฟาร์มก่อน (ไม่เกิน 3.6 วิ) · ช่องจอดที่เหมืองคงที่ต่อคน */if(r.drill){try{const w=S.frame&&S.frame.contentWindow.document.getElementById('f3d').contentWindow;if(w&&w.__digCar)await Promise.race([w.__digCar(carK),new Promise(ok=>setTimeout(ok,3600))]);}catch(err){}}/* s6plane ✈️ เล่นฉากขึ้นบินในฟาร์มก่อน (ไม่เกิน 9.5 วิ) */if(r.plane){try{const w=S.frame&&S.frame.contentWindow.document.getElementById('f3d').contentWindow;if(w&&w.__flyPlane)await Promise.race([w.__flyPlane(carK),new Promise(ok=>setTimeout(ok,15000))]);}catch(err){}}let slot=0;try{const u=String(S.user&&S.user.uid||'');let h=0;for(let i=0;i<u.length;i++)h=(h*31+u.charCodeAt(i))>>>0;slot=h%8;}catch(err){}S4CITY.drive={car:carK,slot,fuel:r.fuelUsed?'⛽ ใช้น้ำมัน '+r.fuelUsed+' แกลลอน · เหลือ '+r.view.fuel:(e.free?'🎉 วันนี้เข้าฟรี':'')};/* s6fly7 ✈️ เที่ยวบิน: ฉากฟ้าคั่นทับหน้าโหลด จนฉากบินในนครพร้อม */if(r.plane)try{window.__p6skyOn&&window.__p6skyOn();}catch(err){}S4CITY.going=false;S4CITY.pass=true;goScreen('city');}
   catch(err){S4CITY.going=false;toast(thaiError(err));}};
  const CARN={yellow:'รถเหลือง',pink:'รถชมพู',green:'รถเขียว',purple:'รถม่วงเปิดประทุน',small:'รถเขียว',luxury:'รถม่วงเปิดประทุน',drill1:'รถขุดเจาะโรเวอร์ขาว',drill2:'รถขุดเจาะมุกรุ้ง',drill3:'รถขุดเจาะแดงเพลิง',drill4:'รถขุดเจาะส้มคริสตัล',plane1:'เครื่องบินขนมหวาน',plane2:'เครื่องบินดาวม่วง',plane3:'เครื่องบินตัวต่อ',plane4:'เครื่องบินลูกโป่ง',plane5:'เครื่องบินเป็ดเหลือง'};const isDrill=/^drill[1-4]$/.test(carK),isPlane=/^plane[1-5]$/.test(carK);/* s6plane ✈️ *//* fix35 ⛏️ *//* ส่วน ⑤: หน้าต่างถามน้ำมัน มีรูปรถ+รูปน้ำมัน */const fuelTxt=(e.free&&!e.hourFuel)?'🎉 วันนี้เข้าฟรี ไม่ใช้น้ำมัน':isPlane?'<img src="images/s4-fuel.webp" style="width:34px;height:34px;vertical-align:middle;object-fit:contain"> ✈️ เครื่องบินใช้น้ำมัน <b>40–70</b> แกลลอนต่อเที่ยว · มีอยู่ <b>'+e.fuel+'</b>'+(e.fuel<40?'<div style="color:#c0392b;font-weight:800">น้ำมันไม่พอ (ต้องมีอย่างน้อย 40)</div>':''):isDrill?'<img src="images/s4-fuel.webp" style="width:34px;height:34px;vertical-align:middle;object-fit:contain"> ⛏️ รถขุดเจาะใช้น้ำมัน <b>25–50</b> แกลลอนต่อเที่ยว · มีอยู่ <b>'+e.fuel+'</b>'+(e.fuel<25?'<div style="color:#c0392b;font-weight:800">น้ำมันไม่พอ (ต้องมีอย่างน้อย 25)</div>':''):'<img src="images/s4-fuel.webp" style="width:34px;height:34px;vertical-align:middle;object-fit:contain"> ชั่วโมงนี้ใช้น้ำมัน <b>'+(e.hourFuel||e.need.fuelMin)+'</b> แกลลอน · มีอยู่ <b>'+e.fuel+'</b>';
  /* fix23: หน้าต่างรถใหม่ — รูปฉากรถตามสีที่กด */const carImg='images/s4-car-scene-'+(({small:'green',luxury:'purple'})[carK]||carK)+'.webp'+(isDrill?'?h=35b':'');/* fix35b: รูปรถขุดเจาะชุดใหม่ */
  modal('<div style="margin:-14px -14px 0;border-radius:22px 22px 0 0;overflow:hidden;position:relative"><img src="'+carImg+'" style="display:block;width:100%;aspect-ratio:1/1;object-fit:cover" onerror="this.src=\'images/s4-car-'+(({small:'green',luxury:'purple'})[carK]||carK)+'.webp\';this.style.objectFit=\'contain\'"><div style="position:absolute;left:0;right:0;bottom:0;padding:34px 14px 10px;background:linear-gradient(transparent,rgba(40,12,70,.78));color:#fff;text-align:left"><div style="font-size:1.25rem;font-weight:800;text-shadow:0 2px 6px rgba(0,0,0,.4)">🏙️ ไปนครยัยหนู</div><div style="font-size:.9rem;opacity:.95">ด้วย'+(CARN[carK]||'รถ')+'</div></div></div><div style="text-align:center;margin-top:10px;font-size:.95rem">'+fuelTxt+'</div>',[{t:'ยกเลิก',c:'gray',f:()=>{S4CITY.going=false;}},{t:isPlane?'✈️ ขึ้นบิน':isDrill?'⛏️ ขุดลงใต้ดิน':'🚗 ออกเดินทาง',f:go}]);return;}
 catch(err){toast(thaiError(err));}finally{setTimeout(()=>{S4CITY.going=false;},8000);}}
/* ---------- S4 นครยัยหนู: ฉากแต่งงาน/หย่า (ทุกคนเห็น) + ป้ายนับถอยหลังประกวด ---------- */
const CITYFX={seen:new Set(),timer:0,world:null};
function s4CityEvents(W){CITYFX.world=W;if(!W)return;const now=serverNow();
 for(const w of W.weddings||[]){const key='w'+w.uid+w.at;if(CITYFX.seen.has(key)||w.at<now-90000)continue;if(w.at-now>45000){clearTimeout(CITYFX.timer);CITYFX.timer=setTimeout(()=>s4CityEvents(CITYFX.world),Math.max(1000,w.at-now-40000));continue;}CITYFX.seen.add(key);s4WeddingShow(w,now);}
 for(const d of W.divorces||[]){const key='d'+d.uid+d.at;if(CITYFX.seen.has(key)||d.at<now-120000)continue;CITYFX.seen.add(key);s4Overlay(s4Q('city3d/wed.html?h=dfa51fc4')+'mode=divorce&name='+encodeURIComponent(d.name)+'&man='+encodeURIComponent(d.man)+'&manName='+encodeURIComponent(d.manName||''),12000,'💔 '+d.name+' หย่ากับ'+(d.manName||'สามี')+'แล้ว');}
 if(W.announce&&W.announce.at>now-60000&&!CITYFX.seen.has('a'+W.announce.at)){CITYFX.seen.add('a'+W.announce.at);toast('📢 นคร: '+W.announce.msg);}
 s4PageantBanner(W.pageantAt||0,now);}
function s4WeddingShow(w,now){const wait=Math.max(0,w.at-now);const b=s4Banner('wedding','💒 งานแต่งของ <b>'+esc(w.name)+'</b> กับ <b>'+esc(w.manName)+'</b> กำลังจะเริ่ม',wait);
 setTimeout(()=>{b.remove();s4Overlay(s4Q('city3d/wed.html?h=dfa51fc4')+'mode=wedding&bride='+encodeURIComponent(w.wear||'punk')+'&tribe='+encodeURIComponent(w.tribe||'pink')+'&name='+encodeURIComponent(w.name)+'&man='+encodeURIComponent(w.man)+'&manName='+encodeURIComponent(w.manName||''),75000,'💒 งานแต่ง '+w.name+' ♥ '+w.manName,true);},wait);}
function s4Banner(id,html,ms){let b=document.getElementById('s4bn-'+id);if(!b){b=document.createElement('div');b.id='s4bn-'+id;b.className='s4bn';document.body.appendChild(b);}
 const tick=()=>{const left=Math.max(0,Math.round((ms-(Date.now()-t0))/1000));b.innerHTML='<span>'+html+'</span><b>'+(left>0?left+' วิ':'เริ่มแล้ว')+'</b>';if(left>0)b._t=setTimeout(tick,1000);};const t0=Date.now();tick();b.remove=()=>{clearTimeout(b._t);b.parentNode&&b.parentNode.removeChild(b);};return b;}
function s4PageantBanner(at,now){let b=document.getElementById('s4bn-pageant');const left=at-now;if(!at||left<-15*60000||left>10*60000){if(b)b.remove();return;}
 if(!b){b=document.createElement('div');b.id='s4bn-pageant';b.className='s4bn pg';document.body.appendChild(b);b.onclick=()=>{/* ส่วน ⑥: แตะป้ายจากทุกหน้า รวมศูนย์แอดมิน → ปิดแผงแล้วเด้งไปนคร */try{const o=$('#ov');if(o&&!o.hidden){o.hidden=true;o.innerHTML='';}}catch(e){}if(S.screen!=='city'){s4CityGo();/* fix29: เข้านครผ่านรถเท่านั้น (fix23) */}else toast('👑 อยู่ในนครแล้ว · กดปุ่ม 👑 ในแถบเครื่องมือ');};}
 const tick=()=>{const l=at-serverNow();const m=Math.floor(Math.abs(l)/60000),sec=Math.floor(Math.abs(l)%60000/1000);b.innerHTML='<span>👑 ประกวดเทพีวันเด็ก '+(l>0?'อีก '+m+':'+String(sec).padStart(2,'0')+(l<=3*60000?' · <b>เปิดแย่งโพเดียมแล้ว!</b>':''):'<b>เริ่มแล้ว!</b>')+'</span><i>แตะเพื่อไปนคร</i>';if(document.contains(b))b._t=setTimeout(tick,1000);};clearTimeout(b._t);tick();}
const s4Q=p=>p+(p.includes('?')?'&':'?');/* ลิงก์+แฮชแคชแล้วค่อยต่อพารามิเตอร์ */
function s4Overlay(src,ms,title,lock){let o=document.getElementById('s4cityov');if(o)o.remove();o=document.createElement('div');o.id='s4cityov';o.innerHTML='<iframe src="'+src+'" title="'+esc(title)+'"></iframe><button class="x" aria-label="ปิด">✕</button>';document.body.appendChild(o);
 const close=()=>{o.remove();};o.querySelector('.x').onclick=close;if(lock){o.querySelector('.x').style.display='none';setTimeout(()=>{o.querySelector('.x').style.display='';},20000);}setTimeout(close,ms);
 /* ล็อกจอแต่ของที่ทำค้างอยู่ไม่หาย: แค่ซ้อนทับ ไม่โหลดหน้าใหม่ */}
/* S4 นครยัยหนู: ศูนย์แอดมิน "นคร/ประกวด" — ปุ่มชัด กดแล้วมีผลทันที · ปิดนคร = ทุกคนเด้งกลับฟาร์ม · คอนโซลเวทีประกวด (สำคัญที่สุด) · ธนาคารคำถาม */
/* fix59 🧷 แท็บประกวด/นคร: รีเฟรชเงียบ ๆ ไม่ล้างจอ ไม่เลื่อนจอ ไม่ลบที่พิมพ์ค้าง */const s4Keep=B=>{const v={};B.querySelectorAll('input[id],select[id],textarea[id]').forEach(e=>{v[e.id]=e.value;});const rc=B.querySelector('input[name=qC]:checked');const sc=[];for(let e=B;e;e=e.parentElement)if(e.scrollTop>0)sc.push([e,e.scrollTop]);const ql=B.querySelector('[data-qd]');const qs=ql&&ql.parentElement&&ql.parentElement.parentElement?ql.parentElement.parentElement.scrollTop:0;return {v,rc:rc?rc.value:null,sc,qs,pg:window.scrollY||0};},s4Restore=(B,K)=>{try{for(const [id,val] of Object.entries(K.v)){const e=B.querySelector('#'+CSS.escape(id));if(!e||val==null)continue;if(e.tagName==='SELECT'){if([...e.options].some(o=>o.value===val))e.value=val;}else e.value=val;}if(K.rc!=null){const r=B.querySelector('input[name=qC][value="'+K.rc+'"]');if(r)r.checked=true;}const ql=B.querySelector('[data-qd]');if(ql&&K.qs)ql.parentElement.parentElement.scrollTop=K.qs;for(const [e,t] of K.sc)e.scrollTop=t;if(K.pg)window.scrollTo(0,K.pg);}catch(e){}};
/* fix122 🦌 กล่องกวางในศูนย์แอดมิน */const RDA={at:0,on:0,rows:null,busy:false,err:''};
function rdAdminHtml(){const all=RDA.rows||[],rows=all.filter(r=>r.w!=='cut'),ok=rows.filter(r=>r.ok).length,tm=t=>new Date(t).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),nm=r=>r.secret&&!r.ok?'กวางปริศนา':(((CATALOG.find(c=>c.k==='rd-'+r.k)||{}).n)||r.k||'กวาง')+(r.secret?' (ปริศนา)':'');
 return '<h3>🦌 กวางเรนเดียร์</h3><p>ระบบหักกุศล (ไม่มีกวาง · กวางหนาว · กวางโกรธ): <b>'+(RDA.at?(RDA.on?'เปิดอยู่ ตั้งแต่ '+tm(RDA.on):'ยังไม่เริ่ม'):'กำลังโหลด…')+'</b>'+(RDA.err?' · <span style="color:#C8372D">'+esc(RDA.err)+'</span>':'')+'</p><div class="row">'+(RDA.on?'<button class="btn sm gray" id="rdStop">⏹ หยุดหักกุศล</button>':'<button class="btn" id="rdStart" style="background:#2F7A48;color:#fff">▶️ เริ่มระบบกวาง</button>')+'<button class="btn sm gray" id="rdRef">🔄 โหลดบันทึกการจับ</button></div>'+(RDA.rows?'<p class="note">วันนี้จับ '+rows.length+' ครั้ง · สำเร็จ '+ok+' · พลาด '+(rows.length-ok)+'</p><div style="max-height:14rem;overflow:auto;font-size:.82rem">'+all.slice(0,80).map(r=>r.w==='cut'?'<div style="padding:.25rem 0;border-bottom:1px dashed rgba(0,0,0,.12)">✂️ '+tm(r.at)+' · <b>'+esc(r.name||'?')+'</b> ตัด '+esc((r.names||[]).join(', ')||'-')+' · คนละ '+(Number(r.amt)||0)+(r.random?' · 🎲 สุ่ม '+(Number(r.random)||0):'')+'</div>':'<div style="padding:.25rem 0;border-bottom:1px dashed rgba(0,0,0,.12)">'+(r.ok?'✅':'❌')+' '+tm(r.at)+' · <b>'+esc(r.name||'?')+'</b> · '+esc(nm(r))+' · ตั๋ว '+(Number(r.cost)||0)+'</div>').join('')+'</div>':'');}
function rdAdminWire(){const on=(id,fn)=>{const e=$('#'+id);if(e)e.onclick=fn;};const act=async(t,ok)=>{try{await cloudAction('reindeer',{type:t});toast(ok);}catch(e){toast(thaiError(e));}rdAdminLoad(true);};
 on('rdStart',()=>modal('<h2>เริ่มระบบกวาง</h2><div>เริ่มหักกุศลคนที่ไม่มีกวาง · ปล่อยกวางหนาว · ปล่อยกวางโกรธ ตั้งแต่ตอนนี้</div>',[{t:'ยกเลิก',c:'gray'},{t:'เริ่ม',f:()=>act('adminStart','🦌 เริ่มระบบกวางแล้ว')}]));on('rdStop',()=>act('adminStop','⏹ หยุดหักกุศลแล้ว'));on('rdRef',()=>rdAdminLoad(true));}
async function rdAdminLoad(force){if(RDA.busy||(!force&&RDA.at&&Date.now()-RDA.at<30000))return;RDA.busy=true;RDA.err='';try{const [s,l]=await Promise.all([cloudAction('reindeer',{type:'spawns'}),httpsCallable(functions,'reindeerActionCloud')({input:{type:'adminLog'}}).then(r=>r.data)]);RDA.on=(s&&s.on)||0;RDA.rows=(l&&l.rows)||[];}catch(e){RDA.err=thaiError(e);}RDA.at=Date.now();RDA.busy=false;const b=$('#rdBox');if(b){b.innerHTML=rdAdminHtml();rdAdminWire();}}
async function tabCity(quiet){const B=$('#aBody');if(!quiet||!B.querySelector('#qQ'))B.innerHTML='<div class="box">กำลังโหลด…</div>';else quiet=2;const cA=input=>httpsCallable(functions,'cityAdminCloud')({input}).then(r=>r.data),pA=input=>httpsCallable(functions,'pageantAdminCloud')({input}).then(r=>r.data);
 let st,pv,qs;try{[st,pv,qs]=await Promise.all([cA({type:'status'}),httpsCallable(functions,'pageantActionCloud')({raw:true,input:{}}).then(r=>r.data),pA({type:'qList'})]);}catch(e){if(quiet===2){clearTimeout(A.cityT);A.cityT=setTimeout(()=>{if(A.tab==='city'&&document.contains(B))tabCity(true);},5000);return;}B.innerHTML='<div class="box">โหลดไม่สำเร็จ: '+esc(thaiError(e))+'</div>';return;}if(!document.contains(B)||A.tab!=='city')return;
 const KEEP59=quiet===2?s4Keep(B):null;const W=st.world,P=pv.view,Q=qs.questions||[];const when=t=>t?new Date(t).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
 const ST={idle:'ยังไม่มีการประกวด',announce:'ประกาศแล้ว รอเวลาเริ่ม',podium:'เปิดให้แย่งโพเดียม',lights:'รอบดับไฟ (คนตกรอบจ่ายเพื่ออยู่ต่อ)',thai:'รอบชุดไทย + โชว์ความสามารถ',quiz:'รอบคำถามเกี่ยวกับยัยหนู',cut5:'คัดเหลือ 5 คนแล้ว',swim:'รอบชุดว่ายน้ำ (เดินแบบ)',final:'คำถามสุดท้าย 5 ข้อ',count:'กรรมการกำลังนับคะแนน',result:'ประกาศผลแล้ว',party:'ร่วมแสดงความยินดี'};
 const NEXTL={lights:'▶ ไปรอบชุดไทย',thai:'▶ ไปรอบคำถาม',quiz:'▶ คัดเหลือ 5 คน',cut5:'▶ ไปรอบชุดว่ายน้ำ',swim:'▶ ไปคำถามสุดท้าย',final:'▶ กรรมการนับคะแนน',count:'▶ ประกาศผล',result:'▶ ร่วมยินดี',party:'▶ จบการประกวด'};
 const alive=Object.values(P.contestants||{}).filter(c=>c.alive).length;
 B.innerHTML=`<div class="box"><h3>🏙️ นครยัยหนู</h3><p>สถานะ: <b>${W.open?'เปิด':'ปิด'}</b> · ในนครตอนนี้ <b>${st.inside.length}</b> คน · เกณฑ์เข้า: ชุด ${W.entry.outfits} · บ้าน Lv.${W.entry.houseLv} · น้ำมัน ${W.entry.fuelMin}–${W.entry.fuelMax}/รอบ${W.free?' · <b>เปิดฟรีชั่วคราว</b>':''}${W.hungry?' · <b>รถกินน้ำมัน (6)</b>':''}${W.pageantDay?' · <b>วันประกวด เข้าฟรี</b>':''}</p>
  <div class="row">${W.open?'<button class="btn" id="cClose" style="background:#C8372D;color:#fff">⛔ ปิดนคร (ทุกคนเด้งกลับฟาร์ม)</button>':'<button class="btn" id="cOpen" style="background:#2F7A48;color:#fff">✅ เปิดนคร</button>'}<button class="btn sm gray" id="cFree">${W.free?'ปิดฟรีชั่วคราว':'เปิดฟรีชั่วคราว'}</button><button class="btn sm gray" id="cHungry">${W.hungry?'ปิดโหมดรถกินน้ำมัน':'เปิดโหมดรถกินน้ำมัน'}</button></div>
  <div class="row" style="margin-top:.4rem"><label>ชุด <input id="cOut" type="number" min="0" max="20" value="${W.entry.outfits}" style="width:4rem"></label><label>บ้าน Lv. <input id="cLv" type="number" min="1" max="3" value="${W.entry.houseLv}" style="width:3.5rem"></label><button class="btn sm" id="cSet">บันทึกเกณฑ์</button></div>
  <div class="row" style="margin-top:.4rem"><input id="cMsg" placeholder="ประกาศในนคร (ทุกคนเห็น)" style="flex:1"><button class="btn sm" id="cAnn">📢 ประกาศ</button></div>
  ${st.inside.length?`<div class="ppl" style="margin-top:.4rem">${st.inside.map(x=>`<button data-kick="${esc(x.uid)}">${esc(x.name)} ✕</button>`).join('')}</div><p class="note">แตะชื่อเพื่อเตะออกจากนคร</p>`:''}</div>
 <!-- s6cut: ไม่มีกล่องกวางในศูนย์แอดมิน -->
 <div class="box" id="xmLostBox"></div>
 <!-- s6cut: ไม่มีกล่องระบบวางของขวัญในศูนย์แอดมิน -->
 <div class="box"><h3>👑 เวทีประกวดเทพีวันเด็ก</h3><p>สถานะ: <b>${ST[P.state]||P.state}</b>${P.startAt?' · เริ่ม '+when(P.startAt):''} · ผู้ประกวด ${P.n||0} คน (เหลือ ${alive})${P.round?' · โชว์รอบ '+P.round+'/3':''}${P.quiz?' · กำลังถาม: '+esc(P.quiz.q):''}</p>
  ${P.state==='idle'?`<div class="row"><input id="pgAt" type="datetime-local" style="flex:1"><button class="btn" id="pgSch">🗓️ ตั้งเวลาประกวด</button></div><p class="note">ตั้งแล้ว: ป้ายนับถอยหลังขึ้นทุกคน · ก่อนเริ่ม 3 นาทีเปิดแย่งโพเดียม · วันนั้นเข้านครฟรี</p>`:''}
  ${['announce','podium'].includes(P.state)?`<div class="row"><button class="btn" id="pgStart" style="background:#6B3FA0;color:#fff">🎬 เริ่มประกวด (รอบดับไฟ)</button><button class="btn sm gray" id="pgCancel">ยกเลิกการประกวด</button></div>`:''}
  ${P.state==='thai'?`<div class="row"><button class="btn" id="pgTalent" ${P.round>=3?'disabled':''}>🎯 เริ่มโชว์ความสามารถรอบ ${Math.min(3,(P.round||0)+1)}</button></div>`:''}
  ${['quiz','final'].includes(P.state)?`<div class="row"><select id="pgQ" style="flex:1;padding:.4rem">${Q.filter(q=>(P.state==='final'?q.kind==='general':q.kind!=='general')).map(q=>`<option value="${q.id}">${esc(q.q)}</option>`).join('')}</select><button class="btn" id="pgAsk">❓ ถามข้อนี้</button><button class="btn sm gray" id="pgRnd">🎲 สุ่มข้อที่ยังไม่เคยถาม</button></div><p class="note">${P.quiz?'ตอบแล้ว '+(P.quiz.answered||[]).length+'/'+alive+' คน · เฉลย: ข้อ '+((P.quiz.correct??-1)+1):'เลือกคำถามแล้วกดถาม ทีละข้อ'}</p>`:''}
  ${NEXTL[P.state]?`<div class="row" style="margin-top:.4rem"><button class="btn" id="pgNext" style="background:#E8A317;color:#4a2333">${NEXTL[P.state]}</button>${P.state!=='party'?'<button class="btn sm gray" id="pgCancel">ยกเลิกทั้งหมด</button>':''}</div>`:''}
  ${P.n?`<table style="margin-top:.5rem"><tr><td>เบอร์</td><td>ชื่อ</td><td>คะแนน</td><td>พวงมาลัย</td><td></td></tr>${Object.entries(P.contestants).sort((a,b)=>a[1].no-b[1].no).map(([u,c])=>`<tr style="${c.alive?'':'opacity:.45'}"><td><b>${c.no}</b></td><td>${esc(c.name)}${c.gray?' (สละสิทธิ์)':c.alive?'':' (ตกรอบ)'}</td><td>${c.total==null?'🙈':c.total}</td><td>${c.garland||0}</td><td>${c.alive?`<button data-ff="${esc(u)}" class="btn sm gray">ตัดสิทธิ์</button>`:''}</td></tr>`).join('')}</table>`:''}
  ${P.result?`<p><b>ผล:</b> ${P.result.map(r=>r.rank+'. '+esc(r.name)+' ('+r.total+')').join(' · ')}</p>`:''}</div>
 <div class="box"><h3>❓ ธนาคารคำถาม (${Q.length} ข้อ)</h3><p class="note">เพิ่มได้ตลอด ไม่ต้องรออัปเดต · "ยัยหนู" ใช้รอบคำถาม · "ความรู้ทั่วไป" ใช้ 5 ข้อสุดท้าย</p>
  <input id="qQ" placeholder="คำถาม" style="width:100%;margin:.2rem 0;padding:.45rem;border-radius:10px;border:1px solid #ddd">
  ${[0,1,2,3].map(i=>`<div class="row" style="margin:.2rem 0"><input type="radio" name="qC" value="${i}" ${i===0?'checked':''}><input id="qA${i}" placeholder="คำตอบ ${i+1}${i===0?' (ติ๊กข้อที่ถูก)':''}" style="flex:1;padding:.4rem;border-radius:10px;border:1px solid #ddd"></div>`).join('')}
  <div class="row"><button class="btn sm gray" id="qSeed">📥 นำเข้าคำถามของยัยหนู 29 ข้อ + ความรู้ทั่วไป 52 ข้อ</button><button class="btn sm gray" id="qDedupe">🧹 ลบคำถามซ้ำ</button></div><div class="row"><select id="qK"><option value="yainoo">เกี่ยวกับยัยหนู</option><option value="general">ความรู้ทั่วไป</option></select><button class="btn" id="qAdd">➕ เพิ่มคำถาม</button></div>
  <div style="max-height:40vh;overflow:auto;margin-top:.4rem">${Q.map(q=>`<div style="display:flex;gap:.4rem;align-items:flex-start;padding:.3rem 0;border-bottom:1px solid #f1e3cf"><span style="flex:1"><b>${esc(q.q)}</b> <small>(${q.kind==='general'?'ทั่วไป':'ยัยหนู'})</small><br><small>${q.a.map((a,i)=>(i===q.correct?'✅ ':'')+esc(a)).join(' · ')}</small></span><button data-qd="${esc(q.id)}" class="btn sm gray">ลบ</button></div>`).join('')}</div></div>`;
 if(KEEP59)s4Restore(B,KEEP59);
 const run=async(fn,ok)=>{try{await fn();if(ok)toast(ok);}catch(e){toast(thaiError(e));}tabCity(true);};
 const on=(id,fn)=>{const e=$('#'+id);if(e)e.onclick=fn;};/* s6cut: ไม่มีกล่องกวางในศูนย์แอดมิน */{let n136=0;const xb136=()=>{try{const el=$('#xmLostBox');if(!el||el.firstChild)return;if(window.__xm&&window.__xm.adminBox)window.__xm.adminBox(el);else if(++n136<12)setTimeout(xb136,700);}catch(e){}};xb136();}{const gy138=$('#gyAdminBox');if(gy138)import('./gift-admin.js?h=5d5d9032').then(m=>{if(gy138.isConnected)m.giftAdminBox(gy138,{call:input=>httpsCallable(functions,'giftAdminCloud')({input}).then(r=>r.data)});}).catch(e=>{gy138.textContent='🎁 โหลดหน้ารวมของขวัญไม่สำเร็จ ลองปิดแล้วเปิดศูนย์แอดมินใหม่';console.log('gy',e&&e.message);});}
 on('cClose',()=>modal('<h2>ปิดนคร</h2><div>ทุกคนในนครจะเด้งกลับฟาร์มทันที</div>',[{t:'ยกเลิก',c:'gray'},{t:'ปิดนคร',f:()=>run(()=>cA({type:'kickAll'}),'⛔ ปิดนครแล้ว')}]));
 on('cOpen',()=>run(()=>cA({type:'open'}),'✅ เปิดนครแล้ว'));on('cFree',()=>run(()=>cA({type:'settings',free:!W.free})));on('cHungry',()=>run(()=>cA({type:'settings',hungry:!W.hungry})));
 on('cSet',()=>run(()=>cA({type:'settings',outfits:+$('#cOut').value,houseLv:+$('#cLv').value}),'บันทึกเกณฑ์แล้ว'));on('cAnn',()=>{const m=$('#cMsg').value.trim();if(m)run(()=>cA({type:'announce',msg:m}),'📢 ประกาศแล้ว');});
 B.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>run(()=>cA({type:'kick',uid:b.dataset.kick}),'เตะออกแล้ว'));
 on('pgSch',()=>{const v=$('#pgAt').value;const t=v?new Date(v).getTime():0;if(!t)return toast('เลือกวันเวลา');run(()=>pA({type:'schedule',startAt:t}),'🗓️ ตั้งเวลาแล้ว ทุกคนจะเห็นป้ายนับถอยหลัง');});
 on('pgStart',()=>modal('<h2>เริ่มประกวด</h2><div>รอบดับไฟจะสุ่มตกรอบ 8 คนทันที</div>',[{t:'ยกเลิก',c:'gray'},{t:'เริ่ม!',f:()=>run(()=>pA({type:'start'}),'🎬 เริ่มแล้ว')}]));
 on('pgCancel',()=>modal('<h2>ยกเลิกการประกวด</h2><div>ล้างทุกอย่าง ผู้ประกวดกลับสู่ปกติ</div>',[{t:'ไม่',c:'gray'},{t:'ยกเลิก',f:()=>run(()=>pA({type:'cancel'}),'ยกเลิกแล้ว')}]));
 on('pgTalent',()=>run(()=>pA({type:'talent'}),'🎯 เริ่มโชว์แล้ว'));on('pgRnd',()=>run(()=>pA({type:'askRandom'}),'🎲 ส่งคำถามแล้ว'));on('pgAsk',()=>{const id=$('#pgQ')?.value;if(id)run(()=>pA({type:'ask',id}),'❓ ส่งคำถามแล้ว');});on('pgNext',()=>run(()=>pA({type:'next'})));
 B.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>run(()=>pA({type:'forfeit',uid:b.dataset.ff})));
 on('qSeed',()=>run(()=>pA({type:'qSeed'}).then(r=>toast('นำเข้า '+r.added+' ข้อ (ข้อที่มีแล้วไม่นำเข้าซ้ำ)')),''));on('qDedupe',()=>run(()=>pA({type:'qDedupe'}).then(r=>toast('ลบซ้ำ '+r.removed+' ข้อ · เหลือ '+r.left)),''));
 on('qAdd',()=>{const q=$('#qQ').value,a=[0,1,2,3].map(i=>$('#qA'+i).value),correct=+(B.querySelector('input[name=qC]:checked')?.value||0),kind=$('#qK').value;run(()=>pA({type:'qAdd',q,a,correct,kind}),'➕ เพิ่มคำถามแล้ว');});
 B.querySelectorAll('[data-qd]').forEach(b=>b.onclick=()=>run(()=>pA({type:'qDel',id:b.dataset.qd}),'ลบแล้ว'));
 if(P.state!=='idle'){clearTimeout(A.cityT);A.cityT=setTimeout(function tk59(){if(A.tab!=='city'||!document.contains(B))return;const ae=document.activeElement;if(ae&&B.contains(ae)&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)){A.cityT=setTimeout(tk59,3000);return;}/* กำลังพิมพ์/เลือกอยู่ → ยังไม่รีเฟรช */tabCity(true);},5000);}}
/* S4 3.10 ศูนย์แอดมิน "ตัวละครผู้เล่น": สุ่มแล้ว/ยังไม่สุ่ม · ต่อตัวละคร · กำหนดตัวละครรายคน */
async function tabChar(){const B=$('#aBody');B.innerHTML='<div class="box">กำลังโหลด…</div>';const call=input=>httpsCallable(functions,'charAdminCloud')({input}).then(r=>r.data);
 let st;try{st=await call({type:'stats'});}catch(e){B.innerHTML='<div class="box">โหลดไม่สำเร็จ: '+esc(thaiError(e))+'</div>';return;}if(!document.contains(B))return;
 const T={pink:'💗 ชมพู',mint:'💚 หัวเขียว',red:'❤️ หัวแดง',bob:'🖤 ผมบ็อบดำ'};A.charQ ??= '';
 const rows=st.rows.filter(r=>!A.charQ||r.name.includes(A.charQ)).sort((a,b)=>(a.tribe?1:0)-(b.tribe?1:0)||a.name.localeCompare(b.name,'th'));
 B.innerHTML=`<div class="box"><h3>🎭 ตัวละครผู้เล่น</h3><p>สุ่มแล้ว <b>${st.rolled}</b> / ${st.total} คน · ยังไม่สุ่ม <b>${st.notRolled.length}</b> คน</p>
  <p>${Object.entries(T).map(([k,n])=>`${n} ${st.per[k]||0}`).join(' · ')}</p>
  ${st.notRolled.length?`<p class="note">ยังไม่สุ่ม: ${st.notRolled.map(r=>esc(r.name)).join(', ')}</p>`:'<p class="note ok">ทุกคนสุ่มตัวละครแล้ว 🎉</p>'}</div>
  <div class="box"><h3>กำหนดตัวละครรายคน</h3><p class="note">ใช้เมื่อจำเป็นเท่านั้น · ชุดของตัวละครเดิมจะถูกขายคืน (20% / 1 กุศล) ตอนเขาเข้าเกมครั้งถัดไป · ชุดเริ่มต้นใหม่ส่งทางไปรษณีย์</p>
  <input id="chQ" placeholder="ค้นหาชื่อ" value="${esc(A.charQ)}" style="width:100%;margin:.3rem 0;padding:.5rem;border-radius:10px;border:1px solid #ddd">
  <div style="max-height:50vh;overflow:auto">${rows.map(r=>`<div style="display:flex;align-items:center;gap:.4rem;padding:.35rem 0;border-bottom:1px solid #f1e3cf"><span style="flex:1"><b>${esc(r.name)}</b><br><small>${r.tribe?T[r.tribe]+' · ใส่ '+esc(r.wear||'')+(r.by==='admin'?' · แอดมินกำหนด':r.by==='surgery'?' · ศัลยกรรม':''):'ยังไม่สุ่ม'}</small></span><select data-u="${r.uid}" style="padding:.35rem;border-radius:8px"><option value="">— กำหนด —</option>${Object.entries(T).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>`).join('')}</div></div>`;
 $('#chQ').oninput=e=>{A.charQ=e.target.value;clearTimeout(A.charT);A.charT=setTimeout(tabChar,300);};
 B.querySelectorAll('select[data-u]').forEach(sel=>sel.onchange=()=>{const tribe=sel.value;if(!tribe)return;const name=rows.find(r=>r.uid===sel.dataset.u)?.name||'';modal('<h2>กำหนดตัวละคร</h2><div>ให้ <b>'+esc(name)+'</b> เป็น '+T[tribe]+'?</div>',[{t:'ยกเลิก',c:'gray',f:()=>{sel.value='';}},{t:'กำหนดเลย',f:async()=>{try{await call({type:'set',uid:sel.dataset.u,tribe});toast('✅ กำหนดตัวละครแล้ว');tabChar();}catch(e){toast(thaiError(e));sel.value='';}}}]);});}
/* fix70 📊 สถิติรายวัน: 6 หมวด × 5 อันดับ · วันนี้ (รีเฟรชเองทุก 20 วิ) + ย้อนหลัง 3 วัน · เรียกครั้งเดียวได้ครบ 4 วัน (สลับวันไม่ต้องโหลดใหม่) */
async function tabStats(){const B=$('#aBody');B.innerHTML='<div class="box" id="st70">⏳</div>';const X=window.__st70 ||= {i:0,busy:false,data:null,timer:0};X.i=0;
 const CAT=[['sq','🦑','หมึก','ตัว'],['fish','🎣','ปลา','lb'],['al','🦙','แปรรูป','ชิ้น'],['hn','🍯','น้ำผึ้ง','ครั้ง']/* fix130 */,['pl','🥬','ปลูก','แปลง'],['bx','🎁','กล่อง','✨']],MED=['🥇','🥈','🥉','4','5'],nf=v=>Number(v||0).toLocaleString('en-US');
 const alive=()=>A.tab==='stats'&&!!document.getElementById('st70');
 const draw=()=>{const el=document.getElementById('st70');if(!el||!X.data)return;const D=X.data.days||[],d=D[X.i]||D[0]||{};
  el.innerHTML='<style>#st70{padding:.5rem}#st70 .dy{display:flex;gap:.3rem;align-items:center;margin-bottom:.45rem}#st70 .dy button{border:0;border-radius:999px;padding:.22rem .6rem;font:800 .72rem Mali,sans-serif;background:#F3E9DE;color:#7a5a48;cursor:pointer}#st70 .dy button.on{background:#ff9cc0;color:#fff}#st70 .dy em{margin-left:auto;font-style:normal;font-size:.62rem;color:#b39a8a}#st70 .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.4rem}#st70 .cd{background:#fff;border:2px solid #F3E9DE;border-radius:.7rem;padding:.35rem .45rem;min-width:0}#st70 .cd h4{margin:0 0 .2rem;font:800 .78rem Mali,sans-serif;color:#7a2148}#st70 .cd h4 small{font-weight:600;color:#b39a8a;font-size:.6rem}#st70 .rw{display:flex;gap:.25rem;align-items:center;font-size:.72rem;line-height:1.45}#st70 .rw i{font-style:normal;width:1.2rem;text-align:center;flex:none;color:#b39a8a;font-weight:800}#st70 .rw span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#st70 .rw b{flex:none;color:#c2345e}#st70 .no{color:#cdbdb0;font-size:.7rem;text-align:center;padding:.3rem 0}</style>'
   +'<div class="dy">'+D.map((x,i)=>'<button data-d="'+i+'"'+(i===X.i?' class="on"':'')+'>'+(i?esc(String(x.day||'').slice(8,10)+'/'+String(x.day||'').slice(5,7)):'📅 วันนี้')+'</button>').join('')+'<em>'+(X.i?'':'🔄 '+new Date(X.data.now+7*3600e3).toISOString().slice(11,16))+'</em></div>'
   +'<div class="gr">'+CAT.map(([k,ic,nm,u])=>'<div class="cd"><h4>'+ic+' '+nm+' <small>'+u+'</small></h4>'+((d[k]||[]).length?d[k].map((r,j)=>'<div class="rw"><i>'+MED[j]+'</i><span>'+esc(r.name)+'</span><b>'+nf(r.v)+'</b></div>').join(''):'<div class="no">—</div>')+'</div>').join('')+'</div>'+s6DuckStat(d,X.i===0?X.data.duckInfo:null);s8KfStat(el);/* s8kf ✈️ ท็อป 5 นักบินวันเด็ก */
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{X.i=+b.dataset.d;draw();});};
 const load=async()=>{if(X.busy||!alive())return;X.busy=true;try{X.data=(await httpsCallable(functions,'adminCenterCloud')({type:'daystats',session:S.sessionId})).data;if(alive())draw();}catch(e){const el=document.getElementById('st70');if(el&&!X.data)el.textContent=e.message||'โหลดไม่สำเร็จ';}finally{X.busy=false;}};
 clearInterval(X.timer);X.timer=setInterval(()=>{if(!alive()){clearInterval(X.timer);return;}if(!document.hidden&&X.i===0)load();},20000);await load();}
async function tabAtm(){const B=$('#aBody');B.innerHTML='<div class="box">กำลังโหลด…</div>';const call=input=>httpsCallable(functions,'atmActionCloud')({input}).then(r=>r.data);
 try{const out=await call({type:'admin-list'});let q='';const when=t=>new Date(t).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const draw=()=>{const rows=out.rows.filter(r=>!q||String(r.fn).includes(q)||String(r.tn||'').includes(q)),tr=rows.filter(r=>r.kind!=='fx'),fx=rows.filter(r=>r.kind==='fx'),sum=tr.reduce((a,r)=>a+r.amount,0),fees=tr.reduce((a,r)=>a+(r.fee||0),0),fxSum=fx.reduce((a,r)=>a+r.amount,0),fxN=fx.reduce((a,r)=>a+(r.n||0),0);
   B.innerHTML='<div class="box"><div class="row" style="justify-content:space-between;align-items:center"><b>🏧 ตู้ ATM กุศล</b><button class="btn sm '+(out.open?'':'gray')+'" id="atmTg">'+(out.open?'✅ เปิดอยู่ (กดเพื่อปิด)':'⛔ ปิดอยู่ (กดเพื่อเปิด)')+'</button></div><p style="font-size:.76rem;color:#9A7A68;margin:.3rem 0">ส่งบัตรได้ที่แท็บ 🎁 ส่งของ หมวด "บัตร ATM" · ผู้เล่นตั้ง PIN เองที่ตู้</p>'
    +'<input id="atmQ" placeholder="🔍 ค้นชื่อคนโอน/คนรับ" value="'+esc(q)+'" style="width:100%;box-sizing:border-box;margin:.3rem 0;padding:.4rem .6rem;border:2px solid #F3E9DE;border-radius:.6rem;font:inherit">'
    +'<p style="font-size:.8rem;margin:.2rem 0">'+rows.length+' รายการ · โอนรวม <b>'+fmt(sum)+'</b> · ค่าธรรมเนียมรวม '+fmt(fees)+' · 💱 แลกเงิน '+fx.length+' ครั้ง ('+fmt(fxN)+' ชุด → '+fmt(fxSum)+' กุศล)</p>'
    +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.74rem"><tr style="color:#9A7A68;text-align:left"><th>เวลา</th><th>จาก</th><th>ถึง</th><th style="text-align:right">ยอด</th><th style="text-align:right">ค่าธรรมเนียม</th><th>เลขที่</th></tr>'
    +rows.map(r=>'<tr style="border-top:1px solid #F3E9DE"><td>'+when(r.at)+'</td><td>'+esc(r.fn)+'</td><td>'+(r.kind==='fx'?'💱 แลก '+fmt(r.n)+' ชุด @'+(r.rate/100).toFixed(2):esc(r.tn))+'</td><td style="text-align:right;font-variant-numeric:tabular-nums">'+fmt(r.amount)+'</td><td style="text-align:right;font-variant-numeric:tabular-nums">'+(r.kind==='fx'?'–':fmt(r.fee))+'</td><td style="font-size:.66rem">'+esc(r.id)+'</td></tr>').join('')+'</table></div>'+(rows.length?'':'<p>ยังไม่มีรายการ</p>')
    +'<div style="margin-top:.7rem;border-top:2px dashed #F3E9DE;padding-top:.5rem"><b>🔑 ล้าง PIN (ผู้เล่นลืมรหัส)</b><div class="row" style="gap:.4rem;margin-top:.3rem"><select id="atmU" style="flex:1;padding:.35rem;border-radius:.5rem;border:2px solid #F3E9DE;font:inherit"></select><button class="btn sm" id="atmR">ล้าง PIN</button></div></div></div>';
   $('#atmTg').onclick=async()=>{const r=await call({type:'admin-open',open:!out.open});out.open=r.open;toast(r.open?'🏧 เปิดตู้ ATM แล้ว':'⛔ ปิดตู้ ATM แล้ว');draw();};
   $('#atmQ').onchange=e=>{q=e.target.value.trim();draw();};
   httpsCallable(functions,'gameRoster')({}).then(r=>{const sel=$('#atmU');if(sel)sel.innerHTML=(r.data||[]).filter(x=>!x.admin).sort((a,b)=>String(a.name).localeCompare(String(b.name),'th')).map(x=>'<option value="'+esc(x.uid)+'">'+esc(x.name)+'</option>').join('');}).catch(()=>{});
   $('#atmR').onclick=async()=>{const u=$('#atmU').value;if(!u)return;await call({type:'admin-reset',uid:u});toast('🔑 ล้าง PIN แล้ว ผู้เล่นตั้งใหม่ได้ที่ตู้');};};
  draw();}catch(e){B.innerHTML='<div class="box">'+esc(e.message||'โหลดไม่สำเร็จ')+'</div>';}}
async function tabDemon(day){const B=$('#aBody');const d=day||new Date(Date.now()+serverOffset+7*3600e3).toISOString().slice(0,10);B.innerHTML='<div class="box">กำลังโหลดบันทึก…</div>';
 try{const out=(await httpsCallable(functions,'demonActionCloud')({input:{type:'log',day:d}})).data,E={music:'🎶',hour:'⏳',coffin:'⛓️',heart:'💖'},W={send:'ใช้',pass:'ส่งหัวใจต่อ',seal:'เปิดหีบ',cure:'🧪 ใช้ยาแก้พิษกับของตัวเอง'},R={g:'🟢 หลุดมนต์',r:'🔴 โดนมนต์เต็ม',x:'🔁 สะท้อนกลับ'};
  const prev=new Date(Date.parse(d)-864e5).toISOString().slice(0,10),next=new Date(Date.parse(d)+864e5).toISOString().slice(0,10);
  B.innerHTML='<div class="box"><div class="row" style="justify-content:space-between"><button class="btn sm gray" id="dlPrev">‹ '+prev.slice(5)+'</button><b>🎭 '+d+' · '+out.rows.length+' รายการ</b><button class="btn sm gray" id="dlNext">'+next.slice(5)+' ›</button></div><p style="font-size:.78rem;color:#9A7A68;margin:.3rem 0">เห็นเฉพาะแอดมิน · ผู้เล่นไม่เห็นชื่อคนแกล้ง</p>'
   +(out.rows.length?out.rows.map(r=>'<div style="display:flex;gap:.5rem;align-items:center;padding:.3rem 0;border-top:1px solid #F3E9DE;font-size:.82rem"><span style="color:#9A7A68;font-variant-numeric:tabular-nums">'+new Date(r.at).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+'</span><span>'+(E[r.k]||'🎭')+'</span><span>'+(r.w==='seal'?esc(r.tn||r.to)+' เปิดหีบ → '+(R[r.r]||''):'<b>'+esc(r.fn||r.from)+'</b> '+(W[r.w]||r.w)+' → <b>'+esc(r.tn||r.to)+'</b>'+(r.n?(r.w==='cure'?' ×'+r.n+' ชิ้น':' (ทอด '+r.n+')'):''))+'</span></div>').join(''):'<p>ไม่มีรายการ</p>')+'</div>';
  $('#dlPrev').onclick=()=>tabDemon(prev);$('#dlNext').onclick=()=>tabDemon(next);}catch(e){B.innerHTML='<div class="box">'+esc(e.message||'โหลดไม่สำเร็จ')+'</div>';}}
async function tabSend(){
 const B=$('#aBody'),g=A.gift;let ps;
 try{if(!A.players||!A.sendLoaded){B.innerHTML='<div class="box">กำลังอ่านข้อมูลครั้งแรก…</div>';const center=(await httpsCallable(functions,'adminCenterCloud')({type:'status',session:S.sessionId})).data;ps=center.players;A.players=ps;A.templates=center.templates;A.favorites=center.favorites;A.pendingRun=center.pendingRun;A.history=center.history;A.sendLoaded=true;}else ps=A.players;
 }catch(e){console.error('admin center status',e);/* fix17e: โหลดใหม่อัตโนมัติ 1 ครั้ง แล้วแสดงสาเหตุ + ปุ่มลองใหม่ */if(!A.statusRetried){A.statusRetried=true;setTimeout(()=>{if(document.contains(B))tabSend();},1200);B.innerHTML='<div class="box">กำลังลองโหลดอีกครั้ง…</div>';return;}A.statusRetried=false;B.innerHTML='<div class="box"><b>โหลดหน้าส่งของไม่สำเร็จ</b><p>'+esc(thaiError(e))+'</p><button class="btn" id="sendRetry">🔄 โหลดใหม่</button></div>';const rb=document.getElementById('sendRetry');if(rb)rb.onclick=()=>{A.sendLoaded=false;tabSend();};return;}
 A.statusRetried=false;
 if(!document.contains(B))return;
 ps=ps.filter(p=>p.approval!=='rejected');
 const eligible=new Set(ps.map(p=>p.uid));A.sel=new Set([...A.sel].filter(uid=>eligible.has(uid)));
 if(A.pendingRun){const r=A.pendingRun;B.innerHTML=`<div class="box"><h3>รายการส่งค้าง: ${esc(r.body.title)}</h3><button class="btn" id="gResume">ส่งรายการเดิมต่อ</button><p>รายการสำเร็จจะไม่ส่งซ้ำ แม้สมาชิกกดรับไปแล้ว</p></div>`;$('#gResume').onclick=()=>{A.gift={...r.body,operationId:r.operationId};sendGift(r.uids,r.names,r.packs||{});};return;}
 // fix14: หน้าส่งของแบบใหม่ (ตาม Preview) — การ์ด 4 ขั้น + แถบสรุปลอยด้านล่าง · แตะชื่อแล้วอัปเดตทันที · ตั้งแพ็กรายคนได้
 A.packs ||= {};A.pq ??= '';A.tpl ??= -1;/* S4 ข้อ 14: หมวดเป็นตาราง ไม่ต้องเลื่อนขวา · ของตกแต่งรวมเป็นหมวดเดียว มีหมวดย่อย */const DECO='🎨 ของตกแต่ง',OUTF='👗 เครื่องแต่งกาย',topOf=g=>/^ของแต่ง·/.test(g)?DECO:/^ชุด·/.test(g)?OUTF:g;/* S4 3.9: หมวดเครื่องแต่งกาย แยกตามตัวละคร */const SUBORD=['ของในฟาร์ม','ธีมไทย','ธีมธรรมชาติ','ธีมจันทร์','ในบ้าน','หลังบ้าน','หมา/แมว','อัลปาก้า','ซาฟารี','พื้น/รั้ว','ต้นไม้','ดอกไม้','นั่งเล่น','พักผ่อน','น้ำ','ไฟ/จุกจิก','สวนสนุก','ยานพาหนะ','ร้าน/ของกิน','รั้ว','อื่นๆ'];const S6HIDE=c=>/กวาง/.test(c.g)||c.g==='เมนูซานต้า'||c.k==='hatchboost'||c.k==='decor-s5h_ydeer2'/* s6deer: ของระบบกวาง+ก้อนหิมะ+ครัวซานต้า ไม่อยู่ในรายการส่งของแล้ว */,categories=[...new Set(CATALOG.filter(c=>!S6HIDE(c)).map(c=>topOf(c.g)))];A.category ||= categories[0];if(!categories.includes(A.category)&&A.category!=='favorites')A.category=categories[0];const SUBPFX=A.category===OUTF?'ชุด·':'ของแต่ง·';const subs=[...new Set(CATALOG.filter(c=>!S6HIDE(c)&&c.g.startsWith(SUBPFX)).map(c=>c.g.slice(SUBPFX.length)))].sort((a,b)=>(SUBORD.indexOf(a)+99)%99-(SUBORD.indexOf(b)+99)%99||(SUBORD.indexOf(a)<0)-(SUBORD.indexOf(b)<0));if(!subs.includes(A.sub))A.sub=subs[0];
 const COL=['#F2A23A','#5BB6D4','#B07CC6','#F27E9B','#6CC9A8','#E07A5F','#7C9CE0','#D4A017'],TINT=['#FFEBD9','#EFE6FF','#E4F7EF','#FFF5D6','#FFE3EC','#E3F1FB'];
 const colOf=uid=>COL[Math.max(0,ps.findIndex(p=>p.uid===uid))%COL.length],ini=s=>esc([...String(s||'?')][0].toUpperCase()),nameOf=uid=>ps.find(p=>p.uid===uid)?.name||uid;
 const filt=CATALOG.filter(c=>!S6HIDE(c)&&!['car-small','car-luxury'].includes(c.k)&&!/^decor-h_/.test(c.k)&&/* fix29: รถรุ่นเก่าไม่โชว์ (แปลงเป็นรถเขียว/ม่วงอัตโนมัติแล้ว) · fix30: ของค้างเก่า decor-h_* 16 ชิ้นไม่โชว์ */(A.category==='favorites'?A.favorites.includes(c.k):A.q?true:(A.category===DECO||A.category===OUTF)?c.g===SUBPFX+A.sub:c.g===A.category)&&(!A.q||c.n.includes(A.q)||c.k.includes(A.q.toLowerCase())));
 const parts=(n=1)=>[g.kusal?['<span class="as-e">💛</span>','กุศล',g.kusal*n,1]:null,g.coins?['<span class="as-e">🪙</span>','เหรียญวันเด็ก',g.coins*n,1]:null,...Object.entries(g.items).filter(([k])=>CAT[k]).map(([k,q])=>[`<img class="as-e" src="${IMG(CAT[k].i)}" alt="">`,CAT[k].n,q*n,0,k])].filter(Boolean);
 const line=n=>parts(n).map(([e,nm,v])=>`${esc(nm)} ×${fmt(v)}`).join(' · ')||'แพ็กยังว่าง';
 const tplCard=(t,i)=>{const b=t.body||{},its=Object.keys(b.items||{}).filter(k=>CAT[k]);return `<button class="as-tpl${i===A.tpl?' on':''}" style="--tint:${TINT[i%TINT.length]}" data-template="${i}"><span class="as-bi">${its[0]?`<img src="${IMG(CAT[its[0]].i)}" alt="">`:esc(b.icon||'🎁')}</span><b>${esc(t.name)}</b><span class="as-mini">${its.slice(1,5).map(k=>`<img src="${IMG(CAT[k].i)}" alt="">`).join('')}</span><span class="as-ks">${b.kusal?'💛 '+fmt(b.kusal):b.coins?'🪙 '+fmt(b.coins):'📦 '+its.length+' อย่าง'}</span><i data-del-template="${i}" aria-label="ลบแพ็ก">✕</i></button>`;};
 B.innerHTML=`<div class="asd">
 <section class="as-card"><div class="as-ch"><span class="as-n">1</span><div class="as-grow"><h2>เลือกแพ็กเกจ</h2><small>แพ็กที่บันทึกไว้ · ปัดซ้ายขวาดูเพิ่ม</small></div></div>
  <div class="as-tpls">${A.templates.map(tplCard).join('')}<button class="as-tpl add" id="saveTemplate"><span>＋</span>บันทึกแพ็กนี้</button></div></section>
 <section class="as-card"><div class="as-ch"><span class="as-n">2</span><div class="as-grow"><h2>ของใน 1 แพ็ก</h2><small>${esc(g.icon||'🎁')} ${esc(g.title)}</small></div><button class="as-link" id="asEdit">${A.editOpen?'✓ เสร็จ':'✏️ แก้ไข'}</button></div>
  <div class="as-items">${parts().map(([e,nm,v,k,key])=>`<div class="as-it${k?' k':''}">${e}<span>${esc(nm)}</span>${A.editOpen&&key?`<input type="number" min="0" data-k="${key}" value="${v}" aria-label="จำนวน ${esc(nm)}"><button class="as-x" data-rm="${key}" aria-label="ลบ">✕</button>`:`<b>×${fmt(v)}</b>`}</div>`).join('')||'<div class="as-empty" style="grid-column:1/-1"><b>📦</b>แตะ ✏️ แก้ไข เพื่อใส่ของ</div>'}</div>
  <div class="as-editor" ${A.editOpen?'':'hidden'}>
   <div class="as-form"><label>📝 หัวข้อ<input id="gT" value="${esc(g.title)}"></label><label>💬 ข้อความ<input id="gM" value="${esc(g.msg)}"></label><label>💛 กุศล<input id="gK" type="number" min="0" value="${g.kusal||0}"></label><label>🪙 เหรียญวันเด็ก<input id="gC" type="number" min="0" value="${g.coins||0}"></label></div>
   <div class="as-srch">🔍<input id="gQ" placeholder="ค้นหาไอเทมทุกหมวด" value="${esc(A.q)}"></div>
   <div class="as-cats"><button data-cat="favorites" class="${A.category==='favorites'?'on':''}">⭐ โปรด</button>${categories.map(c=>`<button data-cat="${esc(c)}" class="${A.category===c&&!A.q?'on':''}">${esc(c)}</button>`).join('')}</div>${(A.category===DECO||A.category===OUTF)&&!A.q?`<div class="as-cats as-subs">${subs.map(c=>`<button data-sub="${esc(c)}" class="${A.sub===c?'on':''}">${esc(c)}</button>`).join('')}</div>`:''}
   <div class="as-pick">${filt.map(c=>`<div><img src="${IMG(c.i)}" loading="lazy" alt=""><span>${esc(c.n)}</span><button class="star" data-favorite="${c.k}" aria-label="รายการโปรด">${A.favorites.includes(c.k)?'★':'☆'}</button><button data-add="${c.k}" aria-label="เพิ่ม">＋</button></div>`).join('')||'<p class="note">หมวดนี้ยังไม่มีรายการ</p>'}</div>
  </div></section>
 <section class="as-card"><div class="as-ch"><span class="as-n">3</span><div class="as-grow"><h2>ผู้รับ</h2><small>แตะชื่อเพื่อเลือก</small></div><span class="as-count" id="asCount"></span></div>
  <div class="as-srch">🔍<input id="asQ" placeholder="ค้นหาชื่อผู้เล่น" autocomplete="off" value="${esc(A.pq)}"><button class="as-link" id="sAll">ทุกคน</button><button class="as-link" id="sReload" aria-label="โหลดรายชื่อใหม่">🔄</button></div>
  <div class="as-chips" id="asChips"></div></section>
 <section class="as-card"><div class="as-ch"><span class="as-n">4</span><div class="as-grow"><h2>จำนวนแพ็กของแต่ละคน</h2><small>ระบบคูณยอดให้เอง</small></div></div><div id="asSel"></div></section>
 <details class="as-card as-hist"><summary>📜 ประวัติส่งล่าสุด ${A.history.length} รายการ</summary>${A.history.filter(h=>h.type==='gift').map(h=>`<div class="hist"><b>${esc(h.title)}</b><small> · ${h.at?new Date(typeof h.at==='number'?h.at:h.at.toMillis()).toLocaleString('th-TH'):''}</small><p>${esc((h.to||[]).join(', '))} (${h.count} คน)</p><div class="items">${itemsHtml(h.items||{})}</div><p>กุศลต่อแพ็ก ${fmt(h.kusal)} · เหรียญวันเด็ก ${fmt(h.coins)}</p>${h.packs?'<p>แพ็ก: '+Object.entries(h.packs).map(([uid,n])=>esc(nameOf(uid))+' ×'+n).join(' · ')+'</p>':''}</div>`).join('')||'ยังไม่มีประวัติ'}</details>
 <div class="as-dock"><div class="in"><div class="as-stack" id="asStack"></div><div class="as-sum" id="asSum"></div><button class="as-go" id="gSend">ตรวจยอด →</button></div></div>
 <div class="as-modal" id="asModal"><div class="as-sheet" id="asSheet"></div></div></div>`;
 const keep=()=>{const v=id=>B.querySelector('#'+id);if(v('gT')){g.title=v('gT').value.trim()||'ของขวัญจากยัยหนู';g.msg=v('gM').value.trim();g.kusal=Math.max(0,Math.floor(Number(v('gK').value)||0));g.coins=Math.max(0,Math.floor(Number(v('gC').value)||0));}B.querySelectorAll('[data-k]').forEach(i=>{const n=Math.floor(Number(i.value)||0);if(n>0)g.items[i.dataset.k]=n;else delete g.items[i.dataset.k];});};
 A.captureSend=keep;
 const persist=async()=>{await httpsCallable(functions,'adminCenterCloud')({type:'preferences',session:S.sessionId,templates:A.templates,favorites:A.favorites});};
 const total=()=>[...A.sel].reduce((a,uid)=>a+(A.packs[uid]||1),0);
 const dock=()=>{const sel=[...A.sel],tp=total();$('#asCount').textContent=sel.length+' คน';
  $('#asStack').innerHTML=sel.slice(0,4).map(uid=>`<span style="--c:${colOf(uid)}">${ini(nameOf(uid))}</span>`).join('')+(sel.length>4?`<span style="--c:#C9B6A6">+${sel.length-4}</span>`:'');
  $('#asSum').innerHTML=sel.length?`<b>${sel.length} คน · ${fmt(tp)} แพ็ก</b><small>${g.kusal?'💛 กุศลรวม '+fmt(g.kusal*tp):esc(g.icon||'🎁')+' '+esc(g.title)}</small>`:`<b style="color:var(--soft)">ยังไม่ได้เลือกผู้รับ</b><small>${esc(g.icon||'🎁')} ${esc(g.title)}</small>`;
  $('#gSend').disabled=!sel.length;};
 /* s6tribe 🎨 ผู้รับแบ่งกลุ่มตามสีผม (เผ่า): ชมพู / แดง / เขียว / ดำ · มีป้ายสีบนทุกชื่อ + ปุ่มเลือกทั้งกลุ่ม · ข้อมูลสีผมมาจากแท็บตัวละคร (เรียกครั้งเดียว ใช้ร่วมกับตัวเตือนส่งชุดผิดสี) · โหลดไม่ได้ = แสดงเรียงตามชื่อแบบเดิม */const S6TR=[['pink','💗 ผมชมพู','#f06ba8'],['red','❤️ ผมแดง','#e0554f'],['mint','💚 ผมเขียว','#3fae78'],['bob','🖤 ผมดำ','#4a4a5a'],['none','❔ ยังไม่สุ่มตัวละคร','#b9a99a'],['other','👑 แอดมิน / รออนุมัติ','#c9a24a']];const trOf=uid=>{const m=A.tribeOf;if(!m)return '';return Object.prototype.hasOwnProperty.call(m,uid)?(m[uid]||'none'):(S.user&&uid===S.user.uid?'pink':'other');};const trTag=uid=>{const x=S6TR.find(q=>q[0]===trOf(uid));return x?`<i class="as-tt" style="--tc:${x[2]}">${x[1]}</i>`:'';};
  const chips=()=>{const q=A.pq.toLowerCase(),vis=ps.filter(p=>!q||String(p.name||'').toLowerCase().includes(q)),chip=(p,c)=>`<button class="as-pc${A.sel.has(p.uid)?' on':''}" style="--c:${c||colOf(p.uid)}" data-u="${esc(p.uid)}" aria-pressed="${A.sel.has(p.uid)}"><span class="av"><b>${ini(p.name)}</b></span>${esc(p.name)}</button>`;const box=$('#asChips');box.classList.toggle('s6tg',!!A.tribeOf);
   if(!A.tribeOf){box.innerHTML=(A.tribeErr?'<div class="as-tgn">⚠️ โหลดสีผมไม่สำเร็จ แสดงเรียงตามชื่อ <button class="as-link" data-tribe-retry="1">ลองใหม่</button></div>':'<div class="as-tgn">กำลังโหลดสีผมของแต่ละคน…</div>')+(vis.map(p=>chip(p)).join('')||'<span class="note">ไม่พบชื่อนี้</span>');return;}
   box.innerHTML=S6TR.map(([k,n,c])=>{const m=vis.filter(p=>trOf(p.uid)===k);if(!m.length)return '';return `<div class="as-tg" style="--tc:${c}" data-tgh="${k}"><b>${n}</b><em>${m.length} คน</em><button class="as-link" data-tg="${k}">เลือก/เอาออกทั้งกลุ่ม</button></div>`+m.map(p=>chip(p,c)).join('');}).join('')||'<span class="note">ไม่พบชื่อนี้</span>';};
 const selList=()=>{const sel=[...A.sel];if(!sel.length){$('#asSel').innerHTML='<div class="as-empty"><b>👆</b>เลือกผู้รับในข้อ 3 ก่อน แล้วตั้งจำนวนแพ็กตรงนี้</div>';dock();return;}
  $('#asSel').innerHTML=`<div class="as-bulk">⚡ ทุกคน = <span class="as-seg">${[1,5,10,20,30,50,60,100].map(n=>`<button data-bulk="${n}">${n}</button>`).join('')}</span> <input id="asBulkN" type="number" min="1" max="1000000" inputmode="numeric" placeholder="พิมพ์" style="width:4.6em" aria-label="จำนวนแพ็กทุกคน"> <button data-bulk="input">ตั้ง</button> แพ็ก</div><div>${sel.map(uid=>{const n=A.packs[uid]||1;return `<div class="as-sr"><span class="av" style="--c:${colOf(uid)}">${ini(nameOf(uid))}</span><span class="nm">${esc(nameOf(uid))}${trTag(uid)}</span><div class="as-step"><button data-dec="${esc(uid)}" aria-label="ลด">−</button><input data-packs="${esc(uid)}" type="number" min="1" max="1000000" value="${n}" inputmode="numeric" aria-label="จำนวนแพ็กของ ${esc(nameOf(uid))}"><small>แพ็ก</small><button data-inc="${esc(uid)}" aria-label="เพิ่ม">＋</button></div><span class="as-seg as-pre">${[5,10,20,30,50,60,100].map(k=>`<button data-pre="${esc(uid)}" data-n="${k}">${k}</button>`).join('')}</span><span class="tot" data-tot="${esc(uid)}">${line(n)}</span><button class="as-rm" data-unsel="${esc(uid)}">เอาออก</button></div>`;}).join('')}</div>`;dock();};
 const setPacks=(uid,n)=>{n=Math.max(1,Math.min(1000000,Math.floor(Number(n)||1)));A.packs[uid]=n;const inp=B.querySelector(`[data-packs="${CSS.escape(uid)}"]`);if(inp&&Number(inp.value)!==n)inp.value=n;const t=B.querySelector(`[data-tot="${CSS.escape(uid)}"]`);if(t)t.textContent=line(n);dock();};
 chips();selList();
 B.querySelector('.asd').onclick=async e=>{const t=e.target;
  const del=t.closest('[data-del-template]');if(del){e.stopPropagation();keep();const i=+del.dataset.delTemplate;if(!confirm('ลบแพ็ก "'+A.templates[i].name+'" ?'))return;A.templates.splice(i,1);if(A.tpl===i)A.tpl=-1;else if(A.tpl>i)A.tpl--;try{await persist();}catch(err){toast(thaiError(err));}tabSend();return;}
  const tp=t.closest('[data-template]');if(tp){keep();A.tpl=+tp.dataset.template;A.gift=clone(A.templates[A.tpl].body);tabSend();return;}
  const u=t.closest('[data-u]');if(u){const id=u.dataset.u;A.sel.has(id)?A.sel.delete(id):A.sel.add(id);u.classList.toggle('on',A.sel.has(id));u.setAttribute('aria-pressed',A.sel.has(id));selList();return;}
  const dc=t.closest('[data-dec]');if(dc)return setPacks(dc.dataset.dec,(A.packs[dc.dataset.dec]||1)-1);
  const ic=t.closest('[data-inc]');if(ic)return setPacks(ic.dataset.inc,(A.packs[ic.dataset.inc]||1)+1);
  const pr=t.closest('[data-pre]');if(pr)return setPacks(pr.dataset.pre,+pr.dataset.n);
  const bk=t.closest('[data-bulk]');if(bk){let n=bk.dataset.bulk==='input'?Number(B.querySelector('#asBulkN')&&B.querySelector('#asBulkN').value):+bk.dataset.bulk;n=Math.max(1,Math.min(1000000,Math.floor(n||0)));if(!n)return toast('พิมพ์จำนวนแพ็กก่อนนะ');A.sel.forEach(uid=>A.packs[uid]=n);selList();toast('⚡ ตั้งทุกคนเป็น '+n+' แพ็กแล้ว');return;}
  const un=t.closest('[data-unsel]');if(un){A.sel.delete(un.dataset.unsel);chips();selList();return;}
  const ad=t.closest('[data-add]');if(ad){keep();g.items[ad.dataset.add]=(g.items[ad.dataset.add]||0)+1;A.tpl=-1;tabSend();return;}
  const rm=t.closest('[data-rm]');if(rm){keep();delete g.items[rm.dataset.rm];A.tpl=-1;tabSend();return;}
  const ct=t.closest('[data-cat]');if(ct){keep();A.category=ct.dataset.cat;A.q='';tabSend();return;}
  const sb=t.closest('[data-sub]');if(sb){keep();A.sub=sb.dataset.sub;tabSend();return;}
  const fv=t.closest('[data-favorite]');if(fv){keep();const k=fv.dataset.favorite;A.favorites=A.favorites.includes(k)?A.favorites.filter(x=>x!==k):[...A.favorites,k];try{await persist();tabSend();}catch(err){toast(thaiError(err));}return;}
  if(t.closest('[data-close]')||t.id==='asModal'){$('#asModal').classList.remove('on');return;}
 };
 B.querySelector('.asd').oninput=e=>{const p=e.target.dataset.packs;if(p)setPacks(p,e.target.value);};
 B.querySelector('.asd').onchange=e=>{if(e.target.matches('[data-k],#gK,#gC,#gT,#gM')){keep();A.tpl=-1;const it=e.target.dataset.k;if(it||e.target.id==='gK'||e.target.id==='gC'){const pos=e.target.id;tabSend().then(()=>{if(!it)B.querySelector('#'+pos)?.focus();});}}};
 $('#asEdit').onclick=()=>{keep();A.editOpen=!A.editOpen;tabSend();};
 $('#asQ').oninput=e=>{A.pq=e.target.value.trim();chips();};
 $('#sAll').onclick=()=>{const q=A.pq.toLowerCase(),vis=ps.filter(p=>!q||String(p.name||'').toLowerCase().includes(q));const on=vis.every(p=>A.sel.has(p.uid));vis.forEach(p=>on?A.sel.delete(p.uid):A.sel.add(p.uid));chips();selList();};
 $('#sReload').onclick=()=>{keep();A.players=null;A.sendLoaded=false;A.tribeOf=null;A.tribeErr=0;tabSend();};
  /* s6tribe */const tribeLoad=()=>{if(A.tribeOf||A.tribeBusy)return;A.tribeBusy=true;A.tribeErr=0;httpsCallable(functions,'charAdminCloud')({input:{type:'stats'}}).then(r=>{const m={};for(const x of (r.data&&r.data.rows)||[])m[x.uid]=x.tribe||'';A.tribeOf=m;A.tribes80={at:Date.now(),m:Object.fromEntries(((r.data&&r.data.rows)||[]).map(x=>[x.uid,x.tribe||'?']))};}).catch(()=>{A.tribeErr=1;}).finally(()=>{A.tribeBusy=false;try{if(document.contains(B)&&document.getElementById('asChips')){chips();selList();}}catch(e){}});};tribeLoad();
  $('#asChips').addEventListener('click',e=>{const tg=e.target.closest('[data-tg]');if(tg){e.stopPropagation();const k=tg.dataset.tg,q=A.pq.toLowerCase(),m=ps.filter(p=>(!q||String(p.name||'').toLowerCase().includes(q))&&trOf(p.uid)===k);if(!m.length)return;const on=m.every(p=>A.sel.has(p.uid));m.forEach(p=>on?A.sel.delete(p.uid):A.sel.add(p.uid));chips();selList();return;}if(e.target.closest('[data-tribe-retry]')){e.stopPropagation();tribeLoad();chips();}});
 let timer;const gq=$('#gQ');if(gq)gq.oninput=e=>{clearTimeout(timer);timer=setTimeout(()=>{keep();A.q=e.target.value.trim();const pos=e.target.selectionStart;tabSend().then(()=>{$('#gQ')?.focus();$('#gQ')?.setSelectionRange(pos,pos);});},180);};
 $('#saveTemplate').onclick=async()=>{keep();if(!g.kusal&&!g.coins&&!Object.keys(g.items).length)return toast('แพ็กยังว่าง ใส่ของก่อนบันทึก');const name=(prompt('💾 ตั้งชื่อแพ็กนี้',g.title||'')||'').trim();if(!name)return;if(A.templates.length>=30&&!A.templates.some(t=>t.name===name))return toast('เก็บได้ 30 แพ็กเกจ');A.templates=A.templates.filter(t=>t.name!==name);A.templates.push({name,body:{title:g.title,msg:g.msg,icon:g.icon,kusal:g.kusal,coins:g.coins,items:{...g.items}}});A.tpl=A.templates.length-1;try{await persist();toast('💾 บันทึกแพ็ก "'+name+'" แล้ว');tabSend();}catch(e){toast(thaiError(e));}};
 $('#gSend').onclick=()=>{keep();const users=ps.filter(p=>A.sel.has(p.uid));if(!users.length)return toast('เลือกผู้รับก่อน');if(!g.kusal&&!g.coins&&!Object.keys(g.items).length)return toast('แพ็กยังว่าง');
  if([g.kusal,g.coins,...Object.values(g.items)].some(n=>!Number.isSafeInteger(n)||n<0)||users.some(p=>!Number.isSafeInteger(A.packs[p.uid]||1)))return toast('จำนวนต้องเป็นจำนวนเต็ม');
  const tp=total();$('#asSheet').innerHTML=`<div class="as-grip"></div><div class="as-rcpt"><h3>📮 ยืนยันยอดส่ง</h3><div class="meta">${esc(g.icon||'🎁')} ${esc(g.title)} · ${users.length} คน · ${fmt(tp)} แพ็ก</div>${users.map(p=>{const n=A.packs[p.uid]||1;return `<div class="as-rl"><span class="av" style="--c:${colOf(p.uid)}">${ini(p.name)}</span><b>${esc(p.name)}</b><span class="x">×${fmt(n)} แพ็ก</span><small>${line(n)}</small></div>`;}).join('')}<div class="as-grand"><b>รวมทั้งหมด</b>${line(tp)}</div></div><div class="as-acts"><button class="as-ghost" data-close>← กลับไปแก้</button><button class="as-go" id="asSendNow">📮 ส่งเลย</button></div>`;
  $('#asModal').classList.add('on');
  $('#asSendNow').onclick=()=>{$('#asModal').classList.remove('on');sendGift(users.map(p=>p.uid),users.map(p=>p.name),Object.fromEntries(users.map(p=>[p.uid,A.packs[p.uid]||1])));};
 };
}
/* fix80 👗 เตือนก่อนส่งชุดผิดสีตัวละคร: ชุดในแพ็กเป็นของตัวละครสีหนึ่ง แต่ผู้รับเป็นอีกสี (รับได้แต่ใส่ไม่ได้) → ถามก่อนส่ง · ไม่มีชุดในแพ็ก = ไม่เช็ก ไม่เรียกเซิร์ฟเวอร์เพิ่ม */
async function tribeAsk80(uids,names,items){
 const ids=Object.keys(items||{}).filter(k=>k.startsWith('outfit-')&&items[k]>0).map(k=>k.slice(7));if(!ids.length)return true;
 const E={pink:'💗',mint:'💚',red:'❤️',bob:'🖤'};const bad=[];let err=false;
 try{const {OUTFITS}=await import('./outfit-catalog.js?h=e5a5dc53');const fits=ids.map(id=>OUTFITS[id]).filter(o=>o&&E[o.tribe]);if(!fits.length)return true;
  if(!A.tribes80||Date.now()-A.tribes80.at>60000){const st=(await httpsCallable(functions,'charAdminCloud')({input:{type:'stats'}})).data;A.tribes80={at:Date.now(),m:Object.fromEntries((st.rows||[]).map(r=>[r.uid,r.tribe||'?']))};}
  uids.forEach((u,i)=>{const t=A.tribes80.m[u];if(!t)return;for(const o of fits)if(o.tribe!==t)bad.push({n:names[i]||'ผู้เล่น',t,o});});
 }catch(e){err=true;}
 if(!bad.length&&!err)return true;
 return new Promise(res=>{document.getElementById('tw80')?.remove();const w=document.createElement('div');w.id='tw80';w.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(40,20,50,.45);display:flex;align-items:center;justify-content:center;padding:16px';
  const row=b=>'<div style="display:flex;gap:6px;align-items:center;padding:3px 0;font-size:13px"><span>'+(E[b.t]||'❔')+'</span><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(b.n)+'</b><span>✖️ '+E[b.o.tribe]+'</span><span style="max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#8a6a7a">'+esc(String(b.o.n||b.o.id))+'</span></div>';
  w.innerHTML='<div style="background:#fff;border-radius:18px;box-sizing:border-box;padding:14px;width:100%;max-width:300px;box-shadow:0 8px 30px rgba(0,0,0,.25);font-family:inherit;color:#4a3340"><div style="font-weight:700;font-size:15px;text-align:center">'+(err?'⚠️ เช็กสีชุดไม่ได้':'⚠️ ชุดไม่ตรงสี '+bad.length)+'</div><div style="margin:8px 0;max-height:150px;overflow:auto">'+(err?'<div style="font-size:13px;text-align:center">📶❓</div>':bad.slice(0,5).map(row).join('')+(bad.length>5?'<div style="font-size:12px;text-align:center;color:#8a6a7a">+'+(bad.length-5)+'</div>':''))+'</div><div style="font-size:12px;text-align:center;color:#8a6a7a;margin-bottom:8px">📮✅ · 👗🚫</div><div style="display:flex;gap:8px"><button data-a="0" style="flex:1;border:0;border-radius:12px;padding:10px 0;font:inherit;font-weight:700;background:#ff8fc0;color:#fff">↩️ แก้</button><button data-a="1" style="flex:1;border:0;border-radius:12px;padding:10px 0;font:inherit;font-weight:700;background:#eee3ea;color:#4a3340">📨 ส่งเลย</button></div></div>';
  const t0=Date.now();let done=false;w.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b||done||Date.now()-t0<500)return;done=true;w.remove();res(b.dataset.a==='1');});document.body.appendChild(w);});
}
async function sendGift(uids, names, packs={}) {
  if(A.sending)return;A.sending=true;
  /* fix80 */if(!A.gift.operationId){let go=true;try{go=await tribeAsk80(uids,names,A.gift.items||{});}catch(e){go=true;}if(!go){A.sending=false;return;}}
  const g = A.gift, exp = Timestamp.fromMillis(Date.now() + MAIL_DAYS * 864e5);
  const body = { title: g.title, msg: g.msg, icon: g.icon, kusal: g.kusal || 0, coins: g.coins || 0, items: { ...g.items }, createdAt: serverTimestamp(), expireAt: exp, from: 'ยัยหนู' };
  toast('กำลังส่ง…');
  try {
    frameSave();await flush();
    A.gift.operationId ||= doc(collection(db,'adminLog')).id;
    const request={id:A.gift.operationId,uids,names,body:{title:body.title,msg:body.msg,icon:body.icon,kusal:body.kusal,coins:body.coins,items:body.items,expireAt:exp.toMillis(),from:body.from},packs};const result=(await httpsCallable(functions,'adminCenterCloud')({type:'send',session:S.sessionId,request})).data;
    const profile=await getDoc(playerRef());S.P.mailCount=profile.data().mailCount||0;refreshBar();
    A.gift = { title: 'ของขวัญจากยัยหนู', msg: '', icon: '🎁', kusal: 0, coins: 0, items: {} }; A.sel.clear();
    A.pendingRun=null;A.sendLoaded=false;
    A.tpl=-1;modal(`<div style="text-align:center"><div class="as-ok">✓</div><h2>ส่งเรียบร้อย!</h2><p>📮 เข้าไปรษณีย์ ${result.count} คน · รวม ${fmt(Object.values(packs).reduce((a,n)=>a+n,0)||result.count)} แพ็ก</p><p class="note">📜 บันทึกในประวัติส่งแล้ว</p></div>`,[{t:'เสร็จแล้ว',c:'pink'}]); tabSend();
  } catch (e) { modal(`<h2>ส่งไม่สำเร็จ</h2><p>${thaiError(e)}</p><p class="note">กดส่งใหม่ ระบบจะตรวจรายการที่ค้างบนคลาวด์และส่งต่อ คนที่ส่งสำเร็จแล้วจะไม่รับซ้ำ</p>`); } finally { A.sending=false; }
}
// fix14 เนเบอร์ฮูด: อนุมัติคำขอสร้าง + ดูรายการที่เปิดอยู่
/* fix15 📰 ข่าวลือ: เลือกข่าว → เลือกผู้รับ (คนเดียว/หลายคน/ทุกคน) → ส่ง · ดูสถานะของแต่ละคน
   ผู้เล่นไม่เห็นว่าใครส่ง · คนที่ยังมีข่าวค้างส่งข่าวใหม่ไม่ได้ */
const RM={kind:'G',pick:0,sel:new Set(),all:false,q:'',rows:{},players:null,at:0,ct:'',cn:''};
const RM_ST={ok:['ok','✅ กดรับแล้ว'],no:['no','✕ ปิดทิ้ง'],exp:['no','⌛ หมดเวลา'],fix:['ok','🙅 แก้ข่าวแล้ว'],acc:['bad','😔 ยอมรับ'],auto:['bad','⌛ ไม่ตอบ (หักแล้ว)']};
function rmStatus(r,now){if(!r)return ['none','—'];if(r.res)return RM_ST[r.res]||['no',r.res];return now<r.until?['wait','⏳ รอตอบ']:['wait','⌛ รอเข้าเกม'];}
async function tabRumor(){const B=$('#aBody');
 if(!document.getElementById('rmAdminCss')){const st=document.createElement('style');st.id='rmAdminCss';st.textContent=`.rma{display:grid;gap:.7rem}.rma .card{background:#fff;border-radius:18px;padding:.75rem .8rem;box-shadow:0 3px 10px rgba(78,53,38,.1)}.rma h3{margin:0 0 .45rem;font-size:.98rem}.rma .seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#F4EADB;border-radius:999px;padding:3px;margin-bottom:.5rem}.rma .seg button{border:0;border-radius:999px;padding:.45rem;font:inherit;font-size:.86rem;background:transparent;color:#957863;cursor:pointer}.rma .seg button.on{background:#6B3FA0;color:#fff}.rma .news{display:grid;gap:.4rem;max-height:46vh;overflow:auto}.rma .nw{display:flex;gap:.5rem;align-items:flex-start;text-align:left;border:2px solid #F1E3D3;background:#FFFDF8;border-radius:14px;padding:.45rem .6rem;font:inherit;font-size:.8rem;line-height:1.45;cursor:pointer;color:#4E3526;white-space:pre-wrap}.rma .nw.on{border-color:#6B3FA0;background:#F6EFFF}.rma .nw b{flex:none;font-size:.72rem;border-radius:999px;padding:.05rem .5rem;white-space:nowrap}.rma .nw .g{background:#FFF1C9;color:#9A6400}.rma .nw .r{background:#FBE1DC;color:#C8372D}.rma .ppl{display:flex;flex-wrap:wrap;gap:.35rem;max-height:30vh;overflow:auto}.rma .ppl button{border:2px solid #F1E3D3;background:#fff;border-radius:999px;padding:.2rem .65rem;font:inherit;font-size:.78rem;cursor:pointer;color:#4E3526}.rma .ppl button.on{border-color:#6B3FA0;background:#F1E8FB}.rma .ppl button:disabled{opacity:.45;cursor:not-allowed}.rma .row{display:flex;gap:.4rem;align-items:center;flex-wrap:wrap}.rma input{flex:1;min-width:0;font:inherit;border:2px solid #F1E3D3;border-radius:12px;padding:.35rem .6rem}.rma table{width:100%;border-collapse:collapse;font-size:.78rem}.rma td{padding:.35rem .2rem;border-bottom:1px solid #F1E6D6;vertical-align:middle}.rma .st{border-radius:999px;padding:.05rem .45rem;font-size:.72rem;white-space:nowrap}.rma .st.wait{background:#FFF1C9;color:#9A6400}.rma .st.ok{background:#DDF3E4;color:#2F7A48}.rma .st.no{background:#F3EAEA;color:#8A6D6D}.rma .st.bad{background:#FBE1DC;color:#C8372D}.rma .note{font-size:.72rem;color:#957863;margin-top:.35rem}`;document.head.appendChild(st);}
 try{if(!RM.players||Date.now()-RM.at>60000){B.innerHTML='<div class="box">กำลังโหลดรายชื่อและสถานะข่าวลือ…</div>';const [center,st]=await Promise.all([httpsCallable(functions,'adminCenterCloud')({type:'status',session:S.sessionId}),httpsCallable(functions,'rumorAdminCloud')({type:'status'})]);RM.players=center.data.players.filter(p=>p.approval==='approved'||!p.approval);RM.rows=st.data.rows||{};RM.at=Date.now();}}catch(e){B.textContent=thaiError(e);return;}
 if(!document.contains(B))return;const now=Date.now(),list=RM.kind==='G'?RUMOR_GOOD:RUMOR_BAD,busyOf=u=>{const r=RM.rows[u];return r&&!r.res;};
 const ppl=RM.players.filter(p=>!RM.q||String(p.name).includes(RM.q));
 B.innerHTML=`<div class="rma">
 <section class="card"><h3>1 · เลือกข่าวลือ</h3><div class="seg"><button data-k="G" class="${RM.kind==='G'?'on':''}">💌 ข่าวดี (${RUMOR_GOOD.length})</button><button data-k="B" class="${RM.kind==='B'?'on':''}">📰 ข่าวร้าย (${RUMOR_BAD.length})</button></div>
  <div class="news">${list.map((x,i)=>`<button class="nw${RM.pick===i?' on':''}" data-i="${i}"><b class="${RM.kind==='G'?'g':'r'}">${RM.kind==='G'?'🎁 +':'⚠️ −'}${fmt(x[1])}</b><span>${i+1}. ${esc(x[0])}</span></button>`).join('')}
  <button class="nw${RM.pick===-1?' on':''}" data-i="-1"><b class="${RM.kind==='G'?'g':'r'}">✍️</b><span>พิมพ์ข่าวเอง</span></button></div>
  <div id="rmCustom" ${RM.pick===-1?'':'hidden'} style="margin-top:.5rem;display:grid;gap:.4rem"><textarea id="rmCT" rows="3" maxlength="300" placeholder="พิมพ์ข่าวลือ (ไม่เกิน 300 ตัวอักษร)" style="width:100%;border:1.5px solid #E8D9CB;border-radius:12px;padding:.5rem;font:inherit">${esc(RM.ct)}</textarea><input id="rmCN" inputmode="numeric" placeholder="${RM.kind==='G'?'กุศลที่ได้ (+)':'กุศลที่โดนหัก (−)'}" value="${esc(RM.cn)}"><small class="note">${RM.kind==='G'?'ผู้เล่นกดรับ = ได้กุศลตามที่ใส่':'ผู้เล่นแก้ข่าวด้วยของชุดเดียวกับข่าวร้าย #1 หรือยอมรับ/ปล่อยหมดเวลา = โดนหัก'}</small></div></section>
 <section class="card"><h3>2 · เลือกผู้รับ <small style="color:#957863;font-weight:400">${RM.all?'ทุกคน':RM.sel.size+' คน'}</small></h3>
  <div class="row" style="margin-bottom:.45rem"><input id="rmQ" placeholder="🔍 ค้นหาชื่อ" value="${esc(RM.q)}"><button class="btn sm ${RM.all?'':'gray'}" id="rmAll">${RM.all?'✅ ทุกคน':'👥 ทุกคน'}</button><button class="btn sm gray" id="rmNone">ล้าง</button></div>
  <div class="ppl">${ppl.map(p=>{const busy=busyOf(p.uid);return `<button data-u="${esc(p.uid)}" class="${RM.all||RM.sel.has(p.uid)?'on':''}" ${busy||RM.all?'disabled':''}>${busy?'⏳ ':''}${esc(p.name||'ผู้เล่น')}</button>`;}).join('')||'<span class="note">ไม่พบชื่อ</span>'}</div>
  <div class="note">⏳ = ยังมีข่าวค้างอยู่ ส่งข่าวใหม่ไม่ได้จนกว่าจะตอบ · ผู้เล่นเห็นแค่ "ข่าวลือในหมู่บ้าน" ไม่รู้ว่าใครส่ง</div></section>
 <section class="card"><div class="row"><button class="btn" id="rmSend" ${RM.all||RM.sel.size?'':'disabled'}>📨 ส่งข่าวลือ${RM.all?' ให้ทุกคน':RM.sel.size?' ('+RM.sel.size+' คน)':''}</button><button class="btn sm gray" id="rmRe">🔄 สถานะล่าสุด</button></div></section>
 <section class="card"><h3>📋 สถานะข่าวลือ</h3><table>${RM.players.map(p=>{const r=RM.rows[p.uid],[c,t]=rmStatus(r,now);return r?`<tr><td>${esc(p.name||'ผู้เล่น')}</td><td>${r.k==='G'?'💌':'📰'} ${r.c?'✍️':'#'+(r.i+1)}</td><td><span class="st ${c}">${t}</span></td></tr>`:'';}).join('')||'<tr><td class="note">ยังไม่เคยส่งข่าวลือ</td></tr>'}</table></section></div>`;
 B.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{RM.kind=b.dataset.k;RM.pick=0;tabRumor();});
 B.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{RM.pick=+b.dataset.i;B.querySelectorAll('.nw').forEach(x=>x.classList.toggle('on',x===b));const cu=$('#rmCustom');if(cu)cu.hidden=RM.pick!==-1;});const ct=$('#rmCT'),cn=$('#rmCN');if(ct)ct.oninput=()=>RM.ct=ct.value;if(cn)cn.oninput=()=>RM.cn=cn.value;
 B.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=b.dataset.u;RM.sel.has(u)?RM.sel.delete(u):RM.sel.add(u);tabRumor();});
 $('#rmQ').oninput=e=>{RM.q=e.target.value.trim();const pos=e.target.selectionStart;tabRumor().then(()=>{const q=$('#rmQ');if(q){q.focus();q.setSelectionRange(pos,pos);}});};
 $('#rmAll').onclick=()=>{RM.all=!RM.all;tabRumor();};$('#rmNone').onclick=()=>{RM.all=false;RM.sel.clear();tabRumor();};
 $('#rmRe').onclick=()=>{RM.at=0;tabRumor();};
 $('#rmSend').onclick=async()=>{const n=RM.all?'ทุกคน':RM.sel.size+' คน',x=list[RM.pick];const custom=RM.pick===-1?{t:RM.ct.trim(),n:Math.round(+String(RM.cn).replace(/[^0-9]/g,'')||0)}:null;if(custom&&(custom.t.length<5||!(custom.n>=1)))return toast('พิมพ์ข่าวและจำนวนกุศลก่อน');if(!confirm('ส่งข่าวลือ '+(custom?'ที่พิมพ์เอง':'#'+(RM.pick+1))+' ('+(RM.kind==='G'?'ข่าวดี':'ข่าวร้าย')+') ให้ '+n+'?'))return;
  const b=$('#rmSend');b.disabled=true;b.textContent='กำลังส่ง…';
  try{const out=(await httpsCallable(functions,'rumorAdminCloud')({type:'send',k:RM.kind,i:RM.pick,...(custom?{custom}:{}),...(RM.all?{all:true}:{uids:[...RM.sel]})})).data;toast('📨 ส่งแล้ว '+out.sent+' คน'+(out.busy?' · ข้าม '+out.busy+' คนที่ยังมีข่าวค้าง':''));RM.sel.clear();RM.all=false;RM.at=0;tabRumor();}catch(e){toast(thaiError(e));b.disabled=false;}};
}
tabSend=keepAdminScroll(tabSend);tabRumor=keepAdminScroll(tabRumor);tabApprovals=keepAdminScroll(tabApprovals);tabNb=keepAdminScroll(tabNb);
async function tabNb(){
  const B=$('#aBody');B.innerHTML='<div class="box"><p class="note">กำลังโหลด…</p></div>';
  let pend=[],act=[];
  let form=[];try{[pend,act,form]=await Promise.all(['pending','active','forming'].map(st=>getDocs(query(collection(db,'neighborhoods'),where('status','==',st),limit(200))).then(s=>s.docs.map(d=>({id:d.id,...d.data()})))));}catch(e){B.innerHTML=`<div class="box">${thaiError(e)}</div>`;return;}
  /* fix22: จัดการสมาชิกได้ทุกบ้าน */act=[...act.map(n=>({...n,_st:'เปิดใช้'})),...pend.map(n=>({...n,_st:'รออนุมัติ'})),...form.map(n=>({...n,_st:'กำลังรวมคน'}))];
  const names=n=>(n.members||[]).map(u=>(u===n.leader?'👑 ':'')+esc(n.names?.[u]||'สมาชิก')).join(' · ');
  B.innerHTML=`<div class="box"><h3>📨 รออนุมัติ (${pend.length})</h3>${pend.map(n=>`<div class="hist"><b>🏘️ ${esc(n.name)}</b> <small>${(n.members||[]).length} คน</small><p>${names(n)}</p><p class="note">ลงขันครบแล้ว · ยื่นเมื่อ ${n.submittedAt?new Date(n.submittedAt).toLocaleString('th-TH'):'-'}</p><div class="row"><button class="btn sm" data-nbok="${esc(n.id)}">✅ อนุมัติ</button><button class="btn sm gray" data-nbno="${esc(n.id)}">ยังไม่อนุมัติ</button></div></div>`).join('')||'<p class="note">ไม่มีคำขอรออยู่</p>'}</div>
  <div class="box"><h3>➕ สร้างเนเบอร์ฮูดใหม่</h3><p class="note">ยัยหนูตั้งชื่อเอง บ้านเปิดใช้ทันที แล้วเลือกสมาชิกใส่ได้เลยที่รายการด้านล่าง (คนแรกที่ใส่เป็นหัวหน้า) · สมาชิกได้ป้ายแจ้งและจดหมาย เข้าบ้านได้ทันทีจากทางลัด</p><div class="row" style="gap:6px"><input id="nbNewName" maxlength="20" placeholder="ชื่อบ้านใหม่" style="flex:1;min-width:0" aria-label="ชื่อบ้านใหม่"><button class="btn sm" id="nbNewBtn">➕ สร้างบ้าน</button></div></div>
  <div class="box"><h3>🏘️ บ้านทั้งหมด (${act.length}) · เพิ่ม/นำออกสมาชิกได้ทุกบ้าน</h3>${act.map(n=>`<div class="hist"><b>${esc(n.name)}</b> <small>${(n.members||[]).length}/24 คน · ${esc(n._st||'')}</small><!-- fix117cap --><div class="row" style="flex-wrap:wrap;gap:6px;margin:6px 0">${(n.members||[]).map(u=>`<span class="btn sm gray" style="cursor:default">${u===n.leader?'👑 ':''}${esc(n.names?.[u]||'สมาชิก')}<button class="btn sm" style="margin-left:6px;padding:0 8px" data-nbrm="${esc(n.id)}|${esc(u)}" aria-label="นำออก">✖</button></span>`).join('')}${(n.invites||[]).map(u=>`<span class="btn sm gray" style="cursor:default">⏳ ${esc(n.names?.[u]||'ผู้เล่น')} รอตอบ<button class="btn sm" style="margin-left:6px;padding:0 8px" data-nbun="${esc(n.id)}|${esc(u)}" aria-label="ยกเลิกคำเชิญ">✖</button></span>`).join('')}</div><div class="row" style="gap:6px;margin:6px 0"><input data-nbname="${esc(n.id)}" value="${esc(n.name)}" maxlength="20" style="flex:1;min-width:0" aria-label="ชื่อบ้าน"><button class="btn sm" data-nbren="${esc(n.id)}">✏️ เปลี่ยนชื่อ</button><button class="btn sm gray" data-nbdel="${esc(n.id)}">🗑️ ลบบ้าน</button></div>${(n.members||[]).length<24?`<div class="row" style="gap:6px"><select data-nbsel="${esc(n.id)}" style="flex:1;min-width:0"><option value="">➕ เลือกผู้เล่นที่จะเพิ่ม…</option></select><button class="btn sm" data-nbadd="${esc(n.id)}">➕ เพิ่ม</button></div>`:''}</div>`).join('')||'<p class="note">ยังไม่มี</p>'}</div>`;
  const decide=async(id,decision)=>{let note='';if(decision==='reject'){note=prompt('เหตุผล (ไม่ใส่ก็ได้)')||'';}try{await httpsCallable(functions,'nbAdminCloud')({nb:id,decision,note});toast(decision==='approve'?'🎉 อนุมัติแล้ว':'บันทึกแล้ว ของที่ลงขันยังอยู่ครบ');}catch(e){toast(thaiError(e));}tabNb();};
  B.querySelectorAll('[data-nbok]').forEach(b=>b.onclick=()=>decide(b.dataset.nbok,'approve'));B.querySelectorAll('[data-nbno]').forEach(b=>b.onclick=()=>decide(b.dataset.nbno,'reject'));
  // fix15e: เพิ่ม/นำสมาชิกออก/ยกเลิกคำเชิญ (ไม่แตะกุศล เหรียญ หรือของในกระเป๋า)
  const manage=async(id,decision,uid,msg)=>{try{await httpsCallable(functions,'nbAdminCloud')({nb:id,decision,uid});toast(msg);}catch(e){toast(thaiError(e));}tabNb();};
  const inNb=new Set([...pend,...act].flatMap(n=>[...(n.members||[])]));
  if(B.querySelector('[data-nbsel]'))loadPlayers().then(ps=>{const free=ps.filter(p=>!p.admin&&!inNb.has(p.uid)&&(!p.approval||p.approval==='approved'));B.querySelectorAll('[data-nbsel]').forEach(s=>{s.insertAdjacentHTML('beforeend',free.map(p=>`<option value="${esc(p.uid)}">${esc(p.name||p.uid)}</option>`).join(''));});}).catch(()=>{});
/* fix117nb */  const house=async(id,decision,name,msg)=>{try{const r=(await httpsCallable(functions,'nbAdminCloud')({nb:id,decision,name})).data||{};toast(msg+' · แจ้งสมาชิก '+(r.told||0)+' คนแล้ว');}catch(e){toast(thaiError(e));}tabNb();};
  B.querySelectorAll('[data-nbren]').forEach(b=>b.onclick=()=>{const id=b.dataset.nbren,n=act.find(x=>x.id===id),inp=[...B.querySelectorAll('[data-nbname]')].find(x=>x.dataset.nbname===id),nm=String(inp?inp.value:'').replace(/\s+/g,' ').trim();if(nm.length<2){toast('พิมพ์ชื่อใหม่อย่างน้อย 2 ตัวอักษร');return;}if(n&&nm===n.name){toast('ยังเป็นชื่อเดิมอยู่ พิมพ์ชื่อใหม่ก่อน');return;}if(!confirm('เปลี่ยนชื่อบ้าน "'+(n?.name||'')+'" เป็น "'+nm+'" ?\nสมาชิกทุกคนจะได้รับแจ้งเตือน'))return;house(id,'rename',nm,'✏️ เปลี่ยนชื่อเป็น '+nm+' แล้ว');});
  B.querySelectorAll('[data-nbdel]').forEach(b=>b.onclick=()=>{const id=b.dataset.nbdel,n=act.find(x=>x.id===id);if(!confirm('ลบบ้าน "'+(n?.name||'')+'" ('+((n?.members||[]).length)+' คน) ?\nสมาชิกทุกคนจะออกจากบ้านนี้และได้รับแจ้งเตือน · กุศล เหรียญ กระเป๋า ไม่ถูกแตะ'))return;if(!confirm('ยืนยันอีกครั้ง: ลบบ้าน "'+(n?.name||'')+'" จริง ๆ นะคะ (กู้คืนไม่ได้)'))return;house(id,'delete','','🗑️ ลบบ้าน '+(n?.name||'')+' แล้ว');});
/* fix118nb */  {const nb=document.getElementById('nbNewBtn');if(nb)nb.onclick=async()=>{const inp=document.getElementById('nbNewName'),nm=String(inp?inp.value:'').replace(/\s+/g,' ').trim();if(nm.length<2){toast('พิมพ์ชื่อบ้านอย่างน้อย 2 ตัวอักษร');return;}if(act.some(n=>n.name===nm)){toast('มีบ้านชื่อนี้อยู่แล้ว');return;}nb.disabled=true;try{const r=(await httpsCallable(functions,'nbAdminCloud')({decision:'create',name:nm})).data||{};toast('🏘️ สร้างบ้าน '+(r.name||nm)+' แล้ว · เลือกสมาชิกใส่ได้เลย');}catch(e){toast(thaiError(e));}tabNb();};}
  B.querySelectorAll('[data-nbadd]').forEach(b=>b.onclick=()=>{const id=b.dataset.nbadd,s=B.querySelector(`[data-nbsel="${id}"]`),uid=s?.value;if(!uid){toast('เลือกผู้เล่นก่อน');return;}const nm=s.selectedOptions[0].textContent,n=act.find(x=>x.id===id);if(!confirm('เพิ่ม '+nm+' เข้าบ้าน '+(n?.name||'')+' ?'))return;manage(id,'add',uid,'👥 เพิ่ม '+nm+' แล้ว');});
  B.querySelectorAll('[data-nbrm]').forEach(b=>b.onclick=()=>{const [id,uid]=b.dataset.nbrm.split('|'),n=act.find(x=>x.id===id),nm=n?.names?.[uid]||'สมาชิก';if(!confirm('นำ '+nm+' ออกจากบ้าน '+(n?.name||'')+' ?'))return;manage(id,'remove',uid,'🚪 นำ '+nm+' ออกแล้ว');});
  B.querySelectorAll('[data-nbun]').forEach(b=>b.onclick=()=>{const [id,uid]=b.dataset.nbun.split('|'),n=act.find(x=>x.id===id),nm=n?.names?.[uid]||'ผู้เล่น';if(!confirm('ยกเลิกคำเชิญ '+nm+' ?'))return;manage(id,'uninvite',uid,'ยกเลิกคำเชิญแล้ว');});
}
async function tabPlayers() {
  const B = $('#aBody'); B.innerHTML = '<div class="box"><p class="note">กำลังโหลด…</p></div>';
  let ps; try { ps = await loadPlayers(true); } catch (e) { B.innerHTML = `<div class="box">${thaiError(e)}</div>`; return; }
  /* S4 ข้อ 156: ขนาดเซฟ = KB · % ของขีด 128KB ต่อส่วน · ชื่อส่วนที่ใหญ่สุด · สีเตือนเมื่อ ≥70% / ≥90% */
  const pct=p=>Math.round(p._size/LS_CAP*100),cls=p=>pct(p)>=90?'warn':pct(p)>=70?'near':'';
  const big = ps.filter(p => pct(p)>=90),near=ps.filter(p=>pct(p)>=70&&pct(p)<90);
  B.innerHTML = `<style>.pl td.near{background:#fff3c4;color:#8a5a00;font-weight:800}.pl td.warn{background:#ffd9d9;color:#b00020;font-weight:800}.pl .bar{display:inline-block;width:60px;height:8px;border-radius:4px;background:#eee;vertical-align:middle;margin-left:4px;overflow:hidden}.pl .bar i{display:block;height:100%;background:#58b368}.pl td.near .bar i{background:#f0a500}.pl td.warn .bar i{background:#e23c3c}</style><div class="box"><h3>👥 ผู้เล่นทั้งหมด ${ps.length} คน</h3>${big.length ? `<p class="warn">⚠️ เซฟใกล้เต็ม (≥90% ของ 128KB) ${big.length} คน</p>` : ''}${near.length?`<p class="note">🟡 เซฟเกิน 70%: ${near.length} คน</p>`:''}${!big.length&&!near.length?'<p class="ok">✅ ขนาดเซฟทุกคนปกติ</p>':''}
    <table class="pl"><tr><th>ชื่อ</th><th>กุศล</th><th>🪙 เหรียญวันเด็ก</th><th>เซฟ (ส่วนใหญ่สุด / ขีด 128KB)</th><th>เข้าล่าสุด</th></tr>${[...ps].sort((a,b)=>b._size-a._size).map(p => `<tr><td>${esc(p.name)}</td><td>${fmt(p.g && p.g.merit)}</td><td>${fmt(p.coins)}</td><td class="${cls(p)}">${(p._size / 1024).toFixed(1)}KB · ${pct(p)}%${p.maxPartName?` · ${esc(p.maxPartName)}`:''}<span class="bar"><i style="width:${Math.min(100,pct(p))}%"></i></span></td><td>${p.lastLogin && p.lastLogin.toDate ? p.lastLogin.toDate().toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</td></tr>`).join('')}</table>
    <p class="note">หน้านี้อ่านข้อมูลเฉพาะตอนกดเปิด ไม่อ่านค้าง</p></div>`;
  s6DelUI(B,ps);/* s6del 🗑️ */
}
/* S4 ข้อ 162/162b/157 🧹 เริ่มศูนย์ผู้เล่น: ดูก่อน (ขนาดก่อน→หลัง · กระเป๋าตรงทุกชิ้น) → พิมพ์ "รีเซ็ต" → ล้างจริง (สำรองก่อน) · ทั้งหมดครั้งเดียวต่อซีซั่น */
async function tabReset(){/* s6reset 🧹 รีเซ็ตเริ่มซีซั่น 6 (กติกาอยู่ที่ admin-reset6.js ฝั่งเซิร์ฟเวอร์) */const B=$('#aBody');B.innerHTML='<div class="box">กำลังโหลด…</div>';const call=input=>httpsCallable(functions,'adminResetCloud',{timeout:540000})({...input,s6:1,session:S.sessionId}).then(r=>r.data);
 const when=t=>t?new Date(t).toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'}):'-';const fm=n=>(Math.round((Number(n)||0)*1e5)/1e5).toLocaleString('en-US',{maximumFractionDigits:5});
 let st;try{st=await call({type:'status'});}catch(e){B.innerHTML='<div class="box">'+esc(thaiError(e))+'</div>';return;}
 let roster=[];try{roster=((await httpsCallable(functions,'gameRoster')({})).data||[]).filter(x=>x&&x.uid).sort((a,b)=>String(a.name).localeCompare(String(b.name),'th'));}catch(e){}
 const dirty=s6Dirty;let mode='all',preview=null,result=null;const GN=Object.fromEntries((st.groups||[]).map(g=>[g.id,g.name]));
 const rem=r=>{const a=Object.entries(r.removed||{}).map(([k,n])=>esc(GN[k]||k)+' <b>'+fmt(n)+'</b>');return a.length?a.join('<br>'):(r.admin?'👑 ของแอดมินอยู่ครบ':'-');},cards=r=>{const n=Object.values(r.cards||{}).reduce((a,b)=>a+(Number(b)||0),0);return n?fmt(n)+' ใบ':'-';},mail=r=>{const m=r.mail||{};return m.n?(m.kusal?'กุศล '+fm(m.kusal)+' ':'')+(m.coins?'เหรียญ '+fmt(m.coins)+' ':'')+(m.items?'ของ '+fmt(m.items)+' ชิ้น ':'')+'('+m.n+' ซอง)':'-';};
 const head='<tr><th>ชื่อ</th><th>กุศล → 0</th><th>เหรียญ → 0</th><th>ของคริสต์มาส/ปีใหม่ที่จะเป็น 0</th><th>บัตร ATM เก่า</th><th>ในจดหมายที่ยังไม่รับ</th><th>รายการค้าง</th><th>ของอื่นในเซฟ</th></tr>';
 const line=r=>'<tr><td>'+esc(r.name)+(r.admin?' 👑':'')+(r.done?' <small>(ทำแล้ว)</small>':'')+'</td><td>'+fm(r.merit||0)+'</td><td>'+(r.admin?'ไม่แตะ':fmt(r.coins||0))+'</td><td style="font-size:.78rem">'+rem(r)+'</td><td>'+cards(r)+'</td><td style="font-size:.78rem">'+mail(r)+'</td><td>'+(r.ledger||0)+'</td><td'+(r.ok===false?' class="warn">✗ '+esc(String(r.why||'')):'>ครบ ✓')+'</td></tr>';
 /* s6rod 🎣 รีเซ็ตเบ็ดตกปลา (เบ็ด 4 คันของซีซั่น 6 เป็นของใหม่ ไม่ต่อจากของเดิม) — ทุกคนยกเว้นแอดมิน · แตะเฉพาะเบ็ด */
 let rodPv=null,rodRes=null;const RODK=['bamboo','moon','honey','sakura'];
 const rodHead='<tr><th>ชื่อ</th><th>ดาวคาร์นิวัล</th><th>ม้าหมุน</th><th>ป๊อปคอร์น</th><th>ลูกกวาดสายรุ้ง</th><th>ในจดหมายที่ยังไม่รับ</th><th>ของอื่นในเซฟ</th></tr>';
 const rodLine=r=>'<tr><td>'+esc(r.name)+'</td>'+RODK.map(k=>'<td>'+fmt((r.rods||{})[k]||0)+'</td>').join('')+'<td>'+(r.mail?fmt(r.mail)+' อัน':'-')+'</td><td'+(r.ok===false?' class="warn">✗ '+esc(String(r.why||'')):'>ครบ ✓')+'</td></tr>';
 const rodBox=()=>'<div class="box" id="rodBox6"><h3>🎣 รีเซ็ตเบ็ดตกปลา (เบ็ดใหม่ซีซั่น 6)</h3>'
  +'<p class="note">เบ็ด 4 คันของซีซั่น 6 เป็นของใหม่ ไม่ต่อจากเบ็ดซีซั่น 5 → <b>เบ็ดในกระเป๋าทุกคน → 0</b> และ<b>เบ็ดในจดหมายที่ยังไม่รับ</b>ถูกเอาออก · <b>ยกเว้นแอดมิน</b> (ไม่แตะ)<br>ไม่แตะ: กุศล เหรียญ ปลา ของอื่นทุกชิ้น · คนที่ไม่มีเบ็ดเลยไม่ถูกแตะ · คนที่ถูกล้างเบ็ดต้องเข้าเกมใหม่ 1 ครั้ง<br>ทำได้ครั้งเดียว (กันกดซ้ำแล้วไปล้างเบ็ดใหม่ที่ผู้เล่นได้มาทีหลัง) · สำรองจำนวนเดิมไว้ที่ resetBackups6 ก่อนทุกครั้ง</p>'
  +(st.rodAt?'<p class="warn">✅ รีเซ็ตเบ็ดทำไปแล้วเมื่อ '+when(st.rodAt)+' ('+(st.rodCount||0)+' คน)</p>':'<p class="note">ยังไม่เคยรีเซ็ตเบ็ด</p>')
  +'<div class="row" style="gap:.4rem"><button class="btn sm" id="rodPv6">👀 ขั้น 1 ดูก่อน (ไม่แก้อะไร)</button></div><div id="rodOut6" style="margin-top:.5rem"></div></div>';
 const rodOut=()=>{const o=$('#rodOut6');if(!o)return;
  if(rodRes){o.innerHTML='<h4>✅ ล้างเบ็ดแล้ว '+rodRes.rows.length+' คน · เบ็ด '+fmt(rodRes.rows.reduce((a,r)=>a+(r.n||0),0))+' อัน · ในจดหมาย '+fmt(rodRes.rows.reduce((a,r)=>a+(r.mail||0),0))+' อัน'+(rodRes.errors.length?' · ❌ ผิดพลาด '+rodRes.errors.length:'')+'</h4>'+(rodRes.rows.length?'<div style="max-height:18rem;overflow:auto"><table class="pl">'+rodHead+rodRes.rows.map(rodLine).join('')+'</table></div>':'')+rodRes.errors.map(e=>'<p class="warn">'+esc(e.name)+': '+esc(e.error)+'</p>').join('');return;}
  if(!rodPv)return;const p=rodPv,t=p.tot||{};
  o.innerHTML='<h4>ขั้น 1 ผล: ผู้เล่น '+p.total+' คน (ไม่รวมแอดมิน) · '+(t.people?'<span class="warn">มีเบ็ดซีซั่น 5: '+t.people+' คน</span> · ในกระเป๋า '+fmt(t.rods||0)+' อัน · ในจดหมาย '+fmt(t.mail||0)+' อัน':'✅ ไม่มีใครมีเบ็ดเหลือแล้ว')+(t.bad?' · <span class="warn">⚠️ เซฟไม่ตรง/อ่านไม่ได้ '+t.bad+' คน (จะไม่แตะคนนั้น)</span>':'')+'</h4>'
   +(p.rows.length?'<div style="max-height:18rem;overflow:auto"><table class="pl">'+rodHead+p.rows.map(rodLine).join('')+'</table></div>':'')
   +(t.people?'<div style="margin-top:.6rem;border-top:2px dashed #F3E9DE;padding-top:.5rem"><b>ขั้น 2 ล้างเบ็ดจริง</b><p class="note">พิมพ์คำว่า <b>รีเซ็ตเบ็ด</b> แล้วกดปุ่ม · ย้อนกลับเองไม่ได้ (มีสำรองใน resetBackups6)</p><div class="row" style="gap:.4rem;flex-wrap:wrap"><input id="rodC6" placeholder="พิมพ์ รีเซ็ตเบ็ด" style="padding:.4rem .6rem;border:2px solid #F3E9DE;border-radius:.6rem;font:inherit"><button class="btn sm" id="rodGo6" style="background:#e23c3c;color:#fff">🎣 ล้างเบ็ดจริง ทุกคน</button>'+(st.rodAt?'<label style="font-size:.75rem"><input type="checkbox" id="rodF6"> ทำซ้ำอีกรอบ (จะล้างเบ็ดที่ได้มาหลังรอบแรกด้วย)</label>':'')+'</div></div>':'');
  const g=$('#rodGo6');if(!g)return;g.onclick=async()=>{if(g.disabled)return;const c=$('#rodC6').value.trim();if(c!=='รีเซ็ตเบ็ด')return toast('พิมพ์คำว่า รีเซ็ตเบ็ด ก่อน');if(st.rodAt&&!($('#rodF6')&&$('#rodF6').checked))return toast('รีเซ็ตเบ็ดทำไปแล้ว ถ้าจะทำซ้ำให้ติ๊ก ทำซ้ำอีกรอบ');
   g.disabled=true;g.textContent='⏳ กำลังล้างเบ็ด… ห้ามปิดหน้า';const force=!!($('#rodF6')&&$('#rodF6').checked),acc={rows:[],errors:[]};let after='';
   try{for(let n=0;n<400;n++){const r=await call({type:'rods',confirm:c,force,max:25,after,prevErrors:acc.errors.length>0,prevCount:acc.rows.length});acc.rows.push(...(r.rows||[]));acc.errors.push(...(r.errors||[]));after=r.next||'';if(!(r.left>0)||!after)break;g.textContent='⏳ กำลังล้างเบ็ด… '+((r.total||0)-r.left)+'/'+(r.total||0)+' คน ห้ามปิดหน้า';}
    rodRes=acc;rodPv=null;toast('🎣 ล้างเบ็ดเสร็จ '+acc.rows.length+' คน');try{st=await call({type:'status'});}catch(e){}draw();}
   catch(e){g.disabled=false;g.textContent='🎣 ล้างเบ็ดจริง ทุกคน';toast(acc.rows.length?'ทำไปแล้ว '+acc.rows.length+' คน แล้วสะดุด ('+thaiError(e)+') · กดอีกครั้งเพื่อทำต่อ':thaiError(e));}};};
 const rodWire=()=>{const b=$('#rodPv6');if(!b)return;b.onclick=async()=>{const o=$('#rodOut6');if(b.disabled)return;b.disabled=true;o.innerHTML='<p class="note">กำลังอ่านเซฟทุกคน…</p>';try{rodPv=await call({type:'rods-preview'});rodRes=null;rodOut();}catch(e){o.innerHTML='<p class="warn">'+esc(thaiError(e))+'</p>';}b.disabled=false;};rodOut();};
 const draw=()=>{B.innerHTML='<div class="box"><h3>🧹 รีเซ็ตเริ่มซีซั่น 6</h3>'
  +'<p class="note"><b>กุศล → 0</b> ทุกคน (รวมหน้าอันดับ) · <b>เหรียญ → 0</b> และ <b>ของคริสต์มาส/ปีใหม่ในกระเป๋า → 0</b> ทุกคนยกเว้นแอดมิน · <b>บัตร ATM ซีซั่น 5 และก่อนหน้า</b> ลบทุกคน + ล้าง PIN/ประวัติตู้<br>กันกุศลเด้งกลับ: กุศล/เหรียญ/ของคริสต์มาส/บัตรเก่า ใน<b>จดหมายที่ยังไม่รับ</b>ถูกเอาออก · ล้างรายการค้างและสถานะกิจกรรมซีซั่น 5 (จิ๊กซอว์เดิม กวาง ปลาทอง ชักเย่อ สลาก ฯลฯ) · เครื่องที่เปิดเกมค้างต้องเข้าเกมใหม่<br>ไม่แตะ: ของอื่นทุกชิ้นในกระเป๋า · ของตกแต่ง · ชุด · สัตว์ · ฟาร์ม · เลเวล · ตัวละคร<br>ตรวจเซฟทุกคนก่อนเขียน (ต่างจากเดิมเฉพาะรายการข้างบน) · สำรองเซฟเดิมไว้ที่ resetBackups6 ก่อนทุกครั้ง</p>'
  +(st.resetAt?'<p class="warn">✅ รีเซ็ตทั้งหมดทำไปแล้วเมื่อ '+when(st.resetAt)+' ('+st.resetCount+' คน)</p><p class="note">ก่อนเปิดซีซั่น: กด <b>ดูก่อน</b> อีกครั้ง ถ้ามีใครยังไม่เป็น 0 (เช่น มีรางวัลค้างส่งเข้ามาทีหลัง) ให้ติ๊ก <b>กวาดซ้ำทุกคน</b> แล้วรีเซ็ตอีกรอบ · สำรองชุดแรกไม่ถูกทับ</p>':'<p class="note">ยังไม่เคยรีเซ็ตทั้งหมดในซีซั่นนี้</p>')
  +(st.open?'<p class="warn">⚠️ ตอนนี้ซีซั่นเปิดให้ผู้เล่นอยู่ — รีเซ็ตทั้งหมด/กวาดซ้ำทำไม่ได้จนกว่าจะปิดซีซั่น (ตั้งค่า → ปิดซีซั่น 6) · รีเซ็ตรายคนยังทำได้</p>':'')
  +'<div class="row" style="gap:.4rem;flex-wrap:wrap;margin:.4rem 0"><label><input type="radio" name="rsM" value="all" '+(mode==='all'?'checked':'')+'> ทุกคน (รวมแอดมิน)</label><label><input type="radio" name="rsM" value="one" '+(mode==='one'?'checked':'')+'> รายคน</label>'
  +'<select id="rsU" '+(mode==='one'?'':'disabled')+' style="padding:.35rem;border-radius:.5rem;border:2px solid #F3E9DE;font:inherit">'+roster.map(x=>'<option value="'+esc(x.uid)+'">'+esc(x.name)+(x.admin?' 👑':'')+'</option>').join('')+'</select></div>'
  +'<div class="row" style="gap:.4rem"><button class="btn sm" id="rsPv">👀 ขั้น 1 ดูก่อน (ไม่แก้อะไร)</button></div><div id="rsOut" style="margin-top:.5rem"></div></div>'+rodBox();
  B.querySelectorAll('[name=rsM]').forEach(r=>r.onchange=()=>{mode=r.value;preview=null;result=null;draw();});
  $('#rsPv').onclick=async()=>{const o=$('#rsOut'),b=$('#rsPv');if(b.disabled)return;b.disabled=true;o.innerHTML='<p class="note">กำลังอ่านเซฟทุกคน…</p>';try{preview=await call({type:'preview',all:mode==='all',uid:$('#rsU').value});result=null;drawOut();}catch(e){o.innerHTML='<p class="warn">'+esc(thaiError(e))+'</p>';}b.disabled=false;};
  rodWire();drawOut();};
 const drawOut=()=>{const o=$('#rsOut');if(!o)return;
  if(result){o.innerHTML='<h4>✅ รีเซ็ตแล้ว '+result.rows.length+' คน'+(result.skipped?' · ข้ามคนที่ทำแล้ว '+result.skipped:'')+(result.clean?' · เป็น 0 อยู่แล้ว '+result.clean+' คน':'')+(result.errors.length?' · ❌ ผิดพลาด '+result.errors.length:'')+'</h4><div style="max-height:18rem;overflow:auto"><table class="pl">'+head+result.rows.map(line).join('')+'</table></div>'+result.errors.map(e=>'<p class="warn">'+esc(e.name)+': '+esc(e.error)+'</p>').join('')
   +(result.rows.some(r=>r.uid===S.user.uid)?'<p class="warn" id="rsRl">⚠️ บัญชีแอดมินถูกรีเซ็ตด้วย เครื่องนี้ยังถือข้อมูลก่อนรีเซ็ตอยู่ → กดโหลดเกมใหม่ 1 ครั้งก่อนทำอย่างอื่น (ส่งบัตร ATM / ดูก่อนซ้ำ / เปิดซีซั่น)</p><button class="btn sm" id="rsReload">🔄 โหลดเกมใหม่</button>':'');
   const rb=$('#rsReload');if(rb)rb.onclick=()=>{rb.disabled=true;location.reload();};return;}
  if(!preview)return;const p=preview;
  const nd=p.rows.filter(dirty).length;
  /* s6audit 🔎 สรุปเฉพาะของที่ตัดออกจากเกมแล้ว: กวาง/ก้อนหิมะ/สลากกวาง และจิ๊กซอว์ — นับจากเซฟจริงของทุกคน (อ่านอย่างเดียว) · บัญชีแอดมินไม่นับ (ของแอดมินไม่ถูกล้าง แต่ไม่แสดงในกระเป๋าแล้ว) */
  const s6N=(r,ks)=>ks.reduce((a,k)=>a+(Number((r.removed||{})[k])||0),0),s6Pl=p.rows.filter(r=>!r.admin&&r.ok!==false),s6D=s6Pl.filter(r=>s6N(r,['deer','snow','lotto'])>0),s6J=s6Pl.filter(r=>s6N(r,['jig'])>0||(Number(r.jig)||0)>1),s6Nm=a=>a.slice(0,8).map(r=>esc(r.name)).join(', ')+(a.length>8?' … (รวม '+a.length+' คน)':'');
  const s6Au='<div id="s6audit" style="margin:.4rem 0;padding:.5rem .7rem;border-radius:.8rem;background:#FFF7E6;border:2px solid #F3E2B8;font-size:.86rem"><b>🔎 ตรวจของที่ตัดออกจากเกมแล้ว</b> (ผู้เล่น '+s6Pl.length+' คน ไม่นับแอดมิน)<br>🦌 กวาง · ก้อนหิมะ · สลากกวาง ในกระเป๋า: '+(s6D.length?'<span class="warn">ยังเหลือ '+s6D.length+' คน: '+s6Nm(s6D)+'</span>':'<b style="color:#2F8F6C">✅ ไม่เหลือแล้วทุกคน</b>')+'<br>🧩 จิ๊กซอว์ (ชิ้นส่วน + เลเวล): '+(s6J.length?'<span class="warn">ยังเหลือ '+s6J.length+' คน: '+s6Nm(s6J)+'</span>':'<b style="color:#2F8F6C">✅ เป็น 0 แล้วทุกคน</b>')+((s6D.length||s6J.length)?'<br><small>วิธีล้าง: ขั้น 2 ด้านล่าง (ถ้าเคยรีเซ็ตแล้ว ให้ติ๊ก "กวาดซ้ำทุกคน")</small>':'')+'</div>';
  o.innerHTML=s6Au+'<h4>ขั้น 1 ผล: '+p.tot.n+' คน · '+(nd?'<span class="warn">ยังไม่เป็น 0: '+nd+' คน</span>':'✅ เป็น 0 ครบทุกคนแล้ว')+' · กุศลรวมที่จะเป็น 0: '+fm(p.tot.merit)+' · เหรียญรวม: '+fmt(p.tot.coins)+(p.tot.bad?' · <span class="warn">⚠️ เซฟไม่ตรง/อ่านไม่ได้ '+p.tot.bad+' คน (จะไม่รีเซ็ตคนนั้น)</span>':' · ของอื่นในเซฟตรงทุกชิ้นทุกคน ✓')+'</h4>'
   +'<div style="max-height:18rem;overflow:auto"><table class="pl">'+head+p.rows.map(line).join('')+'</table></div>'
   +'<div style="margin-top:.6rem;border-top:2px dashed #F3E9DE;padding-top:.5rem"><b>ขั้น 2 รีเซ็ตจริง</b><p class="note">พิมพ์คำว่า <b>รีเซ็ต</b> แล้วกดปุ่ม · ย้อนกลับเองไม่ได้ (มีสำรองใน resetBackups6)</p><div class="row" style="gap:.4rem;flex-wrap:wrap"><input id="rsC" placeholder="พิมพ์ รีเซ็ต" style="padding:.4rem .6rem;border:2px solid #F3E9DE;border-radius:.6rem;font:inherit"><button class="btn sm" id="rsGo" style="background:#e23c3c;color:#fff">🧹 รีเซ็ตจริง'+(mode==='all'?' ทุกคน':'')+'</button>'+(mode==='all'&&st.resetAt?'<label style="font-size:.75rem"><input type="checkbox" id="rsF"> กวาดซ้ำทุกคน (ใช้ก่อนเปิดซีซั่น)</label>':'')+'</div></div>';
  $('#rsGo').onclick=async()=>{const b=$('#rsGo');if(b.disabled)return;const c=$('#rsC').value.trim();if(c!=='รีเซ็ต')return toast('พิมพ์คำว่า รีเซ็ต ก่อน');if(mode==='all'&&st.open)return toast('ปิดซีซั่นก่อน แล้วค่อยรีเซ็ตทั้งหมด');
   /* ทำเป็นช่วง ช่วงละไม่เกิน 25 คน (ผู้เล่นเยอะก็ไม่หมดเวลา) · สะดุดกลางทางกดซ้ำได้ คนที่ทำแล้วไม่ทำซ้ำ */
   b.disabled=true;b.textContent='⏳ กำลังรีเซ็ต… ห้ามปิดหน้า';const all=mode==='all',u=$('#rsU').value,force=!!($('#rsF')&&$('#rsF').checked),acc={rows:[],errors:[],skipped:0,clean:0};let after='';
   try{for(let n=0;n<400;n++){const r=await call({type:'run',all,uid:u,confirm:c,force,max:25,after,prevErrors:acc.errors.length>0});acc.rows.push(...(r.rows||[]));acc.errors.push(...(r.errors||[]));acc.skipped+=r.skipped||0;acc.clean+=r.clean||0;after=r.next||'';
     if(!(r.left>0)||!after)break;b.textContent='⏳ กำลังรีเซ็ต… '+((r.total||0)-r.left)+'/'+(r.total||0)+' คน ห้ามปิดหน้า';}
    result=acc;toast('🧹 รีเซ็ตเสร็จ '+acc.rows.length+' คน');try{st=await call({type:'status'});}catch(e){}draw();}
   catch(e){b.disabled=false;b.textContent='🧹 รีเซ็ตจริง';toast(acc.rows.length?'ทำไปแล้ว '+acc.rows.length+' คน แล้วสะดุด ('+thaiError(e)+') · กดรีเซ็ตอีกครั้งเพื่อทำต่อ คนที่ทำแล้วไม่ทำซ้ำ':thaiError(e));}};};
 draw();}
/* s6: คนนี้ "ยังไม่เป็น 0" ไหม (ใช้ทั้งหน้ารีเซ็ต และตอนกดเปิดซีซั่น) */
function s6Dirty(r){const m=r.mail||{};return r.ok===false||(Number(r.merit)||0)!==0||(!r.admin&&(Number(r.coins)||0)!==0)||Object.values(r.removed||{}).some(n=>Number(n)>0)||Object.values(r.cards||{}).some(n=>Number(n)>0)||(Number(m.n)||0)>0||(Number(r.ledger)||0)>0||(Number(r.dm)||0)!==0;}/* สถานะกิจกรรม (x17) ไม่นับ: แค่เปิดหน้ากิจกรรมก็ถูกสร้างใหม่เป็นค่าเริ่มต้น */
/* s6: ก่อนเปิดซีซั่น ตรวจจากเซิร์ฟเวอร์ว่าทุกคนเริ่มที่ 0 จริง (อ่านอย่างเดียว ไม่แก้อะไร) → ข้อความสำหรับกล่องยืนยัน */
async function s6OpenCheck(){const call=input=>httpsCallable(functions,'adminResetCloud',{timeout:540000})({...input,s6:1,session:S.sessionId}).then(r=>r.data);
 const st=await call({type:'status'});if(!st.resetAt)return '<p class="warn">⚠️ ยังไม่ได้รีเซ็ตเริ่มซีซั่น 6 (ศูนย์แอดมิน → 🧹 เริ่มศูนย์) — ถ้าเปิดตอนนี้ ผู้เล่นจะเข้ามาพร้อมกุศลและของซีซั่น 5</p>';
 const pv=await call({type:'preview',all:true}),bad=(pv.rows||[]).filter(s6Dirty);
 if(!bad.length)return '<p class="ok">✅ ตรวจแล้ว '+pv.rows.length+' คน: กุศล เหรียญ ของคริสต์มาส บัตรเก่า จดหมาย เป็น 0 ครบ พร้อมเปิด</p>';
 return '<p class="warn">⚠️ มี '+bad.length+' คนที่ยังไม่เป็น 0 (มีของเข้ามาหลังรีเซ็ต): '+bad.slice(0,6).map(r=>esc(r.name)).join(', ')+(bad.length>6?' …':'')+'<br>แนะนำ: กดยกเลิก → 🧹 เริ่มศูนย์ → ดูก่อน → ติ๊ก กวาดซ้ำทุกคน → รีเซ็ต แล้วค่อยกลับมาเปิด</p>';}
async function tabInventory() {
  const B = $('#aBody'); B.textContent = 'กำลังโหลดรายชื่อ…';
  try {
    const users = (await getDocs(collection(db,'players'))).docs;
    B.innerHTML = '<div class="box"><h3>🎒 ตรวจของจากคลาวด์</h3><select id="iPlayer">'+users.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.data().name)+'</option>').join('')+'</select> <button class="btn sm" id="iLoad">อ่านล่าสุด</button><button class="btn sm gray" id="iAudit">ประวัติซ่อมจำนวนของ</button><div id="iResult"></div></div>';
    $('#iAudit').onclick=async()=>{const uid=$('#iPlayer').value;if(!uid)return;$('#iResult').textContent='กำลังอ่านประวัติ…';try{const report=(await httpsCallable(functions,'inventoryRepairReportCloud')({uid})).data;$('#iResult').innerHTML='<p>หลักฐานจำนวนที่เสียหายก่อนซ่อม เก็บไว้ตรวจสอบการชดเชย ของที่เป็นจำนวนปกติไม่ได้ถูกเปลี่ยน</p>'+report.rows.map(row=>'<h4>'+esc(new Date(row.at).toLocaleString())+'</h4><table class="pl"><tr><th>ของ</th><th>ก่อนซ่อม</th><th>หลังซ่อม</th></tr>'+row.issues.map(x=>{const c=CATALOG.find(c=>(c.p.startsWith('sub.')?c.p:'bag.'+c.p)===x.path),n=typeof x.raw==='string'&&/^-?\d+$/.test(x.raw)&&Number.isSafeInteger(Number(x.raw))?Number(x.raw):0;return '<tr><td>'+esc(c?.n||x.path)+'</td><td>'+esc(JSON.stringify(x.raw))+'</td><td>'+n+'</td></tr>';}).join('')+'</table>').join('')+(report.rows.length?'':'<p>ไม่มีประวัติซ่อม</p>');}catch(e){$('#iResult').textContent=e.message;}};
    $('#iLoad').onclick = async () => {
      const uid=$('#iPlayer').value;if(!uid)return;$('#iResult').textContent='กำลังอ่านคลาวด์…';
      try {
        const data=await store.readFull(uid), G=data.g||{};
        $('#iResult').innerHTML='<p>✨ กุศล '+fmt(G.merit)+' · เหรียญวันเด็ก '+fmt(data.coins)+'</p><p class="note">กุศล: wallet · เหรียญ: ข้อมูลบัญชีผู้เล่น · ของและสัตว์รอวาง: inventory</p><table class="pl"><tr><th>ของ</th><th>จำนวน</th><th>เซฟหลัก</th></tr>'+CATALOG.filter(c=>!c.x/* s6gone */).map(c=>{
          const v=getp(G,c.p.startsWith('sub.')||c.p.startsWith('pend.')?c.p:'bag.'+c.p)||0;
          return '<tr><td>'+esc(c.n)+'</td><td>'+fmt(v)+'</td><td>inventory</td></tr>';
        }).join('')+'</table>';
      } catch(e) { $('#iResult').textContent=e.message||thaiError(e); }
    };
  } catch(e) { B.textContent=e.message||thaiError(e); }
}
const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
async function tabBackup() {
  await installBackupUI({ db, store, $ , modal, toast, thaiError, esc, today, S, flush, frameSave });
}
/* fix140 🎅 ครัวซานต้าชุมชน: เปิด/ปิด + อันดับบ้าน + คะแนนรายคน */
/* fix150 🐟🏆 สรุปปลาทองรายวัน — หน้าในศูนย์แอดมิน */
/* fix168 🛷🏆 ศึกชักเย่อ — หน้าในศูนย์แอดมิน (เปิด-ปิดกิจกรรม + สรุปผู้ชนะแต่ละรอบ) */
function tabTug(){const B=$('#aBody');if(!B)return;B.innerHTML='<div class="box" id="tgaBox">กำลังโหลด… 🛷</div>';const el=$('#tgaBox');import('./tug-admin.js?h=b179dcd1').then(m=>{if(el.isConnected)m.tugAdminBox(el,{call:input=>httpsCallable(functions,'tugAdminCloud')({input}).then(r=>r.data),alive:()=>A.tab==='tug'&&el.isConnected});}).catch(e=>{el.textContent='🛷 โหลดหน้าศึกชักเย่อไม่สำเร็จ ลองกดหมวดนี้อีกครั้ง';console.log('tga',e&&e.message);});}
function tabGfEvent(){const B=$('#aBody');if(!B)return;B.innerHTML='<div class="box" id="gfaBox">กำลังโหลด… 🐟</div>';const el=$('#gfaBox');import('./goldfish-admin.js?h=88c5d36d').then(m=>{if(el.isConnected)m.gfAdminBox(el,{call:input=>httpsCallable(functions,'gfEventAdminCloud')({input}).then(r=>r.data),alive:()=>A.tab==='gfevent'&&el.isConnected});}).catch(e=>{el.textContent='🐟 โหลดหน้าสรุปปลาทองไม่สำเร็จ ลองกดหมวดนี้อีกครั้ง';console.log('gfa',e&&e.message);});}
function tabSanta(){const B=$('#aBody');if(!B)return;B.innerHTML='<div class="box" id="skAdminBox">กำลังโหลด… 🎅</div>';const el=$('#skAdminBox');import('./santa-admin.js?h=0ef2d9d0').then(m=>{if(el.isConnected)m.santaAdminBox(el,{call:input=>httpsCallable(functions,'santaKitchenAdminCloud')({input}).then(r=>r.data)});}).catch(e=>{el.textContent='🎅 โหลดหน้าครัวซานต้าไม่สำเร็จ ลองกดหมวดนี้อีกครั้ง';console.log('sk',e&&e.message);});}
async function tabSettings() {
  await loadSettings();
  $('#aBody').innerHTML = `<div class="box"><h3>⚙️ เปิด/ปิดเกม</h3><p>ตอนนี้: ${S.settings.open ? '<span class="ok">🟢 เปิดให้ผู้เล่นเข้า</span>' : '<span class="warn">🔴 ปิด (เข้าได้เฉพาะแอดมิน)</span>'}</p>
    <button class="btn ${S.settings.open ? 'pink' : ''}" id="tOpen">${S.settings.open ? 'ปิดเกม' : 'เปิดเกมให้ทุกคน'}</button><p class="note">ตอนปิด ผู้เล่นเข้าระบบได้แต่เห็นหน้า "สวนกำลังจะเปิด"</p></div>
    <div class="box"><h3>🎈 ซีซั่น 6</h3><p>ตอนนี้: ${S.settings.s4open ? '<span class="ok">🟢 เปิดแล้ว ผู้เล่นทุกคนเข้าได้</span>' : '<span class="warn">🔴 ยังไม่เปิด (เข้าได้เฉพาะแอดมิน)</span>'}</p><button class="btn ${S.settings.s4open ? 'pink' : ''}" id="tS4">${S.settings.s4open ? 'ปิดซีซั่น 6 (กลับเป็นแอดมินเท่านั้น)' : 'เปิดซีซั่น 6 ให้ผู้เล่นทุกคน'}</button><p class="note">ก่อนเปิด ผู้เล่นจะเห็น “ซีซั่น 6 เร็ว ๆ นี้” และล็อกอินไม่ได้ · กดเปิดแล้วผู้เล่นล็อกอินได้ทันที</p></div>
    
    <div class="box"><h3>ℹ️ ข้อมูลเครื่องนี้</h3><p class="note">รหัสบัญชีของคุณ (ใช้ตั้งสิทธิ์แอดมิน): <b>${S.user.uid}</b><br>ขนาดข้อมูลในหน่วยความจำ: ${(sizeOf(S.P) / 1024).toFixed(1)}KB • ข้อมูลเกมใน Firebase แยกตามระบบแล้ว</p></div>`;
  $('#tOpen').onclick = async () => { try { await setDoc(doc(db, 'settings', 'global'), { open: !S.settings.open, at: serverTimestamp() }, { merge: true }); toast('บันทึกแล้ว'); tabSettings(); } catch (e) { toast(thaiError(e)); } };
  $('#tS4').onclick = async () => { const on = !S.settings.s4open, b6 = $('#tS4'); if (b6.disabled) return; let chk6 = ''; if (on) { b6.disabled = true; const t6 = b6.textContent; b6.textContent = '⏳ กำลังตรวจว่าทุกคนเป็น 0…'; try { chk6 = await s6OpenCheck(); } catch (e) { chk6 = '<p class="warn">⚠️ ตรวจสถานะรีเซ็ตไม่ได้ (' + esc(thaiError(e)) + ')</p>'; } b6.disabled = false; b6.textContent = t6; } modal('<h2>' + (on ? '🎈 เปิดซีซั่น 6?' : 'ปิดซีซั่น 6?') + '</h2><div>' + (on ? 'ผู้เล่นทุกคนล็อกอินเข้าซีซั่น 6 ได้ทันที' : 'ผู้เล่นจะล็อกอินไม่ได้ (เห็นข้อความ ซีซั่น 6 เร็ว ๆ นี้) เหลือแอดมินเท่านั้น') + '</div>' + chk6, [{ t: 'ยกเลิก', c: 'gray' }, { t: on ? 'เปิดเลย' : 'ปิด', f: async () => { try { await setDoc(doc(db, 'settings', 'global'), { s4open: on, s4at: serverTimestamp() }, { merge: true }); await loadSettings(); toast(on ? '🎈 เปิดซีซั่น 6 แล้ว' : 'ปิดซีซั่น 6 แล้ว'); tabSettings(); } catch (e) { toast(thaiError(e)); } } }]); };
}
// ---------- เริ่มต้น ----------
window.addEventListener('error', () => { });
(async () => {
  await cleanOldCaches();
  await loadSettings();
  let first = true;
  onAuthStateChanged(auth, async user => {
    if (user) { if (!S.user || S.user.uid !== user.uid) await enter(user); }
    else { approvalStop?.();approvalStop=null;pendingStop?.();pendingStop=null; S.user = null; S.P = null; S.admin = false; clearInterval(S.timer); renderLogin(); }
    first = false;
  });
})();

/* fix114 */

/* fix114t */

/* fix114f */
/* s6del 🗑️ ลบสมาชิก (แท็บ 👥 ผู้เล่น): เพิ่มคอลัมน์สถานะ + ปุ่มลบท้ายแถว · กดแล้วดูสรุปของคนนั้นก่อน → พิมพ์ชื่อยืนยัน → ลบถาวร (กติกาอยู่ที่ admin-reset6.js ฝั่งเซิร์ฟเวอร์) */
let S6DEL_LAST='';
function s6DelUI(B,ps){try{const tb=B.querySelector('table.pl');if(!tb)return;const rows=[...tb.querySelectorAll('tr')],list=[...ps].sort((a,b)=>b._size-a._size);if(rows.length!==list.length+1)return;
  const ST={pending:'รออนุมัติ',rejected:'ไม่อนุมัติ',approved:'อนุมัติแล้ว'};
  rows[0].insertAdjacentHTML('beforeend','<th>สถานะ</th><th>ลบ</th>');
  list.forEach((p,i)=>rows[i+1].insertAdjacentHTML('beforeend','<td>'+esc(ST[p.approval||'approved']||p.approval)+'</td><td>'+(p.uid===S.user.uid?'-':'<button class="btn sm gray" data-del6="'+esc(p.uid)+'">🗑️ ลบ</button>')+'</td>'));
  const box=document.createElement('div');box.className='box';box.id='s6DelBox';box.innerHTML='<h3>🗑️ ลบสมาชิก</h3><p class="note">กดปุ่ม <b>🗑️ ลบ</b> ท้ายชื่อในตาราง → ดูสรุปของคนนั้นก่อน → พิมพ์ชื่อยืนยัน → ลบถาวร<br>ลบแล้ว: ชื่อหายจากศูนย์แอดมินและตารางอันดับ · เซฟ จดหมาย และบัญชีล็อกอินของคนนั้นถูกลบ · ลบบัญชีแอดมินไม่ได้ · คนที่ยังอยู่ในเนเบอร์ฮูดต้องเอาออกจากบ้านก่อน<br>ย้อนกลับเองไม่ได้ (ระบบเก็บสำเนาสำรองไว้ที่ deletedPlayers ก่อนลบทุกครั้ง)</p><div id="s6DelOut"></div>';
  B.appendChild(box);
  const call=input=>httpsCallable(functions,'adminResetCloud',{timeout:540000})({...input,s6:1,session:S.sessionId}).then(r=>r.data);
  const when=t=>t?new Date(t).toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'}):'-';let busy=false;
  const show=async uid=>{if(busy)return;busy=true;const o=$('#s6DelOut');o.innerHTML='<p class="note">กำลังอ่านข้อมูล…</p>';try{box.scrollIntoView({block:'nearest'});}catch(e){}
   try{const m=await call({type:'member-preview',uid});
    o.innerHTML='<div style="max-width:100%;overflow:auto"><table class="pl"><tr><th>ชื่อ</th><th>สถานะ</th><th>กุศล</th><th>เหรียญ</th><th>เซฟ</th><th>จดหมายค้าง</th><th>สมัครเมื่อ</th><th>เข้าล่าสุด</th></tr><tr><td><b>'+esc(m.name)+'</b></td><td>'+esc(ST[m.approval]||m.approval)+'</td><td>'+fmt(m.merit)+'</td><td>'+fmt(m.coins)+'</td><td>'+m.parts+' ท่อน</td><td>'+m.mail+' ซอง</td><td>'+when(m.createdAt)+'</td><td>'+when(m.lastLogin)+'</td></tr></table></div>'
     +(m.can?'<p class="warn">ลบแล้วกู้คืนเองไม่ได้ · พิมพ์ชื่อ <b>'+esc(m.name)+'</b> ให้ตรง แล้วกดปุ่ม</p><div class="row" style="gap:.4rem;flex-wrap:wrap"><input id="s6DelC" placeholder="พิมพ์ชื่อสมาชิก" autocomplete="off" style="padding:.4rem .6rem;border:2px solid #F3E9DE;border-radius:.6rem;font:inherit"><button class="btn sm" id="s6DelGo" style="background:#e23c3c;color:#fff">🗑️ ลบถาวร</button><button class="btn sm gray" id="s6DelNo">ยกเลิก</button></div>':'<p class="warn">ลบไม่ได้: '+esc(m.why)+'</p>');
    const no=$('#s6DelNo');if(no)no.onclick=()=>{o.innerHTML='';};
    const go=$('#s6DelGo');if(go)go.onclick=async()=>{if(go.disabled)return;const c=$('#s6DelC').value.trim();if(c!==String(m.name).trim())return toast('พิมพ์ชื่อให้ตรง: '+m.name);go.disabled=true;go.textContent='⏳ กำลังลบ… ห้ามปิดหน้า';
     try{const r=await call({type:'member-delete',uid,confirm:c});A.players=null;A.sendLoaded=false;try{A.sel.delete(uid);if(A.packs)delete A.packs[uid];}catch(e){}toast('🗑️ ลบ '+r.name+' แล้ว');S6DEL_LAST='✅ ลบ <b>'+esc(r.name)+'</b> แล้ว · เซฟ '+r.parts+' ท่อน · จดหมาย '+r.mail+' ซอง · บัญชีล็อกอิน: '+esc(r.auth);tabPlayers();}
     catch(e){go.disabled=false;go.textContent='🗑️ ลบถาวร';toast(thaiError(e));}};}
   catch(e){o.innerHTML='<p class="warn">'+esc(thaiError(e))+'</p>';}busy=false;};
  tb.querySelectorAll('[data-del6]').forEach(b=>b.onclick=()=>show(b.dataset.del6));
  if(S6DEL_LAST){$('#s6DelOut').innerHTML='<p class="warn">'+S6DEL_LAST+'</p>';S6DEL_LAST='';}
 }catch(e){console.error(e);}}

/* s6hiso 🥂 ป้ายชั่วโมงไฮโซ (06:00–17:00 เข้านครได้เฉพาะเครื่องบิน) · รูปป้าย images/s6-hiso-sign.webp (ถ้ายังไม่มีรูป = กรอบทองวาดด้วย CSS) ตัวหนังสือพิมพ์ทับด้วยโค้ด */
function s6Hiso(hasPlane){try{S4CITY.going=false;}catch(e){}modal('<div class="s6hiso"><div class="s6hiso-b"><img src="images/s6-hiso-sign.webp" alt="" onerror="this.remove()"><div class="s6hiso-t"><h2>ชั่วโมงไฮโซ</h2><p>นครเวลคัมแค่แขก<br>ที่มีเครื่องบินส่วนตัวเท่านั้น</p><p class="s">สำหรับรถและยานพาหนะอย่างอื่น<br>รบกวนเข้านครหลังเวลา <b>17:00 น.</b> ค่ะ</p></div></div>'+(hasPlane?'<p class="s6hiso-h">✈️ คุณมีเครื่องบินอยู่แล้ว<br>แตะเครื่องบินที่วางในฟาร์มเพื่อบินไปนครได้เลย</p>':'')+'</div>',[{t:'รับทราบ',c:'gold'}]);}

/* s6fly7 ✈️ ฉากฟ้าคั่นระหว่างออกจากฟาร์ม → ฉากบินในนคร: ต่อจากจอขาวตอนลอยขึ้น แล้วกลายเป็นฟ้ามีเมฆลอยผ่าน ทับหน้าโหลดไว้ · ฉากบินในนครพร้อมเมื่อไรค่อยจางออก (สูงสุด 15 วิ กันค้าง) */
window.__p6skyOn=()=>{try{if(document.getElementById('p6sky'))return;const d=document.createElement('div');d.id='p6sky';d.innerHTML='<i></i><i></i><i></i><i></i><i></i><i></i><i></i><b>✈️ กำลังบินไปนครยัยหนู…</b>';document.body.appendChild(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));clearTimeout(window.__p6skyT);window.__p6skyT=setTimeout(()=>window.__p6skyOff(),15000);}catch(e){}};
window.__p6skyOff=()=>{try{clearTimeout(window.__p6skyT);const d=document.getElementById('p6sky');if(!d||d.classList.contains('out'))return;d.classList.add('out');setTimeout(()=>{try{d.remove();}catch(e){}},750);}catch(e){}};

/* s6duck 🦆 ศูนย์แอดมิน · สถิติ: ตารางตกเป็ดรายคน (เป็ดแต่ละชนิดกี่ตัว + เนื้อเป็ดรวม · รีเซ็ตเที่ยงคืนพร้อมสถิติรายวัน) + ชั่วโมงเป็ดชั้นสูงของวันนี้ (ลับ · เซิร์ฟเวอร์ส่งให้เฉพาะแอดมิน) */
function s6DuckStat(d,info){const IDS=['yellow','pink','blue','orange','purple','pearl','rainbow','gold'],rows=Array.isArray(d&&d.duck)?d.duck:[],nf=v=>Number(v||0).toLocaleString('en-US'),e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),q=(r,k)=>Math.max(0,Math.floor(Number(r&&r.d&&r.d[k])||0));
 const hh=h=>String(h).padStart(2,'0')+':00–'+String(h+1).padStart(2,'0')+':00';
 let h='<div class="cd" style="margin-top:.45rem"><h4>🦆 ตกเป็ด <small>รายคน · รีเซ็ตเที่ยงคืน</small></h4>';
 if(info&&Array.isArray(info.gold))h+='<div style="font-size:.7rem;line-height:1.5;margin:.1rem 0 .35rem;padding:.3rem .45rem;border-radius:.5rem;background:#FFF6D9;color:#8a5a00">⭐ ชั่วโมงเป็ดชั้นสูงวันนี้ (ลับ · เห็นเฉพาะแอดมิน): <b>'+info.gold.map(x=>hh(Number(x)||0)).join(' · ')+'</b>'+(info.goldNow?' · <b style="color:#c2345e">ตอนนี้อยู่ในช่วง</b>':'')+' · สระ'+(info.open?'เปิดอยู่':'ปิดอยู่')+'</div>';
 if(!rows.length)return h+'<div class="no">—</div></div>';
 const tot=IDS.map(k=>rows.reduce((s,r)=>s+q(r,k),0)),tm=rows.reduce((s,r)=>s+(Number(r.meat)||0),0),td='text-align:center;padding:.15rem .2rem;font-variant-numeric:tabular-nums';
 h+='<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table style="border-collapse:collapse;font-size:.7rem;white-space:nowrap;min-width:100%"><tr style="color:#9A7A68"><th style="text-align:left;padding:.15rem .3rem">ผู้เล่น</th>'+IDS.map(k=>'<th style="padding:.1rem .15rem"><img src="images/s6duck-'+k+'.webp" alt="'+k+'" style="width:22px;height:22px;object-fit:contain;display:block;margin:auto"></th>').join('')+'<th style="padding:.15rem .3rem">รวมตัว</th><th style="padding:.15rem .3rem"><img src="images/s6duck-meat.webp" alt="เนื้อเป็ด" style="width:20px;height:20px;object-fit:contain;display:block;margin:auto"></th></tr>'
  +rows.map(r=>{const n=IDS.reduce((s,k)=>s+q(r,k),0);return '<tr style="border-top:1px solid #F3E9DE"><td style="padding:.15rem .3rem;max-width:9rem;overflow:hidden;text-overflow:ellipsis">'+e(r.name)+'</td>'+IDS.map(k=>'<td style="'+td+'">'+(q(r,k)?nf(q(r,k)):'<span style="color:#d9ccc0">·</span>')+'</td>').join('')+'<td style="'+td+';font-weight:800">'+nf(n)+'</td><td style="'+td+';font-weight:800;color:#c2345e">'+nf(r.meat)+'</td></tr>';}).join('')
  +'<tr style="border-top:2px solid #E7B43A;font-weight:800"><td style="padding:.15rem .3rem">รวม '+rows.length+' คน</td>'+tot.map(v=>'<td style="'+td+'">'+nf(v)+'</td>').join('')+'<td style="'+td+'">'+nf(tot.reduce((a,b)=>a+b,0))+'</td><td style="'+td+';color:#c2345e">'+nf(tm)+'</td></tr></table></div></div>';return h;}

/* s6dq 🦆👑 ศูนย์แอดมิน · เป็ดฟ้าพญาไอ: ปุ่มเปิด/ปิด + สรุปผลรายคน · 🧩 จิ๊กซอว์: 3 คนแรกที่ผ่านแต่ละด่าน (ด่าน 1–130) + ด่านปัจจุบันของทุกคน */
async function s6DqInfo(type){return (await httpsCallable(functions,'duckQueenCloud')({input:{type:type||'adminInfo'}})).data;}
const s6DqEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),s6DqNf=v=>Number(v||0).toLocaleString('en-US');
function s6DqDraw(D){const rows=[...(D.rows||[])].filter(r=>r.hatched||r.broke||r.grown||r.early||r.pen||r.feathers).sort((a,b)=>(b.feathers||0)-(a.feathers||0)||(b.kinds||0)-(a.kinds||0)),T=k=>rows.reduce((s,r)=>s+(Number(r[k])||0),0),td='padding:.18rem .3rem;text-align:center;font-variant-numeric:tabular-nums';
 return '<div class="box"><div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap"><b style="font-size:1rem">🦆 เป็ดฟ้าพญาไอ</b><span style="padding:.1rem .6rem;border-radius:99px;font-weight:800;font-size:.8rem;color:#fff;background:'+(D.open?'#2e8b57':'#b0685f')+'">'+(D.open?'เปิดอยู่':'ปิดอยู่')+'</span><button class="btn" id="dqTog" style="margin-left:auto">'+(D.open?'ปิดกิจกรรม':'เปิดกิจกรรม')+'</button><button class="btn" id="dqRe">รีเฟรช</button></div>'
  +'<div style="font-size:.72rem;color:#8a6a5a;margin:.3rem 0 .5rem;line-height:1.5">ปิดอยู่ = ผู้เล่นเข้าหน้าเป็ดฟ้าพญาไอไม่ได้ และไข่ไม่ออกจากการส่งของน้องน้ำผึ้ง (เป็ดที่เลี้ยงไว้ไม่หาย) · แอดมินเข้าได้เสมอ</div>'
  +'<div style="font-weight:800;margin:.2rem 0">สรุปผล · '+rows.length+' คน</div>'+(rows.length?'<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table style="border-collapse:collapse;font-size:.72rem;white-space:nowrap;min-width:100%"><tr style="color:#9A7A68"><th style="text-align:left;padding:.18rem .3rem">ผู้เล่น</th><th>ลายสะสม</th><th>ฟักได้</th><th>ไข่แตก</th><th>ขาย Lv.10</th><th>ขายก่อนโต</th><th>ขนที่ได้</th><th>กุศลจากเป็ด</th><th>ในคอก</th></tr>'
   +rows.map(r=>'<tr style="border-top:1px solid #F3E9DE"><td style="padding:.18rem .3rem;max-width:9rem;overflow:hidden;text-overflow:ellipsis">'+s6DqEsc(r.name)+'</td><td style="'+td+'">'+(r.kinds||0)+'/16</td><td style="'+td+'">'+s6DqNf(r.hatched)+'</td><td style="'+td+'">'+s6DqNf(r.broke)+'</td><td style="'+td+'">'+s6DqNf(r.grown)+'</td><td style="'+td+'">'+s6DqNf(r.early)+'</td><td style="'+td+';font-weight:800;color:#2c6c9c">'+s6DqNf(r.feathers)+'</td><td style="'+td+'">'+s6DqNf(r.merit)+'</td><td style="'+td+'">'+(r.pen||0)+'/'+(r.open||8)+'</td></tr>').join('')
   +'<tr style="border-top:2px solid #E7B43A;font-weight:800"><td style="padding:.18rem .3rem">รวม</td><td></td><td style="'+td+'">'+s6DqNf(T('hatched'))+'</td><td style="'+td+'">'+s6DqNf(T('broke'))+'</td><td style="'+td+'">'+s6DqNf(T('grown'))+'</td><td style="'+td+'">'+s6DqNf(T('early'))+'</td><td style="'+td+'">'+s6DqNf(T('feathers'))+'</td><td style="'+td+'">'+s6DqNf(T('merit'))+'</td><td></td></tr></table></div>':'<div class="no">ยังไม่มีใครเลี้ยงเป็ด</div>')+'</div>';}
async function tabDq(){const B=$('#aBody');if(!B)return;B.innerHTML='<div class="box">กำลังโหลด… 🦆</div>';let busy=false;const load=async type=>{if(busy)return;busy=true;try{const D=await s6DqInfo(type);if(A.tab!=='dq'||!document.contains(B))return;B.innerHTML=s6DqDraw(D);$('#dqRe').onclick=()=>load();$('#dqTog').onclick=()=>{const b=$('#dqTog');if(b.dataset.sure){load(D.open?'adminClose':'adminOpen');return;}b.dataset.sure='1';b.textContent='แตะอีกครั้งเพื่อยืนยัน';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=D.open?'ปิดกิจกรรม':'เปิดกิจกรรม';}},3000);};}catch(e){if(document.contains(B))B.innerHTML='<div class="box">โหลดไม่สำเร็จ: '+s6DqEsc(thaiError(e))+'</div>';}finally{busy=false;}};load();}
function s6JigDraw(D){const F=D.first||{},rows=[...(D.rows||[])].filter(r=>(r.jig||1)>1).sort((a,b)=>(b.jig||1)-(a.jig||1)).slice(0,30),MED=['🥇','🥈','🥉'],tm=t=>{try{return new Date(t).toLocaleString('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}};let done=0,h='';
 for(let lv=1;lv<=130;lv++){const a=Array.isArray(F[lv])?F[lv]:[];if(a.length)done++;h+='<tr style="border-top:1px solid #F3E9DE"><td style="padding:.2rem .35rem;font-weight:800;white-space:nowrap">ด่าน '+lv+'</td>'+[0,1,2].map(i=>a[i]?'<td style="padding:.2rem .35rem">'+MED[i]+' <b>'+s6DqEsc(a[i].n||'ผู้เล่น')+'</b><br><small style="color:#9A7A68">'+tm(a[i].at)+'</small></td>':'<td style="padding:.2rem .35rem;color:#d9ccc0">'+MED[i]+' —</td>').join('')+'</tr>';}
 return '<div class="box"><div style="display:flex;align-items:center;gap:.5rem"><b style="font-size:1rem">🧩 จิ๊กซอว์ · ใครผ่านด่านก่อน</b><button class="btn" id="jgRe" style="margin-left:auto">รีเฟรช</button></div><div style="font-size:.72rem;color:#8a6a5a;margin:.3rem 0 .5rem;line-height:1.5">บันทึก 3 คนแรกที่ผ่านแต่ละด่าน (ด่าน 1–130) · มีคนผ่านแล้ว '+done+' ด่าน · ไม่นับบัญชีแอดมิน</div>'
  +(rows.length?'<div style="font-weight:800;margin:.2rem 0">ด่านปัจจุบันของผู้เล่น (30 อันดับแรก)</div><div style="display:flex;flex-wrap:wrap;gap:.25rem;margin-bottom:.5rem">'+rows.map((r,i)=>'<span style="background:#fff;border:1.5px solid #f0cf9a;border-radius:99px;padding:.05rem .5rem;font-size:.72rem">'+(i+1)+'. '+s6DqEsc(r.name)+' · <b>ด่าน '+r.jig+'</b></span>').join('')+'</div>':'')
  +'<div style="overflow-x:auto;-webkit-overflow-scrolling:touch;max-height:62vh;overflow-y:auto"><table style="border-collapse:collapse;font-size:.74rem;min-width:100%">'+h+'</table></div></div>';}
async function tabJig7(){const B=$('#aBody');if(!B)return;B.innerHTML='<div class="box">กำลังโหลด… 🧩</div>';let busy=false;const load=async()=>{if(busy)return;busy=true;try{const D=await s6DqInfo('adminInfo');if(A.tab!=='jig7'||!document.contains(B))return;B.innerHTML=s6JigDraw(D);$('#jgRe').onclick=load;}catch(e){if(document.contains(B))B.innerHTML='<div class="box">โหลดไม่สำเร็จ: '+s6DqEsc(thaiError(e))+'</div>';}finally{busy=false;}};load();}

/* s8kf ✈️ ฉากบินไปนคร: ฉากฟ้า 3D (เครื่องบินของเราฝ่าเมฆ) เปิดทับทุกชั้นรวมจอโหลด · ฉากบินในนครพร้อม (plane6.js เรียก __p6skyOff) → ดิ่งทะลุเมฆแล้วจางออก · โชว์อย่างน้อย 4 วิ · กันค้าง 150 วิ */
window.__s8skyOn=(car,fuelTxt)=>{try{if(document.getElementById('s8sky'))return;const n=+String(car||'').slice(5)||5,d=document.createElement('div');d.id='s8sky';d.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#fff;overflow:hidden;transition:opacity .55s ease';
  const g=document.createElement('div');g.style.cssText='position:absolute;inset:0;background:linear-gradient(#5db4ff 0%,#9bd5ff 42%,#d9f0ff 74%,#fff3df 100%);opacity:0;transition:opacity .6s ease';d.appendChild(g);
  const f=document.createElement('iframe');f.title='กำลังบินไปนคร';f.src='scr-kidfly.html?v=s8a&trip=1&plane='+n+'&msg='+encodeURIComponent(String(fuelTxt||''));f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .45s ease;pointer-events:none';d.appendChild(f);document.body.appendChild(d);d._t0=Date.now();d._f=f;requestAnimationFrame(()=>requestAnimationFrame(()=>{g.style.opacity='1';}));
  const fin=()=>{if(d._fin)return;d._fin=1;removeEventListener('message',on);clearTimeout(d._safe);d.style.opacity='0';setTimeout(()=>{try{d.remove();}catch(e){}},650);};
  const on=e=>{if(!e.data||e.source!==f.contentWindow)return;if(e.data.s8sky==='ready')f.style.opacity='1';else if(e.data.s8sky==='done')fin();};addEventListener('message',on);d._done=fin;d._safe=setTimeout(fin,150000);}catch(e){}};
window.__s8skyOff=()=>{try{const d=document.getElementById('s8sky');if(!d||d._off)return;d._off=1;/* ดิ่งทะลุเมฆ: จอขาววาบทับฉากฟ้า (ไม่รอหน้าฉากฟ้าตอบ — เครื่องช้าตัวจับเวลาในหน้าลูกอาจมาช้า) → ถอดฉากฟ้าออกคืนแรงเครื่องให้ฉากนคร → จางออก */setTimeout(()=>{try{const w=document.createElement('div');w.style.cssText='position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .3s ease-in';d.appendChild(w);requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.opacity='1';}));setTimeout(()=>{try{d._f.remove();}catch(e){}try{d._done();}catch(e){}},380);}catch(e){try{d._done();}catch(x){}}},Math.max(0,4000-(Date.now()-d._t0)));}catch(e){}};
window.__p6skyOn=()=>{try{window.__s8skyOn(S4CITY.drive&&S4CITY.drive.car,S4CITY.drive&&S4CITY.drive.fuel);}catch(e){}};window.__p6skyOff=()=>window.__s8skyOff();
/* s8kf ✈️ แตะเครื่องบินในฟาร์ม: เลือกปลายทาง (บอกน้ำมันที่มี · ทุกเที่ยวหักจริงและขึ้นป้ายบอกตอนบิน) */
function s8PlaneAsk(pk){const N={plane1:'เครื่องบินขนมหวาน',plane2:'เครื่องบินดาวม่วง',plane3:'เครื่องบินตัวต่อ',plane4:'เครื่องบินลูกโป่ง',plane5:'เครื่องบินเป็ดเหลือง'};let fuel=0;try{fuel=Math.max(0,Math.floor(Number(S.P.g.bag.item.cityfuel)||0));}catch(e){}
  modal('<div style="margin:-14px -14px 0;border-radius:22px 22px 0 0;overflow:hidden;position:relative"><img src="images/s4-car-scene-'+pk+'.webp" style="display:block;width:100%;aspect-ratio:16/10;object-fit:cover" onerror="this.src=\'images/s5p-kidfly.webp\'"><div style="position:absolute;left:0;right:0;bottom:0;padding:30px 14px 10px;background:linear-gradient(transparent,rgba(40,12,70,.78));color:#fff;text-align:left"><div style="font-size:1.2rem;font-weight:800;text-shadow:0 2px 6px rgba(0,0,0,.4)">✈️ '+(N[pk]||'เครื่องบิน')+'</div><div style="font-size:.9rem;opacity:.95">จะบินไปไหนดี?</div></div></div>'
   +'<div style="text-align:center;margin-top:10px;font-size:.95rem"><img src="images/s4-fuel.webp" style="width:30px;height:30px;vertical-align:middle;object-fit:contain"> น้ำมันที่มี <b id="s8fuel">'+fuel.toLocaleString('en-US')+'</b> แกลลอน<div style="font-size:.8rem;opacity:.75;margin-top:3px">ทุกเที่ยวหักน้ำมันจริง · จำนวนที่หักจะขึ้นบอกตอนบิน</div></div>',
   [{t:'ยกเลิก',c:'gray',f:()=>{window.__S4PICKCAR=null;}},{t:'🏙️ ไปนครยัยหนู',f:()=>{window.__s8go=true;window.__S4PICKCAR=pk;s4CityGo();}},{t:'🎁 กิจกรรมบินเพื่อเด็ก',f:()=>{window.__S4PICKCAR=null;window.__KFPLANE=pk;goScreen('kidfly');}}]);}
/* s8kf ✈️ ศูนย์แอดมิน · บินเพื่อเด็ก: ปุ่มเปิด/ปิด + กระดานวันนี้ (ชื่อจริง) + ท็อป 5 ย้อนหลัง · หน้าสถิติ: กล่องท็อป 5 ของวันนี้ */
async function s8KfInfo(type){return (await httpsCallable(functions,'kidflyActionCloud')({input:{type:type||'adminInfo'}})).data;}
const s8Esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),s8Nf=v=>Number(v||0).toLocaleString('en-US',{maximumFractionDigits:2});
function s8KfRows(D,max){const td='padding:.18rem .3rem;text-align:center;font-variant-numeric:tabular-nums',MED=['🥇','🥈','🥉','4','5'],rows=(D.rows||[]).filter(r=>r.fl||r.m).slice(0,max||999);if(!rows.length)return '<div class="no">ยังไม่มีใครบิน'+(D.pending?'':'วันนี้')+'</div>';
 return '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table style="border-collapse:collapse;font-size:.74rem;white-space:nowrap;min-width:100%"><tr style="color:#9A7A68"><th>อันดับ</th><th style="text-align:left;padding:.18rem .3rem">ผู้เล่น</th><th>กุศลจากการบิน</th><th>เที่ยวบิน</th><th>เครื่องตก</th><th>มอบของ (คน)</th></tr>'+rows.map(r=>'<tr style="border-top:1px solid #F3E9DE'+(r.rank&&r.rank<=5?';background:#FFF8E3':'')+'"><td style="'+td+'">'+(r.adm?'แอดมิน':r.rank?(MED[r.rank-1]||r.rank):'–')+'</td><td style="padding:.18rem .3rem;max-width:9rem;overflow:hidden;text-overflow:ellipsis">'+s8Esc(r.n)+'</td><td style="'+td+';font-weight:800;color:#2c6c9c">'+s8Nf(r.m)+'</td><td style="'+td+'">'+s8Nf(r.fl)+'</td><td style="'+td+'">'+s8Nf(r.cr)+'</td><td style="'+td+'">'+s8Nf(r.gv)+'</td></tr>').join('')+'</table></div>';}
function s8KfDraw(D){const H=D.hist||[];return '<div class="box"><div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap"><b style="font-size:1rem">✈️ บินเพื่อเด็ก</b><span style="padding:.1rem .6rem;border-radius:99px;font-weight:800;font-size:.8rem;color:#fff;background:'+(D.open?'#2e8b57':'#b0685f')+'">'+(D.open?'เปิดอยู่':'ปิดอยู่')+'</span><button class="btn" id="kfTog" style="margin-left:auto">'+(D.open?'ปิดกิจกรรม':'เปิดกิจกรรม')+'</button><button class="btn" id="kfRe">รีเฟรช</button></div>'
  +'<div style="font-size:.72rem;color:#8a6a5a;margin:.3rem 0 .5rem;line-height:1.5">ปิดอยู่ = ผู้เล่นขึ้นบินและมอบของไม่ได้ (ของที่สะสมไว้ไม่หาย) · แอดมินเข้าได้เสมอและไม่ถูกนับอันดับ · ท็อป 5 ตัดสินจากกุศลที่ได้จากกิจกรรมนี้รวมทั้งวัน ตัดยอดเที่ยงคืนเวลาไทย แล้วส่งรางวัลเข้าไปรษณีย์อัตโนมัติ (กุศล '+s8Nf(D.top&&D.top.merit)+' + จิ๊กซอว์ '+(D.top&&D.top.colors)+' สี สีละ '+(D.top&&D.top.each)+' ชิ้น)</div>'
  +'<div style="font-weight:800;margin:.2rem 0">กระดานวันที่ '+s8Esc(D.day)+(D.pending?' <span style="color:#b0685f">· รอตัดยอด (จะตัดเมื่อถึงรอบเที่ยงคืนหรือมีคนเข้าเล่น)</span>':'')+'</div>'+s8KfRows(D)
  +'<div style="font-weight:800;margin:.7rem 0 .2rem">ท็อป 5 ย้อนหลัง</div>'+(H.length?H.map(h=>'<div style="border-top:1px solid #F3E9DE;padding:.3rem 0;font-size:.76rem"><b>'+s8Esc(h.day)+'</b> · บิน '+s8Nf(h.players)+' คน · ส่งรางวัลแล้ว '+s8Nf(h.sent)+' คน<div style="margin-top:.15rem;line-height:1.6">'+((h.top||[]).map(t=>'<span style="display:inline-block;margin-right:.6rem">'+t.rank+'. '+s8Esc(t.n)+' <b style="color:#2c6c9c">'+s8Nf(t.m)+'</b></span>').join('')||'<span style="color:#9A7A68">ไม่มีผู้ได้รางวัล</span>')+'</div></div>').join(''):'<div class="no">ยังไม่มีประวัติ</div>')+'</div>';}
async function tabKf(){const B=$('#aBody');if(!B)return;B.innerHTML='<div class="box">กำลังโหลด… ✈️</div>';let busy=false;const load=async type=>{if(busy)return;busy=true;try{const D=await s8KfInfo(type);s8KfStat.c=D;s8KfStat.at=Date.now();if(A.tab!=='kf'||!document.contains(B))return;B.innerHTML=s8KfDraw(D);$('#kfRe').onclick=()=>load();$('#kfTog').onclick=()=>{const b=$('#kfTog');if(b.dataset.sure){load(D.open?'adminClose':'adminOpen');return;}b.dataset.sure='1';b.textContent='แตะอีกครั้งเพื่อยืนยัน';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=D.open?'ปิดกิจกรรม':'เปิดกิจกรรม';}},3000);};}catch(e){if(document.contains(B))B.innerHTML='<div class="box">โหลดไม่สำเร็จ: '+s8Esc(thaiError(e))+'</div>';}finally{busy=false;}};load();}
function s8KfStat(el){try{if(!el||el.querySelector('#s8kfStat'))return;const box=document.createElement('div');box.className='cd';box.id='s8kfStat';box.style.marginTop='.45rem';const fill=D=>{box.innerHTML='<h4>✈️ ท็อป 5 นักบินวันเด็ก <small>กุศลจากกิจกรรมบินเพื่อเด็ก · วันที่ '+s8Esc(D.day)+' · รีเซ็ตเที่ยงคืน · '+(D.open?'เปิดอยู่':'ปิดอยู่')+'</small></h4>'+s8KfRows({...D,rows:(D.rows||[]).filter(r=>r.rank)},5);};box.innerHTML='<h4>✈️ ท็อป 5 นักบินวันเด็ก</h4><div class="no">กำลังโหลด…</div>';el.appendChild(box);
  if(s8KfStat.c&&Date.now()-(s8KfStat.at||0)<30000){fill(s8KfStat.c);return;}s8KfInfo().then(D=>{s8KfStat.c=D;s8KfStat.at=Date.now();if(box.isConnected)fill(D);}).catch(e=>{if(box.isConnected)box.innerHTML='<h4>✈️ ท็อป 5 นักบินวันเด็ก</h4><div class="no">โหลดไม่สำเร็จ: '+s8Esc(thaiError(e))+'</div>';});}catch(e){}}
