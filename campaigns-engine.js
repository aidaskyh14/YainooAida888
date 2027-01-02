export const CAMPAIGNS=[
 {id:'fish',ic:'🎣',bg:'#DDF1FB',n:'ศึกสาวเบ็ดในตำนาน',d:'ตกปลาตำนาน 8 ตัวในบ่อ VIP นับทุกตัว ไม่จำกัด',th:[260,680,1280,2000,2900,3800,4800,6000,7200,8500]},
 {id:'pet',ic:'🛡️',bg:'#E7F7EF',n:'ผู้พิทักษ์ Pet Care',d:'นับกุศลจากสัตว์ทุกระบบ + โรงงานแปรรูป + ของดรอปพิเศษ',th:[42000,102000,210000,380000,600000,850000,1190000,1620000,2100000,2700000]},
 {id:'box',ic:'🎰',bg:'#FFF3C9',n:'ยี่สุ่มมาแล้วววววว',d:'เปิดกล่องสุ่ม • กุศลนับครึ่ง • ไอเท็ม +50 • สัตว์ +100 • เกลือ −5 • 100 กล่องแรกของวัน ×5',th:[170000,420000,850000,1700000,3000000,4200000,6000000,8500000,11900000,17000000]},
 {id:'honey',ic:'🐷',bg:'#FFE9D6',n:'น้ำผึ้งนายแน่มาก',d:'นับเฉพาะกุศลที่ได้จากน้องน้ำผึ้ง • มีช่วงอารมณ์ดี ×2 และช่วงง่วง ×0.5',th:[17000,42000,85000,153000,260000,380000,550000,760000,1020000,1360000]},
 {id:'cook',ic:'👩‍🍳',bg:'#FFE3EC',n:'เสน่ห์ปลายจวัก',d:'คราฟอาหารบ้าน/สวน หมักไวน์ เก็บดอกไม้ เก็บของเม่น • มีช่วงเวลาพิเศษ + เมนูเด่นรายวัน ×3',th:[4200,10200,21000,34000,51000,72000,98000,128000,170000,220000]},
 {id:'pump',ic:'🍇',bg:'#EFE4FF',n:'องุ่น 12 ลูกต้อนรับวันเด็ก',d:'ทุก 6 แปลงองุ่นที่เก็บ = ของวันเด็ก 1 ชิ้น • นับเป็นแปลง • คืนไฟคริสต์มาส 18:00–22:00 ได้ของหายากง่ายสุด',th:[850,2100,4200,6800,10200,14400,19600,26000,32000,42000]},
 {id:'proc',ic:'🏭',bg:'#E4ECFF',n:'โรงงานนี้หนูคุม',d:'รับของจากโรงงานแปรรูปอัลปาก้า • ของ 1 ชิ้น = กุศลของเมนูนั้น ÷ 100 แต้ม • ผีสิงไม่นับ',th:[300,800,1600,2700,4000,5600,7500,9800,12500,16000]},
 /* s6deer: ตัดแคมเปญครัวกวาง */
 {id:'mkd',ic:'🐒',bg:'#FFF0C2',n:'แม่ลิงขยันเก็บ',d:'เก็บผ้าอ้อมลิงที่หล่นบนพื้นซาฟารี • ขาว 1 • กล้วย 3 • ดาว 8 • ทอง 25 แต้ม • ผ้าอ้อมจากไอเท็มเร่ง นับครึ่ง',th:[30,80,160,280,430,620,850,1120,1450,1850]}];
export const FISH_EVENTS=[['g','🌊 น้ำขึ้นสูง','ปลาตำนานออกง่าย ×2',{legend:2}],['g','🌈 รุ้งกินน้ำ','ยูนิคอร์น/แกะทอง ×3',{uni:3}],['g','✨ จันทร์เต็มดวง','แกะทอง ×5',{gold:5}],['g','🦈 ฉลามว่ายเข้าบ่อ','ฉลาม 4 ตัว ×2',{shark:2}],['g','🍀 ลมเย็นนำโชค','คะแนน ×1.5',{pts:1.5}],['g','🎣 ปลากินเหยื่อดี','ได้ 2 ตัวต่อตา',{two:1}],
 ['b','🏜️ น้ำลด','ปลาตำนาน ×0.5',{legend:.5}],['b','🌫️ หมอกลง','ปลาหายาก ×0.5',{rare:.5}],['b','🌧️ พายุเข้า','รอนานขึ้น 2 เท่า',{slow:1}],['b','🐊 จระเข้ป่วน','คะแนนฉลาม ×0.5',{sharkpts:.5}],['b','🪣 บ่อขุ่น','คะแนน ×0.7',{pts:.7}],['b','🐙 หมึกยักษ์ขโมยเหยื่อ','30% ตกได้ปลาว่าง',{miss:.3}]];
