import {CATALOG} from './catalog.js?h=17ef2f5f';
import {BOAT_ALPACA} from './boat-engine.js?h=cd79a841';
const R2=x=>Math.round((Number(x)||0)*1e5)/1e5;/* fix114: ปัดกุศลทศนิยม 5 ตำแหน่ง */
/* fix50 ❄️ แข่งเอลฟ์ปีนเสาลูกกวาด — กติกาเป็นฟังก์ชันล้วน (ใช้ใน transaction บนคลาวด์ · หน้าเว็บใช้แค่ค่าคงที่)
   10 ทีม · เอลฟ์ปีนจาก 0 ถึง 200 (เส้นละ 10) ทีมแรกที่ถึง 200 = คว้าดาว ชนะ · ไม่มีการ์ด/เตะ/เผา/นางในวรรณคดี/ฝน
   ① จังหวะส่ง (fix53): ส่งได้ครั้งละ 1–3 ชิ้น แล้วต้องรอ 5 นาทีก่อนส่งครั้งถัดไป · ไม่อยากรอ = จ่ายค่าเร่ง (ไวน์ 10 ขวด หรือ หมวกกะลาสี/ปีกนางฟ้า/เค้ก/มะพร้าว 300) ส่งต่อได้ทันที · เร่งได้คนละ 10 ครั้งต่อการแข่งขัน
   ② เอลฟ์อยากกิน: ทุกเส้น 10 แต่ละทีมสุ่ม "ของที่อยากกิน" 1 อย่างจากเสบียงที่แอดมินตั้ง ต้องส่งของอย่างนั้นถึงจะปีน
   ③ ลมเหนือหนุน: นาทีที่ 0–14 ของทุกชั่วโมง ส่ง 1 ชิ้นปีน 2 ขั้น (นอกช่วง = 1 ขั้น)
   เสบียง/จัดทีม/เพิ่มคนระหว่างแข่ง/พัก/รีเซ็ต = แบบเดียวกับแข่งเรือ (แอดมินเท่านั้น) */
export const PH_TEAMS=12/* fix147: 10 → 12 เสา */,PH_GOAL=200,PH_STEP=10,PH_MENU_MAX=8;
/* fix59 🏁 เส้นชัยเลือกได้ต่อรอบ (แอดมินตั้งก่อนเริ่ม) */export const PH_GOALS=[100,200,300,400,500],phGoal=r=>PH_GOALS.includes(Number(r&&r.goal))?Number(r.goal):PH_GOAL;
export const PH_SEND_MAX=3,PH_COOLDOWN=5*60000,PH_BOOST_MAX=10;
/* ค่าเร่ง: [รหัส, ชื่อ, จำนวน, เส้นทางในกระเป๋า, รูป] · ไวน์ = ชนิดใดชนิดหนึ่ง 10 ขวด */
export const PH_BOOSTS=[['wine-moon','ไวน์องุ่นแสงจันทร์',10,'wine.moon','house-wine-moon.webp'],['wine-rose','ไวน์กุหลาบคริสต์มาส',10,'wine.rose','house-wine-rose.webp'],['wine-blood','ไวน์องุ่นทับทิม',10,'wine.blood','house-wine-blood.webp'],['wine-eclipse','ไวน์ราชันสุริยคราส',10,'wine.eclipse','house-wine-eclipse.webp'],
 ['hat','หมวกกะลาสี',300,'item.hat','honey-sailorhat.webp'],['angel','ปีกนางฟ้า',300,'item.angel','item-angelwings.webp'],['cake','เค้ก',300,'item.cake','item-cake.webp'],['coconut','มะพร้าว',300,'item.coconut','item-coconut.webp']];
