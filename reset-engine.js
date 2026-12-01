/* S4 ข้อ 157/162/162b 🧹 เริ่มศูนย์ซีซั่น — กติกาล้วน (ใช้ทั้งเซิร์ฟเวอร์และหน้าแอดมิน)
   · เก็บ "กระเป๋า" ทุกชิ้นตามจำนวนเดิม: game.bag ทั้งก้อน + กระเป๋าของระบบ (barn.stock · birds.vault/food · dog.bag · alpaca.bag)
   · ล้างอย่างอื่นทั้งหมด: กุศล 0 · เลเวล 1 · น้ำมัน 100 · แปลงว่าง 4 ฟาร์ม · บ้าน/หลังบ้าน/แมว/น้องน้ำผึ้ง/สัตว์ที่วาง/ตัวจับเวลา/ประวัติ
     · _ls (เลย์เอาต์ 3D ทุกโซน · ธง migration · สมุดปลา · พอร์ตหุ้น ฯลฯ) · pend (ของค้างรับ)
   · ข้อยกเว้นที่เธอสั่ง: ลบบัตร ATM ซีซั่น 3 (item.atmcard) · เก็บรูปโปรไฟล์ (av) ไว้ */
export const RESET_KEEP_SUB={barn:['stock'],birds:['vault','food'],dog:['bag'],alpaca:['bag']};
export const RESET_DROP_BAG=['item.atmcard'];
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const clone=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
function prune(o){/* ตัดช่องศูนย์/ว่าง */if(!plain(o))return o;for(const k of Object.keys(o)){const v=o[k];if(plain(v)){prune(v);if(!Object.keys(v).length)delete o[k];}else if(typeof v==='number'&&!(v>0))delete o[k];}return o;}
export function resetGame(game){
 const g=game||{};const bag=clone(g.bag)||{};
 for(const p of RESET_DROP_BAG){const [a,b]=p.split('.');if(plain(bag[a]))delete bag[a][b];}
 prune(bag);
 const sub={};for(const [k,fields] of Object.entries(RESET_KEEP_SUB)){const src=g.sub&&g.sub[k];if(!plain(src))continue;for(const f of fields)if(f in src){(sub[k] ||= {})[f]=clone(src[f]);}}
 const out={merit:0,lv:1,fuel:100,unl:{},bag,farms:{1:Array(12).fill(null),2:Array(12).fill(null),3:Array(12).fill(null),4:Array(12).fill(null)},sub};
 if(typeof g.av==='string'&&g.av.length<20000)out.av=g.av;
 return out;}
/* สรุปของในกระเป๋าเป็นแผนที่ path→จำนวน (ไว้เทียบก่อน/หลัง ต้องตรงทุกชิ้น) */
export function bagSummary(game){const out={};const walk=(o,pre)=>{if(!plain(o))return;for(const [k,v] of Object.entries(o)){if(plain(v))walk(v,pre+k+'.');else if(typeof v==='number'&&v>0)out[pre+k]=v;else if(v!==undefined&&v!==null&&typeof v!=='number')out[pre+k]=JSON.stringify(v);}};
 walk(game&&game.bag,'bag.');
 for(const [k,fields] of Object.entries(RESET_KEEP_SUB)){const src=game&&game.sub&&game.sub[k];if(!plain(src))continue;for(const f of fields)if(f in src){const v=src[f];if(plain(v))walk(v,'sub.'+k+'.'+f+'.');else out['sub.'+k+'.'+f]=typeof v==='number'?v:JSON.stringify(v);}}
 return out;}
export function bagDiff(before,after){const d=[];const keys=new Set([...Object.keys(before),...Object.keys(after)]);for(const k of keys){if(RESET_DROP_BAG.some(p=>k==='bag.'+p))continue;if(before[k]!==after[k])d.push([k,before[k]??0,after[k]??0]);}return d;}

