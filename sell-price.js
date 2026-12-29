/* fix24 💰 ราคาขายของทุกอย่างในกระเป๋า (ปลายซีซั่น) — ใช้ร่วมกันทั้งหน้าเว็บและเซิร์ฟเวอร์ (เซิร์ฟเวอร์คิดเงินจริง)
   ราคาเป็นกุศลต่อชิ้น · ไวน์ = 80% ราคาตลาดสวน (ขึ้นลงตามหุ้น) · ของวันเด็ก 8 อย่าง = ราคาร้านวันเด็กเดิม (ช่วงผีออกได้โบนัส)
   สัตว์ = ราคาเดิมจากระบบขายสัตว์ (มีของแถมทุก 100 ตัว) · ของแปรรูปอัลปาก้า = 30% ของกุศลเมนู
   💳 บัตร ATM ขายได้ใบละ 100,000,000 (ขายแล้วใช้ตู้ ATM ไม่ได้จนกว่าจะได้บัตรใหม่) */
import {CATALOG} from './catalog.js?h=e065e097';
import {ALPACA_MENU} from './alpaca-menu.js?h=8bc42399';
import {PET_SELL} from './pet-sell-engine.js?h=97f61ba8';
import {decorSellPrice} from './decor-prices.js?h=d4a6f818';
const T=(list,p)=>Object.fromEntries(list.map(k=>[k,p]));
export const SELL_PRICE={
 /* 🥬 ผัก (ตามราคาเมล็ด/เวลาปลูก) */
 waterspinach:.0002,lettuce:.0002,pea:.0004,mango:.0004,carrot:.0004,chili:.0006,corn:.0006,potato:.0006,pumpkin:.0006,cucumber:.0008,tomato:.0008,cabbage:.0008,lychee:.0008,
 strawberry:.001,watermelon:.001,grape:.0012,banana:.0012,gooseberry:.0014,mushroom:.0016,melon:.0018,bamboo:.002,plankton:.0024,
 /* 🌸 ดอกไม้ */
 daisy:.0006,rose:.0006,butterflypea:.0006,sunflower:.0006,lotus:.0008,orchid:.0008,tulip:.001,lavender:.001,marigold:.001,hydrangea:.0012,plumeria:.0012,hibiscus:.0012,
 /* 🍎 ผลไม้ + 🌳 ต้นผลไม้ */
 peach:.0006,apple:.0008,orange:.001,cherry:.0014,'tree-peach':.04,'tree-apple':.06,'tree-orange':.08,'tree-cherry':.12,
 /* 🌿 หญ้า · 🪵 วัสดุป่า */
 'g-green':.0001,'g-yellow':.0001,'g-red':.0001,'g-pink':.00016,'g-blue':.00016,wood:.00006,stone:.00006,rope:.006,steel:.01,
 /* 🥚 ผลผลิตสัตว์ */
 egg:.0008,feather:.0012,drumstick:.002,fishmeat:.0008,roe:.0012,scale:.002,truffle:.0008,pork:.0012,trotter:.002,milk:.0008,cheese:.0012,cream:.002,
 /* 🪶 ของนก · 🦔 ของเม่น */
 'ostrich-egg':.0016,'ostrich-feather':.0024,'dodo-egg':.0016,'dodo-feather':.0024,'dodo-pebble':.004,fang:.0016,quills:.0016,claw:.0016,tail:.0016,
 /* 🦙 อัลปาก้า */
 wool:.001,'wool-gold':.01,ameat:.001,'ameat-p':.01,license:.01,rawwool:.0002,'rawwool-gold':.002,'yarn-white':.0004,'yarn-pink':.0004,'yarn-blue':.0004,
 potion:.006,battery:.02,spray:.004,'scarf-red':.006,'beanie-blue':.006,'plush-mini':.006,
 /* ✨ ไอเทม */
 musicbox:.001,bell:.006,fuel:.0002,hat:.006,cake:.004,coconut:.002,wings:.006,fert:.002,pestle:.0006,hay:.0004,medicine:.004,fertfruit:.002,treat:.002,collar:.006,boot:.001,
 afood0:.004,afood1:.006,afood2:.01,fertfruitP:.006,
 /* 🎁 กล่องสุ่ม */
 'box-dog':.004,'box-cat':.004,'box-hamster':.004,'box-plant':.004,'box-fruit':.004,'box-decor':.01,'mk-smoothie':.16,'mk-cake':.4,'box-alpaca':.006,'bird-box-ostrich':.01,'bird-box-dodo':.01,'box-mahakusal':.01,
 /* 🍲 อาหาร: อาหารบ้าน 2,000 · เมนูมีคลาส 6,000 · อาหารสวนตามระดับ */
 ...T(['food-01','food-02','food-03','food-04','food-05','food-06','food-07','food-08','food-09','food-10','food-11','food-12'],.04),
 ...T(['food-13','food-14','food-15','food-16','food-17','food-18','food-19','food-20'],.12),
 ...T(['gfood-r1','gfood-r2','gfood-b1','gfood-b2'],.02),...T(['gfood-r3','gfood-r4','gfood-r5','gfood-n1','gfood-n2','gfood-b3','gfood-b4','gfood-b5','gfood-b6'],.03),
 ...T(['gfood-r6','gfood-r7','gfood-r8','gfood-n3','gfood-n4','gfood-b7','gfood-b8'],.04),
 /* 🐟 อาหารแมว · 🦴 อาหารหมา · 🌽 อาหารนก */
 'catfood-kibble':.004,'catfood-shreds':.006,'catfood-pate':.008,'catfood-biscuit':.012,'catfood-salmon':.016,'catfood-can':.02,
 'dogfood-rice':.004,'dogfood-stew':.006,'dogfood-trotter':.008,'dogfood-fishegg':.012,'dogfood-cheeseball':.016,'dogfood-feast':.02,
 'birdfood-corn':.004,'birdfood-pumpkin':.006,'birdfood-melon':.008,'birdfood-carrot':.012,'birdfood-fruit':.016,'birdfood-mushroom':.02,
 /* 🎣 ตกปลา */
 'rod-bamboo':.01,'rod-moon':.03,'rod-honey':.05,'rod-sakura':.08,'fishing-crab':.006,'fishing-vip':.02,'fishing-eel':.02,
 /* 🧪 น้ำมนต์ (80% ของวัตถุดิบลอยกระทง) */
 'antidote-0':.064,'antidote-1':.16,'antidote-2':.23,'antidote-3':.928,
 /* 🧃 เครื่องดื่มป่า · ⚙️ ไอเทมบูสต์ */
 'drink-watermelon':.01,'drink-butterflypea':.016,'drink-smoothie':.024,'drink-elixir':.04,'boost-bait':.02,'boost-lens':.02,'boost-gear':.03,
 /* 🎭 ไอเทมปีศาจ */
 'demon-music':.01,'demon-hour':.02,'demon-coffin':.03,'demon-heart':.05,
 /* 💳 บัตร ATM */
 /* s6bank */'atm-dino':1,'atm-rocket':1,'mkdiaper':.2,'mkdiaper2':.5,'mkdiaper3':1.2,'mkdiaper4':4,
 /* fix101 🦑 · s5squid */ 'sq-pink':.005,'sq-leaf':.01,'sq-fire':.015,'sq-pirate':.025,'sq-wizard':.05,'sq-crystal':.1,'sq-rainbow':.175,'sq-king':.375};
