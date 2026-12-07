/* fix121 🎅 ซานต้าในนคร — กติกาล้วน (เซิร์ฟเวอร์เป็นคนตัดสิน)
   · ซานต้า 10 ตัว (โมเดล 4 แบบ) แต่ละตัวออกมาเดินเป็นรอบ รอบละ 20 นาที ตามตารางของตัวเอง (เวลาไทย) ไม่ได้เดินทั้งวัน ไม่ได้ออกพร้อมกัน · กลางคืนออกบ่อยกว่า
   · แตะซานต้า = ซานต้าขอแลกของทันที 1 อย่าง (สุ่มสด ๆ ไม่มีใครรู้ล่วงหน้า): 50% เมนูอาหาร/เครื่องดื่ม · 50% ไอเทมตามรายการ
   · มีเวลา 59 วินาที กดแลก: ของถูกหักจากกระเป๋า → ได้ตั๋วซานตาคลอส 1 ใบ + กุศล 2.5–4 เท่าของราคาขายของที่ให้
   · ไม่สำเร็จทุกกรณี (หมดเวลา · ปิดหน้าต่าง · เน็ตหลุด · ของไม่พอ) = หัก 3 กุศล (ติดลบได้)
   · มีคนแตะซานต้าตัวไหนแล้ว ตัวนั้นพักรับแลก 5 นาที (ทุกคนต้องรอ) · ไม่มีเพดานรายวัน
   · ไม่มีจีบ ไม่มีดวงใจ · สถานะผู้เล่นเก็บที่ players/{uid}.x17.santa · ตัวล็อก 5 นาทีเก็บที่ world/santa
   ▼ ปรับตัวเลข/ตารางเวลาได้ที่ SANTAS ด้านล่าง ▼ */