export const phBagGet=(g,path)=>{const [a,b]=String(path).split('.');const v=Math.floor(Number(g?.bag?.[a]?.[b]));return Number.isSafeInteger(v)&&v>0?v:0;};
/* จังหวะส่งของผู้เล่น: ready = ส่งได้เลย · next = เวลาที่ส่งได้ (0 = ได้เลย) · boost = เร่งไปแล้วกี่ครั้ง */
export function phCool(r,uid,now){const at=Number(r.cd?.[uid])||0,used=Math.max(0,Math.floor(Number(r.boost?.[uid])||0));const ready=!(at>now);return {ready,next:ready?0:at,boost:used,boostLeft:Math.max(0,PH_BOOST_MAX-used)};}
export const PH_TIDE_MIN=5,PH_TIDE_EVERY=15/* fix147: ลมเหนือหนุนมาทุก 15 นาที ครั้งละ 5 นาที (นาทีที่ 0–4, 15–19, 30–34, 45–49) */,PH_TIDE_GAIN=2;
/* fix147 🧊 ลูกแก้วแช่แข็ง: ใช้กับทีมคู่แข่งที่ปีนอยู่ช่วง 10%–40% ของเส้นชัย (เส้นชัย 500 = 50–200) · ทั้งทีมนั้นส่งไม่ได้ +3 นาที และแต้มเสา −5 · คนละ 2 ครั้งต่อการแข่งขัน · ทีมที่แข็งอยู่โดนซ้ำไม่ได้ */
export const PH_FZ_MAX=2,PH_FZ_MS=3*60000,PH_FZ_CUT=5,PH_FZ_RANGE=[.10,.40],PH_FZ_ITEM='item.phfreeze';
export const phFzRange=goal=>[Math.ceil(goal*PH_FZ_RANGE[0]),Math.floor(goal*PH_FZ_RANGE[1])];
export const phIced=(r,t,now)=>Number(r&&r.ice&&r.ice[t])>now;
/* fix147 🎅 จบรอบ (มีทีมคว้าดาว): ทีมที่เปิดดาวและมีสมาชิก แต่ปีนไม่ถึง 15% ของเส้นชัย → สมาชิกทุกคนถูกหักกุศล 500 (เซิร์ฟเวอร์หักผ่านสมุดบัญชีกุศลของแต่ละคน) */
export const PH_PEN_PCT=.15,PH_PEN_MERIT=500,phPenMin=goal=>Math.ceil(goal*PH_PEN_PCT);
/* คิวลงโทษ: ดึงออกครั้งละไม่เกิน max คน (กันรายการเดียวเขียนเอกสารเกินกำหนด) · คืน [{uid,id,min}] และตัดออกจากคิว */
export function phPenTake(r,max){const out=[];if(!r||!Array.isArray(r.penQ))return out;while(r.penQ.length&&out.length<max){const b=r.penQ[0];if(!b||!Array.isArray(b.u)||!b.u.length){r.penQ.shift();continue;}const u=b.u.shift();if(typeof u==='string'&&/^[-a-zA-Z0-9_]{1,128}$/.test(u))out.push({uid:u,id:String(b.id),min:b.min});}if(!r.penQ.length)delete r.penQ;return out;}
export const PH_FOOD_MERIT=[.01,.04],PH_COMBO=2;/* กุศลต่อชิ้น 500–2,000 · คอมโบส่งครบทุกเมนู 100,000 */
export const PH_COLORS=['#ff5a7a','#ff9f2e','#e6b800','#4fb83a','#1fa99c','#2f93ec','#5b6cff','#a66bff','#f04fc4','#a07850','#8f9bb3','#2b2d3a'/* fix147: เสา 11 ดาวขาวเงิน · เสา 12 ดาวดำนิล */];
const SUPPLY_GROUPS=['food','gfood','drink'];
export const PH_FOOD_KEYS=new Set(CATALOG.filter(c=>SUPPLY_GROUPS.some(g=>c.p.startsWith(g+'.'))||/^(bird\.mkdish|fishing\.sqdish)/.test(c.p)).map(c=>c.k));
export const phMenuOk=k=>PH_FOOD_KEYS.has(k)||(typeof k==='string'&&k.startsWith('alp-')&&!!BOAT_ALPACA[k.slice(4)]);
const fail=m=>{throw Object.assign(new Error(m),{code:'failed-precondition'});};
const teamOk=t=>Number.isInteger(t)&&t>=1&&t<=PH_TEAMS;
const TEAMS=Array.from({length:PH_TEAMS},(_,i)=>i+1);
export const freshPhrai=()=>({status:'setup',p:Array(PH_TEAMS).fill(0),team:{},names:{},menus:{},want:{},en:{},sent:{},combo:{},items:{},log:[],winner:null,round:0,pausedAt:null,off:{},cd:{},boost:{},ice:{},fz:{}});
/* ปิดดาว: off={[ทีม]:1} · ทีมที่ปิดไม่ร่วมแข่งรอบนั้น (เสาเทา ส่งไม่ได้ ไม่อยู่ในสรุป) · แอดมินตั้งได้ก่อนเริ่มรอบ */
export const phOff=(r,t)=>!!(r&&r.off&&r.off[t]);
const nameOf=(r,u)=>String(r.names?.[u]||'สมาชิก');
const log=(r,t)=>{r.log.unshift({t,at:r._now});r.log=r.log.slice(0,40);};
export const phMembers=(r,t)=>Object.keys(r.team||{}).filter(u=>r.team[u]===t);
/* ③ ลมเหนือหนุน: นาทีที่ 0–14 ของทุกชั่วโมง (นาทีของนาฬิกาเหมือนกันทุกเขตเวลาที่เป็นชั่วโมงเต็ม/ครึ่ง → ใช้เวลาไทย UTC+7) */
export function phTide(now){const H=PH_TIDE_EVERY*60000,into=((now%H)+H)%H,win=PH_TIDE_MIN*60000;return into<win?{on:true,until:now-into+win,next:now-into+H}:{on:false,until:0,next:now-into+H};}
const pickWant=(r,t,rng)=>{const m=r.menus?.[t]||[];if(!m.length){delete r.want[t];return null;}const prev=r.want[t],pool=m.length>1?m.filter(k=>k!==prev):m;const k=pool[Math.floor(rng()*pool.length)%pool.length];r.want[t]=k;return k;};
/* fix127 🎲 เมนูลุ้นคะแนน: ถึงเวลาส่งของใคร เอลฟ์สุ่ม 3 เมนูจากเสบียงทีมให้คนนั้น (แต่ละคนไม่เหมือนกัน) แอบให้ค่า 1/2/3 คะแนนอย่างละเมนู
   เลือกได้ 1 เมนู ส่ง 1–3 ถาด → ปีน = คะแนน × ถาด · ส่งแล้วจึงเฉลย · ชุดเมนูค้างไว้จนกว่าจะส่ง (ปิดเปิดหน้าใหม่ = ชุดเดิม) · ค้างเกิน 30 นาที = สุ่มชุดใหม่ (กันคนไม่มีของทั้ง 3 เมนูติดค้าง) */
