import {CATALOG} from './catalog.js?h=11b55ea5';import {BOAT_ALPACA,BOAT_STAR_MERIT,BOAT_STAY_TIME,BOAT_STAY_GAIN,BOAT_STAY_MULT,BOAT_BURN_NEED,BOAT_MM_POKE,BOAT_MM_POKE_CD,BOAT_MM_GOAL,mmKeys,mmName,mmLost,BOAT_MM_STEP,BOAT_MM_SEND,BOAT_LINES,BOAT_COOLDOWN,BOAT_SHIELD,BOAT_SWIM_TIME,BOAT_SWIM_GAIN,BOAT_SWIM_FAIL,BOAT_BIRD_ITEMS,stayCost,burnNeed} from './boat-engine.js?v=ss4-nakorn1&h=02f73726';import {mountRain} from './boat-rain.js?v=ss3-fix17&h=28848075';

const IMG={"bg": "images/toy-race-bg.webp", "box": "images/boat-box.webp", "boxopen": "images/boat-box-open.webp", "back": "images/toy-card-back.webp", "happy": "images/honey-face-happy.webp", "oops": "images/honey-face-oops.webp", "b1": "images/toy-car-1.webp", "b2": "images/toy-car-2.webp", "b3": "images/toy-car-3.webp", "b4": "images/toy-car-4.webp", "b5": "images/toy-car-5.webp", "c-supply": "images/toy-card-supply.webp", "c-cut": "images/toy-card-cut.webp", "c-merit": "images/toy-card-merit.webp", "c-stop": "images/toy-card-stop.webp", "c-kick": "images/toy-card-kick.webp","c2-supply": "images/toy-card-supply.webp","c2-cut": "images/toy-card-cut.webp","c2-merit": "images/toy-card-merit.webp","c2-stop": "images/toy-card-stop.webp","c2-kick": "images/toy-card-kick.webp","c2-pull": "images/toy-card-pull.webp","c2-swap": "images/toy-card-swap.webp","c2-revive": "images/toy-card-revive.webp","c2-ink": "images/toy-card-ink.webp","c2-freeze": "images/toy-card-freeze.webp","c2-crab": "images/toy-card-crab.webp","c2-burn": "images/toy-card-burn.webp", "f1": "images/food-01.webp", "f2": "images/food-02.webp", "f9": "images/food-09.webp", "f10": "images/food-10.webp"};const W=941,H=1672,$=id=>document.getElementById(id);
const BOATS=[['กระต่าย','#C23A78','#F27BAE'],['หมีน้อย','#A8561B','#E9A45C'],['จรวด','#2F6FA8','#7CC0F0'],['ยูนิคอร์น','#7A2FB0','#B25BE0'],['ดับเพลิง','#B5162A','#E8414F']];/* s6race */
const LINES=BOAT_LINES,GOAL=400;
const CARD_TIME=30000,TARGET_TIME=10*60000,MENU_MAX=8;
const BOAT_DISHES=['food-01','food-02','food-09','food-10']; // เมนูรถเดิม (ใช้เมื่อแอดมินยังไม่ตั้งเสบียง)
const CARDS=[['debt',0,'หักกุศล','เลือกรถคู่แข่ง 1 คัน ลูกทีมทุกคน −5 กุศล'],['burn',0,'เผารถ','เลือกรถคู่แข่ง 1 คัน จุดไฟเผา'],['cut1',0,'ตัดเสบียง','เลือกรถคู่แข่ง 1 คัน ถอย 30'],['supply',0,'เติมเสบียง +10','รถของทีมเดินหน้า 10 ทันที'],['cut',0,'ตัดเสบียง 2 ทีม','เลือกรถคู่แข่ง 2 คัน ถอยหลังคันละ 20'],['kickall',0,'เตะกวาดทุกทีม','เตะคู่แข่งทุกทีม ทีมละ 1 คน'],['kick2',0,'เตะเจาะทีม','เลือกได้ 3 คน จากทีมไหนก็ได้'],['reviveall',0,'ชุบชีวิตทุกทีม','ทุกทีมคู่แข่ง ทีมละ 1 คนที่โดนเตะ ได้กลับรถ'],['gift',0,'กล่องของขวัญ','ลูกทีมที่ยังอยู่ในรถ คนละ 0.3 กุศล'],['merit',0,'กุศลทั้งทีม','ลูกทีมทุกคนในทีม คนละ 0.2 กุศล'],['stop',0,'หยุดรถ 30 นาที','ทีมอื่นทุกทีมส่งเสบียงไม่ได้ 30 นาที'],['kick',0,'การ์ดเตะ','กวาดทุกทีมทีมละ 1 คน หรือเจาะทีมเดียว 2 คน'],['pull',0,'ดึงตัว','ดึงคู่แข่ง 1 คนมาอยู่ทีมเรา'],['swap',0,'สลับตัว','แลกลูกทีมเรา 1 คนกับคู่แข่ง 1 คน'],['revive',0,'ชุบชีวิต','ชุบคนที่โดนเตะ 1 คน กลับรถทีมตัวเอง'],['ink',0,'พ่นหมึก','พ่นหมึกใส่จอทีมคู่แข่ง 1 คัน'],['freeze',0,'แช่แข็ง','คู่แข่ง 1 คนส่งเสบียงไม่ได้ 60 นาที'],['crab',0,'ปูหนีบ','รถคู่แข่งต้องรอส่งเพิ่ม 30 นาที']];
/* เอฟเฟกต์ (boat-fx.js โหลดก่อนหน้านี้) — ถ้าไม่มีก็ข้ามเฉยๆ ไม่กระทบเกม */
const FX=globalThis.BoatFX||null,fx=(fn,...a)=>{try{if(FX&&typeof FX[fn]==='function')return FX[fn](...a);}catch(e){}};
const AURA={burn:'#FF4A1A',cut1:'#FF5A5A',supply:'#4FE08A',cut:'#FF5A5A',merit:'#FFD24A',stop:'#5BC8FF',kick:'#FF4D7A',kickall:'#FF4D7A',kick2:'#FF2E63',pull:'#9B6BFF',swap:'#FF8AD0',revive:'#7FFFE0',reviveall:'#B8FFF0',ink:'#8A6AC8',freeze:'#9FE3FF',crab:'#FF7A45',gift:'#FFB3D1',...(FX?.AURA||{})};
const CMAP=Object.fromEntries(CARDS.map(c=>[c[0],c]));
const CARD_TH={burn:'เผารถ',cut1:'ตัดเสบียง',supply:'เติมเสบียง',cut:'ตัดเสบียง',merit:'กุศล',stop:'หยุดรถ',kick:'เตะ',kickall:'เตะกวาดทุกทีม',kick2:'เตะเจาะทีม',pull:'ดึงตัว',swap:'สลับตัว',revive:'ชุบชีวิต',reviveall:'ชุบชีวิตทุกทีม',ink:'พ่นหมึก',freeze:'แช่แข็ง',crab:'ปูหนีบ',debt:'หักกุศล',gift:'กล่องของขวัญ'};
const needsTarget=c=>['debt','cut','cut1','burn','kick','kickall','kick2','pull','swap','revive','ink','freeze','crab'].includes(c);
const isKick=c=>c==='kick'||c==='kickall'||c==='kick2';
const CARD_ART={kickall:'kick',kick2:'kick',reviveall:'revive',gift:'merit',cut1:'cut'};IMG['c2-debt']='images/toy-card-debt.webp';
const cardImg=c=>IMG['c2-'+(CARD_ART[c]||c)]||IMG['c-'+(CARD_ART[c]||c)];
const ALP=k=>BOAT_ALPACA[String(k).replace(/^alp-/,'')];
const menuName=k=>String(k).startsWith('alp-')?(ALP(k)?.[1]||k):(CATALOG.find(c=>c.k===k)?.n||k);
const menuImg=k=>String(k).startsWith('alp-')?'images/alpaca-'+k.slice(4)+'.webp':'images/'+(CATALOG.find(c=>c.k===k)?.i||'');
const STARS=n=>n>=6?'👑':'⭐'.repeat(n||1);
const Host=parent.__HOST;if(!Host)throw new Error('กรุณาเข้าเกมจากหน้าล็อกอิน');
const ME=Host.uid,ADMIN=Host.admin;
let roster=[],R=norm({}),acting=false,off=0,myPicks=new Set();/* fix17: กล่องที่ฉันเปิดค้าง (เซิร์ฟเวอร์บอกเฉพาะเจ้าตัว) */
const mine=box=>myPicks.has(box.id);
function norm(w){return {burns:{},dismiss:{},mm:null,startSize:{},fired:{},frozen:{},revives:0,status:'setup',p:[0,0,0,0,0],team:{},kicked:{},claims:{},menus:{},boxes:[],sent:{},cd:{},credits:{},claimedCredits:{},log:[],stopUntil:0,names:{},lastTeam:{},pausedAt:null,...w,claims:w.claims||{},menus:w.menus||{},names:w.names||{},lastTeam:w.lastTeam||{},boxes:w.boxes||[],team:w.team||{},kicked:w.kicked||{},cd:w.cd||{},sent:w.sent||{},log:w.log||[]};}
/* เวลาเซิร์ฟเวอร์: ใช้ส่วนต่างจากผลตอบกลับของคลาวด์ ไม่พึ่งนาฬิกาเครื่อง */
const SNow=()=>Date.now()+off,setOff=n=>{if(Number.isFinite(n))off=n-Date.now();};
const clock=()=>R.status==='paused'&&Number.isFinite(R.pausedAt)?R.pausedAt:SNow();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=uid=>esc(roster.find(x=>x.uid===uid)?.name||R.names?.[uid]||(uid===ME?JSON.parse(Host.get('s3user')||'{}').name:'')||'ลูกทีม');
const myBoat=()=>R.team[ME]||0,isKicked=n=>!!R.kicked[n];
const members=b=>Object.keys(R.team).filter(n=>R.team[n]===b&&!R.kicked[n]);
const players=()=>roster.filter(p=>!p.admin);
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const deadlineOf=b=>b.deadline??((b.pickedAt||0)+(needsTarget(b.card)?TARGET_TIME:CARD_TIME));
const thaiLog=s=>String(s).replace(/ใช้การ์ด (debt|burn|cut1|supply|cut|merit|stop|kickall|kick2|kick|pull|swap|reviveall|revive|ink|freeze|crab|gift)\b/g,(_,k)=>'ใช้การ์ด'+CARD_TH[k]);
async function action(input,quiet){if(acting)return null;acting=true;try{const out=await Host.cloud('boat',input);setOff(out.serverNow);if(Array.isArray(out.myPicks))myPicks=new Set(out.myPicks);if(out.race)setRace(out.race,'self');else update();const cm=(out.meritSelf||[]).filter(m=>m.merit>0&&(!m.title||/ของขวัญ/.test(m.title)));if(cm.length)selfMerit(cm[0],out.race);return out;}catch(e){if(!quiet)ann(e.message,true);return quiet?{error:e.message,quiet:true}:{error:e.message};}finally{acting=false;}}
/* ข้อมูลรถชุดใหม่ (จากผลตอบกลับหรือจาก world/boat ที่ทุกคนฟังอยู่แล้ว) → เทียบกับชุดเดิมเพื่อเล่นเอฟเฟกต์ */
let firstWorld=true;
function setRace(next,src){const prev=firstWorld?null:R;firstWorld=false;const evs=fx('events',prev,next)||[];for(const e of evs)if(e.type==='box')dropIds.add(e.id);const before=prev&&prev.status==='running'?[1,2,3,4,5].map(b=>members(b).length):null;R=norm(next);update();if(evs.length)play(evs,src);if(prev)extraEvents(prev,R);if(before&&R.status==='running')[1,2,3,4,5].forEach((b,i)=>{if(before[i]>0&&members(b).length===0)setTimeout(()=>wreckFx(b),1800);});}
const ok=out=>out&&!out.error;
function open(h){$('sb').innerHTML=h;$('sheet').classList.add('on');$('shade').classList.add('on');}
function closeAll(){$('sheet').classList.remove('on');$('shade').classList.remove('on');}
/* ป๊อปอัป: ระหว่างการ์ดเตะบังคับ (forced) หน้าอื่นจะไม่ทับ และไม่มีปุ่มปิด */
let popTimer=0,forced=null;function popScreen(h,opt){if(forced&&!(opt&&opt.forced===forced))return false;clearInterval(popTimer);const p=$('pop');p.classList.add('on');p.classList.toggle('forced',!!forced);$('popBody').innerHTML=h;return true;}
function closePop(){clearInterval(popTimer);forced=null;const p=$('pop');p.classList.remove('on');p.classList.remove('forced');$('popBody').innerHTML='';update();}
$('shade').onclick=closeAll;$('popX').onclick=()=>{if(!forced)closePop();};
function fit(){const u=Math.min(innerWidth/390,innerHeight/760);document.documentElement.style.fontSize=(16*Math.max(.82,Math.min(u,1.35)))+'px';const s=$('stage'),sc=Math.min(innerWidth/W,innerHeight/H);s.style.width=W*sc+'px';s.style.height=H*sc+'px';s.style.fontSize=(W*sc/941*18)+'px'}
let at;function ann(m,err){$('aImg').src=err?IMG.oops:IMG.happy;$('aTxt').innerHTML=m;$('ann').className='ann show'+(err?' err':'');clearTimeout(at);at=setTimeout(()=>$('ann').className='ann',3000)}
const Y0=1520,Y1=230; // ล่างสุด = 0 / บนสุด = 400
const yOf=p=>Y0-(Y0-Y1)*p/GOAL;
function laneX(b,y){const t=Math.max(0,Math.min(1,(y-200)/500));const L=340+(205-340)*t,Rr=600+(735-600)*t;return L+(Rr-L)*(b-.5)/5}
const pct=(v,t)=>v/t*100+'%';

/* ฉาก: สร้างครั้งเดียว แล้วอัปเดตตำแหน่งทีละนิด รถจึงรถนุ่ม */
let built=false,boatEls=[],lblEls={},lineEls={},giftEls=new Map(),prevP=null,prevStatus=null;const dropIds=new Set();
function build(){const s=$('stage');s.innerHTML='';s.style.backgroundImage='url('+IMG.bg+')';$('view').style.setProperty('--bg','url('+IMG.bg+')');giftEls=new Map();lblEls={};lineEls={};
 [...LINES,GOAL].forEach(L=>{const y=yOf(L),x0=laneX(.5,y)-20,x1=laneX(5.5,y)+20;const d=document.createElement('div');d.className='line'+(L===GOAL?' fin':'');Object.assign(d.style,{left:pct(x0,W),width:pct(x1-x0,W),top:pct(y,H)});s.appendChild(d);lineEls[L]=d;
  const l=document.createElement('div');l.className='lbl';l.style.left=pct(x0-4,W);l.style.top=pct(y,H);s.appendChild(l);lblEls[L]=l;});
 boatEls=BOATS.map(([nm,col],i)=>{const b=i+1,d=document.createElement('div');d.className='boat';Object.assign(d.style,{width:'4.6%',fontSize:'.62em'});
  d.style.setProperty('--d',(-i*.63)+'s');
  d.innerHTML='<span class="wake"><i></i><i></i><i></i></span><span class="fire" aria-hidden="true"><i>🔥</i><i>🔥</i><i>🔥</i><u></u><u></u><u></u></span><img class="hull" src="'+IMG['b'+b]+'"><span class="num" style="color:'+col+'">'+b+'</span><span class="stopv" style="display:none">🧊</span><span class="tag"></span><span class="win" style="display:none">🏁 ผู้ชนะ</span>';
  d.onclick=()=>ADMIN&&R.status==='setup'?openPick(b):openCrew(b);s.appendChild(d);return d;});
 fx('mount',s,{W,H});mmBuild();built=true;update();}