import {SELL_ROWS} from './sell-price.js';
const R5=x=>Math.round((Number(x)||0)*1e5)/1e5;
const fail=m=>{throw Object.assign(new Error(m),{code:'failed-precondition'});};
export const SANTA_SHOW=20*60000,SANTA_TIME=59000,SANTA_GRACE=4000,SANTA_FAIL=3,SANTA_LOCK=5*60000,SANTA_TICKETS=['bag.item.santaticket1','bag.item.santaticket2','bag.item.santaticket3','bag.item.santaticket4'];/* ตั๋วซานตาคลอส 4 ลาย มีค่าเท่ากัน สุ่มได้ 1 ใบต่อการแลกสำเร็จ */
/* m = โมเดล · hours = ชั่วโมงเวลาไทยที่ออกมา · at = นาทีที่เริ่ม (อยู่ 20 นาที) · q = จำนวนเมนูที่ขอ · mult = ตัวคูณกุศล (เท่าของราคาขาย) */
export const SANTAS=[
 {id:'s1',m:'claus',n:'ซานต้าคลอส',hours:[7,12,18],at:0,q:[5,8],mult:[2.5,3.0]},
 {id:'s2',m:'summer',n:'ซานต้าฮาวาย',hours:[10,14,16],at:20,q:[8,12],mult:[2.7,3.3]},
 {id:'s3',m:'tourist',n:'ซานต้าฟลามิงโก',hours:[9,15,21],at:40,q:[10,15],mult:[3.0,3.6]},
 {id:'s4',m:'gnome',n:'ซานต้าสตีมพังก์',hours:[20,22,0,2],at:0,q:[14,20],mult:[3.4,4.0]},
 {id:'s5',m:'claus',n:'ซานต้าใจดี',hours:[19,21,23,1],at:20,q:[5,9],mult:[2.5,3.1]},
 {id:'s6',m:'summer',n:'ซานต้าพักร้อน',hours:[20,23,2],at:40,q:[8,13],mult:[2.7,3.4]},
 {id:'s7',m:'tourist',n:'ซานต้านักว่ายน้ำ',hours:[22,0,3],at:20,q:[10,16],mult:[3.0,3.7]},
 {id:'s8',m:'gnome',n:'ซานต้าช่างกล',hours:[19,21,23,1,4],at:40,q:[14,20],mult:[3.4,4.0]},
 {id:'s9',m:'claus',n:'ซานต้าเที่ยงคืน',hours:[0,1,2,3],at:0,q:[6,10],mult:[2.6,3.2]},
 {id:'s10',m:'gnome',n:'ซานต้านักประดิษฐ์',hours:[13,17],at:40,q:[12,18],mult:[3.2,3.9]},
 /* fix133 ซานต้าเพิ่ม 10 คน */{id:'s11',m:'claus',n:'ซานต้าหิมะ',hours:[10,11,15,17,19],at:0,q:[5,10],mult:[2.5,3.1]},
 {id:'s12',m:'summer',n:'ซานต้าขนมปังขิง',hours:[1,2,8,9,19,22],at:20,q:[7,12],mult:[2.7,3.3]},
 {id:'s13',m:'tourist',n:'ซานต้าลูกกวาด',hours:[0,5,6,9,12,13,16],at:40,q:[9,14],mult:[2.9,3.5]},
 {id:'s14',m:'gnome',n:'ซานต้าดาวเหนือ',hours:[0,2,4,9,13],at:0,q:[11,16],mult:[3.1,3.7]},
 {id:'s15',m:'claus',n:'ซานต้าระฆังทอง',hours:[2,5,9,10,18,20],at:20,q:[13,18],mult:[3.3,3.9]},
 {id:'s16',m:'summer',n:'ซานต้าโกโก้',hours:[2,3,4,10,18,19,21],at:40,q:[5,10],mult:[2.5,3.1]},
 {id:'s17',m:'tourist',n:'ซานต้าเลื่อนหิมะ',hours:[2,8,12,15,16],at:0,q:[7,12],mult:[2.7,3.3]},
 {id:'s18',m:'gnome',n:'ซานต้าถุงเท้าแดง',hours:[3,5,7,8,12,15],at:20,q:[9,14],mult:[2.9,3.5]},
 {id:'s19',m:'claus',n:'ซานต้าพระจันทร์',hours:[8,12,15,17,18,19,23],at:40,q:[11,16],mult:[3.1,3.7]},
 {id:'s20',m:'summer',n:'ซานต้าแสงเหนือ',hours:[1,12,13,18,23],at:0,q:[13,18],mult:[3.3,3.9]}];
const MENU_G=['อาหารบ้าน','อาหารสวน','เครื่องดื่มป่า','เมนูมีคลาส'];
const ROW=Object.fromEntries(SELL_ROWS.map(r=>[r.k,r]));
const usable=r=>r&&r.kind==='fixed'&&r.price>0&&/^bag\./.test(r.path);
/* ฝั่งเมนู (50%): เมนูในบ้าน · เมนูหลังสวน · เครื่องดื่มป่า · เมนูมีคลาส — จำนวนตามซานต้าแต่ละตัว */
export const SANTA_MENUS=SELL_ROWS.filter(r=>usable(r)&&MENU_G.includes(r.g));
/* ฝั่งไอเทม (50%): สุ่ม 1 กลุ่ม แล้วสุ่ม 1 ชนิดในกลุ่ม · [ชนิดในกลุ่ม, จำนวนต่ำสุด, สูงสุด] */
const WINE_PRICE={rose:.2,moon:.32,blood:.48,eclipse:.8};/* ราคาขายไวน์ = 80% ของราคาตลาดสวน */
export const SANTA_ITEM_GROUPS=[[['hat'],300,999],[['musicbox'],300,999],[['cake'],300,999],[['coconut'],300,999],[['pestle'],300,999],[['medicine'],300,999],
 [['wine-rose','wine-moon','wine-blood','wine-eclipse'],20,50],
 [['egg','feather','drumstick','fishmeat','roe','scale','truffle','pork','trotter','milk','cheese','cream'],500,1500]];