export const PH_OFFER_N=3,PH_OFFER_TTL=30*60000;
/* เดาถูกยิ่งได้ส่งรอบต่อไปเร็ว: เมนู 1 คะแนน รอ 5 นาที · 2 คะแนน รอ 4 นาที · 3 คะแนน รอ 3 นาที */export const PH_COOL_PTS=[0,5*60000,4*60000,3*60000,3*60000,3*60000];/* fix147: แต้ม 4–5 รอ 3 นาที (ไม่เร็วกว่าเดิม) */
const shuf=(a,rng)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1))%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
export function phOffer(r,uid,t,now,rng,keep){const menus=r.menus?.[t]||[];if(!menus.length){delete r.offer[uid];return null;}const o=r.offer[uid];
 if(o&&o.t===t&&Array.isArray(o.m)&&o.m.length&&o.m.every(k=>menus.includes(k))&&(keep||now-o.at<PH_OFFER_TTL))return o;/* keep = ตอนกดส่ง: ใช้ชุดที่ผู้เล่นเห็นอยู่เสมอ ไม่สุ่มใหม่กลางคัน */
 const m=shuf(menus,rng).slice(0,PH_OFFER_N),v=shuf([1,2,3,4,5]/* fix147: 3 เมนู ซ่อนแต้มสุ่มจาก 1–5 ไม่ซ้ำ */,rng).slice(0,m.length);return r.offer[uid]={t,m,v,at:now};}