/* fix17 ⛈️ ฝนกุศล */
let rain=null;function rainMount(){if(rain)return rain;rain=mountRain({stage:$('stage'),W,H,laneX,boats:BOATS,get boatEls(){return boatEls;},me:ME,admin:ADMIN,myBoat:()=>myBoat(),team:()=>R.team,race:()=>R,label:u=>label(u).replace(/&amp;/g,'&'),now:()=>SNow(),act:input=>action(input,true),raw:input=>Host.cloudRaw?Host.cloudRaw('boat',input):Promise.reject(new Error('รีเฟรชหน้าเกม')),watch:(n,fn)=>Host.watchWorld(n,fn),ann:(m,e)=>ann(m,e),fx:(...a)=>fx(...a),open:h=>open(h),closeAll:()=>closeAll(),img:k=>IMG[k]});return rain;}
function update(){if(!built)return build();const now=clock();
 [...LINES,GOAL].forEach(L=>{lblEls[L].textContent=(L===GOAL?'🏁 ':'')+L;});
 BOATS.forEach((_,i)=>{const b=i+1,p=R.p[i]||0,y=yOf(p),d=boatEls[i];d.style.left=pct(laneX(b,y),W);d.style.top=pct(y,H);d.classList.toggle('mine',b===myBoat());
  const stopped=R.stopUntil>now&&R.stopBy!==b&&(R.status==='running'||R.status==='paused'),sv=d.querySelector('.stopv');sv.style.display=stopped?'':'none';if(stopped)sv.style.setProperty('--left',Math.max(0,Math.min(1,(R.stopUntil-now)/1800000)).toFixed(3));
  d.querySelector('.tag').innerHTML='🧑‍✈️'+members(b).length+' • <b>'+p+'</b>';d.querySelector('.win').style.display=R.winner===b?'':'none';});
 const waiting=new Set();
 R.boxes.filter(x=>!x.opened&&(R.status==='running'||R.status==='paused')).forEach(x=>{waiting.add(x.id);let g=giftEls.get(x.id);
  const fresh=!g;if(!g){g=document.createElement('div');g.innerHTML='<img src="'+IMG.box+'"><span class="tmr" hidden></span>';g.onclick=()=>{const box=R.boxes.find(b=>b.id===x.id);if(!box||box.opened)return;if(forced)return reopenForced();if(ADMIN)return ann('กล่องของทีมรถ '+box.boat);if(box.boat!==myBoat())return ann('กล่องนี้เป็นของทีมรถ '+box.boat+' นะ',1);if(isKicked(ME))return ann('คุณถูกเตะออกแล้ว เปิดกล่องไม่ได้',1);if(R.status!=='running')return ann('พักการแข่งขันอยู่ รอแข่งต่อนะ',1);openBox(box);};$('stage').appendChild(g);giftEls.set(x.id,g);}
  const y=yOf(R.p[x.boat-1]),gx=laneX(x.boat,y),same=R.boxes.filter(o=>!o.opened&&o.boat===x.boat),k=same.indexOf(x);
  g.className='gift'+(x.boat===myBoat()&&!isKicked(ME)?'':' other')+(fresh&&dropIds.has(x.id)?' drop':'');g.style.left=pct(gx+48+k*30,W);g.style.top=pct(y-40-k*20,H);
  if(fresh&&dropIds.has(x.id)){dropIds.delete(x.id);setTimeout(()=>{g.classList.remove('drop');fx('splash',gx+48+k*30,y-40-k*20+30,18);},1300);}
  // การ์ดที่หยิบแล้วรอเลือกเป้า: ป้ายนับถอยหลังให้ทุกคนเห็น
  const tm=g.querySelector('.tmr'),wait=x.picked!==undefined&&needsTarget(x.card);if(tm){tm.hidden=!wait;if(wait){tm.className='tmr'+(isKick(x.card)?' kick':'');tm.textContent=({kick:'🦶 ',kickall:'🌈 ',kick2:'🎯 ',cut:'🎁 ',pull:'🏴‍☠️ ',swap:'🔄 ',revive:'💫 ',ink:'🐙 ',freeze:'🧊 ',crab:'🦀 '}[x.card]||'🎴 ')+fmt(deadlineOf(x)-now);}}});
 for(const [id,g]of giftEls)if(!waiting.has(id)){g.remove();giftEls.delete(id);}
 const mb=myBoat(),mmI=mmMine();$('myTeam').innerHTML=ADMIN?'👑 แอดมิน • '+label(ME):(mb?(mmI>=0?'👸 '+label(ME)+' • นางฟ้าวันเด็ก':R.swim?.[ME]?'🏃 '+label(ME)+' • วิ่งกลับรถ '+mb+' • '+fmt(R.swim[ME].until-now):isKicked(ME)?'❌ '+label(ME)+' ถูกเตะออกจากรถ '+mb:(R.shield?.[ME]||0)>now?'🛡️ '+label(ME)+' • รถ '+mb+' • โล่ '+fmt(R.shield[ME]-now)+((R.cd[ME]||0)>now&&R.status!=='finished'?' • พักส่ง '+fmt(R.cd[ME]-now):''):'🧑‍✈️ '+label(ME)+' • รถ '+mb+' '+BOATS[mb-1][0]+((R.cd[ME]||0)>now&&R.status!=='finished'?' • พักส่ง '+fmt(R.cd[ME]-now):'')):'👀 '+label(ME)+' • รอบนี้ไม่ได้ร่วมแข่ง');
 const lk=$('lock');lk.classList.toggle('fin',R.status==='finished'&&!!R.winner);if(R.status==='finished'&&R.winner){lk.classList.add('on');lk.innerHTML='🏁 รถ '+R.winner+' '+BOATS[R.winner-1][0]+' ชนะ! การแข่งจบแล้ว<small>รอยัยหนูเปิดรอบใหม่ • แตะรถเพื่อดูรายชื่อและผลของแต่ละทีม</small>'}
 else if(R.status==='setup'){lk.classList.add('on');lk.innerHTML='⏳ แอดมินกำลังจัดทีมรอบใหม่<small>รอสักครู่นะ</small>'}else if(R.status==='paused'){lk.classList.add('on');lk.innerHTML='⏸️ พักการแข่งขัน<small>เวลาพักส่งและการ์ดหยุดไว้ก่อน</small>'}else lk.classList.remove('on');
 burnsUpdate(now);mmUpdate();swimUpdate(now);if(R.rain||rain)rainMount().update(R);
 if(prevStatus==='running'&&R.status==='finished'&&!FX)confetti();
 prevP=[...R.p];prevStatus=R.status;}
function confetti(){const c=document.createElement('div');c.className='confetti';const cols=['#FFD86B','#F39AB2','#6CC9A8','#5BB6D4','#B58CE0','#fff'];
 for(let i=0;i<70;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];p.style.animationDelay=(Math.random()*1.2)+'s';p.style.animationDuration=(2.2+Math.random()*1.8)+'s';p.style.transform='rotate('+Math.random()*360+'deg)';c.appendChild(p);}
 document.body.appendChild(c);setTimeout(()=>c.remove(),5200);}

/* ส่งเสบียง */
function supplyState(b){if(R.status!=='running')return R.status==='paused'?'⏸️ พักการแข่งขันอยู่':'การแข่งขันยังไม่เปิด';if(b!==myBoat()||isKicked(ME))return '';const now=SNow();if((R.frozen?.[ME]||0)>now)return '🧊 ถูกแช่แข็ง ส่งได้อีกใน '+fmt(R.frozen[ME]-now);if(R.stopUntil>now&&R.stopBy!==b)return '⏸️ ถูกหยุด '+fmt(R.stopUntil-now);if((R.cd[ME]||0)>now)return '⏱️ ส่งได้อีกใน '+fmt(R.cd[ME]-now);return 'ok';}
let sendQty=3;
/* fix15: ส่งทีละ 1 หรือ ×3 (พักเท่าเดิม) · อาหารสวนชิ้นละ 0.001–0.002 กุศล · ของแปรรูปอัลปาก้าตามดาว · คอมโบครบเมนู +0.04 */
function supplyItems(b){const game=JSON.parse(Host.get('s3all-v1')||'{}'),menus=R.menus?.[b]?.length?R.menus[b]:[...BOAT_DISHES,...CATALOG.filter(c=>/^(bird\.mkdish|fishing\.sqdish)-/.test(c.p)).map(c=>c.k).filter((k,i,a)=>a.indexOf(k)===i)];/* fix30: เสบียงเริ่มต้นรวมเมนูลิง/เมนูหมึก */
 return menus.map(key=>{if(String(key).startsWith('alp-')){const id=key.slice(4),a=BOAT_ALPACA[id];if(!a)return null;return {key,id,group:'alpaca',name:a[1],img:'images/alpaca-'+id+'.webp',n:Number(game.sub?.alpaca?.bag?.[id])||0,merit:BOAT_STAR_MERIT[a[0]]+'',stars:a[0]};}
  const c=CATALOG.find(c=>c.k===key);if(!c)return null;const group=c.p.split('.')[0],id=c.p.slice(group.length+1);return {key,id,group,name:c.n,img:'images/'+c.i,n:Number(game.bag?.[group]?.[id])||0,merit:'100–200'};}).filter(Boolean);}
function comboHTML(b){const menus=R.menus?.[b]||[];if(!menus.length||b!==myBoat())return '';const c=R.combo?.[ME],got=c&&c.b===b?c.got||[]:[];
 return '<div class="combo"><div class="ct"><b>🍱 คอมโบครบเมนู +0.04</b><span>'+got.length+'/'+menus.length+'</span></div><div class="cbar"><i style="width:'+(got.length/menus.length*100)+'%"></i></div><div class="cm">'+menus.map(k=>'<span class="'+(got.includes(k)?'ok':'')+'"><img src="'+menuImg(k)+'" alt=""></span>').join('')+'</div><small>ส่งให้ครบทุกเมนูของรถตัวเอง รับ +0.04 กุศล (รถไม่ขยับ) ทำซ้ำได้ · ย้ายทีมแล้วเริ่มนับใหม่</small></div>';}
function supplyHTML(b){const st=supplyState(b);if(st!=='ok')return (st?'<div class="hint">'+st+'</div>':'')+comboHTML(b);
 return comboHTML(b)+'<div class="sendq"><span>📦 ส่งครั้งละ</span><button class="'+(sendQty===1?'on':'')+'" data-q="1">1 ชิ้น</button><button class="'+(sendQty===3?'on':'')+'" data-q="3">×3 ชิ้น</button></div><div class="hint">🍱 1 ชิ้น = รถ +1 • พักส่ง '+(BOAT_COOLDOWN/60000)+' นาที</div>'+supplyItems(b).map(x=>'<button class="opt" data-food="'+esc(x.id)+'" data-group="'+x.group+'" '+(x.n>=sendQty?'':'disabled')+'><img src="'+x.img+'"><b>'+(x.stars?STARS(x.stars)+' ':'')+esc(x.name)+'<small>🙏 '+x.merit+'/ชิ้น</small></b><span>มี '+x.n+'</span></button>').join('');}
function menuList(b){const menus=R.menus?.[b]?.length?R.menus[b]:BOAT_DISHES;return '<div class="hint">🍱 เสบียงรถนี้: '+menus.map(k=>esc(menuName(k))).join(' • ')+'</div>';}
function openCrew(b){const m=members(b),out=Object.keys(R.team).filter(n=>R.team[n]===b&&R.kicked[n]);
 open('<h3>🧑‍✈️ ทีมรถ '+b+' '+BOATS[b-1][0]+'</h3><div class="hint">'+(R.p[b-1]||0)+'/400 • '+m.length+' คน</div>'+m.map(uid=>'<div class="mem'+(uid===ME?' me':'')+'"><b>'+((R.shield?.[uid]||0)>SNow()?'🛡️ ':'')+((R.frozen?.[uid]||0)>SNow()?'🧊 ':'')+(R.offers?.[uid]?'⏳ ':'')+label(uid)+'</b><span>'+(R.offers?.[uid]?'กำลังตัดสินใจ':'ส่ง '+(R.sent[uid]||0)+' ชิ้น')+'</span></div>').join('')+out.map(uid=>{const st=R.swim?.[uid]?['🏃 ','กำลังวิ่งกลับ']:R.mmBan?.[uid]?['👸 ','นางฟ้าวันเด็ก']:R.fired?.[uid]?['💼 ','ถูกจ้างออก']:R.burned?.[uid]?['🌈 ','รถพัง']:R.swam?.[uid]==='fail'?['🌈 ','วิ่งไม่ทัน']:['❌ ','ถูกเตะออก'];return '<div class="mem out"><b>'+st[0]+label(uid)+'</b><span>'+st[1]+'</span></div>';}).join('')+(R.status!=='setup'&&b!==myBoat()?menuList(b):'')+supplyHTML(b));
 $('sb').querySelectorAll('[data-q]').forEach(el=>el.onclick=()=>{sendQty=+el.dataset.q;openCrew(b);});
 $('sb').querySelectorAll('[data-food]').forEach(el=>el.onclick=async()=>{const q=sendQty;const out=await action({type:'supply',group:el.dataset.group,food:el.dataset.food,qty:q});if(ok(out)){closeAll();const g=out.supply||{};ann('ส่งเสบียงสำเร็จ รถ '+b+' +'+q+(g.gain?' • 🙏 +'+Number(g.gain).toLocaleString():'')+(g.combo?' • 🍱 คอมโบ +0.04!':''));if(g.combo)fx('coins',W/2,H*.45,24);}});}

/* กล่องและการ์ด */
const cardName=c=>CMAP[c]?.[2]||CARD_TH[c]||c;
const auraStyle=c=>'--aura:'+(AURA[c]||'#FFE27A');
const twinkles=n=>'<div class="twk">'+Array.from({length:n},(_,i)=>'<i style="left:'+(8+(i*37)%84)+'%;top:'+(6+(i*53)%84)+'%;animation-delay:'+((i*.23)%1.6).toFixed(2)+'s"></i>').join('')+'</div>';
function openBox(box){if(box.picked!==undefined)return showPicked(box.id);
 popScreen('<div class="chestw"><div class="rays"></div>'+twinkles(9)+'<div class="chest" id="chest" style="background-image:url('+IMG.boxopen+')"></div></div><h3>🎁 กล่องจากเส้น '+box.line+'</h3><div class="hint">👆 แตะกล่องเพื่อเปิด</div>');
 $('chest').onclick=()=>{const c=$('chest');c.onclick=null;c.classList.add('shake');
  setTimeout(()=>{let f=0;const timer=setInterval(()=>{const el=$('chest');if(!el){clearInterval(timer);return;}el.style.backgroundPosition=((f%4)*100/3)+'% '+(Math.floor(f/4)*100/3)+'%';
   if(f===9){el.classList.add('burst');$('popBody').querySelector('.rays')?.classList.add('hot');fx('burstIn',el.parentNode,'#FFF3B0');const fl=document.createElement('div');fl.className='flash';$('pop').appendChild(fl);setTimeout(()=>fl.remove(),700);}
   if(f++>=15){clearInterval(timer);showCards(box);}},70);},500);};}
function cardHTML(i,front,cls,style){return '<div class="tc '+cls+'" data-index="'+i+'"'+(style?' style="'+style+'"':'')+'><div class="i"><div class="k"><img src="'+IMG.back+'"></div>'+(front?'<div class="f"><img src="'+cardImg(front)+'"></div>':'')+'</div></div>';}
function showCards(box){popScreen('<h3>✨ เลือกการ์ด 1 ใบ</h3><div class="hint">การ์ดถูกสุ่มบนเซิร์ฟเวอร์แล้ว แตะหนึ่งใบ</div><div class="cards">'+[0,1,2,3,4].map(i=>cardHTML(i,'','deal')).join('')+'</div>');
 const els=[...$('popBody').querySelectorAll('[data-index]')];els.forEach((el,i)=>{setTimeout(()=>el.classList.add('in'),60+i*120);el.onclick=()=>{els.forEach(e=>e.onclick=null);choose(box,i);};});}
async function choose(box,index){const out=await action({type:'pick',box:box.id,index});
 if(!ok(out)||!out.reveal){if(R.boxes.find(b=>b.id===box.id)?.picked!==undefined)return showPicked(box.id);return showCards(box);}
 const card=out.reveal[index];
 popScreen('<h3>🎴 พลิกการ์ด</h3><div class="cards">'+out.reveal.map((c,i)=>cardHTML(i,i===index?c:'','in'+(i===index?' pick':''),i===index?auraStyle(c):'')).join('')+'</div><div class="res" id="revealTxt"></div>');
 const els=[...$('popBody').querySelectorAll('[data-index]')];setTimeout(()=>{els[index].classList.add('flip');},60);
 setTimeout(()=>{fx('burstIn',els[index],AURA[card]);const t=$('revealTxt');if(t)t.innerHTML='<b class="au" style="'+auraStyle(card)+'">'+cardName(card)+'</b>';},420);
 els.forEach((el,i)=>{if(i!==index)setTimeout(()=>el.classList.add('dim'),650+i*110);});
 setTimeout(()=>{if($('pop').classList.contains('on'))showPicked(box.id);},2100);}
