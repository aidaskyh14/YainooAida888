/* fix168 🛷🏆 ศึกชักเย่อเลื่อนซานต้า — หน้าในศูนย์แอดมิน (เห็นเฉพาะแอดมิน)
   ① เปิด-ปิดกิจกรรม (วันเริ่ม/วันจบ เวลาไทย รอบละ 3 ชั่วโมง)  ② สรุปผู้ชนะแต่ละรอบ: แชมป์รอบรวม + แชมป์สนามทุกสนาม (ชื่อจริง)
   ผู้เล่นไม่เห็นชื่อกันเองในเกม — ชื่อจริงมีเฉพาะหน้านี้ */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>(Math.floor(Number(n)||0)).toLocaleString('en-US');
const H=3600e3,TZ=7*H,SLOTS=[0,3,6,9,12,15,18,21];
const p2=n=>String(n).padStart(2,'0');
const th=ms=>{const d=new Date(ms+TZ);return {d:d.toISOString().slice(0,10),h:d.getUTCHours(),dm:p2(d.getUTCDate())+'/'+p2(d.getUTCMonth()+1),hm:d.toISOString().slice(11,16)};};
const toMs=(d,h)=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(d||''));return m?Date.UTC(+m[1],+m[2]-1,+m[3],Number(h)||0)-TZ:0;};
const WX=['☀️ ฟ้าใส','🌨️ พายุหิมะ','✨ คืนดาวทอง','🌌 แสงเหนือ'];
export const tgaRoundLabel=r=>{const a=th(r.start),b=th(r.end);return a.dm+' '+a.hm+'–'+b.hm;};
export const tgaStatus=V=>!(V.cfg&&V.cfg.start)?['off','⚪ ปิดอยู่']:V.on?['on','🟢 กำลังเปิด']:V.ended?['end','⚪ จบแล้ว']:['wait','🟡 ตั้งเวลาไว้ ยังไม่ถึง'];
const winTxt=a=>a.win===0?'🔴 ทีมแดงชนะ':a.win===1?'🔵 ทีมฟ้าชนะ':'🤝 เสมอ';
/** ข้อความสรุปของรอบที่เลือก สำหรับคัดลอก */
export function tgaText(V){const R=V&&V.round;if(!R)return '';const L=['🛷 ศึกชักเย่อเลื่อนซานต้า · รอบ '+tgaRoundLabel(R)+(R.live?' (กำลังแข่ง)':''),'สนาม '+nf(R.arenas)+' · ผู้เล่น '+nf(R.players+((R.queue||[]).length))+' คน'+((R.queue||[]).length?' (รอจับกลุ่ม '+nf(R.queue.length)+')':'')+' · ฟัก '+nf(R.eggs)+' ฟอง · กองรวม '+nf(R.pile)+' ชิ้น','👑 แชมป์รอบรวม: '+(R.champ?R.champ.n+' ('+nf(R.champ.pts)+' คะแนน)':'ไม่มี'),''];
 for(const a of R.list)L.push('สนาม '+a.no+': '+winTxt(a)+' '+nf(a.team[0].score)+' : '+nf(a.team[1].score)+' · กอง '+nf(a.pile)+' · ⭐ แชมป์สนาม: '+(a.champ?a.champ.n+' ('+nf(a.champ.pts)+')':'ไม่มี'));
 return L.join('\n');}