/* s5reset 🧹 ซีซัน 5: รีเซ็ต "แต้มกุศล" อย่างเดียว — ทุกอย่างในเซฟคงเดิมทุกตัวอักษร ยกเว้น 2 อย่าง: กุศล = 0 · ลบกระทงโลมา 4 แบบออกจากกระเป๋า */
export const RESET5_DROP_BAG=['item.dol1','item.dol2','item.dol3','item.dol4'];
/* สัตว์ที่ "วางในคอกแล้ว" หายครั้งเดียวตอนรีเซ็ต (หมา แมว แฮมสเตอร์ อัลปาก้า นกกระจอกเทศ/โดโด้ ลิงซาฟารี) · สัตว์ในกระเป๋า ของตกแต่ง ซิปไลน์ โรงเรือนสัตว์ ไม่แตะ · คืนจำนวนตัวที่เอาออก */
export function clearPens5(g){let n=0;const arr=x=>Array.isArray(x)?x.length:0;
 if(plain(g.cat)){n+=arr(g.cat.list);if('list' in g.cat)g.cat.list=[];if('drops' in g.cat)g.cat.drops=[];if('care' in g.cat)g.cat.care={};}
 if(plain(g.ham)){n+=arr(g.ham.list);if('list' in g.ham)g.ham.list=[];if('drop' in g.ham)g.ham.drop=0;}
 const sd=plain(g.sub)&&plain(g.sub.dog)&&plain(g.sub.dog.dog)?g.sub.dog.dog:null;if(sd){n+=arr(sd.list);if('list' in sd)sd.list=[];if('drops' in sd)sd.drops=[];if('care' in sd)sd.care={};if('play' in sd)sd.play={};if('guard' in sd)sd.guard=null;}
 const al=plain(g.sub)&&plain(g.sub.alpaca)?g.sub.alpaca:null;if(al){for(const k of ['pens','drops'])if(Array.isArray(al[k])){if(k==='pens')for(const p of al[k])n+=arr(p);al[k]=al[k].map(()=>[]);}}
 const bd=plain(g.sub)&&plain(g.sub.birds)?g.sub.birds:null;if(bd){for(const k of ['pens','drops'])if(plain(bd[k]))for(const q of Object.keys(bd[k])){if(k==='pens')n+=arr(bd[k][q]);bd[k][q]=[];}}
 /* ลิงที่วางในซาฟารี (sf_monkey) · รายการอื่นในซาฟารีคงเดิมทุกตัว ทุกตำแหน่ง */
 if(plain(g._ls)&&g._ls['safari-pv-decor-v4']!=null){const raw=g._ls['safari-pv-decor-v4'];try{const o=typeof raw==='string'?JSON.parse(raw):raw;if(plain(o)&&Array.isArray(o.d)){const keep=o.d.filter(r=>!(Array.isArray(r)&&r[0]==='sf_monkey'));if(keep.length!==o.d.length){n+=o.d.length-keep.length;o.d=keep;g._ls['safari-pv-decor-v4']=typeof raw==='string'?JSON.stringify(o):o;}}}catch(e){}}
 return n;}
/* ไอเทมจอมแสบ (bag.demon) จากซีซันก่อน = ระเบิดเวลา: ถือเกิน 48 ชม. ระเบิดคาตัว หักกุศล 100,000–500,000 ต่อชิ้น → ต้นเหตุกุศลช่วง 2–3 วันแรกของซีซันหาย · ล้างทิ้งตอนรีเซ็ต */
export function clearDemon5(g){let n=0;if(plain(g.bag)&&plain(g.bag.demon)){for(const v of Object.values(g.bag.demon))n+=Number(v)>0?Number(v):0;delete g.bag.demon;}return n;}
export function resetGame5(game){const g=clone(game)||{};g.merit=0;if(plain(g.bag)&&plain(g.bag.item))for(const p of RESET5_DROP_BAG)delete g.bag.item[p.split('.')[1]];clearDemon5(g);clearPens5(g);return g;}
/* ตรวจ: นอกจากกุศล กระทงโลมา และสัตว์ที่วางในคอก ต้องเหมือนเดิมทั้งเซฟ (คืนรายชื่อช่องที่ต่าง · ว่าง = ผ่าน) */
export function gameDiff5(before,after){const strip=x=>{const g=clone(x)||{};delete g.merit;if(plain(g.bag)&&plain(g.bag.item))for(const p of RESET5_DROP_BAG)delete g.bag.item[p.split('.')[1]];clearDemon5(g);clearPens5(g);return g;};
 const a=strip(before),b=strip(after),d=[];const sj=v=>JSON.stringify(v,(k,x)=>plain(x)?Object.fromEntries(Object.keys(x).sort().map(q=>[q,x[q]])):x);
 for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(sj(a[k])===sj(b[k]))continue;if(plain(a[k])&&plain(b[k])){for(const q of new Set([...Object.keys(a[k]),...Object.keys(b[k])]))if(sj(a[k][q])!==sj(b[k][q]))d.push(k+'.'+q);}else d.push(k);}
 return d;}