/* การ์ดใช้เอง (เติม/กุศล/หยุด): ใช้อัตโนมัติเมื่อครบ 30 วิ · การ์ดเลือกเป้า (ตัด/เตะ) ไปหน้าเลือกเป้าทันที */
function showPicked(id){const box=R.boxes.find(b=>b.id===id);if(!box||box.opened){closePop();return;}const card=box.card;
 if(needsTarget(card))return showTarget(id);
 const remain=()=>{const cur=R.boxes.find(b=>b.id===id)||box;return Math.ceil((deadlineOf(cur)-clock())/1000);};
 if(!popScreen('<div class="picked" style="'+auraStyle(card)+'"><div class="rays aura"></div><img src="'+cardImg(card)+'"></div><div class="res">🎴 คุณได้การ์ด <b class="au" style="'+auraStyle(card)+'">'+cardName(card)+'</b><small>'+CMAP[card][3]+'</small></div><div class="row"><button class="btn g" id="apply">✨ ใช้การ์ด (<span id="countdown">'+Math.max(0,remain())+'</span>)</button></div>'))return;
 let sending=false,retryAt=0;
 const go=async()=>{if(sending||Date.now()<retryAt)return;sending=true;const out=await useCard(id,{});sending=false;if(!out)retryAt=Date.now()+2000;};
 $('apply').onclick=go;
 popTimer=setInterval(()=>{const cur=R.boxes.find(b=>b.id===id);if(!cur||cur.opened){closePop();ann('ใช้การ์ด'+CARD_TH[card]+'แล้ว');return;}if(R.status!=='running')return;const n=Math.max(0,remain());if($('countdown'))$('countdown').textContent=n;if(n<=0)go();},250);}
/* เลือกเป้า: นับถอยหลัง 10:00 จากตอนเปิดได้การ์ด (เวลาเซิร์ฟเวอร์) ไม่เลือกในเวลา เซิร์ฟเวอร์สุ่มให้เอง
   การ์ดเตะ = บังคับ: ไม่มีปุ่มปิด · fix14: เตะเลือกได้ 2 แบบ, ดึงตัว/สลับ/ชุบชีวิต/แช่แข็ง เลือกคน, ตัด/หมึก/ปู เลือกรถ */
const TIP={kickall:'🌈 เตะคู่แข่งทุกทีม ทีมละ 1 คน',kick2:'🎯 เลือกได้ 3 คน จากทีมไหนก็ได้',cut:'🎁 เลือกรถคู่แข่ง 2 คัน ถอยคันละ 20',cut1:'🎁 เลือกรถคู่แข่ง 1 คัน ถอย 30',burn:'🔥 เลือกรถคู่แข่งที่จะเผา',ink:'🐙 เลือกรถคู่แข่งที่จะพ่นหมึกใส่จอ 5 นาที',crab:'🦀 เลือกรถคู่แข่ง ทุกคนต้องรอส่งเพิ่ม 30 นาที',kick:'🦶 เลือกแบบเตะ',pull:'🏴‍☠️ ดึงคู่แข่ง 1 คนมาอยู่ทีมเรา',swap:'🔄 แลกลูกทีมเรา 1 คนกับคู่แข่ง 1 คน',revive:'💫 ชุบคนที่โดนเตะ 1 คน',freeze:'🧊 แช่แข็งคู่แข่ง 1 คน ส่งไม่ได้ 60 นาที'};
const BOATCARD=new Set(['ink','crab','cut1','burn','debt']);let cutSel=[];
let kmode='all';
const kickedList=()=>Object.keys(R.kicked||{}).filter(u=>R.kicked[u]&&R.team[u]&&!R.swim?.[u]&&!R.mmBan?.[u]);
const capOf=b=>(R.startSize?.[b]??0)+1;
function reviveDest(uid){const home=R.team[uid],size=b=>members(b).length;if(size(home)<Math.max(1,R.startSize?.[home]??1))return [home,false];return [[1,2,3,4,5].sort((a,b)=>size(a)-size(b)||a-b)[0],true];}
function showTarget(id){const keepTgt=$('popBody')?.querySelector('.tgt')?.scrollTop||0;const box=R.boxes.find(b=>b.id===id);if(!box||box.opened){closePop();return;}const card=box.card,mb=box.boat,kick=isKick(card);if(card==='kickall')kmode='all';if(card==='kick2')kmode='one';
 if(kick&&mb===myBoat()&&!isKicked(ME)&&mine(box))forced=id;
 const left=()=>deadlineOf(R.boxes.find(b=>b.id===id)||box)-clock();
 const shieldOn=u=>(R.shield?.[u]||0)>clock(),kickOk=u=>!R.offers?.[u]&&!shieldOn(u);
 const rivals=[1,2,3,4,5].filter(b=>b!==mb),teams=()=>rivals.filter(b=>kick?members(b).some(kickOk):members(b).filter(u=>!R.offers?.[u]).length);
 const sig=()=>[1,2,3,4,5].map(b=>b+':'+members(b).join(',')).join('|')+'|k:'+kickedList().join(',')+'|s:'+Object.keys(R.shield||{}).filter(shieldOn).join(','),snap=sig();
 const chip=(g,uid,extra)=>'<button class="chipb" data-g="'+g+'" data-uid="'+esc(uid)+'">'+label(uid)+(extra||'')+'</button>';
 const shChip=uid=>'<button class="chipb sh" disabled aria-disabled="true">🛡️ '+label(uid)+'</button>';
 const teamGroup=(g,b,note)=>'<div class="kt" data-team="'+b+'"><b>🚗 รถ '+b+' '+BOATS[b-1][0]+(note?'<small>'+note+'</small>':'')+'</b>'+members(b).filter(u=>!R.offers?.[u]).map(uid=>g==='k'&&shieldOn(uid)?shChip(uid):chip(g,uid)).join('')+'</div>';
 let h='<div class="picked sm" style="'+auraStyle(card)+'"><img src="'+cardImg(card)+'"></div><div class="res"><b class="au" style="'+auraStyle(card)+'">'+cardName(card)+'</b></div>';
 h+='<div class="kclock"><div class="kring" id="kring"><span id="kleft">'+fmt(left())+'</span></div><small>'+(TIP[card]||'')+'<br>⏳ ไม่เลือกในเวลา ระบบสุ่มให้</small></div>';
 const T=teams();let need=0,bf=false;
 if(BOATCARD.has(card))h+='<div class="tgt">'+BOATS.map((b,i)=>i+1===mb?'':'<button class="opt" data-boat="'+(i+1)+'"'+(card==='burn'&&(R.burns?.[i+1]||!members(i+1).length)?' disabled':'')+'><img src="'+IMG['b'+(i+1)]+'"><b>รถ '+(i+1)+' '+b[0]+'</b><span>🧑‍✈️'+members(i+1).length+' • '+(R.p[i]||0)+'/400</span></button>').join('')+'</div>';
 else if(card==='cut'){cutSel=cutSel.filter(b=>rivals.includes(b));h+='<div class="tgt">'+BOATS.map((b,i)=>i+1===mb?'':'<button class="opt'+(cutSel.includes(i+1)?' sel':'')+'" data-cut="'+(i+1)+'"><img src="'+IMG['b'+(i+1)]+'"><b>'+(cutSel.includes(i+1)?'✅ ':'')+'รถ '+(i+1)+' '+b[0]+'</b><span>'+(R.p[i]||0)+'/400 → '+Math.max(0,(R.p[i]||0)-20)+'</span></button>').join('')+'</div><div class="row"><button class="btn" id="cutRnd">🎲 สุ่มให้</button><button class="btn r" id="cutGo"'+(cutSel.length===Math.min(2,rivals.length)?'':' disabled')+'>🎁 ตัดเสบียง ('+cutSel.length+'/'+Math.min(2,rivals.length)+')</button></div>';}
 else if(kick){
  if(card==='kick')h+='<div class="kmode"><button class="opt'+(kmode==='all'?' sel':'')+'" data-kmode="all"><b>🌈 กวาดทุกทีม<small>เตะทีมละ 1 คน ทุกทีมคู่แข่ง</small></b></button><button class="opt'+(kmode==='one'?' sel':'')+'" data-kmode="one"><b>🎯 เจาะทีมเดียว<small>เลือกได้ 3 คน จากทีมไหนก็ได้</small></b></button></div>';
  if(!T.length){/* fix17 เตะย้อนศร: คู่แข่งมีโล่ทุกคน */const own=members(mb).filter(u=>u!==ME&&kickOk(u));
   h+='<div class="sec bf">💥 คู่แข่งทุกคนมีโล่ 🛡️<br>การ์ดเตะย้อนกลับเข้ารถตัวเอง</div>';
   if(own.length){h+='<div class="tgt"><div class="kt" data-team="'+mb+'"><b>👇 เลือกเพื่อนร่วมทีม 1 คน</b>'+own.map(uid=>chip('k',uid)).join('')+'</div></div>';need=1;bf=true;}
   else if(kickOk(ME))h+='<div class="bfx">😵</div><div class="hint">เพื่อนทุกคนมีโล่ <b style="color:#D9506E">คุณต้องเตะตัวเอง</b></div>';
   else h+='<div class="bfx">🛡️💸</div><div class="hint">ทุกคนมีโล่ รวมถึงคุณ<br><b style="color:#D9506E">ผู้เปิดการ์ด −1 กุศล</b></div>';}
  else{h+='<div class="hint">💪 คนโดนเตะมีเวลา 2 นาที เลือกจ่ายเพื่ออยู่ต่อได้ · 🛡️ = มีโล่ เลือกไม่ได้</div>';
   h+='<div class="tgt">'+T.map(b=>teamGroup('k',b,kmode==='all'?'เลือก 1 คน':'เลือกรวมได้ 3 คน')).join('')+'</div>';
   need=kmode==='all'?T.length:Math.min(3,T.reduce((a,b)=>a+members(b).filter(kickOk).length,0));}}
 else if(card==='pull'||card==='freeze'){
  h+=T.length?'<div class="tgt">'+T.map(b=>teamGroup('t',b,'')).join('')+'</div>':'<div class="hint">ไม่มีคู่แข่งให้เลือก</div>';need=T.length?1:0;
  if(card==='pull'&&members(mb).length+1>capOf(mb)){const own=members(mb).filter(u=>u!==ME);h+='<div class="sec">💼 ทีมเต็มโควตา ('+members(mb).length+'/'+capOf(mb)+') ต้องเลือกลูกทีม 1 คน "ถูกจ้างออก" ได้ค่าชดเชย 0.2 กุศล</div><div class="tgt"><div class="kt">'+own.map(uid=>chip('f',uid)).join('')+'</div></div>';need+=own.length?1:0;}}
 else if(card==='swap'){const own=members(mb);h+='<div class="sec">🙋 ลูกทีมเรา</div><div class="tgt"><div class="kt">'+own.map(uid=>chip('m',uid,uid===ME?' (คุณ)':'')).join('')+'</div></div><div class="sec">🔄 แลกกับ</div>'+(T.length?'<div class="tgt">'+T.map(b=>teamGroup('t',b,'')).join('')+'</div>':'<div class="hint">ไม่มีคู่แข่งให้แลก</div>');need=own.length&&T.length?2:0;}
 else if(card==='revive'){const k=kickedList();h+=k.length?'<div class="tgt"><div class="kt">'+k.map(uid=>chip('t',uid,'<small> → รถ '+R.team[uid]+'</small>')).join('')+'</div></div><div class="hint">💡 กลับรถทีมของตัวเอง</div>':'<div class="hint">ยังไม่มีคนโดนเตะ</div>';need=k.length?1:0;}
 if(!BOATCARD.has(card)&&card!=='cut')h+='<div class="row">'+(need?'<button class="btn" id="kickRnd">🎲 สุ่มให้</button>':'')+'<button class="btn '+(kick?'r':'g')+'" id="kickGo"'+(need?' disabled':'')+'>'+(kick&&!T.length?(need?'💥 เตะเพื่อน':kickOk(ME)?'🦶 รับชะตา':'😭 รับทราบ'):kick?'❌ เตะออก':'✨ ใช้การ์ด')+(need?' (0/'+need+')':'')+'</button></div>';
 if(!popScreen(h,{forced}))return;
 {const t=$('popBody').querySelector('.tgt');if(t&&keepTgt)t.scrollTop=keepTgt;}
 const body=$('popBody'),on=g=>[...body.querySelectorAll('[data-g="'+g+'"].on')].map(el=>el.dataset.uid);
 const count=()=>kick?on('k').length:on('t').length+on('f').length+on('m').length;
 const refresh=()=>{body.querySelectorAll('.kt').forEach(k=>k.classList.toggle('done',!!k.querySelector('.on')));const g=$('kickGo');if(g&&need){const n=count();g.disabled=n<need&&!(kick&&kmode==='one'&&n>=1);g.textContent=(bf?'💥 เตะเพื่อน':kick?'❌ เตะออก':'✨ ใช้การ์ด')+' ('+n+'/'+need+')';}};
 popTimer=setInterval(()=>{const cur=R.boxes.find(b=>b.id===id);if(!cur||cur.opened){closePop();ann('การ์ด'+CARD_TH[card]+'ถูกใช้แล้ว');return;}
  const ms=left(),k=$('kring');if($('kleft'))$('kleft').textContent=ms>0?fmt(ms):'🎲';if(k){k.style.setProperty('--left',Math.max(0,Math.min(1,ms/TARGET_TIME)).toFixed(4));k.classList.toggle('hot',ms<60000);}
  if(!BOATCARD.has(card)&&sig()!==snap)showTarget(id);},250);
 body.querySelectorAll('[data-boat]').forEach(el=>el.onclick=()=>useCard(id,{targetBoat:+el.dataset.boat}));
 body.querySelectorAll('[data-cut]').forEach(el=>el.onclick=()=>{const b=+el.dataset.cut,n=Math.min(2,rivals.length);if(cutSel.includes(b))cutSel=cutSel.filter(x=>x!==b);else if(cutSel.length<n)cutSel.push(b);else{cutSel.shift();cutSel.push(b);}showTarget(id);});
 if($('cutRnd'))$('cutRnd').onclick=()=>{const pool=rivals.filter(b=>!cutSel.includes(b)).sort(()=>Math.random()-.5);while(cutSel.length<Math.min(2,rivals.length)&&pool.length)cutSel.push(pool.pop());showTarget(id);};
 if($('cutGo'))$('cutGo').onclick=()=>{const sel=[...cutSel];cutSel=[];useCard(id,{boats:sel});};
 body.querySelectorAll('[data-kmode]').forEach(el=>el.onclick=()=>{kmode=el.dataset.kmode;showTarget(id);});
 body.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>{const g=el.dataset.g;
  if(g==='k'&&kmode==='one'&&!bf){if(!el.classList.contains('on')&&body.querySelectorAll('[data-g="k"].on').length>=3)return ann('เตะได้ไม่เกิน 3 คน',1);el.classList.toggle('on');}
  else if(g==='k'){el.closest('.kt').querySelectorAll('[data-g="k"]').forEach(x=>x.classList.toggle('on',x===el));}
  else body.querySelectorAll('[data-g="'+g+'"]').forEach(x=>x.classList.toggle('on',x===el));
  refresh();});
 if($('kickRnd'))$('kickRnd').onclick=()=>{const pickIn=list=>list.length?list[Math.floor(Math.random()*list.length)]:null;
  if(kick&&kmode==='all')body.querySelectorAll('.kt').forEach(k=>{if(k.querySelector('.on'))return;const c=pickIn([...k.querySelectorAll('[data-g="k"]')]);if(c)c.classList.add('on');});
  else if(kick){if(!on('k').length){[...body.querySelectorAll('[data-g="k"]')].sort(()=>Math.random()-.5).slice(0,bf?1:3).forEach(x=>x.classList.add('on'));}}
  else for(const g of ['t','f','m'])if(!on(g).length){const c=pickIn([...body.querySelectorAll('[data-g="'+g+'"]')]);if(c)c.classList.add('on');}
  refresh();};
 if($('kickGo'))$('kickGo').onclick=()=>{if(need&&count()<need&&!(kick&&kmode==='one'&&count()>=1))return ann('เลือกให้ครบก่อนนะ',1);
  if(kick)return useCard(id,card==='kick'?{mode:kmode,targets:on('k')}:{targets:on('k')});
  if(card==='swap')return useCard(id,{mine:on('m')[0],theirs:on('t')[0]});
  if(card==='pull')return useCard(id,{uid:on('t')[0],...(on('f')[0]?{fire:on('f')[0]}:{})});
  return useCard(id,on('t')[0]?{uid:on('t')[0]}:{});};
 refresh();}