const itemRow=k=>{const r=ROW[k];if(!r)return null;return r.kind==='wine'?{...r,price:WINE_PRICE[r.w]||0}:r;};
export const SANTA_ITEMS=SANTA_ITEM_GROUPS.flatMap(g=>g[0].map(itemRow)).filter(r=>r&&r.price>0&&/^bag\./.test(r.path));
export const SANTA_MERIT_CAP=120;/* กันก้อนใหญ่: กุศลต่อการแลก 1 ครั้งไม่เกินนี้ */
const thaiHour=now=>new Date(now+7*3600000).getUTCHours();
/* ซานต้าตัวนี้ออกมาอยู่ไหม: {slot: เลขรอบ, left: เวลาที่เหลือ} หรือ null */
export function santaOut(S,now){const h=Math.floor(now/3600000),t=now-h*3600000-S.at*60000;return t>=0&&t<SANTA_SHOW&&S.hours.includes(thaiHour(now))?{slot:h,left:SANTA_SHOW-t}:null;}
export function santaNextAt(S,now){for(let k=0;k<=26;k++){const t=(Math.floor(now/3600000)+k)*3600000+S.at*60000;if(t>now&&S.hours.includes(thaiHour(t)))return t;}return 0;}
const get=(g,path)=>{const v=path.split('.').reduce((o,k)=>o?.[k],g);return Math.max(0,Math.floor(Number(v)||0));};
const add=(g,path,n)=>{const ks=path.split('.');let o=g;for(const k of ks.slice(0,-1))o=o[k] ||= {};o[ks.at(-1)]=Math.max(0,(Math.floor(Number(o[ks.at(-1)])||0))+n);};
const rint=(rng,[a,b])=>a+Math.floor(rng()*(b-a+1));
const st=x17=>{const s=x17.santa&&typeof x17.santa==='object'?x17.santa:(x17.santa={});s.done=s.done&&typeof s.done==='object'?s.done:{};return s;};
/* คำขอที่หมดเวลาแล้วยังไม่ได้ส่ง = ไม่สำเร็จ หัก 3 (ทำครั้งเดียว) */
function settle(game,x17,now){const s=x17.santa;const o=s&&s.offer;if(!o||now<=o.until+SANTA_GRACE)return null;game.merit=R5((Number(game.merit)||0)-SANTA_FAIL);delete s.offer;s.fails=(Number(s.fails)||0)+1;return {failed:true,santa:o.id,lost:SANTA_FAIL};}
const offerView=(game,o,now)=>o?{id:o.id,k:o.k,n:o.n,img:o.img,path:o.path,q:o.q,have:get(game,o.path),until:o.until,left:Math.max(0,o.until-now),menu:!!o.menu}:null;
const lockOf=(world,id,now)=>{const u=Number(world?.lock?.[id])||0;return u>now?u:0;};
export function santaView(game,x17,world,now){const s=x17?.santa||{};const o=s.offer;return {now,offer:offerView(game,o,now),lapsed:!!(o&&now>o.until+SANTA_GRACE),tickets:SANTA_TICKETS.reduce((a,p)=>a+get(game,p),0),fail:SANTA_FAIL,time:SANTA_TIME,
 santas:SANTAS.map(S=>{const w=santaOut(S,now);return {id:S.id,m:S.m,n:S.n,out:!!w,left:w?w.left:0,next:w?0:santaNextAt(S,now),done:!!(w&&s.done?.[S.id]===w.slot),lock:lockOf(world,S.id,now)};})};}