/* fix127 🤝 โบนัสชุมชนคนน้อย: เปิดแล้ว ทีมที่คนน้อยกว่าทีมใหญ่สุดได้ตัวคูณขั้นปีน = คนทีมใหญ่สุด ÷ คนทีมตัวเอง (สูงสุด ×4) → แรงรวมของทุกทีมพอ ๆ กัน */
export const PH_FAIR_MAX=4;
export function phFair(r,t){if(!r||!r.fair)return 1;const size=x=>phMembers(r,x).length,mine=size(t);if(!mine)return 1;let mx=0;for(let x=1;x<=PH_TEAMS;x++)if(!phOff(r,x))mx=Math.max(mx,size(x));return Math.round(Math.min(PH_FAIR_MAX,Math.max(1,mx/mine))*10)/10;}
const SEND_GROUP=g=>g==='food'?'food':g==='drink'?'drink':g==='bird'?'bird':g==='fishing'?'fishing':'gfood';
export function publicPhrai(r,now){const v={status:r.status,p:r.p,team:r.team,names:r.names,menus:r.menus,want:r.want,sent:r.sent,log:(r.log||[]).slice(0,30),winner:r.winner,round:r.round||0,pausedAt:r.pausedAt||null,goal:phGoal(r),off:r.off||{},fair:!!r.fair,ice:r.ice||{},pen:r.pen&&r.status==='finished'?{id:r.pen.id,min:r.pen.min,teams:r.pen.teams}:null};return v;}
export function phraiAction(source,account,ctx,input,rng=Math.random){
  const r={...freshPhrai(),...structuredClone(source||{})},player=structuredClone(account),{uid,admin,now}=ctx;
  if(!uid||!Number.isFinite(now))fail('ไม่มีบัญชีหรือเวลาเซิร์ฟเวอร์');
  for(const k of ['team','names','menus','want','en','sent','combo','items','off','cd','boost','offer','ice','fz'])r[k] ||= {};r.want={};/* fix127: ไม่มี "เอลฟ์อยากกิน" แบบรวมทีมแล้ว */if(!Array.isArray(r.p))r.p=Array(PH_TEAMS).fill(0);else if(r.p.length!==PH_TEAMS)r.p=Array.from({length:PH_TEAMS},(_,i)=>Math.max(0,Math.floor(Number(r.p[i])||0)));/* fix147: การแข่งที่ค้างอยู่จากตอนมี 10 เสา → เติมเสา 11–12 ต่อท้าย แต้มเดิมอยู่ครบ */if(!Array.isArray(r.log))r.log=[];
  r._now=now;const type=input?.type;if(ctx.name&&r.team[uid])r.names[uid]=String(ctx.name).slice(0,40);
  const meOf=R=>{const c=phCool(R,uid,now);const o=R.offer&&R.offer[uid];return {team:R.team[uid]||0,ready:c.ready,next:c.next,boost:c.boost,boostMax:PH_BOOST_MAX,cooldown:PH_COOLDOWN,sendMax:PH_SEND_MAX,fair:phFair(R,R.team[uid]||0),fz:Math.max(0,Math.floor(Number(R.fz&&R.fz[uid])||0)),fzMax:PH_FZ_MAX,ice:phIced(R,R.team[uid]||0,now)?R.ice[R.team[uid]]:0,offer:c.ready&&R.status==='running'&&o&&o.t===R.team[uid]?[...o.m]:null/* ส่งเฉพาะชื่อเมนู ไม่ส่งคะแนน */};};
  const done=extra=>{delete r._now;return {race:r,player,me:meOf(r),tide:phTide(now),...extra};};
  const addNames=()=>{for(const [id,n]of Object.entries(input.names||{}))if(typeof n==='string')r.names[id]=n.slice(0,40);};
  const t0=r.team[uid];
  if(type==='status')return done();
  if(type==='teams'){
    if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='setup')fail('จัดทีมก่อนเริ่มการแข่งขันเท่านั้น');const roster=input.roster||[];
    if(Number.isInteger(input.team)&&Array.isArray(input.members)){const t=input.team;if(!teamOk(t))fail('ทีมไม่ถูกต้อง');
      for(const id of input.members)if(!roster.includes(id))fail('สมาชิกหรือทีมไม่ถูกต้อง');
      for(const id of Object.keys(r.team))if(r.team[id]===t&&!input.members.includes(id))delete r.team[id];
      for(const id of input.members)r.team[id]=t;}
    else{const team=input.map||{};for(const [id,t]of Object.entries(team))if(!teamOk(t)||(r.team[id]!==t&&!roster.includes(id)))fail('สมาชิกหรือทีมไม่ถูกต้อง');r.team={...team};}
    addNames();return done();}
  if(type==='addMember'){
    if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='running'&&r.status!=='paused')fail('เพิ่มคนระหว่างแข่งได้เมื่อเริ่มรอบแล้วเท่านั้น');const id=input.uid,t=input.team;
    if(typeof id!=='string'||!(input.roster||[]).includes(id))fail('สมาชิกไม่ถูกต้อง');if(!teamOk(t))fail('ทีมไม่ถูกต้อง');if(r.team[id])fail('สมาชิกคนนี้มีทีมแล้ว ย้ายทีมระหว่างแข่งไม่ได้');
    r.team[id]=t;addNames();log(r,'แอดมินเพิ่ม '+nameOf(r,id)+' เข้าทีม '+t);return done();}
  if(type==='menus'){
    if(!admin)fail('เฉพาะแอดมิน');if(r.status==='running'||r.status==='paused')fail('ตั้งเสบียงก่อนเริ่มรอบ');const menus=input.menus;
    if(!Array.isArray(menus)||menus.length<1||menus.length>PH_MENU_MAX||new Set(menus).size!==menus.length||menus.some(k=>!phMenuOk(k)))fail('เลือกเสบียง 1–'+PH_MENU_MAX+' เมนูไม่ซ้ำ');
    const ts=input.all===true?TEAMS:[input.team];if(ts.some(t=>!teamOk(t)))fail('ทีมไม่ถูกต้อง');for(const t of ts)r.menus[t]=[...menus];return done();}
  if(type==='flags'){
    if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='setup')fail('เปิด/ปิดดาวได้ก่อนเริ่มรอบเท่านั้น (รีเซ็ตรอบก่อน)');const off=input.off;
    if(!Array.isArray(off)||off.some(t=>!teamOk(t))||new Set(off).size!==off.length)fail('รายการดาวไม่ถูกต้อง');if(off.length>=PH_TEAMS)fail('ต้องเปิดดาวไว้อย่างน้อย 1 ทีม');
    r.off=Object.fromEntries(off.map(t=>[t,1]));return done();}
  if(type==='fair'){if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='setup')fail('เปิด/ปิดโบนัสชุมชนคนน้อยได้ก่อนเริ่มรอบเท่านั้น (รีเซ็ตรอบก่อน)');r.fair=input.on===true;return done();}
  if(type==='goal'){if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='setup')fail('ตั้งเส้นชัยได้ก่อนเริ่มรอบเท่านั้น (รีเซ็ตรอบก่อน)');const g=Number(input.goal);if(!PH_GOALS.includes(g))fail('เส้นชัยต้องเป็น 100, 200, 300, 400 หรือ 500');r.goal=g;return done();}
  if(type==='pause'){if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='running')fail('สถานะไม่ถูกต้อง');r.status='paused';r.pausedAt=now;log(r,'⏸️ แอดมินพักการแข่งขัน');return done();}
  if(type==='resume'){if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='paused')fail('สถานะไม่ถูกต้อง');const d=Math.max(0,now-(r.pausedAt||now));for(const k of Object.keys(r.cd))if(r.cd[k]>r.pausedAt)r.cd[k]+=d;for(const k of Object.keys(r.ice))if(r.ice[k]>r.pausedAt)r.ice[k]+=d;/* เวลาที่พักไม่นับเป็นเวลารอ */r.status='running';r.pausedAt=null;log(r,'▶️ แข่งต่อ');return done();}
  if(type==='start'){
    if(!admin)fail('เฉพาะแอดมิน');if(r.status!=='setup')fail('รีเซ็ตรอบเดิมก่อนเริ่มรอบใหม่');if(!Object.keys(r.team).length)fail('ต้องจัดทีมก่อน');if(!TEAMS.some(t=>!phOff(r,t)&&phMembers(r,t).length))fail('ดาวที่เปิดอยู่ยังไม่มีสมาชิกเลย จัดทีมหรือเปิดดาวก่อน');
    const f=freshPhrai();f.team={...r.team};f.menus={...r.menus};f.names={...r.names};f.off={...r.off};f.goal=phGoal(r);f.fair=!!r.fair;f.round=now;f.status='running';if(Array.isArray(r.penQ)&&r.penQ.length)f.penQ=r.penQ;f._now=now;log(f,'🏁 เริ่มแข่งเอลฟ์ปีนเสาลูกกวาด');delete f._now;
    return {race:f,player,me:meOf(f),tide:phTide(now)};}
  if(type==='reset'){if(!admin)fail('เฉพาะแอดมิน');const f=freshPhrai();f.team={...r.team};f.names={...r.names};f.menus={...r.menus};f.off={...r.off};f.goal=phGoal(r);f.fair=!!r.fair;f.lastWinner=r.winner||null;if(Array.isArray(r.penQ)&&r.penQ.length)f.penQ=r.penQ;return {race:f,player,me:meOf(f),tide:phTide(now)};}
  if(type==='boost'){/* จ่ายค่าเร่ง → ส่งต่อได้ทันที (คนละ PH_BOOST_MAX ครั้งต่อการแข่งขัน) */
    if(r.status==='paused')fail('⏸️ แอดมินพักการแข่งขันอยู่');if(r.status!=='running')fail(r.status==='finished'?'การแข่งขันจบแล้ว':'ยังไม่เริ่มการแข่งขัน');
    if(!teamOk(t0))fail('คุณยังไม่มีทีม');if(phOff(r,t0))fail('รอบนี้ดาวของทีมคุณปิดอยู่');if(phIced(r,t0,now)){const w=Math.max(1,Math.ceil((r.ice[t0]-now)/1000));fail('🧊 เอลฟ์ทีมคุณถูกแช่แข็งอยู่ รออีก '+Math.floor(w/60)+':'+String(w%60).padStart(2,'0')+' นาที');}const c=phCool(r,uid,now);if(c.ready)fail('ตอนนี้ส่งได้เลย ไม่ต้องเร่ง');if(c.boostLeft<1)fail('เร่งครบ '+PH_BOOST_MAX+' ครั้งของการแข่งขันนี้แล้ว รอเวลานะ');
    const row=PH_BOOSTS.find(b=>b[0]===input.pay);if(!row)fail('เลือกของที่ใช้เร่งไม่ถูกต้อง');const have=phBagGet(player,row[3]);if(have<row[2])fail(row[1]+'ไม่พอ ต้องใช้ '+row[2]+' (มี '+have+')');
    const [a,b]=row[3].split('.');player.bag[a][b]=have-row[2];delete r.cd[uid];r.boost[uid]=c.boost+1;phOffer(r,uid,t0,now,rng);/* เร่งแล้ว = ได้ชุดเมนูลุ้นทันที */log(r,'⚡ '+nameOf(r,uid)+' เร่งเอลฟ์ทีม '+t0);
    return done({boosted:{pay:row[0],n:row[2],name:row[1],left:PH_BOOST_MAX-c.boost-1}});}
  if(type==='offer'){/* ขอชุดเมนูลุ้น (เมื่อถึงเวลาส่ง) */
    if(r.status!=='running'||!teamOk(t0)||phOff(r,t0)||!phCool(r,uid,now).ready)return done();phOffer(r,uid,t0,now,rng);return done();}
  if(type==='freeze'){/* fix147 🧊 ลูกแก้วแช่แข็ง: ตรวจทุกเงื่อนไขก่อน แล้วจึงหักไอเทม 1 ชิ้น */
    if(r.status==='paused')fail('⏸️ แอดมินพักการแข่งขันอยู่');if(r.status!=='running')fail(r.status==='finished'?'การแข่งขันจบแล้ว':'ยังไม่เริ่มการแข่งขัน');
    if(!teamOk(t0))fail('คุณยังไม่มีทีม');if(phOff(r,t0))fail('รอบนี้ดาวของทีมคุณปิดอยู่');const t=input.team;if(!teamOk(t)||t===t0)fail('เลือกทีมคู่แข่งก่อน');if(phOff(r,t)||!phMembers(r,t).length)fail('ทีมนี้ไม่ได้ร่วมแข่งรอบนี้');
    const used=Math.max(0,Math.floor(Number(r.fz[uid])||0));if(used>=PH_FZ_MAX)fail('ใช้ลูกแก้วแช่แข็งครบ '+PH_FZ_MAX+' ครั้งของการแข่งขันนี้แล้ว');
    const [lo,hi]=phFzRange(phGoal(r)),p=Math.max(0,Math.floor(Number(r.p[t-1])||0));if(p>hi)fail('เอลฟ์ทีม '+t+' ปีนเลยเส้น '+hi+' ไปแล้ว ปลอดภัยจากลูกแก้วแช่แข็ง');if(p<lo)fail('เอลฟ์ทีม '+t+' ยังปีนไม่ถึงเส้น '+lo+' ยังแช่แข็งไม่ได้');
    if(phIced(r,t,now))fail('เอลฟ์ทีม '+t+' ถูกแช่แข็งอยู่แล้ว รอให้ละลายก่อน');const have=phBagGet(player,PH_FZ_ITEM);if(have<1)fail('ไม่มีลูกแก้วแช่แข็ง (คราฟได้ที่ตลาดในสวน)');
    player.bag.item.phfreeze=have-1;r.fz[uid]=used+1;r.ice[t]=now+PH_FZ_MS;for(const u of phMembers(r,t))r.cd[u]=Math.max(now,Number(r.cd[u])||0)+PH_FZ_MS;/* กำลังรอ 5 นาที → กลายเป็น 8 นาที */
    const cut=Math.min(PH_FZ_CUT,p);r.p[t-1]=p-cut;log(r,'🧊 ทีม '+t0+' แช่แข็งเอลฟ์ทีม '+t+' · ส่งไม่ได้ 3 นาที · แต้ม −'+cut);
    return done({frozen:{team:t,until:r.ice[t],cut,p:r.p[t-1],left:PH_FZ_MAX-used-1,have:have-1}});}
  if(type!=='supply')fail('คำสั่งไม่ถูกต้อง');
  if(r.status==='paused')fail('⏸️ แอดมินพักการแข่งขันอยู่');if(r.status!=='running')fail(r.status==='finished'?'การแข่งขันจบแล้ว':'ยังไม่เริ่มการแข่งขัน');
  if(!teamOk(t0))fail('คุณยังไม่มีทีม รอยัยหนูจัดทีมให้ก่อนนะ');if(phOff(r,t0))fail('รอบนี้ดาวของทีมคุณปิดอยู่ ดูการแข่งได้นะ');if(phIced(r,t0,now)){const w=Math.max(1,Math.ceil((r.ice[t0]-now)/1000));fail('🧊 เอลฟ์ทีมคุณถูกแช่แข็งอยู่ รออีก '+Math.floor(w/60)+':'+String(w%60).padStart(2,'0')+' นาที');}
  const cool=phCool(r,uid,now);if(!cool.ready){const w=Math.max(1,Math.ceil((cool.next-now)/1000));fail('รออีก '+Math.floor(w/60)+':'+String(w%60).padStart(2,'0')+' นาที ถึงจะส่งได้อีก (หรือจ่ายค่าเร่ง)');}
  const qty=Number(input.n??1);if(!Number.isInteger(qty)||qty<1||qty>PH_SEND_MAX)fail('ส่งได้ครั้งละ 1–'+PH_SEND_MAX+' ชิ้น');
  const alp=input.group==='alpaca',k=String(input.food);let menuKey,have,take;
  if(alp){if(!BOAT_ALPACA[k])fail('ของแปรรูปนี้ส่งเป็นเสบียงไม่ได้');menuKey='alp-'+k;have=Number(player.sub?.alpaca?.bag?.[k])||0;take=()=>{player.sub.alpaca.bag[k]=have-qty;};}
  else{const group=SEND_GROUP(input.group),menu=CATALOG.find(c=>c.p===group+'.'+k);menuKey=menu?.k||null;if(!menuKey||!PH_FOOD_KEYS.has(menuKey))fail('อาหารนี้ส่งเป็นเสบียงไม่ได้');
    have=Number(player.bag?.[group]?.[k])||0;take=()=>{player.bag[group] ||= {};player.bag[group][k]=have-qty;};}
  const menus=r.menus[t0]||[];if(menus.length&&!menus.includes(menuKey))fail('อาหารนี้ไม่อยู่ในเสบียงของทีม');
  const ofr=menus.length?phOffer(r,uid,t0,now,rng,true):null,oi=ofr?ofr.m.indexOf(menuKey):-1;
  if(ofr&&oi<0)fail('เมนูนี้ไม่อยู่ใน 3 เมนูที่เอลฟ์ให้เลือกรอบนี้');const pts=ofr?ofr.v[oi]:1;
  if(!Number.isSafeInteger(have)||have<qty)fail((alp?'ของแปรรูปไม่พอ':'อาหารไม่พอ')+' (มี '+(Number.isSafeInteger(have)?have:0)+' จะส่ง '+qty+')');
  take();let gain=0;for(let i=0;i<qty;i++)gain=R2(gain+PH_FOOD_MERIT[0]+rng()*(PH_FOOD_MERIT[1]-PH_FOOD_MERIT[0]));
  let c=r.combo[uid];if(!c||c.t!==t0)c=r.combo[uid]={t:t0,got:[]};let combo=0;
  if(menus.length&&!c.got.includes(menuKey)){c.got.push(menuKey);if(menus.every(m=>c.got.includes(m))){combo=PH_COMBO;c.got=[];c.n=(c.n||0)+1;log(r,'🍱 '+nameOf(r,uid)+' ส่งเสบียงครบทุกเมนู รับคอมโบ +'+PH_COMBO.toLocaleString('en-US')+' กุศล');}}
  player.merit=(Number(player.merit)||0)+gain+combo;
  r.cd[uid]=now+(ofr?(PH_COOL_PTS[pts]||PH_COOLDOWN):PH_COOLDOWN);r.sent[uid]=(r.sent[uid]||0)+qty;r.items[menuKey]=(r.items[menuKey]||0)+qty;
  const reveal=ofr?ofr.m.map((k,i)=>({k,v:ofr.v[i]})):null;delete r.offer[uid];const tide=phTide(now),fair=phFair(r,t0),step=Math.max(1,Math.round((tide.on?PH_TIDE_GAIN:1)*qty*pts*fair)),before=r.p[t0-1],after=Math.min(phGoal(r),before+step);r.p[t0-1]=after;
  log(r,nameOf(r,uid)+' ส่ง '+qty+' ถาด (เมนู '+pts+' คะแนน) ให้เอลฟ์ทีม '+t0+' ปีน +'+step+(tide.on?' ❄️ ×2':'')+(fair>1?' 🤝 ×'+fair:''));
  let lineUp=false;if(Math.floor(after/PH_STEP)>Math.floor(before/PH_STEP)&&after<phGoal(r)){lineUp=true;log(r,'⬆️ เอลฟ์ทีม '+t0+' ปีนถึงเส้น '+Math.floor(after/PH_STEP)*PH_STEP);}
  if(after>=phGoal(r)){r.status='finished';r.winner=t0;log(r,'🏁 เอลฟ์ทีม '+t0+' คว้าดาวที่ '+phGoal(r)+' ชนะ!');
    /* fix147 🎅 ลงโทษทีมที่ปีนไม่ถึง 15% */{const min=phPenMin(phGoal(r)),bad=TEAMS.filter(t=>t!==t0&&!phOff(r,t)&&phMembers(r,t).length&&(Number(r.p[t-1])||0)<min);r.pen={id:String(r.round||now),min,teams:bad};
     if(bad.length){const u=bad.flatMap(t=>phMembers(r,t)).filter(x=>x!==uid);if(u.length){if(!Array.isArray(r.penQ))r.penQ=[];r.penQ.push({id:r.pen.id,min,u});}log(r,'🎅 ซานต้าลงโทษทีมที่ปีนไม่ถึง '+min+': ทีม '+bad.join(', ')+' · หักกุศล '+PH_PEN_MERIT+' ต่อคน');}}}
  return done({supply:{gain,combo,step,qty,pts,fair,reveal,pick:menuKey,wait:ofr?(PH_COOL_PTS[pts]||PH_COOLDOWN):PH_COOLDOWN,tide:tide.on,p:after,lineUp,line:Math.floor(after/PH_STEP)*PH_STEP,win:after>=phGoal(r),want:r.want[t0]||null}});
}

/* fix114 */
/* fix147 */