/* fix15 ข้อเสนออยู่ต่อ: โดนเตะแล้วมี 2 นาที (บังคับตอบ ไม่มีปุ่มปิด) */
const STAY_IMG={merit:'images/honey-face-happy.webp',hat:'images/honey-sailorhat.webp',mb:'images/animals-item-musicbox.webp',wool:'images/alpaca-mat-wool.webp',pestle:'images/animals-item-pestle.webp',coin:'images/s6kd-coin.webp'};
const STAY_NAME={merit:'กุศล',hat:'หมวกทีม',mb:'กล่องดนตรี',wool:'ขนอัลปาก้า',pestle:'สากกะเบือ',coin:'เหรียญวันเด็ก'};
let stayAsked=0,stayOpen=false;
function myBag(){const g=JSON.parse(Host.get('s3all-v1')||'{}');return {merit:g.merit||0,hat:Number(g.bag?.item?.hat)||0,mb:Number(g.bag?.item?.musicbox)||0,wool:Number(g.sub?.alpaca?.bag?.wool)||0,pestle:Number(g.bag?.item?.pestle)||0,coin:Number(Host.coins)||0,raw:g};}
/* fix18: ย่อหน้าต่างข้อเสนอไว้ก่อน (ไปเปิดกล่องสุ่ม/หาของได้) · ปุ่มเม็ดเล็กนับถอยหลัง แตะเพื่อกลับมาตัดสินใจ */
let offMin=false,offPillT=0;
function minOffer(){offMin=true;forced=null;stayOpen=false;closePop();offPill();}
function offPill(){clearInterval(offPillT);let p=$('offPill');if(!p){p=document.createElement('button');p.id='offPill';p.type='button';p.className='offpill';document.body.appendChild(p);}
 p.onclick=()=>{offMin=false;p.remove();clearInterval(offPillT);showOffer();};
 const tick=()=>{const cur=R.offers?.[ME];if(!cur){offMin=false;clearInterval(offPillT);$('offPill')?.remove();return;}const ms=cur.until-clock();p.innerHTML='🦶 '+(cur.swim?'วิ่งกลับ?':'อยู่ต่อ?')+' <b>⏳ '+(ms>0?fmt(ms):'0:00')+'</b>';p.classList.toggle('hot',ms<60000);
  if(ms<=-1500&&!acting&&Date.now()-stayAsked>8000){stayAsked=Date.now();action({type:'stay',accept:null},true);}};tick();offPillT=setInterval(tick,500);}
function showOffer(){const o=R.offers?.[ME];if(!o){if(stayOpen){stayOpen=false;if(forced==='offer')closePop();}return;}
 if(forced&&forced!=='offer')return;forced='offer';stayOpen=true;if(o.swim)return swimOffer(o);const c=stayCost(o.n),have=myBag(),okAll=Object.keys(c).every(k=>have[k]>=c[k]);
 const row=k=>'<div class="sc '+(have[k]>=c[k]?'ok':'no')+'">'+(k==='merit'?'<span class="e">🙏</span>':'<img src="'+STAY_IMG[k]+'" alt="">')+'<b>'+STAY_NAME[k]+'</b><span>'+Number(c[k]).toLocaleString()+'</span><small>มี '+Number(have[k]).toLocaleString()+'</small></div>';
 if(!popScreen('<div class="stay"><div class="sh">🦶 คุณโดนเตะจากรถ '+o.by+'!</div><p class="q">คุณยังคิดว่าคุณ มีประโยชน์กับการแข่งรถครั้งนี้หรือไม่ ถ้ามีประโยชน์คุณควรที่จะอยู่ต่อ นี่คือข้อเสนอสำหรับคุณ</p><div class="kclock"><div class="kring" id="sring"><span id="sleft">'+fmt(o.until-clock())+'</span></div><small>'+(o.n>1?'ครั้งที่ '+o.n+' จ่าย ×'+(BOAT_STAY_MULT[o.n-1]||o.n)+'<br>':'')+'ไม่ตอบในเวลา: ของครบ = อยู่ต่ออัตโนมัติ</small></div><div class="scost">'+Object.keys(c).map(row).join('')+'</div><div class="sgain">🎁 อยู่ต่อแล้วได้ <b>🙏 +'+BOAT_STAY_GAIN.toLocaleString()+'</b> กุศล · 🛡️ <b class="shb">โล่กันเตะ 30 นาที</b></div>'+(o.n>=2?'<div class="hint">⚠️ ถ้าโดนเตะครั้งหน้า (ครั้งที่ 3) จะตกรถ ต้องวิ่งกลับรถ</div>':'')+'<div class="row"><button class="btn g" id="stayYes"'+(okAll?'':' disabled')+'>💪 พี่จะอยู่</button><button class="btn gray" id="stayNo">พี่คิดว่าพี่ไม่เหมาะสม</button></div>'+(okAll?'':'<div class="hint">ของยังไม่ครบ ไปหาของก่อนได้ แล้วกลับมากดอยู่ต่อ</div>')+'<button class="btn ghost offmin" id="stayMin">🔽 ย่อไว้ก่อน ไปหาของ</button></div>',{forced:'offer'}))return;
 const answer=async accept=>{const out=await action({type:'stay',accept});if(ok(out)){forced=null;stayOpen=false;closePop();const r=out.stay||{};if(r.stay){fx('coins',W/2,H*.45,22);shieldPop();}else ann('💦 คุณออกจากรถแล้ว',1);}};
 $('stayYes').onclick=()=>answer(true);$('stayNo').onclick=()=>answer(false);$('stayMin').onclick=minOffer;
 popTimer=setInterval(()=>{const cur=R.offers?.[ME];if(!cur){forced=null;stayOpen=false;closePop();const last=R.lastStay;if(last?.uid===ME)ann(last.stay?'💪 อยู่ต่ออัตโนมัติ ได้ +'+BOAT_STAY_GAIN.toLocaleString()+' กุศล':'💦 หมดเวลา คุณออกจากรถแล้ว',!last.stay);return;}
  const ms=cur.until-clock(),k=$('sring');if($('sleft'))$('sleft').textContent=ms>0?fmt(ms):'⏳';if(k){k.style.setProperty('--left',Math.max(0,Math.min(1,ms/BOAT_STAY_TIME)).toFixed(4));k.classList.toggle('hot',ms<30000);}
  if(ms<=-1500&&!acting&&Date.now()-stayAsked>8000){stayAsked=Date.now();action({type:'stay',accept:null},true);}},250);}
function reopenForced(){if(forced==='offer'){if(!$('pop').classList.contains('on'))showOffer();return;}if(forced&&!$('pop').classList.contains('on'))showTarget(forced);else if(forced)ann('เลือกคนที่จะเตะให้เสร็จก่อนนะ 🦶');}
/* การ์ดเตะที่ฉันเปิดค้างอยู่ (เช่น รีเฟรชหน้า) → เปิดหน้าบังคับเลือกให้อีกครั้ง */
function checkForced(){if(forced||acting||R.status!=='running'||isKicked(ME)||$('pop').classList.contains('on'))return;const box=R.boxes.find(b=>!b.opened&&isKick(b.card)&&b.picked!==undefined&&mine(b)&&b.boat===myBoat());if(box)showTarget(box.id);}
async function useCard(id,extra){const box=R.boxes.find(b=>b.id===id);if(!box)return closePop();const card=box.card;
 const out=await action({type:'card',box:id,index:box.picked,...extra});
 if(ok(out)){forced=null;if(!(out.meritSelf||[]).some(m=>m.merit>0&&(!m.title||/ของขวัญ/.test(m.title))))closePop();if(card!=='merit')ann('ใช้การ์ด'+CARD_TH[card]+'แล้ว');return out;}
 if(out?.error&&/ใช้ไปแล้ว/.test(out.error))closePop();return null;}
/* กุศลการ์ด: ผู้กดเห็นจากผลตอบกลับ · เพื่อนร่วมทีมเห็นทันทีจาก world/boat (meritTo) แล้วดึง ledger เข้ากระเป๋าครั้งเดียว */
const meritShown=new Set();
function meritBoxOf(boat,race){return (race?.boxes||[]).filter(b=>b.opened&&(b.card==='merit'||b.card==='gift')&&b.boat===boat&&(b.meritTo||[]).includes(ME)).sort((a,b)=>(b.usedAt||0)-(a.usedAt||0))[0];}
function selfMerit(m,race){const box=meritBoxOf(m.boat,race);if(box){if(meritShown.has(box.id))return;meritShown.add(box.id);}meritPop(m);}
function mateMerit(e,tries=0){if(meritShown.has(e.id))return;if(acting&&tries<30)return setTimeout(()=>mateMerit(e,tries+1),400);meritShown.add(e.id);meritPop({boat:e.boat,merit:e.meritAmt||.2,gift:e.card==='gift'},true);pullLedger();}
async function pullLedger(n=0){try{await Host.cloud('ledger',{type:'status'});}catch(e){if(n<3)setTimeout(()=>pullLedger(n+1),2500);}}
function meritPop(m,mate){const amt='+'+Number(m.merit||.2).toLocaleString(),gift=m.gift||Number(m.merit)===.3;fx('coins',W/2,H*.42,gift?30:18);
 if(mate&&$('pop').classList.contains('on'))return ann((gift?'🎁 ทีมรถ '+m.boat+' เปิดกล่องของขวัญ ':'🪙 ทีมรถ '+m.boat+' ได้การ์ดกุศล ')+amt+' กุศล เข้ากระเป๋าแล้ว');
 if(!popScreen('<img class="face" src="'+IMG.happy+'"><div class="res">'+(gift?'🎁 ทีมรถ '+m.boat+' เปิดกล่องของขวัญเส้น 300!':'🎉 ทีมรถ '+m.boat+' ได้การ์ดกุศล!')+'<small>🪙 '+amt+' กุศล เข้ากระเป๋าแล้ว'+(mate?' (เพื่อนร่วมทีมเปิด)':'')+'</small></div><div class="row"><button class="btn g" id="gotIt">รับแล้ว</button></div>'))return ann('🪙 การ์ดกุศลทีม '+amt+' กุศล');$('gotIt').onclick=closePop;}
/* เอฟเฟกต์ในฉากจากเหตุการณ์ */
const boatXY=b=>{const y=yOf(R.p[b-1]||0);return [laneX(b,y),y];};
const who=uid=>uid?label(uid):'';
function play(evs,src){const used=new Set(evs.filter(e=>e.type==='card').map(e=>e.id));for(const e of evs){try{
 if(e.type==='supply'){const [x,y]=boatXY(e.boat);fx('splash',x,y+22,14);fx('floatText',x,y-46,'+'+e.n,'#FFF6C8');fx('boatClass',boatEls[e.boat-1],'surge',800);}
 else if(e.type==='box')fx('lineGlow',lineEls[e.line]);
 else if(e.type==='pick'&&!(used.has(e.id)&&e.card!=='supply'&&e.card!=='merit'))fx('banner',e.card,'🚗 รถ '+e.boat+' เปิดได้ <b>'+cardName(e.card)+'</b>'+(needsTarget(e.card)&&!e.used?'<small>⏳ มีเวลาเลือกเป้า 10 นาที</small>':''));
 else if(e.type==='card')cardFx(e,src);
 else if(e.type==='finish')finishFx(e.boat);
 }catch(err){}}}
function cardFx(e,src){const [x,y]=boatXY(e.boat);newCardFx(e,src);burnCardFx(e);if(e.card==='kick')bxShake();
 if(e.card==='supply'){fx('boatClass',boatEls[e.boat-1],'boost',2600);fx('streaks',x,y,'#E3FFEE',12);fx('splash',x,y+40,18,'#C9FFE0');fx('floatText',x+10,y-50,'🚀 +10','#7DFFB0');}
 if(e.card==='cut'){const ts=e.targets?.length?e.targets:e.target?[e.target]:[],n=e.targets?.length?20:10;ts.forEach((t,i)=>setTimeout(()=>{const [tx,ty]=boatXY(t);fx('pumpkin',tx,ty-10,()=>{fx('boatClass',boatEls[t-1],'hit',1000);fx('floatText',tx+10,ty-50,'💥 −'+n,'#FF8A8A');});},i*350));if(ts.length)fx('banner','cut','🎁 รถ '+e.boat+' ตัดเสบียง <b>รถ '+ts.join(' และ ')+'</b> ถอยคันละ '+n);}
 if(e.card==='merit'||e.card==='gift'){fx('coins',x,y,e.card==='gift'?30:22);fx('floatText',x+10,y-60,(e.card==='gift'?'🎁 +':'🪙 +')+Number(e.meritAmt||.2).toLocaleString(),'#FFE27A');if((e.meritTo||[]).includes(ME)&&src!=='self')setTimeout(()=>mateMerit(e),1200);}
 if(e.card==='stop'){[1,2,3,4,5].filter(b=>b!==e.boat).forEach((b,i)=>{const [bx,by]=boatXY(b);setTimeout(()=>fx('iceRing',bx,by),i*120);});fx('banner','stop','🧊 รถ '+e.boat+' ใช้การ์ด<b>หยุดรถ</b><small>ทีมอื่นส่งเสบียงไม่ได้ 30 นาที</small>');}
 const bf=isKick(e.card)?R.boxes.find(b=>b.id===e.id)?.backfire:null;
 if(bf){bxShake();fx('explode',x,y,['#FF4D7A','#FFB3C1','#FFFFFF','#FF2E63'],30);if(bf.v){fx('nameFly',x,y-20,label(bf.v),x<W/2?-1:1);fx('banner','kick2','💥 รถ '+e.boat+' เตะพลาด! <b>'+label(bf.v)+'</b> ตกรถตัวเอง<small>คู่แข่งทุกคนมีโล่ 🛡️</small>');}
  else fx('banner','kick2','💸 รถ '+e.boat+' เตะพลาด! ทุกคนมีโล่ 🛡️<small>คนเปิดการ์ดเสีย 1 กุศล</small>');}
 else if(isKick(e.card)){const v=e.victims||[];v.forEach((uid,i)=>{const b=R.team[uid];if(!b)return;const [bx,by]=boatXY(b);setTimeout(()=>fx('nameFly',bx,by-20,label(uid),bx<W/2?-1:1),i*160);});
  fx('banner',e.card,v.length?'🦶 รถ '+e.boat+' เตะ <b>'+v.map(label).join(', ')+'</b>!<small>⏳ มีเวลา 2 นาทีตัดสินใจอยู่ต่อ</small>':'🦶 รถ '+e.boat+' ใช้การ์ดเตะ (ไม่มีคู่แข่งให้เตะ)');}
 if(e.card==='reviveall'&&e.revivedAll?.length){bxNews('😇 รถ '+e.boat+' ชุบชีวิตทุกทีม! '+e.revivedAll.map(label).join(', '));e.revivedAll.forEach((u,i)=>setTimeout(()=>{const to=R.team[u],[tx,ty]=boatXY(to);bx('bx-beam','',tx,0,2100,{height:pct(ty,H)});bx('bx-angel','😇',tx,ty-60,2100);fx('sparkles',tx,ty-40,14,'#FFF3B0',60);},500+i*300));if(e.revivedAll.includes(ME))setTimeout(()=>ann('💫 คุณได้รับการชุบชีวิต กลับรถ '+R.team[ME]+' แล้ว!'),1800);}}
