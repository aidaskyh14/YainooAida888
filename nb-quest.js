/* fix14 เนเบอร์ฮูด: นับความคืบหน้าเควสต์จากผลของรายการบนเซิร์ฟเวอร์ (ฟังก์ชันล้วน)
   นับเฉพาะสิ่งที่เซิร์ฟเวอร์เป็นคนตัดสินผล ไม่เชื่อตัวเลขจากหน้าเว็บ */
/* fix15: เควสต์สุ่มวันละ 10 ข้อ แยกแต่ละบ้าน · เป้าเป็นยอดรวมทั้งบ้าน
   S4 ข้อ 112: ออกแบบชุดภารกิจใหม่ — ตัดวิจัยซาฟารี/ยาพิษ · เพิ่ม ธนาคาร/กระทงรางวัล/เยี่ยมบ้าน · มี 2 ระดับ: กลาง (50,000) · ยาก (100,000 · เป้าสูงกว่า) · ข้อพิเศษ 150,000–300,000
   ความคืบหน้าเป็น % ต่อข้อ · ตะกร้าท้ายวันหักตามจำนวนข้อที่ไม่เสร็จ: ครบ 10 ไม่หัก (+โบนัส 500,000) · 7–9 ข้อ หัก 20% · 4–6 ข้อ หัก 50% · ต่ำกว่า 4 ข้อ ไม่ได้ตะกร้า */
