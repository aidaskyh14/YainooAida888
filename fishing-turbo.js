/* fix143 ⚡ เหยื่อสายฟ้า — ต่อจาก fishing.js (ใช้ตัวแปร/ฟังก์ชันเดิมของหน้าตกปลา ไม่แก้ไฟล์เดิม)
   · เลือกใช้ตอนเลือกเบ็ด หรือกดใช้ระหว่างรอปลา (บ่อทั่วไป) · คราฟที่เมนู 🔨 คราฟ · กติกาอยู่ที่เซิร์ฟเวอร์ */
(()=>{
 if(window.__tb||typeof craftMenu!=='function'||typeof chooseRod!=='function'||typeof cast!=='function'||typeof act!=='function')return;
 const PIC='images/s5-boost-fishturbo.webp',BAIT='images/boost-bait.webp',SQ=['pink','leaf','fire','pirate','wizard','crystal','rainbow','king'];
 const have=()=>Math.max(0,Math.floor(Number(INV['item-baitturbo'])||0)),baitHave=()=>Math.max(0,Math.floor(Number(INV['boost-bait'])||0)),squidHave=()=>SQ.reduce((t,k)=>t+Math.max(0,Math.floor(Number(INV['fishing-sq-'+k])||0)),0);
 const topSquid=()=>{let best=SQ[0],n=-1;for(const k of SQ){const v=Number(INV['fishing-sq-'+k])||0;if(v>n){n=v;best=k;}}return 'images/squid-'+best+'.webp';};
 let useTurbo=false,amt=1,guard=0,working=false;const hush=ms=>{guard=Date.now()+ms;},quiet=()=>Date.now()<guard;
 const css=document.createElement('style');css.id='tbCss';css.textContent=`
.tb-cat{border-color:#BFE3FF!important;background:linear-gradient(180deg,#F1FAFF,#fff)!important}
.tbb{border-color:#F6D37A!important;background:#FFFBEA!important;color:#8A5A12!important}.tbb small{color:#B08A3C!important}
.tbb.on{border-style:solid!important;border-color:#F2B33A!important;background:#FFF1C2!important}.tbb .bchk{border-color:#F2B33A!important}.tbb.on .bchk{background:#F29A1A!important;border-color:#F29A1A!important}
.tb-hero{position:relative;display:grid;place-items:center;margin:.1rem auto .2rem;width:7.2rem;height:7.2rem}
.tb-hero::before{content:'';position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,#FFF6C9 0,#FFE38A 45%,rgba(255,227,138,0) 72%)}
.tb-hero img{position:relative;width:100%;height:100%;object-fit:contain;animation:tbFloat 2.2s ease-in-out infinite;filter:drop-shadow(0 6px 8px rgba(40,60,120,.25))}
.tb-hero b{position:absolute;right:-.2rem;bottom:.2rem;background:#fff;border:2px solid #FFD36A;border-radius:999px;padding:.05rem .5rem;font-size:.8rem;font-weight:800;color:#B0700A}
@keyframes tbFloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-.35rem) rotate(3deg)}}
.tb-mix{display:flex;align-items:center;justify-content:center;gap:.3rem;margin:.35rem 0 .2rem}
.tb-b{position:relative;width:4.4rem;border-radius:1.1rem;background:#fff;border:2px solid #F3E9DE;padding:.3rem .2rem .25rem;text-align:center;font-size:.72rem;font-weight:800}
.tb-b img{width:2.6rem;height:2.6rem;object-fit:contain;display:block;margin:0 auto}
.tb-b i{display:block;font-style:normal;font-size:.62rem;font-weight:700}.tb-b.ok i{color:#2E9E6A}.tb-b.lack{border-color:#F6A9BD;background:#FFF4F6}.tb-b.lack i{color:#D2506A}
.tb-b.out{border-color:#FFD36A;background:linear-gradient(180deg,#FFFBEA,#fff)}.tb-b.out i{color:#B0700A}
.tb-s{font-size:1rem;font-weight:800;color:#C9B8A6}
.tb-step{display:flex;align-items:center;justify-content:center;gap:.7rem;margin:.45rem 0 .3rem}
.tb-step button{width:3.3rem;height:3.3rem;border-radius:50%;border:2px solid #F2C879;background:#fff;font:inherit;font-weight:800;font-size:1.5rem;line-height:1;cursor:pointer;color:#B0700A;box-shadow:0 3px 0 #EBD3A0;padding:0}.tb-step button:active{transform:translateY(2px);box-shadow:0 1px 0 #EBD3A0}
.tb-step b{font-size:1.6rem;min-width:2.6rem;text-align:center;color:#8A5A12}
.tb-chips{display:flex;gap:.45rem;justify-content:center;margin:.1rem 0 .15rem}
.tb-chips button{border:2px solid #E9DCCD;background:#fff;border-radius:999px;min-width:4rem;min-height:2.7rem;padding:.3rem .9rem;font:inherit;font-size:.9rem;font-weight:800;cursor:pointer;color:inherit}.tb-chips button.on{border-color:#F2B33A;background:#FFF1C2}
.tb-go{background:linear-gradient(180deg,#FFD24A,#F29A1A)!important;box-shadow:0 4px 0 #B86E10,0 8px 16px rgba(0,0,0,.25)!important}.tb-go:disabled{background:#cfd8d6!important;box-shadow:none!important}
.tb-win{text-align:center;padding:.4rem 0 .2rem}.tb-win img{width:8.4rem;height:8.4rem;object-fit:contain;animation:tbPop .55s cubic-bezier(.3,1.6,.5,1)}
.tb-win .n{font-size:1.7rem;font-weight:800;color:#F29A1A;line-height:1.1}
@keyframes tbPop{0%{transform:scale(.2) rotate(-20deg);opacity:0}100%{transform:none;opacity:1}}
.tb-sp{position:fixed;z-index:60;pointer-events:none;font-size:1.3rem;animation:tbSp .9s ease-out forwards}
@keyframes tbSp{to{transform:translate(var(--dx),var(--dy)) scale(.4);opacity:0}}`;
 document.head.appendChild(css);
 const sparkle=()=>{const s=document.getElementById('sheet');if(!s)return;const r=s.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+Math.min(150,r.height/3);
  ['⚡','✨','⭐','⚡','💛','✨','⚡','🐟'].forEach((e,i)=>{const d=document.createElement('div');d.className='tb-sp';d.textContent=e;const a=Math.PI*2*i/8,q=70+Math.random()*50;d.style.left=x+'px';d.style.top=y+'px';d.style.setProperty('--dx',Math.cos(a)*q+'px');d.style.setProperty('--dy',Math.sin(a)*q+'px');document.body.appendChild(d);setTimeout(()=>d.remove(),950);});};

 /* ── เมนูคราฟ: เพิ่มเหยื่อสายฟ้า ── */
 const craftMenu0=craftMenu;
 craftMenu=function(){craftMenu0();const s=$('sheet'),last=s&&s.querySelector('#cr4');if(!last||$('crT'))return;const d=document.createElement('div');d.className='cat tb-cat';d.id='crT';
  d.innerHTML='<img src="'+PIC+'" alt="" style="width:2.4rem;height:2.4rem;object-fit:contain"><div>⚡ เหยื่อสายฟ้า<small>🦑 ×5 + เหยื่อวิเศษ ×1 → ⚡ ×2</small></div>';last.after(d);d.onclick=()=>{amt=1;craftTurbo();};};
 function craftTurbo(){const sq=squidHave(),bt=baitHave(),a=amt,ok=sq>=5*a&&bt>=a;
  sheet('<h3>⚡ เหยื่อสายฟ้า</h3><div class="tb-hero"><img src="'+PIC+'" alt=""><b>มี '+nf(have())+'</b></div>'
   +'<div class="tb-mix"><div class="tb-b '+(sq>=5*a?'ok':'lack')+'"><img src="'+topSquid()+'" alt="">🦑 ×'+5*a+'<i>มี '+nf(sq)+'</i></div><span class="tb-s">＋</span>'
   +'<div class="tb-b '+(bt>=a?'ok':'lack')+'"><img src="'+BAIT+'" alt="">×'+a+'<i>มี '+nf(bt)+'</i></div><span class="tb-s">➜</span>'
   +'<div class="tb-b out"><img src="'+PIC+'" alt="">⚡ ×'+2*a+'<i>✨ ได้แน่นอน</i></div></div>'
   +'<div class="tb-step"><button id="tb-" aria-label="ลด">−</button><b>'+a+'</b><button id="tb+" aria-label="เพิ่ม">＋</button></div>'
   +'<div class="tb-chips">'+[1,5,10].map(n=>'<button data-n="'+n+'" class="'+(n===a?'on':'')+'">×'+n+'</button>').join('')+'</div>'
   +'<div class="btns"><button class="ghost" id="tbBack">◀ กลับ</button><button class="big tb-go" id="tbGo" '+(ok?'':'disabled')+'>⚡ คราฟ '+a+' ครั้ง</button></div>');
  $('tb-').onclick=()=>{if(working)return;amt=Math.max(1,amt-1);craftTurbo();};$('tb+').onclick=()=>{if(working)return;amt=Math.min(10,amt+1);craftTurbo();};
  $('sheet').querySelectorAll('.tb-chips [data-n]').forEach(b=>b.onclick=()=>{if(working)return;amt=+b.dataset.n;craftTurbo();});
  $('tbBack').onclick=()=>{if(working)return;craftMenu();};
  $('tbGo').onclick=async()=>{if(working||quiet())return;working=true;$('tbGo').disabled=true;let out=null;try{out=await act({type:'craft',recipe:'turbo',quantity:a});}finally{working=false;}
   if(!out||!(out.crafted>0)){if($('tbGo'))craftTurbo();return;}const got=(out.outputs||[]).reduce((t,o)=>t+(Number(o.quantity)||0),0)||2*a;win(got);};}
 function win(got){hush(450);sheet('<h3>⚡ เหยื่อสายฟ้า</h3><div class="tb-win"><img src="'+PIC+'" alt=""><div class="n">+'+nf(got)+' ⚡</div><div class="hint" style="margin:.2rem 0 0">🎒 มีทั้งหมด '+nf(have())+'</div></div>'
   +'<div class="btns"><button class="ghost" id="tbDone">💖 เสร็จแล้ว</button><button class="big tb-go" id="tbMore">⚡ คราฟอีก</button></div>');sparkle();
  $('tbDone').onclick=()=>{if(quiet())return;closeSheet();};$('tbMore').onclick=()=>{if(quiet())return;hush(350);craftTurbo();};}

 /* ── เลือกเบ็ด: ปุ่มเลือกใช้เหยื่อสายฟ้า (บ่อทั่วไป) ── */
 const chooseRod0=chooseRod;
 chooseRod=function(p,i){const vip=PONDS[p]&&PONDS[p].k==='v',n=have();if(!n||vip)useTurbo=false;if(useTurbo)useBait=false;chooseRod0(p,i);if(vip)return;
  const s=$('sheet'),opts=s&&s.querySelector('.opts');if(!opts||$('tbb'))return;const bb=$('baitb');if(bb){const f=bb.onclick;bb.onclick=()=>{useTurbo=false;if(f)f();};}
  const b=document.createElement('button');b.id='tbb';b.className='baitb tbb'+(useTurbo?' on':'');b.disabled=!n;
  b.innerHTML='<img src="'+PIC+'" alt=""><i class="bchk">'+(useTurbo?'✔':'')+'</i><span>'+(useTurbo?'⚡ ใช้เหยื่อสายฟ้าแล้ว · ปลามาใน 15 วิ':'⚡ เหยื่อสายฟ้า · แตะเพื่อเลือก (รอแค่ 15 วิ)')+'<small>'+(n?'มี '+nf(n)+' ชิ้น':'🔨 คราฟได้ที่เมนูคราฟ')+'</small></span>';
  opts.before(b);b.onclick=()=>{useTurbo=!useTurbo;if(useTurbo)useBait=false;chooseRod(p,i);};};
 const cast0=cast;
 cast=async function(p,i,r){if(!(useTurbo&&PONDS[p]&&PONDS[p].k==='n'))return cast0(p,i,r);
  if(await act({type:'cast',rod:r,turbo:true})){useTurbo=false;ann('หย่อนเบ็ดแล้ว '+RODS[r].e+' ⚡ เหยื่อสายฟ้า ปลามาใน 15 วิ!');}};

 /* ── กระเป๋าอุปกรณ์ตกปลา: โชว์จำนวนเหยื่อสายฟ้า ── */
 if(typeof bagView==='function'){const bagView0=bagView;bagView=function(){bagView0();const s=$('sheet'),h=s&&s.querySelector('.hint');if(!h||$('tbBag'))return;const d=document.createElement('div');d.className='item';d.id='tbBag';d.innerHTML='<img src="'+PIC+'" alt=""><b>⚡ เหยื่อสายฟ้า</b><span>'+nf(have())+'</span>';h.before(d);};}

 /* ── กติกาตกปลา: เพิ่มบรรทัดเหยื่อสายฟ้า ── */
 if(typeof rulesView==='function'){const rulesView0=rulesView;rulesView=function(){rulesView0();const r=$('sheet')&&$('sheet').querySelector('.rules');if(!r||$('tbRule'))return;const p=document.createElement('p');p.id='tbRule';p.textContent='⚡ เหยื่อสายฟ้า: บ่อทั่วไป รอปลาแค่ 15 วิ · เลือกตอนเลือกเบ็ด หรือกดใช้ระหว่างรอ · คราฟได้ที่เมนู 🔨 คราฟ';r.appendChild(p);};}

 /* ── ใช้ระหว่างรอปลา (ปุ่มในฉาก 3 มิติ) ── */
 let using=false;
 window.__tb={have,use:async()=>{if(using)return false;const m=mySeat();if(!m||m.s.ph!=='wait'||m.s.turbo||m.s.vip||!have())return false;using=true;try{if(await act({type:'turbo'})){ann('⚡ ใช้เหยื่อสายฟ้าแล้ว ปลามาใน 15 วิ!');return true;}return false;}finally{using=false;}},state:()=>({useTurbo,amt,have:have()})};
})();