/* fix14 เอฟเฟกต์การ์ดใหม่ (เลเยอร์ DOM ในฉาก) */
function bx(cls,html,x,y,ms,style){const s=$('stage');if(!s)return null;const d=document.createElement('div');d.className='bx '+cls;if(html!=null)d.innerHTML=html;if(x!=null){d.style.left=pct(x,W);d.style.top=pct(y,H);}if(style)Object.assign(d.style,style);s.appendChild(d);if(ms)setTimeout(()=>d.remove(),ms);return d;}
function bxNews(t){bx('bx-news','<div>'+t+'</div>',null,null,2700);}
function bxShake(){const s=$('stage');s.classList.remove('bx-shake');void s.offsetWidth;s.classList.add('bx-shake');setTimeout(()=>s.classList.remove('bx-shake'),600);}
function bxArc(fromB,toB,emo,dy){const [x1,y1]=boatXY(fromB),[x2,y2]=boatXY(toB),sc=$('stage').getBoundingClientRect().width/W;const dx=(x2-x1)*sc,ddy=(y2-y1)*sc;bx('bx-arc',emo,x1,y1-(dy||0),1400,{offsetPath:'path("M 0 0 Q '+(dx/2).toFixed(1)+' -90 '+dx.toFixed(1)+' '+ddy.toFixed(1)+'")'});}
function bxInk(){if(document.getElementById('bxInk'))return;const o=document.createElement('div');o.id='bxInk';o.className='bx-inkwrap';document.body.appendChild(o);
 for(let i=0;i<7;i++){const s=18+Math.random()*22,d=document.createElement('div');d.className='bx-ink';Object.assign(d.style,{left:(Math.random()*80)+'%',top:(15+Math.random()*65)+'%',width:s+'%',animationDelay:i*.08+'s'});const wipe=()=>{if(d.classList.contains('wipe'))return;d.classList.add('wipe');setTimeout(()=>{d.remove();if(!o.querySelector('.bx-ink'))o.remove();},400);};d.addEventListener('pointerdown',wipe);d.addEventListener('pointerenter',e=>{if(e.buttons)wipe();});o.appendChild(d);}
 const tip=document.createElement('div');tip.className='bx-inktip';tip.textContent='🧽 ถูจอเพื่อเช็ดหมึก!';o.appendChild(tip);setTimeout(()=>tip.remove(),2600);
 setTimeout(()=>o.remove(),300000);}
function bxFrost(){const o=document.createElement('div');o.className='bx-frost';document.body.appendChild(o);for(let i=0;i<14;i++){const f=document.createElement('i');f.textContent='❄';f.style.left=Math.random()*100+'%';f.style.top=Math.random()*100+'%';f.style.animationDelay=Math.random()*.6+'s';o.appendChild(f);}setTimeout(()=>o.remove(),4200);}
function newCardFx(e,src){const [x,y]=boatXY(e.boat),nm=uid=>'<b>'+label(uid)+'</b>';
 if(e.card==='pull'&&e.pulled){bxNews('🏴‍☠️ รถ '+e.boat+' ดึง '+label(e.pulled)+' จากรถ '+e.from+'!');setTimeout(()=>{bxArc(e.from,e.boat,'🐷',10);setTimeout(()=>{fx('splash',x,y+20,16);fx('floatText',x,y-50,'✨ ลูกทีมใหม่','#E8D8FF');},1250);
   if(e.fired){setTimeout(()=>{fx('nameFly',x,y-20,label(e.fired),x<W/2?-1:1);fx('banner','pull','💼 '+nm(e.fired)+' ถูกจ้างออกจากรถ '+e.boat+'<small>ได้ค่าชดเชย 0.2 กุศล</small>');},1600);if(e.fired===ME)setTimeout(()=>ann('💼 คุณถูกจ้างออกจากรถ '+e.boat+' ได้ค่าชดเชย 0.2 กุศล'),2400);}},500);
  if(e.pulled===ME)setTimeout(()=>ann('🏴‍☠️ คุณถูกดึงไปอยู่รถ '+e.boat+' แล้ว'),1800);}
 if(e.card==='swap'&&e.swap){const [a,b2]=e.swap,ob=e.target;bxNews('🔄 รถ '+e.boat+' สลับ '+label(a)+' ⇄ '+label(b2));setTimeout(()=>{bxArc(e.boat,ob,'🐷');bxArc(ob,e.boat,'🐽');setTimeout(()=>{const [ox,oy]=boatXY(ob);fx('splash',x,y+20,14);fx('splash',ox,oy+20,14);},1250);},500);
  if(a===ME||b2===ME)setTimeout(()=>ann('🔄 คุณถูกสลับไปอยู่รถ '+R.team[ME]+' แล้ว'),1800);}
 if(e.card==='revive'&&e.revived){const to=e.target,[tx,ty]=boatXY(to);bxNews('💫 ชุบชีวิต '+label(e.revived)+' กลับรถ '+to+'!');setTimeout(()=>{bx('bx-beam','',tx,0,2100,{height:pct(ty,H)});bx('bx-angel','😇',tx,ty-60,2100);fx('sparkles',tx,ty-40,16,'#FFF3B0',60);setTimeout(()=>fx('floatText',tx,ty-50,'💫 กลับมาแล้ว!','#FFE9A8'),900);
   if(e.full)fx('banner','revive','💫 รถ '+e.from+' เต็ม <b>'+label(e.revived)+'</b> จึงไปรถ '+to+'<small>รถที่คนน้อยที่สุด</small>');},500);
  if(e.revived===ME)setTimeout(()=>ann('💫 คุณได้รับการชุบชีวิต กลับมาอยู่รถ '+to+' แล้ว!'),1800);}
 if(e.card==='debt'&&e.target){const [tx,ty]=boatXY(e.target);bxNews('💸 รถ '+e.boat+' หักกุศลรถ '+e.target+' คนละ 5!');setTimeout(()=>{fx('explode',tx,ty,['#ffd54a','#ff8a3c','#c8263f','#fff3b8'],26);fx('coins',tx,ty,18);},500);}
 if(e.card==='ink'&&e.target){const [tx,ty]=boatXY(e.target);bxNews('🐙 รถ '+e.boat+' พ่นหมึกใส่รถ '+e.target+'!');setTimeout(()=>{fx('explode',tx,ty,['#2a1d3a','#120a1c','#5A3A8A','#3A2A5A'],26);if(e.target===myBoat()&&!isKicked(ME))bxInk();},500);}
 if(e.card==='freeze'&&e.frozen){const b=R.team[e.frozen]||e.target,[tx,ty]=boatXY(b);bxNews('🧊 รถ '+e.boat+' แช่แข็ง '+label(e.frozen)+' 60 นาที!');setTimeout(()=>{fx('iceRing',tx,ty);bx('bx-icecube','',tx,ty,4200);bx('bx-tag','🧊 '+label(e.frozen)+' ส่งไม่ได้ 60:00',tx,ty+40,4200);if(e.frozen===ME)bxFrost();},500);}
 if(e.card==='crab'&&e.target){const [tx,ty]=boatXY(e.target);bxNews('🦀 รถ '+e.boat+' ส่งปูหนีบรถ '+e.target+'!');setTimeout(()=>{bx('bx-pincher','🦀',tx+40,ty,4200);bx('bx-tag','🦀 รอส่งเพิ่ม 30 นาที',tx,ty+40,4200);fx('boatClass',boatEls[e.target-1],'hit',1000);},500);}
}
function wreckFx(b){const [x,y]=boatXY(b);bxNews('🎈 รถ '+b+' พัง! ไม่เหลือลูกทีม');setTimeout(()=>{bx('bx-sink','',x,y+10,2500);for(let i=0;i<8;i++)setTimeout(()=>bx('bx-bub','',x+(Math.random()*40-20),y+10,1700),i*180);bx('bx-ghost','🎈',x,y-50,2700);},500);}
function finishFx(b){const [x,y]=boatXY(b);fx('finale',x,y);setTimeout(()=>fx('trophy','รถ '+b+' '+BOATS[b-1][0]+' ชนะ!'),700);}