export const HALLOWEEN=[['candy','อมยิ้มสายรุ้ง',1,30,20],['bat','กังหันลมวิเศษ',1,25,18],['candle','ลูกโป่งดาว',2,18,16],['web','เป้ผจญภัย',3,12,15],['hat','เหรียญรางวัลเด็กดี',5,6,10],['broom','จรวดทอง',5,6,10],['pumpkin','กล่องของเล่น',10,2.5,8],['cauldron','เข็มทิศทอง',20,.5,3]];

/* S5 🍇 แคมเปญ pump: พืชที่นับ + กี่แปลงได้ของ 1 ชิ้น (ใช้ทั้งเซิร์ฟเวอร์และหน้าเกม) */export const PUMP_CROP='grape',PUMP_N=6;
export const CAMPAIGN_REWARDS=[.05,.1,.2,.35,.5,.75,1,1.5,2.5,5];
/* s7camp 🎁 รางวัลนอกจากกุศล (ยัยหนูสั่ง): ขั้น 1–3 กุศลอย่างเดียว · ขั้น 4–8 จิ๊กซอว์สุ่มสี [จำนวนสี, สีละกี่ชิ้น] · ขั้น 9–10 ยกเซตครบ 12 สี · แคมเปญกลุ่มเนื้อเป็ด/กลุ่มขนเป็ดฟ้า ได้เพิ่มในขั้นสูง */
export const CAMPAIGN_JIG=[null,null,null,[2,10],[2,15],[3,15],[3,20],[3,30],[12,10],[12,25]];
export const CAMPAIGN_DUCK={meat:{ids:['fish','cook','proc','honey'],q:[0,0,0,0,0,5,0,10,0,20]},feather:{ids:['pet','box','pump','mkd'],q:[0,0,0,0,0,0,10,0,20,40]}};
export function campaignItems(id,step){const D=CAMPAIGN_DUCK;return {jig:CAMPAIGN_JIG[step]||null,meat:D.meat.ids.includes(id)?D.meat.q[step]||0:0,feather:D.feather.ids.includes(id)?D.feather.q[step]||0:0};}
/* fix114: กุศลลดลงแล้ว → แต้มแคมเปญที่คิดจากกุศลคูณกลับให้เท่าเดิม (เกณฑ์แคมเปญไม่ต้องแก้) */export const CAMP_K={pet:2000,honey:20000,proc:50000,box:10000};
export const bkkHour=now=>+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',hour12:false}).format(new Date(now));
export const dayKey=now=>new Date(now+7*3600e3).toISOString().slice(0,10);
export function recordCampaign(game,config,id,points,now,extra={}){
 const c=config?.[id];if(!c||!c.start||now<c.start||now>=c.end)return null;
 game.sub ||= {};const all=game.sub.campaigns ||= {},x=all[id]?.round===c.round?all[id]:(all[id]={round:c.round,score:0,claimed:[],box:{day:'',n:0},pumpPlots:0,items:{}});
 const integer=v=>{const n=typeof v==='string'&&/^\d+$/.test(v)?Number(v):v;return Number.isSafeInteger(n)&&n>=0?n:null;};
 x.items=x.items&&typeof x.items==='object'&&!Array.isArray(x.items)?x.items:{};for(const[k,v]of Object.entries(x.items))x.items[k]=integer(v)??0;
 const earned=HALLOWEEN.reduce((n,v)=>n+(x.items[v[0]]||0),0);
 x.pumpPlots=integer(x.pumpPlots)??(id==='pump'?earned*10:0);x.claimed=Array.isArray(x.claimed)?x.claimed:[];x.box ||= {day:'',n:0};
 const score=typeof x.score==='string'&&/^\d+(\.\d+)?$/.test(x.score)?Number(x.score):x.score;
 x.score=Number.isFinite(score)&&score>=0?score:(id==='pump'?HALLOWEEN.reduce((n,v)=>n+(x.items[v[0]]||0)*v[2],0):0);
 x.score=Math.max(0,Math.round((x.score+points)*10)/10);Object.assign(x,extra);return x;
}
export function campaignControl(config,input,ctx){
 const out=structuredClone(config||{}),c=CAMPAIGNS.find(c=>c.id===input.campaign);if(!c)throw new Error('ไม่พบแคมเปญ');if(!ctx.admin)throw new Error('เฉพาะแอดมิน');
 if(input.type==='start'){const prior=out[c.id];if(prior?.end>ctx.now)throw new Error('แคมเปญนี้กำลังแข่งขัน');out[c.id]={round:(prior?.round||0)+1,start:ctx.now,end:ctx.now+8*864e5,ev:null,evHour:-1};}
 else if(input.type==='stop'){if(!out[c.id]?.start)throw new Error('ยังไม่เริ่ม');out[c.id].end=ctx.now;}
 else if(input.type==='news'){if(c.id!=='fish'||!out.fish?.start||out.fish.end<=ctx.now)throw new Error('การแข่งขันตกปลายังไม่เปิด');const hour=Math.floor(ctx.now/3600e3);if(out.fish.evHour===hour)throw new Error('แจ้งข่าวได้ชั่วโมงละครั้ง');if(!Number.isInteger(input.event)||!FISH_EVENTS[input.event])throw new Error('ข่าวไม่ถูกต้อง');out.fish.ev=input.event;out.fish.evHour=hour;}
 else throw new Error('รายการไม่ถูกต้อง');return out;
}
export function claimCampaign(game,config,input,out/* s7camp: รับรายการของที่ได้กลับไป */,rng=Math.random){
 const c=CAMPAIGNS.find(c=>c.id===input.campaign),current=config?.[input.campaign],x=game.sub?.campaigns?.[input.campaign],step=input.step;
 if(!c||!current||x?.round!==current.round||!Number.isInteger(step)||step<0||step>=10||x.score<c.th[step])throw new Error('คะแนนยังไม่ถึงขั้นนี้');if(x.claimed.includes(step))throw new Error('รับรางวัลแล้ว');x.claimed.push(step);const rw=(c.rw||CAMPAIGN_REWARDS)[step];game.merit=(game.merit||0)+rw;/* s7camp 🎁 ของเข้ากระเป๋าทันที (สีจิ๊กซอว์สุ่มตอนกดรับ ไม่ซ้ำสีในครั้งเดียว) */{const it=campaignItems(c.id,step),got={},give=(k,q)=>{if(!(q>0))return;game.bag ||= {};const b=game.bag.item ||= {};b[k]=(Math.floor(Number(b[k]))||0)+q;got['item.'+k]=q;};if(it.jig){const cs=[];if(it.jig[0]>=12)for(let i=0;i<12;i++)cs.push(i);else while(cs.length<it.jig[0]){const k=Math.min(11,Math.floor(rng()*12));if(!cs.includes(k))cs.push(k);}for(const k of cs)give('jig'+k,it.jig[1]);}give('duckmeat',it.meat);give('dqfeather',it.feather);if(out)out.items=got;}return rw;
}