import {ALPACA_MB} from './alpaca-menu.js?h=72e4981d';
export const NB_QUESTS=[
 // ปกติ: [key, ชื่อ, เป้ารวมทั้งบ้าน, หน่วย, ไอคอน, รางวัล(ไม่ใส่=50,000 กลาง · 100,000=ยาก)]
 ['harvest','เก็บผักในแปลง',1400,'แปลง','img:nb-q-harvest',100000],
 ['pumpkin','เก็บแปลงฟักทอง',600,'แปลง','img:nb-q-pumpkin'],
 ['tree','เก็บผลไม้จากต้น',200,'ครั้ง','🍑'],
 ['cook','ทำอาหาร',60,'จาน','img:nb-q-cook'],
 ['fish','ตกปลา',50,'ตัว','img:nb-q-fish'],
 ['mgmerit','ได้กุศลจากมินิเกม',750000,'กุศล','img:nb-q-minigame',100000],
 ['delivery','ส่งของกับน้องน้ำผึ้ง',50,'ครั้ง','img:nb-q-delivery'],
 ['box','เปิดกล่องสุ่ม',1000,'กล่อง','img:nb-q-box',100000],
 ['prank','แกล้งสวนเพื่อน',20,'ครั้ง','🎭'],
 ['sell','ขายของในร้านของเพื่อน',100,'ครั้ง','🏪',100000],
 ['shear','ตัดขนอัลปาก้า',100,'ตัว','🦙'],
 ['flower','เก็บดอกไม้',200,'แปลง','🌸'],
 ['atm','ใช้บริการธนาคาร (โอน/แลก)',30,'ครั้ง','🏦'],
 ['krathong','เก็บของรางวัลในฟาร์ม',60,'ชิ้น','🎁'],
 ['visit','ไปเยี่ยมบ้านเพื่อน',40,'ครั้ง','👋'],
 /* S4 5 พ.ย. (ยัยหนูขอเพิ่ม): ผ้าอ้อมลิง · ปลูกกล้วย · ได้ของแต่ง (จากกล่องสุ่ม/จดหมายยัยหนู) */
 ['mkdiaper','เก็บผ้าอ้อมลิง',60,'ชิ้น','🐒'],
 ['banana','ปลูกกล้วย',300,'แปลง','🍌'],
 ['decor','ได้รับของประดับตกแต่ง',10,'ชิ้น','🎨',100000],
 /* fix19 ภารกิจพิเศษ ขึ้นทุกวันทุกบ้าน · ข้อละ 150,000 (ต่อคน) · [.., รางวัล, ทุกวัน] */
 ['demon','ป่วนด้วยไอเทมจอมแสบ',40,'แต้ม','🎭',150000,true],
 ['mkcode','นักเปิดกล่องมหากุศล',80,'กล่อง','📦',150000,true],/* S4 ข้อ 21: ไม่มีทายรหัสแล้ว → นับกล่องมหากุศลที่เปิด (เปิดด่วน) */
 /* fix21 ภารกิจพิเศษ: แปรรูปโรงงานอัลปาก้า (เมนูเดิม 1 · เมนูลอยกระทง 3 ต่อชิ้น · ชิ้นพิเศษก็นับ) */
 ['alpaca','นักแปรรูปตัวยง',300,'แต้ม','🏭',300000,true]
];
export const NB_FIXED=NB_QUESTS.filter(q=>q[6]).map(q=>q[0]);
export const nbReward=k=>NB_QUESTS.find(q=>q[0]===k)?.[5]||50000;
export const NB_DAILY=10;
/* เควสต์ของวัน: สุ่มแบบกำหนดผลได้จากรหัสบ้าน + วัน (ทุกเครื่องเห็นชุดเดียวกัน แต่ละบ้านไม่เหมือนกัน) */
export function nbPicks(nbId,day){
 let h=2166136261>>>0;for(const ch of String(nbId)+'|'+String(day)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0;}
 const rnd=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 /* fix19: ข้อพิเศษขึ้นทุกวัน + สุ่มข้อปกติจนครบ 10 (ลำดับสุ่มของข้อปกติเหมือนเดิม) */
 const keys=NB_QUESTS.filter(q=>!q[6]).map(q=>q[0]);for(let i=keys.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[keys[i],keys[j]]=[keys[j],keys[i]];}
 const pick=new Set([...NB_FIXED,...keys.filter(k=>k!=='mgmerit')/* S5: ไม่มีมินิเกมแล้ว · ลำดับสุ่มเดิม บ้านที่ไม่ได้ข้อนี้ไม่เปลี่ยน */.slice(0,NB_DAILY-NB_FIXED.length)]);return NB_QUESTS.map(q=>q[0]).filter(k=>pick.has(k));
}
export const NB_KEYS=NB_QUESTS.map(q=>q[0]);
const at=(g,p)=>{const v=p.split('.').reduce((o,k)=>o?.[k],g);return Number.isFinite(Number(v))?Number(v):0;};
const sum=o=>Object.values(o||{}).reduce((a,n)=>a+(Number.isFinite(Number(n))?Number(n):0),0);
const BOX_PATHS=['bag.item.boxdog','sub.alpaca.bag.box'];
export function questDeltas(system,before,after,input={},response={}){
 const q={},add=(k,n)=>{if(n>0)q[k]=(q[k]||0)+n;};
 const type=input?.type;
 if(system==='farm'&&type==='harvest'){
  /* fix19: ใช้รายการแปลงที่เก็บจริงจากเซิร์ฟเวอร์ (แปลงที่สุกระหว่างรายการก็นับ) */
  if(Array.isArray(response?.harvested))for(const p of response.harvested){add('harvest',1);if(p?.c==='pumpkin')add('pumpkin',1);}
  else for(const [f,rows]of Object.entries(before?.farms||{}))(rows||[]).forEach((p,i)=>{if(p?.ph==='ready'&&!after?.farms?.[f]?.[i]){add('harvest',1);if(p.c==='pumpkin')add('pumpkin',1);}});
 }
 if(system==='farm'&&type==='fruit-harvest'){
  const b=before?.fruit?.plots||[],a=after?.fruit?.plots||[];a.forEach((t,i)=>{if(t&&b[i]&&(t.last||0)>(b[i].last||0))add('tree',1);});
 }
 if(system==='craft'){add('cook',Math.max(0,sum(after?.bag?.food)+sum(after?.bag?.gfood)-sum(before?.bag?.food)-sum(before?.bag?.gfood)));}
 if(system==='fishing'){const n=g=>Object.values(g?.sub?.fishing?.cat||{}).reduce((s,c)=>s+(Number(c?.n)||0),0);add('fish',Math.max(0,n(after)-n(before)));}
 // กุศลที่ได้จากมินิเกม (นับเฉพาะยอดที่ได้ ยอดที่เสียไม่นับ)
 // fix15d: มินิเกมเดี่ยว (ยิงนก ตุ่น แม่มด ฯลฯ) จ่ายกุศลที่ชนะเป็นซองจดหมาย จึงนับจากรางวัลในผลของรายการนั้นด้วย
 if(system==='minigames'){const won=(response?.rewards||[]).reduce((s,x)=>s+Math.max(0,Number(x?.merit)||0),0);add('mgmerit',won+Math.max(0,(Number(after?.merit)||0)-(Number(before?.merit)||0)));}
 else if(system==='funrun'||system==='kang')add('mgmerit',Math.max(0,(Number(after?.merit)||0)-(Number(before?.merit)||0)));
 if(system==='outings'&&type==='deliver'&&!before?.honey?.delivered&&after?.honey?.delivered)add('delivery',1);
 if(system==='boxes'||system==='birdbox'){
  const total=g=>sum(g?.bag?.box)+sum(g?.bag?.birdbox)+BOX_PATHS.reduce((s,p)=>s+at(g,p),0);add('box',Math.max(0,total(before)-total(after)));
 }
 if(system==='friends'&&type==='prank')add('prank',1);
 /* S4 ข้อ 112: ธนาคาร · กระทงรางวัล · เยี่ยมบ้าน (นับจากผลที่เซิร์ฟเวอร์ตัดสิน) */
 if(system==='atm'&&(type==='transfer'||type==='fx')&&response?.receipt)add('atm',1);
 if(system==='drops'&&type==='krathong'&&response?.krathong)add('krathong',1);
 if(system==='friends'&&type==='visit'&&(input?.farm??1)===1)add('visit',1);
 // ตัดขนอัลปาก้า / เก็บดอกไม้ เกิดในหน้าเกม แจ้งผ่านเนเบอร์ฮูด (จำกัดต่อครั้ง)
 if(system==='nb'&&type==='report'&&['shear','flower'].includes(input?.kind)&&Number.isInteger(input?.n))add(input.kind,Math.min(50,Math.max(0,input.n)));
 if(system==='farmshop'&&type==='clear')add('sell',1);
 if(system==='farm'&&type==='plant'&&input?.crop==='banana')add('banana',Math.max(0,Number(response?.count)||0));
 if((system==='boxes'||system==='birdbox')&&Array.isArray(response?.items))add('decor',response.items.filter(i=>/^decor-/.test(String(i?.key||''))).reduce((a,i)=>a+(Number(i.quantity)||0),0));
 if(system==='nb'&&type==='report'&&['mkdiaper','decor'].includes(input?.kind)&&Number.isInteger(input?.n))add(input.kind,Math.min(50,Math.max(0,input.n)));
 /* fix19 ภารกิจพิเศษ: ยาพิษจากหีบแม่มด (เล็ก1 กลาง2 ใหญ่4 ปีศาจแดง10) · ไอเทมปีศาจที่ส่งสำเร็จ (1/2/3/4 · ส่งต่อหัวใจ 4) · เดารหัสมหากุศลถูก (ครั้งที่ 1/2/3 = 3/2/1) */
 if(system==='demon'&&type==='send'&&response?.sent?.kind)add('demon',{music:1,hour:2,coffin:3,heart:4}[response.sent.kind]||0);
 if(system==='demon'&&type==='pass'&&response?.pass)add('demon',4);
 if(system==='alpaca'&&type==='claim'&&response?.claim){const c=response.claim,pt=k=>ALPACA_MB[k]?.hw?3:1;let n=0;for(const [k,v] of Object.entries(c.got||{}))n+=pt(k)*(Number(v)||0);for(const x of c.ghosts||[])n+=pt(x?.g);add('alpaca',n);}
 if(system==='mahakusal'&&type==='fast'&&response?.fast?.n>0)add('mkcode',Math.min(5000,response.fast.n));/* S4 ข้อ 21 */
 return Object.keys(q).length?q:null;
}
/* วันของเนเบอร์ฮูด = วันตามเวลาไทย (เที่ยงคืนไทยรีเซ็ต) */
export const nbDay=now=>new Date(now+7*3600000).toISOString().slice(0,10);