/* แอดมิน: จัดทีม เสบียง และเพิ่มคนมาสาย */
async function freshRoster(){try{roster=await Host.roster();}catch(e){ann(e.message,true);}}
async function teamsAction(input){const out=await action(input);return ok(out);}
async function openTeam(){if(!ADMIN)return;open('<h3>👥 จัดทีม</h3><div class="hint">กำลังโหลดรายชื่อล่าสุด…</div>');await freshRoster();
 const counts=b=>Object.values(R.team).filter(v=>v===b).length,free=players().filter(p=>!R.team[p.uid]);
 if(R.status==='running'||R.status==='paused'){
  open('<h3>➕ เพิ่มคนมาสาย</h3><div class="hint">เริ่มแข่งแล้ว เพิ่มได้เฉพาะคนที่ยังไม่มีทีม (ย้ายทีมไม่ได้)</div>'+(free.length?free.map(p=>'<div class="tg"><b>'+label(p.uid)+'</b><div class="bs">'+BOATS.map((b,i)=>'<button style="background:'+b[2]+'" data-late="'+esc(p.uid)+'" data-b="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div></div>').join(''):'<div class="hint">ทุกคนมีทีมแล้ว</div>'));
  $('sb').querySelectorAll('[data-late]').forEach(el=>el.onclick=()=>{const uid=el.dataset.late,b=+el.dataset.b;open('<h3>เพิ่ม '+label(uid)+' เข้ารถ '+b+'?</h3><div class="hint">ย้ายทีมภายหลังไม่ได้จนรีเซ็ต</div><div class="row"><button class="btn g" id="lateYes">ยืนยัน</button><button class="btn gray" id="lateNo">ยกเลิก</button></div>');$('lateNo').onclick=openTeam;$('lateYes').onclick=async()=>{if(await teamsAction({type:'addMember',uid,boat:b})){ann('เพิ่ม '+label(uid)+' เข้ารถ '+b+' แล้ว');openTeam();}};});
  return;}
 if(R.status!=='setup'){open('<h3>👥 จัดทีม</h3><div class="hint">รีเซ็ตการแข่งขันก่อนจัดทีมรอบใหม่</div>');return;}
 open('<h3>👥 จัดทีม</h3><div class="hint">ยังไม่มีทีม '+free.length+' คน • แตะรถเพื่อเลือกสมาชิก</div>'+BOATS.map((b,i)=>'<button class="opt" data-team="'+(i+1)+'"><img src="'+IMG['b'+(i+1)]+'"><b>รถ '+(i+1)+' '+b[0]+'<small>'+members(i+1).map(label).join(', ')+'</small></b><span>'+counts(i+1)+' คน</span></button>').join('')+
  '<div class="row"><button class="btn" id="reuse">♻️ ใช้ทีมเดิม</button><button class="btn" id="shuffle">🎲 สุ่มทีม</button></div><div class="row"><button class="btn" id="supplyMenus">🍱 ตั้งเสบียงแต่ละทีม</button><button class="btn g" id="raceStart">🏁 เริ่มการแข่งขัน</button></div>');
 $('sb').querySelectorAll('[data-team]').forEach(el=>el.onclick=()=>openPick(+el.dataset.team,true));$('supplyMenus').onclick=()=>selectMenus(1);
 $('reuse').onclick=async()=>{const ids=new Set(players().map(p=>p.uid)),team=Object.fromEntries(Object.entries(R.lastTeam||{}).filter(([uid,b])=>ids.has(uid)&&b>=1&&b<=5));if(!Object.keys(team).length)return ann('ยังไม่มีทีมจากรอบที่แล้ว',1);const dropped=Object.keys(R.lastTeam).length-Object.keys(team).length;if(await teamsAction({type:'teams',team,drop:true})){ann('ใช้ทีมเดิมแล้ว'+(dropped?' (ตัด '+dropped+' คนที่ไม่ได้อนุมัติแล้ว)':''));openTeam();}};
 $('shuffle').onclick=()=>{const ids=new Set(players().map(p=>p.uid)),picked=Object.keys(R.team).filter(u=>ids.has(u)),all=players().map(p=>p.uid);
  open('<h3>🎲 สุ่มทีม</h3><div class="hint">แบ่งเท่าๆ กัน 5 คัน</div><div class="row">'+(picked.length?'<button class="btn" id="rndPicked">สุ่มคนที่จัดแล้ว ('+picked.length+')</button>':'')+'<button class="btn g" id="rndAll">สุ่มทุกคน ('+all.length+')</button></div><div class="row"><button class="btn gray" id="rndNo">ยกเลิก</button></div>');
  const run=async pool=>{const a=[...pool],rnd=new Uint32Array(a.length);crypto.getRandomValues(rnd);for(let i=a.length-1;i>0;i--){const j=rnd[i]%(i+1);[a[i],a[j]]=[a[j],a[i]];}const team=Object.fromEntries(a.map((u,i)=>[u,i%5+1]));if(await teamsAction({type:'teams',team,drop:true})){ann('สุ่มทีมแล้ว');openTeam();}};
  if($('rndPicked'))$('rndPicked').onclick=()=>run(picked);$('rndAll').onclick=()=>run(all);$('rndNo').onclick=openTeam;};
 $('raceStart').onclick=async()=>{if(await teamsAction({type:'start'})){closeAll();ann('🏁 เริ่มการแข่งขันแล้ว');}};}
async function openPick(b,fresh){if(!ADMIN||R.status!=='setup')return;if(!fresh){open('<h3>เลือกสมาชิกรถ '+b+'</h3><div class="hint">กำลังโหลดรายชื่อล่าสุด…</div>');await freshRoster();}
 const ids=new Set(players().map(p=>p.uid)),selected=new Set(members(b).filter(u=>ids.has(u)));
 const render=()=>{open('<h3>เลือกสมาชิกรถ '+b+' '+BOATS[b-1][0]+'</h3><div class="hint">เลือกแล้ว '+selected.size+' คน • คนที่อยู่คันอื่นจะถูกย้ายมาคันนี้</div>'+players().map(p=>{const other=R.team[p.uid]&&R.team[p.uid]!==b&&!selected.has(p.uid)?R.team[p.uid]:0;return '<button class="opt'+(selected.has(p.uid)?' sel':'')+'" data-uid="'+esc(p.uid)+'"><b>'+(selected.has(p.uid)?'✅ ':'⬜ ')+label(p.uid)+'</b>'+(other?'<span class="tagx">อยู่รถ '+other+' แล้ว</span>':'')+'</button>';}).join('')+'<div class="row"><button class="btn gray" id="backTeam">กลับ</button><button class="btn g" id="saveTeam">บันทึกทีม</button></div>');
  $('sb').querySelectorAll('[data-uid]').forEach(el=>el.onclick=()=>{selected.has(el.dataset.uid)?selected.delete(el.dataset.uid):selected.add(el.dataset.uid);render();});$('backTeam').onclick=openTeam;
  $('saveTeam').onclick=async()=>{const team={...R.team};for(const uid of Object.keys(team))if(team[uid]===b)delete team[uid];for(const uid of selected)team[uid]=b;
   // ส่งทั้งแบบรายคัน (เซิร์ฟเวอร์ใหม่) และทั้งรายการ (เผื่อเซิร์ฟเวอร์รุ่นเก่า)
   if(await teamsAction({type:'teams',boat:b,members:[...selected],team})){ann('บันทึกรถ '+b+' แล้ว');openTeam();}};};render();}
function selectMenus(b){const selected=new Set(R.menus?.[b]||[]),foods=CATALOG.filter(c=>c.p.startsWith('food.')||c.p.startsWith('gfood.'));
 const boatFoods=BOAT_DISHES.map(k=>foods.find(c=>c.k===k)).filter(Boolean),other=foods.filter(c=>!BOAT_DISHES.includes(c.k));
 /* fix29: เมนูลิง 6 (bird.mkdish-*) + เมนูหมึก 8 (fishing.sqdish-*) ตั้งเป็นเสบียงได้ */const dd=a=>a.filter((c,i,x)=>x.findIndex(y=>y.k===c.k)===i),mkF=dd(CATALOG.filter(c=>/^bird\.mkdish-/.test(c.p))),sqF=dd(CATALOG.filter(c=>/^fishing\.sqdish-/.test(c.p)));
 const row=c=>'<button class="opt'+(selected.has(c.k)?' sel':'')+'" data-menu="'+c.k+'"><img src="images/'+c.i+'"><b>'+(selected.has(c.k)?'✅ ':'⬜ ')+esc(c.n)+'</b></button>';
 const alpRow=([id,[st,n]])=>{const k='alp-'+id;return '<button class="opt'+(selected.has(k)?' sel':'')+'" data-menu="'+k+'"><img src="images/alpaca-'+id+'.webp"><b>'+(selected.has(k)?'✅ ':'⬜ ')+esc(n)+'<small>'+STARS(st)+' • 🙏 '+BOAT_STAR_MERIT[st]+'/ชิ้น</small></b></button>';};
 const render=()=>{open('<h3>🍱 เสบียงรถ '+b+'</h3><select id="menuBoat">'+BOATS.map((v,i)=>'<option value="'+(i+1)+'" '+(i+1===b?'selected':'')+'>รถ '+(i+1)+' '+v[0]+(R.menus?.[i+1]?.length?' ✅':'')+'</option>').join('')+'</select><div class="hint">เลือก 1–'+MENU_MAX+' เมนู • เลือกแล้ว '+selected.size+'/'+MENU_MAX+' • ผู้เล่นเห็นเมื่อเริ่มแข่ง</div><div class="sec">🚗 เมนูรถ</div>'+boatFoods.map(row).join('')+'<div class="sec">🥤 เครื่องดื่มป่า</div>'+CATALOG.filter(c=>c.p.startsWith('drink.')).map(row).join('')+'<div class="sec">🦙 ของแปรรูปอัลปาก้า</div>'+Object.entries(BOAT_ALPACA).map(alpRow).join('')+'<div class="sec">🐒 เมนูลิง (ซาฟารี)</div>'+mkF.map(row).join('')+'<div class="sec">🦑 เมนูหมึก (ท่าตกหมึก)</div>'+sqF.map(row).join('')+'<div class="sec">🍲 อาหารอื่นที่ใช้ได้</div>'+other.map(row).join('')+'<div class="row"><button class="btn gray" id="backTeam">กลับ</button><button class="btn g" id="saveMenus" '+(selected.size>=1&&selected.size<=MENU_MAX?'':'disabled')+'>บันทึกเสบียง</button></div>');
  $('menuBoat').onchange=()=>selectMenus(+$('menuBoat').value);$('backTeam').onclick=openTeam;
  $('sb').querySelectorAll('[data-menu]').forEach(el=>el.onclick=()=>{const k=el.dataset.menu;if(selected.has(k))selected.delete(k);else if(selected.size<MENU_MAX)selected.add(k);else ann('เลือกได้ไม่เกิน '+MENU_MAX+' เมนู',1);render();});
  $('saveMenus').onclick=async()=>{if(await teamsAction({type:'menus',boat:b,menus:[...selected]})){ann('บันทึกเสบียงรถ '+b+' แล้ว');selectMenus(b<5?b+1:1);}};};render();}
$('logBtn').onclick=()=>open('<h3>📜 รายการล่าสุด</h3>'+(R.log.length?R.log.map(x=>'<p>'+esc(thaiLog(x))+'</p>').join(''):'<div class="hint">ยังไม่มีรายการ</div>'));
{const rb=document.getElementById('rainBtn');if(rb){rb.hidden=!ADMIN;rb.onclick=()=>{if(R.status!=='running')return ann('เรียกฝนกุศลได้ระหว่างแข่งเท่านั้น',1);if(R.rain&&!R.rain.done)return ann('ฝนกุศลกำลังตกอยู่',1);rainMount().openAdmin();};}}
/* fix38 📊 สถิติไอเทมที่ใช้ส่งรถ: รอบนี้ + รวมย้อนหลัง 12 รอบ (เฉพาะแอดมิน) */
async function openItemStats(){open('<h3>📊 สถิติเสบียง</h3><p>กำลังโหลด…</p>');const out=await action({type:'itemStats'},true);if(!out||out.error||!out.stats){open('<h3>📊 สถิติเสบียง</h3><p>'+esc((out&&out.error)||'โหลดไม่ได้')+'</p>');return;}const st=out.stats;
 const table=(items,title)=>{const rows=Object.entries(items||{}).sort((a,b)=>b[1]-a[1]);const tot=rows.reduce((a,x)=>a+x[1],0)||1;if(!rows.length)return '<h4>'+title+'</h4><p class="hint">ยังไม่มีการส่ง</p>';return '<h4>'+title+' <small>(รวม '+tot.toLocaleString('en-US')+' ชิ้น)</small></h4>'+rows.slice(0,25).map(([k,n],i)=>'<div class="stat"><b>'+(i+1)+'</b><img src="'+menuImg(k)+'" onerror="this.style.visibility=\'hidden\'"><span>'+esc(menuName(k))+'</span><em>'+n.toLocaleString('en-US')+' · '+Math.round(n/tot*100)+'%</em></div>').join('');};
 const all={};for(const h of st.hist||[])for(const [k,n] of Object.entries(h.items||{}))all[k]=(all[k]||0)+n;for(const [k,n] of Object.entries(st.cur||{}))all[k]=(all[k]||0)+n;
 open('<h3>📊 สถิติเสบียงที่ใช้ส่งรถ</h3><style>.stat{display:flex;align-items:center;gap:.4rem;padding:.2rem 0;border-bottom:1px dashed #0002;font-size:.85rem}.stat b{width:1.4rem;color:#a55}.stat img{width:26px;height:26px;object-fit:contain}.stat span{flex:1}.stat em{font-style:normal;color:#555}</style>'+table(st.cur,'รอบนี้'+(st.round?' (เริ่ม '+new Date(st.round).toLocaleString('th-TH',{hour12:false,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+')':''))+table(all,'รวม '+((st.hist||[]).length+1)+' รอบล่าสุด')+'<p class="hint">นับทุกครั้งที่ส่งเสบียง (เมนู/ของแปรรูปอัลปาก้า) และถาดนางฟ้าวันเด็ก · เก็บย้อนหลัง 12 รอบ</p>');}
$('setBtn').hidden=!ADMIN;$('setBtn').onclick=()=>{const live=R.status==='running'||R.status==='paused';open('<h3>👑 ควบคุมการแข่งขัน</h3><div class="row"><button class="btn g" id="teams">'+(live?'➕ เพิ่มคนมาสาย':'👥 จัดทีม / เริ่ม')+'</button>'+(live?'<button class="btn" id="pause">'+(R.status==='paused'?'▶️ แข่งต่อ':'⏸️ พักการแข่งขัน')+'</button>':'')+'<button class="btn r" id="reset">รีเซ็ตการแข่งขัน</button></div><div class="row" style="margin-top:.5rem"><button class="btn" id="itemStats">📊 สถิติเสบียง (จัดโปร)</button></div>');$('teams').onclick=openTeam;$('itemStats').onclick=openItemStats;/* fix38 */if($('pause'))$('pause').onclick=async()=>{if(await teamsAction({type:R.status==='paused'?'resume':'pause'}))closeAll();};$('reset').onclick=()=>{open('<h3>ยืนยันรีเซ็ตการแข่งขัน?</h3><p>คะแนนและกล่องของรอบนี้จะเริ่มใหม่ (ทีมเดิมเก็บไว้ให้กด "ใช้ทีมเดิม")</p><button class="btn r" id="yesReset">ยืนยัน</button>');$('yesReset').onclick=async()=>{if(await teamsAction({type:'reset'}))closeAll();};};};
/* เส้นตายฝั่งเซิร์ฟเวอร์: ถ้าเห็นการ์ดค้างเกินเวลา ขอให้คลาวด์ชำระ (สุ่มหน่วงกันทุกเครื่องยิงพร้อมกัน) */
const jitter=1500+Math.random()*4000;let nextStatus=0;
function watchDeadlines(){if(R.status!=='running'||acting||Date.now()<nextStatus)return;const t=SNow(),real=mmRealIdx()>=0,due=R.boxes.some(b=>!b.opened&&b.picked!==undefined&&deadlineOf(b)+jitter<t)||Object.values(R.burns||{}).some(b=>b.until+jitter<t)||Object.values(R.dismiss||{}).some(d=>(!real||d.until+15000+jitter<t))||Object.values(R.swim||{}).some(x=>x.until+60000+jitter<t)||(R.rain&&!R.rain.done&&R.rain.end+45000+jitter<t);
 if(due){nextStatus=Date.now()+20000;tickServer();}}
/* 'tick' = ขอเซิร์ฟเวอร์ชำระการ์ดที่หมดเวลา (เขียนเฉพาะเมื่อมีการ์ดต้องชำระจริง) · เซิร์ฟเวอร์รุ่นเก่าไม่รู้จัก tick → ใช้ status แทน */
async function tickServer(){const out=await action({type:'tick'},true);if(out?.error&&/คำสั่งรถไม่ถูกต้อง/.test(out.error))action({type:'status'},true);}
async function initialize(){try{roster=await Host.roster();const stop=Host.watchWorld('boat',world=>{if(world)setRace(world,'world');else update();const reward=(R.credits?.[ME]||0)-(R.claimedCredits?.[ME]||0);if(reward>0&&!acting)action({type:'claimCredit'},true);});addEventListener('pagehide',stop,{once:true});update();action({type:'status'},true);}catch(e){ann(e.message,true);}}

/* ---------- fix15f: เผารถ ---------- */
const NEED_ICON={merit:['🙏','กุศล'],hat:['🎩','หมวกทีม'],mb:['🎵','กล่องดนตรี'],wool:['🦙','ขนอัลปาก้า'],pestle:['🥣','สากกะเบือ'],coin:['🪙','เหรียญวันเด็ก']};
const kf=n=>n>=1000?(Math.round(n/100)/10).toLocaleString('en-US')+'k':String(n);
const rescueEl=(()=>{try{const d=document.createElement('div');d.id='rescue';d.className='rescue';d.hidden=true;document.body.appendChild(d);return d;}catch(e){return {hidden:true,dataset:{}};}})();
function burnsUpdate(now){const burns=R.burns||{};
 BOATS.forEach((_,i)=>{const b=i+1,d=boatEls[i],st=R.status==='running'||R.status==='paused'?burns[b]:null;if(!d)return;d.classList.toggle('burning',!!st);
  let t=d.querySelector('.btm');if(st){if(!t){t=document.createElement('span');t.className='btm';d.appendChild(t);}t.textContent='🔥 '+fmt(st.until-now);}else if(t)t.remove();});
 rescueUpdate(now);}
function rescueUpdate(now){const mb=myBoat(),st=R.burns?.[mb],el=rescueEl;
 if(!st||!mb||isKicked(ME)||ADMIN||R.status==='finished'||R.status==='setup'){el.hidden=true;return;}
 if(!el.dataset.on){el.innerHTML='<div class="rh">🔥 รถเราไฟไหม้! ทุกคนต้องช่วยกันลงขัน</div><div class="rcd" id="rcd"></div><div class="need" id="rneed"></div><div class="crew" id="rcrew"></div><button class="btn r" id="rpay">🪣 ลงขันกอบกู้</button>';el.dataset.on=1;$('rpay').onclick=openPay;}
 el.hidden=false;$('rcd').textContent='⏱️ '+fmt(st.until-now);
 const need=burnNeed(st),nd=Object.keys(need).map(k=>'<div>'+NEED_ICON[k][0]+'<b>'+kf(st.got[k]||0)+'/'+kf(need[k])+'</b><i><u style="width:'+Math.min(100,(st.got[k]||0)/need[k]*100)+'%"></u></i></div>').join('');
 if($('rneed').dataset.h!==nd){$('rneed').dataset.h=nd;$('rneed').innerHTML=nd;}
 const cr=members(mb).map(u=>'<span class="'+(st.paid?.[u]?'ok':'')+'">'+(st.paid?.[u]?'✅ ':'⏳ ')+label(u)+'</span>').join('');
 if($('rcrew').dataset.h!==cr){$('rcrew').dataset.h=cr;$('rcrew').innerHTML=cr;}}
function openPay(){const mb=myBoat(),st=R.burns?.[mb];if(!st)return;const have=myBag(),need=burnNeed(st),left=k=>Math.max(0,need[k]-(st.got[k]||0));
 open('<h3>🪣 ลงขันกอบกู้รถ '+mb+'</h3><div class="hint">ใส่เท่าไหร่ก็ได้ แต่ทุกคนต้องลงอย่างน้อย 1 ชิ้น · ระบบรับเท่าที่ยังขาด</div>'+Object.keys(need).map(k=>{const l=left(k),h=Math.max(0,have[k]);return '<div class="payr"><span class="e">'+NEED_ICON[k][0]+'</span><b>'+NEED_ICON[k][1]+'<small>ยังขาด '+l.toLocaleString('en-US')+' · มี '+h.toLocaleString('en-US')+'</small></b><input type="number" inputmode="numeric" min="0" max="'+h+'" value="0" data-pay="'+k+'" aria-label="'+NEED_ICON[k][1]+'"><button class="mx" data-max="'+k+'">'+(l?'ที่ขาด':'1')+'</button></div>';}).join('')+'<div class="row"><button class="btn gray" id="payNo">ปิด</button><button class="btn r" id="payGo">🪣 ลงขัน</button></div>');
 $('sb').querySelectorAll('[data-max]').forEach(b=>b.onclick=()=>{const k=b.dataset.max,i=$('sb').querySelector('[data-pay="'+k+'"]');i.value=Math.min(Math.max(0,have[k]),left(k)||1);});
 $('payNo').onclick=closeAll;
 $('payGo').onclick=async()=>{const v={};$('sb').querySelectorAll('[data-pay]').forEach(i=>v[i.dataset.pay]=Math.max(0,Math.floor(+i.value||0)));if(!Object.values(v).some(Boolean))return ann('ใส่ของอย่างน้อย 1 ชิ้นนะ',1);
  const out=await action({type:'burnPay',...v});if(ok(out)){closeAll();ann(out.saved?'🌈 กอบกู้สำเร็จ!':'🪣 ลงขันแล้ว ขอบคุณที่ช่วยรถ!');}};}
function fireTitle(main,sub,cls){const t=document.createElement('div');t.className='ftitle '+(cls||'');t.innerHTML='<span class="tw"><span class="glow" aria-hidden="true">'+main+'</span><b>'+main+'</b></span><small>'+sub+'</small>';document.body.appendChild(t);setTimeout(()=>t.classList.add('out'),3000);setTimeout(()=>t.remove(),3500);}
function burnCardFx(e){
 if(e.card==='burn'&&e.target){const [x,y]=boatXY(e.boat),[tx,ty]=boatXY(e.target);bxArc(e.boat,e.target,'🔥',10);
  setTimeout(()=>{fx('explode',tx,ty,['#FF3B1F','#FF9A1F','#FFD34D','#3A1A0A','#FF5A3C'],60);fx('boatClass',boatEls[e.target-1],'hit',1000);bxShake();const f=document.createElement('div');f.className='bflash';document.body.appendChild(f);setTimeout(()=>f.remove(),700);
   fireTitle('รถ '+e.target+' ถูกเผา!','🔥 รถ '+e.boat+' ใช้การ์ดเผารถ');if(e.target===myBoat()&&!isKicked(ME))setTimeout(()=>ann('🔥 รถเราไฟไหม้! ช่วยกันลงขันกอบกู้ภายใน 10 นาที'),1200);},1300);}
 if(e.card==='cut1'&&e.target){const [tx,ty]=boatXY(e.target);fx('pumpkin',tx,ty-10,()=>{fx('boatClass',boatEls[e.target-1],'hit',1000);fx('floatText',tx+10,ty-50,'💥 −30','#FF8A8A');});fx('banner','cut','🎁 รถ '+e.boat+' ตัดเสบียง <b>รถ '+e.target+'</b> ถอย 30');}}
/* เหตุการณ์ที่ไม่ได้มาจากการ์ด: ผลกอบกู้ · นางฟ้าวันเด็กปรากฏ/เปลี่ยนตัว · นางฟ้าวันเด็กจ้างออก */
function extraEvents(prev,next){try{
 const lb=next.lastBurn;if(lb&&lb.at!==prev.lastBurn?.at){const [x,y]=boatXY(lb.boat);
  if(lb.ok){fx('splash',x,y+20,30,'#C9F0FF');fireTitle('กอบกู้สำเร็จ!','🌈 รถ '+lb.boat+' ถอย −30','ok');}
  else fireTitle('รถ '+lb.boat+' พังแล้ว','🌈 ลูกทีมหลุดทั้งคัน · ของที่ลงขันคืนทางไปรษณีย์','dead');}
 mmEvents(prev,next);swimEvents(prev,next);
 for(const b of Object.keys(prev.dismiss||{}))for(const [i,u] of Object.keys(next.fired||{}).filter(u=>next.fired[u]&&!prev.fired?.[u]&&next.team[u]===+b).entries()){
  mmAngry(mmRealIdx());const [x,y]=boatXY(+b),dl=i*1400;setTimeout(()=>{fx('nameFly',x,y-20,label(u),x<W/2?-1:1);fx('coins',x,y,22);},600+dl);setTimeout(()=>fx('banner','pull','👸 นางฟ้าวันเด็กจ้าง <b>'+label(u)+'</b> ออกจากรถ '+b),dl);
  if(u===ME)setTimeout(()=>ann('👸 คุณถูกจ้างออก ได้ 2 กุศล'),1500+dl);}
}catch(err){}}

/* ---------- fix17: นางฟ้าวันเด็ก 2 ตน (ซ้าย/ขวา ตำแหน่งคงที่ ใต้เส้นเริ่ม) · ขนาดเท่าเดิม เด่นด้วยวงแสง ลำแสง ระลอกน้ำ ประกาย · แถบถาด ---------- */
const MM_CW=168,MM_CH=189,MM_AW=252,MM_ANG=[[0,130],[1,110],[2,110],[3,130],[4,150],[5,150],[6,170],[7,200],[8,220],[9,220],[10,240],[11,600]],MM_X=[200,470,741],MM_Y=[1606,1662,1606];/* fix35: 3 ตน ซ้าย/กลาง(ต่ำกว่า)/ขวา · อยู่หลังรถ ไม่บังการแตะรถ */
let mmEls=[];const mmSheet={},mmAngAt=[-1e9,-1e9,-1e9],mmGone=[false,false,false];
let NANG=[];const NS=[{},{},{}],castAt=[-1e9,-1e9,-1e9];let castRain=null;
/* fix35: โหลดชีตเฉพาะนางที่ถูกสุ่มมาในรอบนี้ (3 จาก 10) · โหลดใหม่เมื่อคีย์เปลี่ยน */
function mmLoad(keys){if(typeof Image!=='function')return;keys.forEach((n,k)=>{if(NANG[k]===n)return;NANG[k]=n;NS[k]={};if(k===0)delete mmSheet.idle;['idle','angry','cast'].forEach(p=>{const i=new Image();i.onload=()=>{if(NANG[k]!==n)return;NS[k][p]=i;if(k===0&&p==='idle')mmSheet.idle=i;};i.src='images/s5-nang-'+n+'-'+p+'.webp';});});}
function mmCast(k){castAt[k]=performance.now();}

const mmOn=()=>!!(R.mm&&Array.isArray(R.mm.a)&&!R.mm.done&&(R.status==='running'||R.status==='paused'));
function mmMine(){return mmOn()?R.mm.a.findIndex(x=>x.uid===ME):-1;}
function mmRealIdx(){return mmOn()&&R.mm.win!==null&&R.mm.win!==undefined?R.mm.win:-1;}
function mmAngry(i){if(i>=0)mmAngAt[i]=performance.now();}
const myX17=()=>{try{return (Host.x17&&Host.x17())||{};}catch(e){return {};}};
function mmBuild(){mmEls=[0,1,2].map(k=>{const d=document.createElement('div');d.className='mmx'+(k===1?' b':k===2?' c':'');d.hidden=true;
  d.innerHTML='<span class="halo"></span><span class="beam"></span><span class="rip"><i></i><i></i><i></i></span><span class="tw"><i></i><i></i><i></i><i></i><i></i><i></i></span><div class="mt"><b></b><div class="mbar"><u style="left:20%"></u><u style="left:40%"></u><u style="left:60%"></u><u style="left:80%"></u><i></i></div><div class="cnt"></div></div><canvas aria-label="นางฟ้าวันเด็ก"></canvas><canvas class="cast"></canvas><span class="pn"></span><span class="cd" hidden></span>';
  d.style.left=pct(MM_X[k],W);d.style.top=pct(MM_Y[k],H);d.querySelector('canvas').addEventListener('pointerdown',e=>{/* fix33m: แตะส่วนโปร่งใสของนาง → ส่งต่อให้รถข้างหลัง */const cv=e.currentTarget;let hit=true;try{const r=cv.getBoundingClientRect();const px=Math.max(0,Math.min(cv.width-1,Math.floor((e.clientX-r.left)/r.width*cv.width))),py=Math.max(0,Math.min(cv.height-1,Math.floor((e.clientY-r.top)/r.height*cv.height)));hit=cv.getContext('2d').getImageData(px,py,1,1).data[3]>40;}catch(err){}if(!hit){e.preventDefault();const prevPE=cv.style.pointerEvents;cv.style.pointerEvents='none';let t=null;try{t=document.elementFromPoint(e.clientX,e.clientY);}catch(err){}finally{cv.style.pointerEvents=prevPE;}if(t&&t!==cv&&!t.closest('.mmx'))t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}));return;}e.preventDefault();mmTap(k);});$('stage').appendChild(d);return d;});
 let sb=document.getElementById('mmSendBtn');if(!sb){sb=document.createElement('button');sb.id='mmSendBtn';sb.className='mmsend';sb.hidden=true;sb.onclick=()=>openMmSend();document.body.appendChild(sb);}}
