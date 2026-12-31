/* ซีซั่น 4 · ตัวละคร 4 แบบ × ชุด 20 (+ ชุดราชินีของยัยหนู) — ใช้ร่วมกันทั้งหน้าเกมและหลังบ้าน
   คลาส: s เริ่มต้น · c0 ธรรมดา · c1 หายาก · c2 หายากมาก · c3 ตำนาน · c4 ยัยหนูส่งเท่านั้น (ไม่ออกจากกล่อง) · q ราชินี (แอดมินเท่านั้น)
   ไฟล์โมเดล: ch/<file>.glb (กระดูกชุดเดียวกัน 78 ชิ้น · ท่าทาง 38 ท่าอยู่ใน pink-punk.glb) · ไอคอน: images/outfit-<id>.webp */
export const TRIBES={pink:{n:'💗 ชมพู',short:'ชมพู',start:'punk',col:'#f06ba8'},mint:{n:'💚 หัวเขียว',short:'หัวเขียว',start:'m01',col:'#5cc9a0'},red:{n:'❤️ หัวแดง',short:'หัวแดง',start:'r01',col:'#e0554f'},bob:{n:'🖤 ผมบ็อบดำ',short:'ผมบ็อบดำ',start:'b01',col:'#5d5d7a'}};
export const TRIBE_IDS=['pink','mint','red','bob'];
export const CLASS={s:{n:'เริ่มต้น',sell:0},c0:{n:'ธรรมดา',sell:.1},c1:{n:'หายาก',sell:.5},c2:{n:'หายากมาก',sell:2},c3:{n:'ตำนาน',sell:5},c4:{n:'ยัยหนูส่งเท่านั้น',sell:0},r:{n:'🚣 รางวัลแข่งรถ',sell:0},q:{n:'👑 ราชินียัยหนู',sell:0}};/* fix34 */
/* กล่องสุ่มเสื้อผ้า: ออกเฉพาะคลาสนี้ (สัดส่วน 80 / 16 / 3.5 / 0.5) */
export const BOX_CLASS=[['c0',80],['c1',16],['c2',3.5],['c3',.5]];
/* ศัลยกรรม: ชุดเดิมขายคืน 20% ของราคาคลาส · c4 คืน 2,000,000 */
export const SURGERY_REFUND={c0:.02,c1:.1,c2:.4,c3:1,c4:1,s:0,q:0,r:0};
const MC=['s','c0','c0','c0','c0','c0','c1','c1','c1','c1','c1','c2','c2','c2','c2','c3','c3','c4','c4','c4'];
const PINK=[['queen','ชุดราชินียัยหนู','q','pink-queen'],['punk','Punk','s','pink-punk'],
 ['figure','ลายทาง','c0','pink-figure'],['cute','เอี๊ยม','c0','pink-cute'],['play','ชุดเล่นลายจุด','c0','pink-play'],['swim','ชุดว่ายน้ำ','c0','pink-swim'],['n4','เชฟขนม','c0','pink-n4'],
 ['cat','แมวดีเจ','c1','pink-cat'],['n1','ยูกาตะ','c1','pink-n1'],['n5','ฮันบก','c1','pink-n5'],['girl','ล้านนา','c1','pink-girl'],['formal','ชุดทางการ','c1','pink-formal'],
 ['thaiO','ไทยส้มทอง','c2','pink-thaiO'],['thaiG','ไทยเขียว','c2','pink-thaiG'],['thaiB','ไทยน้ำเงิน','c2','pink-thaiB'],['n2','แม่มด','c2','pink-n2'],
 ['fairy','นางฟ้า','c3','pink-fairy'],['n3','เจ้าหญิงหิมะ','c3','pink-n3'],
 ['princess','ชุดไทยชมพู','c4','pink-princess'],['prin2','ไทยม่วง','c4','pink-prin2'],['thaiR','ไทยแดง','c4','pink-thaiR']];