const CSS=`
.tga{display:flex;flex-direction:column;gap:10px;font-family:Mali,system-ui,sans-serif;color:#4A2A1E;max-width:720px}.tga *{box-sizing:border-box}
.tga-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:18px;background:#8E1730 radial-gradient(120% 140% at 0% 0%,#C2283E 0%,#8E1730 55%,#6A0F24 100%);box-shadow:0 0 0 2px #F5C54A,0 3px 0 #A8751A;color:#FFF3D6;position:relative;overflow:hidden}.tga-hd::after{content:'❄ ✦ ❄';position:absolute;right:64px;top:2px;font-size:.7rem;letter-spacing:8px;opacity:.35;pointer-events:none}
.tga-hd img{width:46px;height:46px;object-fit:contain;flex:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}.tga-hd>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;align-items:flex-start}.tga-hd h3{margin:0;font-size:1.02rem;line-height:1.25;color:#FFE48A;text-shadow:0 2px 0 #5A0C20}
.tga-hd .tga-b{min-width:44px;padding:0 10px;background:linear-gradient(180deg,#FFF6C2,#FFD45A);box-shadow:0 2px 0 #9A5A12;color:#6A2A0A;flex:none}
.tga-st{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:13px;font:800 .82rem Mali,sans-serif;background:#F3E9DE;color:#7a5a48}.tga-st.on{background:#DFF5E3;color:#1F7A3A}.tga-st.wait{background:#FFF3C9;color:#8A6200}
.tga-b{all:unset;box-sizing:border-box;min-height:42px;padding:0 14px;border-radius:21px;background:#fff;box-shadow:0 0 0 2px #EAD9C2;font:700 .84rem Mali,sans-serif;cursor:pointer;white-space:nowrap;text-align:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.tga-b:active{transform:scale(.97)}.tga-b[disabled]{opacity:.5;pointer-events:none}.tga-b.p{background:#B3261E;color:#fff;box-shadow:0 0 0 2px #F5C54A}.tga-b.d{background:#fff;color:#B3261E;box-shadow:0 0 0 2px #E7A6A0}.tga-b.d.arm{background:#B3261E;color:#fff}
.tga-msg{min-height:1.2em;font-size:.8rem;font-weight:700;color:#B3261E}.tga-msg.ok{color:#1F7A3A}
.tga-c{background:#FFFBF5;border-radius:18px;box-shadow:0 0 0 2px #F0C56B,0 3px 0 #F3E3C4;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}.tga-c h4{margin:0;font-size:.95rem;color:#B3261E}
.tga-f{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 8px;align-items:center;font-size:.86rem;font-weight:700}
.tga-f input,.tga-f select{min-height:42px;border-radius:12px;border:2px solid #EAD9C2;padding:0 8px;font:700 16px Mali,sans-serif;background:#FFFBF5;color:#4A2A1E;min-width:0;width:100%}
.tga-bt{display:flex;gap:8px;flex-wrap:wrap}.tga-bt .tga-b{flex:1 1 auto}
.tga-n{font-size:.74rem;color:#8a6a58;line-height:1.5}
.tga-nav{display:flex;align-items:center;gap:8px}.tga-nav b{flex:1;text-align:center;font-size:.92rem;min-width:0}.tga-nav .tga-b{min-width:46px;padding:0 10px}
.tga-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.tga-k div{background:#FFF8EF;border-radius:12px;padding:6px 2px;text-align:center;min-width:0}.tga-k b{display:block;font-size:1rem}.tga-k span{font-size:.68rem;color:#8a6a58}
.tga-ch{background:linear-gradient(180deg,#FFF6C2,#FFE08A);border-radius:14px;padding:10px 12px;font-size:.9rem;font-weight:700;box-shadow:0 0 0 2px #F5C54A;overflow-wrap:anywhere}.tga-ch small{display:block;font-size:.72rem;font-weight:600;color:#7a5a12}
.tga-r{all:unset;box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 8px;align-items:center;width:100%;padding:9px 10px;border-radius:12px;background:#FFF8EF;cursor:pointer;font-size:.84rem;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.tga-r .no{font-weight:800;color:#B3261E}.tga-r .w{font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tga-r .pl{font-weight:800;color:#8A6200;white-space:nowrap}
.tga-r .sc{grid-column:1/-1;font-size:.86rem;font-weight:800;overflow-wrap:anywhere}.tga-r .cp{grid-column:1/-1;font-size:.8rem;overflow-wrap:anywhere}.tga-r .cp i,.tga-r .sc i{font-style:normal;font-weight:600;font-size:.74rem;color:#8a6a58}
.tga-x{padding:4px 6px 8px 14px;display:flex;flex-direction:column;gap:3px;font-size:.78rem}.tga-x div{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:8px;align-items:center}.tga-x span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tga-x b{white-space:nowrap}.tga-x em{font-style:normal;color:#8a6a58;white-space:nowrap}
.tga-q{background:#FFF3C9;border-radius:14px;box-shadow:0 0 0 2px #F0C56B;padding:9px 12px;display:flex;flex-direction:column;gap:4px;font-size:.84rem}.tga-q small{font-size:.7rem;color:#8a6a12;line-height:1.4}.tga-q div{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}.tga-q span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tga-q div b,.tga-q em{white-space:nowrap}.tga-q em{font-style:normal;font-size:.76rem;color:#8a6a58}
.tga-l{display:flex;flex-direction:column;gap:6px}.tga-no{padding:14px 0;text-align:center;font-size:.84rem;color:#8a6a58}
@media (max-width:380px){.tga-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
/** วางหน้าในกล่อง el · call(input) = เรียก tugAdminCloud */
export function tugAdminBox(el,{call,alive=()=>true}={}){const D=el.ownerDocument,W=D.defaultView;
 if(!D.getElementById('tgaCss')){const st=D.createElement('style');st.id='tgaCss';st.textContent=CSS;D.head.appendChild(st);}
 let V=null,busy=false,msg='',msgOk=false,F=null,armed='',armT=0;const open=new Set();
 const fill=()=>{const c=V.cfg||{},s=c.start?th(c.start):{d:'',h:0},e=c.end?th(c.end):{d:'',h:0};F={sd:s.d,sh:s.h,ed:e.d,eh:e.h};};
 const opts=v=>SLOTS.map(h=>'<option value="'+h+'"'+(h===Number(v)?' selected':'')+'>'+p2(h)+':00</option>').join('');
 function draw(){if(!V){el.innerHTML='<div class="tga"><div class="tga-no">'+(msg?esc(msg)+' <button class="tga-b" data-a="rf">ลองอีกครั้ง</button>':'กำลังโหลด… 🛷')+'</div></div>';return;}
  const [sk,st]=tgaStatus(V),R=V.round,Q=(R&&R.queue)||[],dis=busy?' disabled':'';
  let h='<div class="tga"><div class="tga-hd"><img src="images/tug-emblem.webp" alt=""><div><h3>ศึกชักเย่อเลื่อนซานต้า</h3><span class="tga-st '+sk+'" id="tgaSt">'+st+'</span></div><button class="tga-b" data-a="rf" aria-label="รีเฟรช"'+dis+'>🔄</button></div>'
   +'<div class="tga-msg'+(msgOk?' ok':'')+'" role="status" id="tgaMsg">'+esc(msg)+'</div>'
   +'<div class="tga-c"><h4>⚙️ เปิด-ปิดกิจกรรม <small style="font-weight:600;color:#8a6a58">(เวลาไทย)</small></h4><div class="tga-f">'
   +'<span>เริ่ม</span><input type="date" id="tgaSd" value="'+esc(F.sd)+'"><select id="tgaSh" aria-label="เวลาเริ่ม">'+opts(F.sh)+'</select>'
   +'<span>จบ</span><input type="date" id="tgaEd" value="'+esc(F.ed)+'"><select id="tgaEh" aria-label="เวลาจบ">'+opts(F.eh)+'</select></div>'
   +'<div class="tga-bt"><button class="tga-b" data-a="now"'+dis+'>⏱️ เริ่มรอบนี้เลย</button><button class="tga-b p" data-a="save"'+dis+'>💾 บันทึก</button>'+(V.on?'<button class="tga-b d'+(armed==='fin'?' arm':'')+'" data-a="fin"'+dis+'>'+(armed==='fin'?'กดอีกครั้งเพื่อยืนยัน':'🏁 จบหลังรอบนี้')+'</button>':'')+'<button class="tga-b d'+(armed==='off'?' arm':'')+'" data-a="off"'+dis+'>'+(armed==='off'?'กดอีกครั้งเพื่อปิด':'⛔ ปิดทันที')+'</button></div>'
   +'<div class="tga-n">'+(V.cfg.start?'ตั้งไว้: '+th(V.cfg.start).dm+' '+th(V.cfg.start).hm+' ถึง '+th(V.cfg.end).dm+' '+th(V.cfg.end).hm+' · ':'')+'รอบละ 3 ชั่วโมง วันละ 8 รอบ<br>🏁 จบหลังรอบนี้ = จบตามปกติ มีรางวัลอันดับ · ⛔ ปิดทันที = หยุดเดี๋ยวนี้ ไม่มีรางวัลอันดับ<br>จบหรือปิดแล้ว จิ๊กซอว์รอรับของผู้เล่นเข้ากระเป๋าให้เอง</div></div>';
  h+='<div class="tga-c"><h4>🏆 สรุปผู้ชนะแต่ละรอบ</h4>';
  if(!R)h+='<div class="tga-no">— ยังไม่มีรอบ (ตั้งวันเริ่มก่อน) —</div>';
  else{h+='<div class="tga-nav"><button class="tga-b" data-a="prev"'+(busy||R.rid<=V.first?' disabled':'')+' aria-label="รอบก่อน">◀</button><b id="tgaRd">รอบ '+tgaRoundLabel(R)+(R.live?' · กำลังแข่ง':'')+'</b><button class="tga-b" data-a="next"'+(busy||R.rid>=V.last?' disabled':'')+' aria-label="รอบถัดไป">▶</button></div>'
    +'<div class="tga-k"><div><b>'+nf(R.arenas)+'</b><span>สนาม</span></div><div><b id="tgaPl">'+nf(R.players+Q.length)+'</b><span>เข้ารอบแล้ว (คน)</span></div><div><b>'+nf(R.eggs)+'</b><span>ไข่ที่ฟัก</span></div><div><b>'+nf(R.pile)+'</b><span>กองรวม (ชิ้น)</span></div></div>'
    +'<div class="tga-n">อากาศรอบนี้: '+(WX[R.wx]||WX[0])+'</div>'
    +'<div class="tga-ch" id="tgaCh">👑 แชมป์รอบรวม: '+(R.champ?esc(R.champ.n)+' · '+nf(R.champ.pts)+' คะแนน':'ไม่มี')+'<small>'+(R.live?'รอบยังไม่จบ ตัวเลขยังเปลี่ยนได้':R.champ?(R.decided?'ระบบจ่ายรางวัล '+nf(R.champPrize)+' ชิ้นแล้ว':'รางวัล '+nf(R.champPrize)+' ชิ้น (ระบบจ่ายให้ภายใน 5 นาทีหลังจบรอบ)'):'ไม่มีใครถึงเกณฑ์ของระบบ')+'</small></div>'
    +(Q.length?'<div class="tga-q" id="tgaQ"><b>⏳ รอจับกลุ่ม '+nf(Q.length)+' คน</b><small>ครบ 6 คนเปิดสนามทันที · ไม่ครบ ระบบจัดให้หลังรอ 5 นาที · คนเดียวต้องรอคนที่สอง</small>'+Q.map(m=>'<div><span>'+esc(m.n)+'</span><b>'+nf(m.pts)+'</b><em>🥚'+nf(m.eggs)+' · รอ '+nf(m.min)+' นาที</em></div>').join('')+'</div>':'')
    +'<div class="tga-l">'+(R.list.length?R.list.map(a=>{const on=open.has(a.id);return '<button class="tga-r" data-o="'+esc(a.id)+'" aria-expanded="'+on+'"><span class="no">🏟️ สนาม '+a.no+'</span><span class="w">'+winTxt(a)+'</span><span class="pl">🧩 '+nf(a.pile)+'</span><span class="sc">🔴 '+nf(a.team[0].score)+' : 🔵 '+nf(a.team[1].score)+' <i>คะแนนทีม</i></span><span class="cp">⭐ แชมป์สนาม: '+(a.champ?'<b>'+esc(a.champ.n)+'</b> · '+nf(a.champ.pts)+' คะแนน':'<i>ไม่มี'+(a.mem[0]?' (สูงสุด '+esc(a.mem[0].n)+' '+nf(a.mem[0].pts)+')':'')+'</i>')+(a.settled||R.live?'':' <i>· ยังไม่มีคนกดรับผล</i>')+'</span></button>'
      +(on?'<div class="tga-x">'+a.mem.map(m=>'<div>'+(m.side?'🔵':'🔴')+'<span>'+esc(m.n)+'</span><b>'+nf(m.pts)+'</b><em>🥚'+nf(m.eggs)+' · 🧩'+nf(m.share+m.champ)+'</em></div>').join('')+'</div>':'');}).join(''):'<div class="tga-no">'+(Q.length?'— ยังไม่มีสนาม (มีคนรอจับกลุ่มอยู่) —':R.live?'— ยังไม่มีใครกดเข้ารอบนี้ —':'— รอบนี้ไม่มีสนาม —')+'</div>')+'</div>'
    +'<div class="tga-bt"><button class="tga-b" data-a="cp">📋 คัดลอกสรุปรอบนี้</button></div>';}
  h+='</div></div>';el.innerHTML=h;}
 const read=()=>{const g=id=>el.querySelector('#'+id);if(g('tgaSd'))F={sd:g('tgaSd').value,sh:Number(g('tgaSh').value),ed:g('tgaEd').value,eh:Number(g('tgaEh').value)};};
 async function go(input,done){if(busy)return;read();busy=true;msg='';msgOk=false;if(V)draw();try{const r=await call(input);if(r&&r.cfg){const keep=V&&input.type==='view'?F:null;V=r;if(keep)F=keep;else fill();if(done){msg=done;msgOk=true;}}}catch(e){msg=(e&&e.message)||'โหลดไม่สำเร็จ ลองใหม่';msgOk=false;}busy=false;if(el.isConnected&&alive())draw();}
 async function copy(){const t=tgaText(V);let ok=false;try{await W.navigator.clipboard.writeText(t);ok=true;}catch(e){try{const ta=D.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-999px;top:0';D.body.appendChild(ta);ta.select();ok=D.execCommand('copy');ta.remove();}catch(_){}}
  msg=ok?'คัดลอกสรุปแล้ว':'คัดลอกไม่สำเร็จ ลองกดอีกครั้ง';msgOk=ok;read();draw();}
 const disarm=()=>{armed='';W.clearTimeout(armT);};const arm=k=>{read();armed=k;W.clearTimeout(armT);armT=W.setTimeout(()=>{armed='';if(el.isConnected&&alive()&&!busy){read();draw();}},4000);draw();};
 el.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-o]');if(!b||b.disabled||!el.contains(b)||busy)return;
  if(b.dataset.o){const id=b.dataset.o;open.has(id)?open.delete(id):open.add(id);read();draw();return;}
  const a=b.dataset.a,rid=V&&V.round?V.round.rid:0;if(a!==armed)disarm();
  if(a==='rf')go({type:'view',rid});
  else if(a==='prev')go({type:'view',rid:rid-1});
  else if(a==='next')go({type:'view',rid:rid+1});
  else if(a==='cp')copy();
  else if(a==='now'){read();const t=th(Math.floor((Date.now()+TZ)/(3*H))*3*H-TZ);F.sd=t.d;F.sh=t.h;msg='ใส่เวลาเริ่มเป็นรอบนี้แล้ว เลือกวันจบแล้วกด บันทึก';msgOk=true;draw();}
  else if(a==='save'){read();const start=toMs(F.sd,F.sh),end=toMs(F.ed,F.eh);if(!start||!end){msg='ใส่วันเริ่มและวันจบให้ครบ';msgOk=false;draw();return;}if(!(end>start)){msg='วันจบต้องอยู่หลังวันเริ่ม';msgOk=false;draw();return;}go({type:'cfg',start,end},'บันทึกแล้ว');}
  else if(a==='off'){if(armed!=='off'){arm('off');return;}disarm();go({type:'cfg',start:0,end:0},'ปิดกิจกรรมแล้ว');}
  else if(a==='fin'){if(!V||!V.on||!V.cfg.start)return;if(armed!=='fin'){arm('fin');return;}disarm();const end=(Math.floor((Date.now()+TZ)/(3*H))+1)*3*H-TZ;go({type:'cfg',start:V.cfg.start,end},'ตั้งให้จบหลังรอบนี้แล้ว');}});
 draw();go({type:'view'});
 /* fix170 ดูรอบที่กำลังแข่ง: อัปเดตเองทุก 30 วินาที (หยุดเมื่อออกจากหมวด · ไม่กวนตอนกำลังกรอกวันหรือกำลังยืนยันปุ่ม) */const tick=W.setInterval(()=>{if(!el.isConnected||!alive()){W.clearInterval(tick);return;}const ae=D.activeElement;if(busy||armed||D.hidden||!V||!V.round||!V.round.live||(ae&&el.contains(ae)&&/^(INPUT|SELECT)$/.test(ae.tagName)))return;go({type:'view',rid:V.round.rid});},30000);
 return {refresh:()=>go({type:'view',rid:V&&V.round?V.round.rid:0}),get view(){return V;}};}