let spellSeen=null;
function spellFx(sp){mmCast(sp.k);const st=$('stage');let w=document.getElementById('spellWave');if(!w){w=document.createElement('div');w.id='spellWave';st.appendChild(w);}
  w.classList.remove('go');void w.offsetWidth;w.classList.add('go');setTimeout(()=>{st.classList.remove('sp-rock');void st.offsetWidth;st.classList.add('sp-rock');},700);
  setTimeout(()=>ann('🌈 '+mmName(R.mm,sp.k)+'ร่ายคลื่นมนต์! รถ'+sp.boats.map(b=>BOATS[b-1][0]).join(' · รถ')+' ถอย '+sp.n),2600);}
function mmUpdate(){if(!mmEls.length)return;if(R.mm?.spell){const key=R.mm.spell.at+'-'+R.mm.spell.k;if(spellSeen===null)spellSeen=key;else if(spellSeen!==key){spellSeen=key;spellFx(R.mm.spell);}}else if(spellSeen===null)spellSeen='';if(R.rain&&!R.rain.done&&R.rain.id!==castRain){castRain=R.rain.id;mmEls.forEach((_,k)=>setTimeout(()=>mmCast(k),k*350));}const on=mmOn(),mm=R.mm,now=SNow(),pokeAt=Number(myX17().pokeAt)||0;if(on)mmLoad(mmKeys(mm));
 mmEls.forEach((el,k)=>{if(!on){el.hidden=true;el.classList.remove('dead','win');mmGone[k]=false;return;}const x=mm.a[k];if(!x){el.hidden=true;return;}
  if(mmLost(mm,k)){if(!el.hidden&&!el.classList.contains('dead')){el.classList.add('dead');setTimeout(()=>{if(R.mm&&mmLost(R.mm,k))el.hidden=true;},1500);}else if(el.classList.contains('dead')&&!mmGone[k]){mmGone[k]=true;}if(mmGone[k])el.hidden=true;return;}
  el.hidden=false;el.classList.toggle('win',mm.win===k);
  el.querySelector('.mt b').textContent=(mm.win===k?'👑 ':'👸 ')+mmName(mm,k);el.querySelector('.pn').textContent=label(x.uid).replace(/&amp;/g,'&');
  el.querySelector('.mbar i').style.width=Math.min(100,x.t/BOAT_MM_GOAL*100)+'%';
  el.querySelector('.cnt').innerHTML=mm.win===k?'👑 ตัวจริง · <em>💰 '+Number(x.earn||0).toLocaleString('en-US')+'</em>':'🍽️ '+x.t+'/'+BOAT_MM_GOAL+' · <em>💰 '+Number(x.earn||0).toLocaleString('en-US')+'</em>';
  const cd=el.querySelector('.cd'),w=pokeAt+BOAT_MM_POKE_CD-now,show=!ADMIN&&mmMine()<0&&w>0;cd.hidden=!show;if(show)cd.textContent='👆 '+fmt(w);});
 const sb=document.getElementById('mmSendBtn'),i=mmMine();if(sb){const live=on&&i>=0&&!mmLost(mm,i)&&mm.win===null;sb.hidden=!live;if(live){const w=(mm.a[i].cd||0)-now;sb.textContent=w>0?'⏳ ส่งถาดได้อีกใน '+fmt(w):'👸 ส่งถาด '+mm.a[i].t+'/'+BOAT_MM_GOAL;sb.classList.toggle('ready',w<=0);}}}