const MN=['แจ็กเก็ตบอมเบอร์','ชุดฟุตบอล','เดรสลายสก็อต','ชุดนักเรียน','ชุดว่ายน้ำแตงโม','ชุดหมอ','ชุดเชียร์','ฮากามะ','เดิร์นเดิล','ไทยเรือนต้น','เดรสแดงไวน์','ไทยแดงทอง','ไทยฟ้าเงิน','ไทยดำเงิน','เจ้าหญิงผี','เทพีพระอาทิตย์','เจ้าหญิงนกยูง','ไทยส้มอิฐ','ไทยม่วงไลแลค','ไทยชมพูปะการัง'];
const RN=['ฮู้ดดี้เชอร์รี่','ชุดเทนนิส','เอี๊ยมยีนส์','เดรสทานตะวัน','ชุดว่ายน้ำสายฟ้า','ชุดบาริสต้า','ชุดไอดอล','กี่เพ้า','อ๋าวหย่าย','ไทยอีสาน','เดรสทองทางการ','ไทยขาวทอง','ไทยดำทอง','ไทยเขียวเทอร์ควอยซ์','เจ้าหญิงแวมไพร์','เจ้าหญิงฟีนิกซ์','เจ้าหญิงไข่มุก','ไทยเหลืองทอง','ไทยบานเย็น','ไทยคราม'];
const BN=['สเวตเตอร์พระจันทร์','ชุดบัลเลต์','เสื้อกันฝน','ชุดนอนดาว','ชุดว่ายน้ำม่วง','ชุดคนขายดอกไม้','ชุดดิสโก้','ชุดเลหังกา','ชุดฟลาเมงโก','ไทยปักษ์ใต้','สูทกางเกงทางการ','ไทยเงิน','ไทยโรสโกลด์','ไทยเขียวมะกอก','เจ้าหญิงฟักทอง','เทพีจันทรา','เจ้าหญิงสายรุ้ง','ไทยทองแดง','ไทยพีช','ไทยหยก'];
const mk=(pre,names)=>names.map((n,i)=>[pre+String(i+1).padStart(2,'0'),n,MC[i],pre+String(i+1).padStart(2,'0')]);
export const OUTFITS={};
/* fix34 ชุดรางวัลแข่งรถ (ทุกสีผม) */const RW=pre=>[[pre+'jelly','เจ้าแม่เจลลี่ฟิช','r',pre+'jelly'],[pre+'swan','ราชินีหงส์โรส','r',pre+'swan'],[pre+'ruby','เจ้าแม่ไพ่ทับทิม','r',pre+'ruby'],[pre+'strawb','สตอร์แบรี่มรกตชิลล์','r',pre+'strawb']/* fix35 */];
/* fix39 🍉 ชุดว่ายน้ำวอเท่อเมล่อน (ทุกตัวละคร · ยัยหนูส่งเท่านั้น) */const WM=pre=>[[pre+'wmswim','วอเท่อเมล่อน','c4',pre+'wmswim']];
/* fix44 🌊 ชุดว่ายน้ำ จะพาเธอนั้นไปลอยทะเล (ทุกตัวละคร · ยัยหนูส่งเท่านั้น) */const SEA=pre=>[[pre+'seaswim','จะพาเธอนั้นไปลอยทะเล','c4',pre+'seaswim']];
for(const [tribe,list] of [['pink',PINK.concat(RW(''),WM(''),SEA(''))],['mint',mk('m',MN).concat(RW('m'),WM('m'),SEA('m'))],['red',mk('r',RN).concat(RW('r'),WM('r'),SEA('r'))],['bob',mk('b',BN).concat(RW('b'),WM('b'),SEA('b'))]])for(const [id,n,cls,file] of list)OUTFITS[id]={id,n,cls,tribe,file,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};
/* fix60 ชุด:durian */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"durian",n="ทุรง ทุเรียน";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix61 ชุด:teacher */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"teacher",n="ฉันเป็นครู";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix62 ชุด:police */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"police",n="ผู้พิทักษ์สันติราช";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix63 ชุด:farmer */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"farmer",n="เราชาวนาอยู่กับควาย";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix64 ชุด:nurse */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"nurse",n="นางพยาบาล";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix65 ชุด:win */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"win",n="วินป๊ะจ๊ะ";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix79 ชุด:icecream */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"icecream",n="ไอติมแท่งใหญ่ๆ";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix79 ชุด:ghostswim */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"ghostswim",n="ผีน้อย";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix79 ชุด:egypt */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"egypt",n="อิยิปต์แก่!";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix79 ชุด:pearlswim */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"pearlswim",n="หอยมุกอันดามัน";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix84 ชุด:hawaii */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"hawaii",n="ฮาวายฮาใจ";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix84 ชุด:poor */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"poor",n="ยาใจคนจน";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix84 ชุด:thaimod */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"thaimod",n="ไทยแฟชั่นร่วมสมัย";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix96 ชุด:catcat */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"catcat",n="แมววันนาแมววันนาแมว";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix96 ชุด:catplay */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"catplay",n="แมววันนาแมววันนาแมว (ชุดเล่น)";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix96 ชุด:catwinter */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"catwinter",n="แมววันนาแมววันนาแมว (ชุดฤดูหนาว)";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix96 ชุด:catnight */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"catnight",n="แมววันนาแมววันนาแมว (ชุดนอน)";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix108 ชุด:xmasswim1 */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"xmasswim1",n="คริสต์มาสA01";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix108 ชุด:xmasswim2 */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"xmasswim2",n="คริสต์มาสA02";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix108 ชุด:xmasa03 */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"xmasa03",n="คริสต์มาสA03";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix108 ชุด:xmasthai4 */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"xmasthai4",n="คริสต์มาสA04";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
/* fix113 ชุด:xmasa05 */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"xmasa05",n="คริสต์มาสA05";OUTFITS[id]={id,n,cls:'c4',tribe,file:id,swim:/ว่ายน้ำ|swim/.test(n+id),thai:/ไทย|thai|ล้านนา|girl/.test(n+id)};}
export const outfitsOf=tribe=>Object.values(OUTFITS).filter(o=>o.tribe===tribe);
export const outfitIcon=id=>id==='queen'?'outfit-queen.webp':'outfit-'+id+'.webp';
export const canSendOutfit=id=>!!OUTFITS[id]&&OUTFITS[id].cls!=='q';

/* fix114 */
/* s6kid ชุด:kdbaew */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"kdbaew",n="อนุบาลเด็กแบ๊ว";OUTFITS[id]={id,n,cls:'c4',sell:3,tribe,file:id,swim:false,thai:false};}
/* s6kid ชุด:kdthai */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"kdthai",n="เด็กไทยในตำนาน";OUTFITS[id]={id,n,cls:'c4',sell:3,tribe,file:id,swim:false,thai:true};}
/* s6kid ชุด:kdghost */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"kdghost",n="เด็กผีผี";OUTFITS[id]={id,n,cls:'c4',sell:3,tribe,file:id,swim:false,thai:false};}
/* s6kid ชุด:kdparade */for(const [tribe,pre] of [['pink',''],['mint','m'],['red','r'],['bob','b']]){const id=pre+"kdparade",n="พาเรดเด็กๆ";OUTFITS[id]={id,n,cls:'c4',sell:3,tribe,file:id,swim:false,thai:false};}