/* คืน {…ผล, world?: เอกสาร world/santa ใหม่ถ้ามีการเปลี่ยน} · status = อ่านอย่างเดียว ไม่แก้อะไร */
export function santaAction(game,world,ctx,input,rng=Math.random){const now=ctx.now;if(!Number.isFinite(now))fail('ไม่มีเวลาเซิร์ฟเวอร์');ctx.x17 ||= {};const x17=ctx.x17,type=input.type;world=world&&typeof world==='object'?world:{};
 if(type==='status')return {view:santaView(game,x17,world,now)};
 const lapsed=settle(game,x17,now);
 if(type==='expire')return {...(lapsed||{}),view:santaView(game,x17,world,now)};
 const S=SANTAS.find(x=>x.id===input.id);if(!S)fail('ไม่พบซานต้าตัวนี้');const s=st(x17);
 if(type==='ask'){
  if(lapsed)return {...lapsed,view:santaView(game,x17,world,now)};
  if(s.offer){if(s.offer.id===S.id)return {offer:offerView(game,s.offer,now),view:santaView(game,x17,world,now)};fail('ยังแลกของกับซานต้าอีกตัวค้างอยู่ ทำให้เสร็จก่อนนะ');}
  const w=santaOut(S,now);if(!w)fail('🎅 '+S.n+'กลับไปแล้ว รอรอบหน้านะ');
  if(s.done[S.id]===w.slot)fail('รอบนี้แลกของกับ'+S.n+'ไปแล้ว รอรอบหน้านะ');
  const lk=lockOf(world,S.id,now);if(lk)fail('🎅 '+S.n+'เพิ่งแลกของกับคนอื่นไป ขอพักอีก '+Math.ceil((lk-now)/60000)+' นาทีนะ');
  const menu=rng()<.5,mult=R5(S.mult[0]+rng()*(S.mult[1]-S.mult[0]));let r,q;
  if(menu){r=SANTA_MENUS[Math.floor(rng()*SANTA_MENUS.length)%SANTA_MENUS.length];q=rint(rng,S.q);}
  else{const G=SANTA_ITEM_GROUPS[Math.floor(rng()*SANTA_ITEM_GROUPS.length)%SANTA_ITEM_GROUPS.length];r=itemRow(G[0][Math.floor(rng()*G[0].length)%G[0].length]);q=rint(rng,[G[1],G[2]]);if(!r||!(r.price>0)){r=SANTA_MENUS[0];q=rint(rng,S.q);}}
  s.done[S.id]=w.slot;for(const k of Object.keys(s.done))if(s.done[k]<w.slot-48)delete s.done[k];
  s.offer={id:S.id,slot:w.slot,k:r.k,n:r.n,img:r.img||'',path:r.path,q,price:r.price,mult,menu,at:now,until:now+SANTA_TIME};
  const lock={};for(const [k,u] of Object.entries(world.lock||{}))if(Number(u)>now)lock[k]=u;lock[S.id]=now+SANTA_LOCK;
  return {offer:offerView(game,s.offer,now),world:{lock,updatedAt:now},view:santaView(game,x17,{lock},now)};}
 if(type==='give'){
  if(lapsed)return {...lapsed,view:santaView(game,x17,world,now)};
  const o=s.offer;if(!o||o.id!==S.id)fail('ไม่มีคำขอแลกของกับ'+S.n+'ค้างอยู่');
  const have=get(game,o.path);if(have<o.q)fail('ของยังไม่พอ: '+o.n+' มี '+have.toLocaleString('en-US')+' ต้องใช้ '+o.q.toLocaleString('en-US'));
  add(game,o.path,-o.q);const merit=Math.min(SANTA_MERIT_CAP,R5(o.price*o.q*o.mult));game.merit=R5((Number(game.merit)||0)+merit);const tk=1+Math.floor(rng()*SANTA_TICKETS.length)%SANTA_TICKETS.length;const tn=5+Math.floor(rng()*6);/* fix133 ตั๋ว 5–10 ใบ */add(game,SANTA_TICKETS[tk-1],tn);delete s.offer;s.wins=(Number(s.wins)||0)+1;
  return {ok:true,santa:S.id,gave:{k:o.k,n:o.n,img:o.img,q:o.q},merit,sale:R5(o.price*o.q),ticket:tk,ticketN:tn,tickets:SANTA_TICKETS.reduce((a,p)=>a+get(game,p),0),view:santaView(game,x17,world,now)};}
 fail('คำสั่งไม่ถูกต้อง');}