export const SELL_NO=new Set([/* fix122 */'venison','rdkey1','rdkey2','rdkey3','rdkey4','rdkey5','rdkey6',/* fix153 */'rd-gardener','rd-explorer','rd-fire','rd-ski','rd-hawaii','rd-cowboy','rd-ranger','rd-maple','rd-chef','rd-diver','rd-santa','rd-hiphop','rd-witch','rd-neon','rd-moonwitch','rd-captain','rd-rocker','rd-bunny','rd-robot','rd-lilac','rd-rose','rd-lady','rd-king','rd-royal','rd-ice','rd-pharaoh','rd-samurai','rd-phoenix','rd-kitsune','rd-mermaid','rd-priest','rd-thai','rd-medusa','rd-durian',/* fix156 */'rd-pirate','rd-viking','rd-snowman','rd-maharaja','rd-knight','rd-starwiz','rd-gingerbread','rd-magician','rd-reporter','rd-piper','rd-unicorn','rd-ninja','rd-spa','rd-cookie','rd-auntie','rd-banana','rd-hotpot','rd-laundry','rd-lifter','rd-alien','rd-dentist','rd-boxer','rdfood-skewer','rdfood-sausage','rdfood-jerky','rdfood-dumpling','rdfood-burger','rdfood-curry','rdfood-stew','rdfood-pie','rdfood-steak','rdfood-roast'/* เมนูกวาง: ข้ามแถวจากรายการไอเทม ให้ไปใช้แถวของโรงงาน (ราคาเมนู) */,'demon-music','demon-hour','demon-coffin','demon-heart']);/* fix36 😈 ไอเทมจอมแสบขายไม่ได้ ใช้แกล้งเพื่อนเท่านั้น */
export const WINE_KEYS={'wine-moon':'moon','wine-rose':'rose','wine-blood':'blood','wine-eclipse':'eclipse'};
export const HW_KEYS={'halloween-candy':'candy','halloween-bat':'bat','halloween-candle':'candle','halloween-web':'web','halloween-hat':'hat','halloween-broom':'broom','halloween-pumpkin':'pumpkin','halloween-cauldron':'cauldron'};
export const ALP_RATE=.3;
const PET=new Map(PET_SELL.map(p=>[p[0],p]));
/* ทุกแถวที่ขายได้: {k,n,img,g,path,kind:'fixed'|'wine'|'hw'|'pet',price} · path แบบจุด (bag.crop.corn / sub.alpaca.bag.wool) */
export const SELL_ROWS=(()=>{const out=[],seen=new Set();
 for(const c of CATALOG){if(SELL_NO.has(c.k)||seen.has(c.k))continue;seen.add(c.k);
  const path=/^(sub|pend)\./.test(c.p)?c.p:'bag.'+c.p,img=c.i?(c.i.startsWith('images/')?c.i:'images/'+c.i):'',base={k:c.k,n:String(c.n).replace(/\s*\(.*\)$/,''),img,g:c.g,path};
  if(c.p.startsWith('decor.')){const id=c.p.slice(6),pr=decorSellPrice(id);if(pr>0&&!out.some(r=>r.decor===id))out.push({...base,kind:'fixed',price:pr,decor:id});continue;}/* S4 ข้อ 20: ของแต่งขายได้ (เฉพาะชิ้นในกระเป๋า) */
  if(PET.has(c.k)){const P=PET.get(c.k);out.push({...base,path:P[1],kind:'pet',price:P[2]});continue;}
  if(WINE_KEYS[c.k]){out.push({...base,kind:'wine',price:0,w:WINE_KEYS[c.k]});continue;}
  if(HW_KEYS[c.k]){out.push({...base,kind:'hw',price:0,h:HW_KEYS[c.k]});continue;}
  if(Number.isFinite(SELL_PRICE[c.k])&&SELL_PRICE[c.k]>0)out.push({...base,kind:'fixed',price:SELL_PRICE[c.k]});}
 for(const P of PET_SELL)if(!seen.has(P[0])){seen.add(P[0]);out.push({k:P[0],n:P[0],img:'',g:'สัตว์',path:P[1],kind:'pet',price:P[2]});}
 for(const m of ALPACA_MENU)if(!seen.has(m.id)){seen.add(m.id);out.push({k:m.id,n:m.n,img:m.img||'',g:'ของแปรรูป',path:'sub.alpaca.bag.'+m.id,kind:'fixed',price:m.deer?m.price/* 🦌 เมนูกวาง: ขายตามราคาเมนู */:Math.max(.00001,Math.round(m.merit*ALP_RATE*1e5)/1e5)});}
 return out;})();
export const SELL_BY_KEY=new Map(SELL_ROWS.map(r=>[r.k,r]));
export const SELL_BY_PATH=new Map(SELL_ROWS.map(r=>[r.path,r]));
export const getPath=(o,p)=>p.split('.').reduce((a,k)=>a&&typeof a==='object'?a[k]:undefined,o);
export const sellHave=(game,path)=>{const n=Number(getPath(game,path));return Number.isSafeInteger(n)&&n>0?n:0;};

/* fix114 */