export function seeded(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%10000)/10000;};}
export function featuredMenus(now){const rng=seeded('cook'+dayKey(now)),list=Array.from({length:12},(_,i)=>i);for(let i=11;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return [...list.slice(0,3),12+Math.floor(rng()*8)];} // fix16: +1 เมนูมีคลาสเด่นประจำวัน (3 เมนูเดิมไม่เปลี่ยน)
export function honeyMultiplier(now){const rng=seeded('honey'+dayKey(now)),a=Math.floor(rng()*22);let b=Math.floor(rng()*22);if(Math.abs(a-b)<3)b=(a+8)%22;const h=bkkHour(now);return h>=a&&h<a+2?2:h>=b&&h<b+2?.5:1;}
/* Leaderboard rows from every player's campaign progress (rows: [{uid,name,data}] where data = sub.campaigns).
   Keeps the top `keep` per campaign so the board document stays small however many players exist. */
export function buildBoards(rows,settings,keep=300){
 const boards={},totals={};
 for(const c of Object.keys(settings||{})){
  const round=settings[c]?.round;
  if(!settings[c]?.round)continue;const list=(rows||[]).flatMap(r=>{if(!r?.uid)return [];const x=r?.data?.[c];return [{uid:r.uid,name:r.name||'ผู้เล่น',score:x&&x.round===round?Number(x.score)||0:0}];}).sort((a,b)=>b.score-a.score||String(a.uid).localeCompare(String(b.uid)));
  totals[c]=list.length;boards[c]=list.slice(0,keep);
 }
 return {boards,totals};
}

/* fix114 */

/* fix122 *//* 🦌 แต้มแคมเปญครัวกวาง: จานที่ทำสำเร็จ × จำนวนเนื้อกวางของเมนู */export function deerCampaignPoints(got,menu){let p=0;for(const[k,q]of Object.entries(got||{})){const m=menu.find(v=>v.id===k);if(m&&m.deer)p+=(m.need.venison||0)*q;}return p;}