// one frame of a 4×4 sheet, feet on the bottom-centre of the canvas; 200 sheet-px = the girl's height
/* fix38 👸 กรอบจริงของตัวนาง (ส่วนไม่โปร่งใส รวม 16 เฟรม) คำนวณครั้งเดียวต่อชีต → ย่อให้พอดีกรอบ เต็มตัวทุกตน */
function nangBox(img){if(img.__box)return img.__box;const fw=img.naturalWidth/4,fh=img.naturalHeight/4;let box={x:0,y:0,w:fw,h:fh};
 if(/s5-nang-(balloon|bear|builder|duck|unicorn|rocket|cupcake)-/.test(img.src||''))return img.__box=box;/* s6race: แผ่นชุดวันเด็กจัดช่องมาตรฐานมาแล้ว ใช้ทั้งช่อง (ทุกตัวสูงเท่ากัน · ไม่ต้องสแกนพิกเซล เบาเครื่อง) */
 try{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);let x0=fw,y0=fh,x1=-1,y1=-1;
  for(let f=0;f<16;f++){const ox=(f%4)*fw,oy=Math.floor(f/4)*fh;const d=g.getImageData(ox,oy,fw,fh).data;for(let y=0;y<fh;y+=2){const row=y*fw;for(let x=0;x<fw;x+=2){if(d[(row+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}}}
  if(x1>x0&&y1>y0)box={x:Math.max(0,x0-3),y:Math.max(0,y0-3),w:Math.min(fw-Math.max(0,x0-3),x1-x0+7),h:Math.min(fh-Math.max(0,y0-3),y1-y0+7)};}catch(e){}
 img.__box=box;return box;}
function nangFrame(g,img,f,w,h){const fw=img.naturalWidth/4,fh=img.naturalHeight/4,b=nangBox(img),u=Math.min(w/b.w,h/b.h),dw=b.w*u,dh=b.h*u;g.drawImage(img,(f%4)*fw+b.x,Math.floor(f/4)*fh+b.y,b.w,b.h,(w-dw)/2,h-dh,dw,dh);}
function mmDraw(now){requestAnimationFrame(mmDraw);if(typeof now!=='number'||!mmSheet.idle)return;
 mmEls.forEach((el,k)=>{if(el.hidden)return;const S=NS[k];if(!S.idle)return;const cv=el.querySelector('canvas'),cc=el.querySelector('canvas.cast'),r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}const g=cv.getContext('2d'),u=h/232;g.clearRect(0,0,w,h);
  const tc=now-castAt[k],casting=tc>=0&&tc<16*115&&S.cast,ta6=now-mmAngAt[k],ang6=!casting&&ta6>=0&&ta6<16*95&&S.angry&&/s5-nang-(balloon|bear|builder|duck|unicorn|rocket|cupcake)-/.test(S.angry.src||'');cc.classList.toggle('on',!!(casting||ang6));cc.classList.toggle('ang',!!ang6);/* s6race */
  if(casting){const rc=cc.getBoundingClientRect(),W2=Math.max(1,Math.round(rc.width*d)),H2=Math.max(1,Math.round(rc.height*d));if(cc.width!==W2||cc.height!==H2){cc.width=W2;cc.height=H2;}const g2=cc.getContext('2d');g2.clearRect(0,0,W2,H2);
    nangFrame(g2,S.cast,Math.min(15,Math.floor(tc/115)),W2,H2-(h*.0),u*(H2/h>0?1:1));return;}
  if(ang6){const rc=cc.getBoundingClientRect(),W2=Math.max(1,Math.round(rc.width*d)),H2=Math.max(1,Math.round(rc.height*d));if(cc.width!==W2||cc.height!==H2){cc.width=W2;cc.height=H2;}const g2=cc.getContext('2d');g2.clearRect(0,0,W2,H2);nangFrame(g2,S.angry,Math.min(15,Math.floor(ta6/95)),W2,H2);return;}/* s6race: โกรธบนผืนใหญ่ */
  const ta=now-mmAngAt[k];
  if(ta>=0&&ta<16*95&&S.angry)nangFrame(g,S.angry,Math.floor(ta/95),w,h,u);
  else nangFrame(g,S.idle,Math.floor(now/1000*8+k*5)%16,w,h,u);});}
if(typeof requestAnimationFrame==='function')requestAnimationFrame(mmDraw);
function mmFx(k,txt,col,big){const x=MM_X[k],y=1560;fx('sparkles',x,y,big?22:14,col,70);fx('floatText',x,y-60,txt,col);const el=mmEls[k];if(!el)return;el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse');}
function mmTap(k){if(!mmOn())return;const mm=R.mm,x=mm.a[k];if(!x)return;if(mmLost(mm,k))return ann('💔 นางฟ้าวันเด็กตนนี้สลายไปแล้ว',1);
 if(x.uid===ME)return mm.win===null?openMmSend():ann('👑 คุณคือนางฟ้าวันเด็กตัวจริง รอรถถึงเส้น 350 นะ');
 if(mmMine()>=0)return ann('👸 นางฟ้าวันเด็กจิ้มกันเองไม่ได้',1);if(ADMIN)return ann('👸 นางฟ้าวันเด็ก '+label(x.uid));poke(k);}
let poking=false;
async function poke(k){if(poking)return;const w=(Number(myX17().pokeAt)||0)+BOAT_MM_POKE_CD-SNow();if(w>0)return ann('⏳ จิ้มนางฟ้าวันเด็กได้อีกใน '+fmt(w),1);
 poking=true;mmAngry(k);const el=mmEls[k];el.classList.remove('poked');void el.offsetWidth;el.classList.add('poked');
 const bub=document.createElement('div');bub.className='mbub';bub.innerHTML='รบกวนนางฟ้าวันเด็กได้ป่ะ<br>กดอยู่นั่น กดเพื่อ!!!';el.querySelector('.mbub')?.remove();el.appendChild(bub);setTimeout(()=>bub.remove(),2200);
 try{const out=await action({type:'mmPoke',i:k});if(ok(out)&&out.poke){if(out.poke.lose!==undefined){mmFx(k,'−'+Number(out.poke.lose||BOAT_MM_POKE).toLocaleString('en-US'),'#FF8A9A');ann('👆 จิ้มนางฟ้าวันเด็ก… โดนหางฟาด 😢 −'+Number(out.poke.lose||0).toLocaleString('en-US')+' กุศล',1);}
   else{const n=Object.values(out.poke.boxes||{}).reduce((a,b)=>a+b,0);mmFx(k,'🎁 ×'+n,'#FFE27A',true);fx('coins',MM_X[k],1540,16);ann('👆 จิ้มนางฟ้าวันเด็ก… ได้ 🎁 กล่องสุ่ม '+n+' กล่อง!');}}}
 finally{poking=false;update();}}
function mmMenus(){const g=JSON.parse(Host.get('s3all-v1')||'{}');return (R.mm?.menus||[]).map(k=>{const c=CATALOG.find(x=>x.k===k);if(!c)return null;const [grp,id]=[c.p.split('.')[0],c.p.slice(c.p.indexOf('.')+1)];return {k,name:c.n,img:'images/'+c.i,n:Number(g.bag?.[grp]?.[id])||0};}).filter(Boolean);}
let mmQty=3;
function openMmSend(){const i=mmMine();if(i<0||!mmOn())return;const mm=R.mm,a=mm.a[i];if(mmLost(mm,i))return ann('💔 คุณสลายไปแล้ว',1);if(mm.win!==null)return ann('👑 การแข่งส่งถาดจบแล้ว');
 const wait=(a.cd||0)-SNow(),os=mm.a.map((x,k)=>k!==i&&!mmLost(mm,k)?x:null).filter(Boolean),items=mmMenus();/* fix35: คู่แข่งหลายคน */
 open('<h3>👸 ส่งถาดนางฟ้าวันเด็ก</h3><div class="hint">ครั้งละ 1–3 ถาด · พัก 5 นาที · คุณ '+a.t+'/'+BOAT_MM_GOAL+os.map(o=>' · '+label(o.uid)+' '+o.t+'/'+BOAT_MM_GOAL).join('')+'</div>'+
  '<div class="mmrace"><div><b>คุณ</b><i style="width:'+a.t+'%"></i></div>'+os.map(o=>'<div class="o"><b>'+label(o.uid)+'</b><i style="width:'+o.t+'%"></i></div>').join('')+'</div>'+
  '<div class="mmrule"><span>🎯 ทุก 20 ถาด ถึงก่อน +0.6 กุศล · ตนอื่น −0.6 กุศล</span><span>👑 ครบ 100 ก่อน = ตัวจริง</span><span>💔 ทีหลัง สลาย −1 กุศล</span></div>'+
  '<div class="sendq"><span>🍽️ ส่งครั้งละ</span>'+BOAT_MM_SEND.map(q=>'<button class="'+(q===mmQty?'on':'')+'" data-mq="'+q+'">'+q+' ถาด</button>').join('')+'</div>'+
  items.map(x=>'<button class="opt" data-mm="'+esc(x.k)+'" '+(wait>0||x.n<mmQty?'disabled':'')+'><img src="'+x.img+'" alt=""><b>'+esc(x.name)+'</b><span>มี '+x.n+'</span></button>').join('')+(wait>0?'<div class="hint">⏳ ส่งได้อีกใน '+fmt(wait)+'</div>':''));
 $('sb').querySelectorAll('[data-mq]').forEach(el=>el.onclick=()=>{mmQty=+el.dataset.mq;openMmSend();});
 $('sb').querySelectorAll('[data-mm]').forEach(el=>el.onclick=async()=>{const q=mmQty,out=await action({type:'mmSend',menu:el.dataset.mm,qty:q});if(ok(out)&&out.mmSend){closeAll();const r=out.mmSend;mmFx(i,'🍽️ +'+q,'#FFE9A8');ann('👸 ส่งถาด ×'+q+' · '+r.t+'/'+BOAT_MM_GOAL+(r.steps?.length?' · 🎯 +0.6!':'')+(r.won?' · 👑 ตัวจริง!':''));if(r.steps?.length)fx('coins',MM_X[i],1540,22);}});}
function mmEvents(prev,next){const pm=prev.mm&&Array.isArray(prev.mm.a)?prev.mm:null,nm=next.mm&&Array.isArray(next.mm.a)&&!next.mm.done?next.mm:null;if(!nm)return;const nmOf=k=>label(nm.a[k].uid);
 if(!pm){fx('banner','revive','👸'.repeat(nm.a.length)+' <b>นางฟ้าวันเด็ก '+nm.a.length+' ตน</b>ปรากฏตัว!<small>แข่งส่งถาดให้ครบ 100 · '+nm.a.map((x,k)=>mmName(nm,k)+' '+nmOf(k)).join(' vs ')+'</small>');mmEls.forEach((el,k)=>{if(k>=nm.a.length)return;el.classList.remove('rise');void el.offsetWidth;el.classList.add('rise');fx('splash',MM_X[k],MM_Y[k]-6,16);});
   if(nm.a.some(x=>x.uid===ME))setTimeout(()=>mmAppointed(nm),900);return;}
 const othersOf=k=>nm.a.map((x,j)=>j).filter(j=>j!==k&&!mmLost(nm,j));
 for(const [s,k] of Object.entries(nm.ms||{}))if(pm.ms?.[s]===undefined){const os=othersOf(k);fx('banner','merit','🎯 นางฟ้าวันเด็ก <b>'+nmOf(k)+'</b> ถึง '+s+' ถาดก่อน!<small>'+nmOf(k)+' +0.6 · '+os.map(nmOf).join(', ')+' −0.6</small>');mmFx(k,'+0.6','#FFE27A',true);os.forEach(j=>mmFx(j,'−0.6','#FF8A9A'));}
 if((pm.win===null||pm.win===undefined)&&nm.win!==null&&nm.win!==undefined){const w=nm.win;mmFx(w,'👑','#FFE27A',true);
   fx('banner','gift',nm.late?'⏰ รถถึงเส้น 350 ยังไม่มีใครครบ 100<small>นางฟ้าวันเด็กทุกตน −0.6 · 👑 '+nmOf(w)+' ถาดมากที่สุด</small>':'👑 <b>'+nmOf(w)+'</b> คือนางฟ้าวันเด็กตัวจริง!<small>💔 '+nm.a.map((x,j)=>j).filter(j=>j!==w).map(nmOf).join(', ')+' สลาย −1</small>');
   if(nm.a[w].uid===ME)setTimeout(()=>{popScreen('<div class="bfx">👑👸</div><h3>คุณคือนางฟ้าวันเด็กตัวจริง!</h3><div class="hint">รถที่ถึงเส้น 350 สองคันแรก คุณเลือกจ้างลูกทีมออกได้คันละ 2 คน</div><div class="row"><button class="btn g" id="okW">✨ รับทราบ</button></div>');$('okW').onclick=closePop;},1200);
   if(nm.a.some((x,j)=>j!==w&&x.uid===ME))setTimeout(()=>{popScreen('<div class="bfx">💔</div><h3>นางฟ้าวันเด็กสลายแล้ว</h3><div class="hint">'+(nm.late?'รถถึงเส้น 350 ก่อนส่งครบ 100 · −0.6 กุศล':'นางฟ้าวันเด็กอีกตนส่งครบ 100 ก่อน · −1 กุศล')+'<br>ค่าประกอบวิชาชีพที่สะสมส่งเข้าไปรษณีย์แล้ว</div><div class="row"><button class="btn gray" id="okL">รับทราบ</button></div>');$('okL').onclick=closePop;},1200);}}
function mmAppointed(nm){const items=mmMenus();popScreen('<div class="bfx">👸</div><h3>คุณถูกเลือกเป็น'+mmName(nm,nm.a.findIndex(x=>x.uid===ME))+'!</h3><div class="hint">แข่งกับนางฟ้าวันเด็กอีก '+(nm.a.length-1)+' ตนให้ส่งถาดครบ 100 ก่อน</div><div class="mmrule"><span>🍽️ เมนู (เหมือนกันทุกตน): '+items.map(x=>esc(x.name)).join(' · ')+'</span><span>🎯 ทุก 20 ถาด ถึงก่อน +0.6 กุศล · ตนอื่น −0.6 กุศล</span><span>👑 ครบ 100 ก่อน = จ้างออกเส้น 350</span><span>💔 ทีหลัง สลาย −1 กุศล</span><span>💰 ได้ส่วนแบ่งคอมโบ 40%</span></div><div class="hint">ส่งครั้งละ 1–3 ถาด · พัก 5 นาที · ถูกจองจำจนจบการแข่ง (ชุบ/ดึง/วิ่งกลับไม่ได้)</div><div class="row"><button class="btn g" id="okM">👸 เริ่มเลย</button></div>');$('okM').onclick=()=>{closePop();openMmSend();};}
/* ---------- fix17 🏃 วิ่งกลับรถ (โดนเตะครั้งที่ 3) ---------- */
function shieldPop(){popScreen('<div class="shieldbig">🛡️</div><h3>อยู่ต่อแล้ว! ได้โล่กันเตะ 30 นาที</h3><div class="hint">🙏 +'+BOAT_STAY_GAIN.toLocaleString()+' กุศล · ระหว่างนี้การ์ดเตะเลือกคุณไม่ได้</div><div class="row"><button class="btn g" id="okS">👍 รับทราบ</button></div>');$('okS').onclick=closePop;}
const MISSION={cook:['🍳','คราฟ','จาน','ระบบสุ่มเมนูให้ · นับเฉพาะจานที่สำเร็จ',null],bird:['🦢','เก็บของจากนกกระจอกเทศ / โดโด้','ชิ้น','ไข่ · ขน · หินกรวด','birds'],box:['🎁','เปิดกล่องสุ่ม','กล่อง','กล่องสัตว์เลี้ยงชนิดไหนก็ได้',null]};
const cookName=key=>{const c=CATALOG.find(x=>x.p===key);return c?c.n:String(key||'');};
const cookImg=key=>{const c=CATALOG.find(x=>x.p===key);return c?'images/'+c.i:'';};
function missionText(sq){const M=MISSION[sq.kind]||MISSION.box;return M[0]+' '+(sq.kind==='cook'?'คราฟ "'+cookName(sq.key)+'" สำเร็จ':M[1])+' <b>'+Number(sq.need||0).toLocaleString('en-US')+'</b> '+M[2];}
function swimOffer(o){const until=()=>(R.offers?.[ME]||o).until;
 if(!popScreen('<div class="stay swimo"><div class="sh">🌈 คุณโดนเตะครั้งที่ 3 จากรถ '+o.by+'!</div><p class="q">ตกรถแล้ว… แต่ยังวิ่งกลับรถได้ 1 ครั้ง</p><div class="kclock"><div class="kring" id="sring"><span id="sleft">'+fmt(until()-clock())+'</span></div><small>ไม่ตอบในเวลา = ออกจากรถ (ไม่หักอะไร)</small></div>'+
  '<div class="costs2"><div class="cst">⏱️ ทำภารกิจสุ่ม<b>ภายใน 10 นาที</b></div><div class="cst ok">✅ สำเร็จ<b>กลับรถเดิม +2 · 🛡️ 30 นาที</b></div><div class="cst no">❌ ไม่ทัน<b>หลุดถาวร −0.6</b></div></div>'+
  '<div class="row"><button class="btn b" id="swimYes">🏃 วิ่งกลับ!</button><button class="btn gray" id="swimNo">🏳️ ยอมออก</button></div><button class="btn ghost offmin" id="stayMin">🔽 ย่อไว้ก่อน</button></div>',{forced:'offer'}))return;
 const answer=async accept=>{const out=await action({type:'stay',accept});if(ok(out)){forced=null;stayOpen=false;closePop();const r=out.stay||{};if(r.swim)swimIntro(r);else ann('💦 คุณออกจากรถแล้ว',1);}};
 $('swimYes').onclick=()=>answer(true);$('swimNo').onclick=()=>answer(false);$('stayMin').onclick=minOffer;
 popTimer=setInterval(()=>{const cur=R.offers?.[ME];if(!cur){forced=null;stayOpen=false;closePop();return;}const ms=cur.until-clock(),k=$('sring');if($('sleft'))$('sleft').textContent=ms>0?fmt(ms):'⏳';if(k){k.style.setProperty('--left',Math.max(0,Math.min(1,ms/BOAT_STAY_TIME)).toFixed(4));k.classList.toggle('hot',ms<30000);}
  if(ms<=-1500&&!acting&&Date.now()-stayAsked>8000){stayAsked=Date.now();action({type:'stay',accept:null},true);}},250);}
function swimIntro(r){const sq={kind:r.kind,need:r.need,key:r.key};popScreen('<div class="bfx">🌈🏃</div><h3>เริ่มวิ่งกลับรถ!</h3><div class="hint">ทำภารกิจให้สำเร็จใน 10 นาที</div><div class="swimm">'+missionText(sq)+'<small>'+(MISSION[sq.kind]||MISSION.box)[3]+'</small></div><div class="row"><button class="btn b" id="goSwim">🏃 ไปเลย!</button></div>');$('goSwim').onclick=()=>{closePop();goMission(sq);};}
function goMission(sq){const scr=sq.kind==='cook'?(String(sq.key).startsWith('gfood.')?'backyard':'house'):(MISSION[sq.kind]||[])[4];if(scr)try{parent.postMessage({go:scr},'*');}catch(e){}}
function swimProg(sq){if(!sq)return 0;if(sq.kind==='bird'){const g=JSON.parse(Host.get('s3all-v1')||'{}');return Math.max(0,BOAT_BIRD_ITEMS.reduce((a,k)=>a+(Number(g.bag?.bird?.[k])||0),0)-(sq.base||0));}return Math.max(0,Number(sq.got)||0);}
let swimEl=null,swimAsk=0;
function swimUpdate(now){const s=R.swim?.[ME],sq=myX17().sq;
 if(!s||R.status!=='running'&&R.status!=='paused'){if(swimEl)swimEl.hidden=true;return;}
 if(!swimEl){swimEl=document.createElement('div');swimEl.id='swim';swimEl.hidden=true;document.body.appendChild(swimEl);}
 const need=sq?.need||s.need||0,prog=sq?swimProg(sq):0,done=need>0&&prog>=need,M=MISSION[s.kind]||MISSION.box;
 const html='<div class="hd"><span class="e">🏃</span><div><b>วิ่งกลับรถ '+myBoat()+'</b><small>ทำภารกิจให้ทันเวลา</small></div><span class="tm">⏳ '+fmt(s.until-now)+'</span></div><div class="ms">'+(s.kind==='cook'&&sq?.key?'<img src="'+cookImg(sq.key)+'" alt="">':'')+missionText(sq||s)+'</div><div class="pb"><i style="width:'+(need?Math.min(100,prog/need*100):0)+'%"></i></div><div class="rw"><span>'+Math.min(prog,need).toLocaleString('en-US')+' / '+need.toLocaleString('en-US')+' '+M[2]+'</span><span>'+M[3]+'</span></div>'+
  '<div class="row">'+(done?'<button class="btn g" id="swimBack">🏃 วิ่งกลับรถ!</button>':((M[4]||s.kind==='cook')?'<button class="btn b" id="swimGo">➡️ ไปทำภารกิจ</button>':''))+'</div>';
 swimEl.hidden=false;if(swimEl.dataset.h!==html){swimEl.dataset.h=html;swimEl.innerHTML=html;if($('swimBack'))$('swimBack').onclick=()=>swimBack();if($('swimGo'))$('swimGo').onclick=()=>goMission(sq||s);}
 if(done&&!acting&&Date.now()-swimAsk>10000){swimAsk=Date.now();swimBack(true);}}
async function swimBack(auto){const out=await action({type:'swimDone'},auto);if(ok(out)&&out.swimBack){swimEl&&(swimEl.hidden=true);fx('coins',W/2,H*.45,30);
  popScreen('<div class="bfx">🎉🚗</div><h3>วิ่งกลับรถสำเร็จ!</h3><div class="sgain">🎁 <b>+'+BOAT_SWIM_GAIN.toLocaleString()+' กุศล</b> · 🛡️ <b class="shb">โล่กันเตะ 30 นาที</b></div><div class="hint">⚠️ ถ้าโดนเตะอีกครั้ง จะหลุดถาวร</div><div class="row"><button class="btn g" id="okW">💪 ลุยต่อ</button></div>');$('okW').onclick=closePop;}}
function swimEvents(prev,next){
 for(const [u,v] of Object.entries(next.swam||{}))if(prev.swam?.[u]!==v){const b=next.team[u],[x,y]=boatXY(b);
  if(v==='ok'){fx('banner','revive','🏃 <b>'+label(u)+'</b> วิ่งกลับรถ '+b+' สำเร็จ!<small>+2 · 🛡️ โล่ 30 นาที</small>');bx('bx-beam','',x,0,2100,{height:pct(y,H)});fx('splash',x,y+20,24,'#C9F0FF');fx('sparkles',x,y-40,16,'#BFF3FF',60);}
  if(v==='fail'){fx('banner','ink','🌈 <b>'+label(u)+'</b> วิ่งกลับไม่ทัน<small>หลุดถาวร</small>');if(u===ME){popScreen('<div class="bfx">🌈😵</div><h3>วิ่งกลับไม่ทัน</h3><div class="sgain" style="color:#D9506E"><b>−'+BOAT_SWIM_FAIL.toLocaleString()+' กุศล</b></div><div class="hint">คุณหลุดจากรถถาวร แต่ยังจิ้มนางฟ้าวันเด็กได้นะ</div><div class="row"><button class="btn gray" id="okF">รับทราบ</button></div>');$('okF').onclick=closePop;}}}
 for(const u of Object.keys(next.swim||{}))if(!prev.swim?.[u]&&u!==ME){const b=next.team[u],[x,y]=boatXY(b);fx('splash',x,y+30,18,'#C9F0FF');bxNews('🏃 '+label(u)+' ตกรถ กำลังวิ่งกลับรถ '+b);}}
/* เริ่มหน้า (ท้ายไฟล์ เพื่อให้ตัวแปรของ fix15f พร้อมก่อน) */
addEventListener('resize',()=>{fit();build();});fit();build();initialize();
setInterval(()=>{update();watchDeadlines();if(R.status==='running'&&R.offers?.[ME]&&!stayOpen&&!acting&&!offMin)showOffer();checkForced();},1000);

/* fix114 */

/* fix114t */

/* fix114f */
