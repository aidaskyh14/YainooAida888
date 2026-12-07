/* fix128 ✂️ สิทธิ์ตัดคะแนนหลังจับกวางชั้น 3–4: เลือกชื่อเพื่อนภายใน 59 วิ · ไม่เลือก/เลือกไม่ครบ = ระบบสุ่มให้ · ผลตัดสินที่เซิร์ฟเวอร์ */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CSS=`#rdx{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;padding:14px;background:rgba(40,12,30,.55);font-family:Mali,"Sukhumvit Set",Thonburi,sans-serif;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#rdx *{box-sizing:border-box}#rdx [hidden]{display:none!important}
#rdxC{width:min(100%,21rem);max-height:min(88vh,34rem);display:flex;flex-direction:column;background:#FFF8F1;color:#5a2a1a;border-radius:22px;padding:12px 12px 10px;box-shadow:0 0 0 3px #FFC2D4,0 10px 28px rgba(60,10,40,.4);animation:rdxIn .25s ease-out}
@keyframes rdxIn{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}
#rdxH{text-align:center;font-weight:700;font-size:15px;line-height:1.35}#rdxH small{display:block;font-weight:500;font-size:12px;color:#a2546a}
#rdxT{height:8px;border-radius:99px;background:#FBDCE5;margin:8px 0 6px;overflow:hidden}#rdxT i{display:block;height:100%;width:100%;border-radius:99px;background:linear-gradient(90deg,#FF8FB1,#FFC46B);transition:width .25s linear}
#rdxS{text-align:center;font-size:12px;font-weight:700;color:#a2546a;margin-bottom:6px}
#rdxL{flex:1;min-height:60px;overflow:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start;padding:2px}
#rdxL button{border:2px solid #F6D5DE;background:#fff;color:#5a2a1a;border-radius:14px;padding:8px 6px;font:600 13px Mali,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#rdxL button.on{border-color:#E8566E;background:#FFE3EA;box-shadow:0 0 0 2px rgba(232,86,110,.25)}#rdxL button.on::before{content:"✂️ "}
#rdxL p{grid-column:1/-1;text-align:center;font-size:13px;margin:10px 0;color:#a2546a}
#rdxB{margin-top:8px;border:0;border-radius:99px;padding:10px;font:700 14px Mali,sans-serif;color:#fff;background:linear-gradient(#F0728A,#D2475F);box-shadow:0 3px 0 #a8324a}#rdxB:disabled{opacity:.45;box-shadow:none}
#rdxB.x{background:#fff;color:#5a2a1a;border:2px solid #F6D5DE;box-shadow:none}
#rdxR{text-align:center;font-size:13px;line-height:1.55;margin:8px 0 2px}#rdxR b{color:#D2475F}`;
let OPEN=false;
/* cut={n,amt,ms}  (ms = เวลาที่เหลือ) */
export function openCut({Host,cut,onDone}){if(OPEN||!cut||!(cut.n>0))return false;OPEN=true;
 if(!document.getElementById('rdxCss')){const st=document.createElement('style');st.id='rdxCss';st.textContent=CSS;document.head.appendChild(st);}
 const n=cut.n,amt=cut.amt,total=Math.max(1000,Number(cut.ms)||59000),t0=performance.now();
 const el=document.createElement('div');el.id='rdx';el.setAttribute('role','dialog');
 el.innerHTML='<div id="rdxC"><div id="rdxH">🦌✂️ สิทธิ์พิเศษจากกวาง!<small>'+(n>1?'เลือกเพื่อน '+n+' คน · ตัดคนละ '+amt+' คะแนน':'เลือกเพื่อน 1 คน · ตัด '+amt+' คะแนน')+'</small></div><div id="rdxT"><i></i></div><div id="rdxS"></div><div id="rdxL"><p>กำลังโหลดรายชื่อ…</p></div><div id="rdxR" hidden></div><button id="rdxB" disabled>✂️ ยืนยัน</button></div>';
 document.body.appendChild(el);const $=s=>el.querySelector(s);
 let alive=true,sent=false,loaded=false,pool=[],need=n,timer=0;const sel=[];
 const close=()=>{if(!alive)return;alive=false;OPEN=false;clearInterval(timer);el.remove();try{onDone&&onDone();}catch(e){}};
 const left=()=>Math.max(0,total-(performance.now()-t0));
 const paint=()=>{if(sent)return;const s=Math.ceil(left()/1000);$('#rdxT i').style.width=(left()/total*100)+'%';$('#rdxS').textContent='⏳ '+s+' วิ · เลือกแล้ว '+sel.length+'/'+need+(s<=10?' · หมดเวลา = ระบบสุ่มให้':'');const b=$('#rdxB');if(loaded&&!pool.length){b.disabled=false;b.textContent='🎲 ให้ระบบสุ่มให้';}else b.disabled=!(need>0&&sel.length===need);};
 function list(){const L=$('#rdxL');L.innerHTML='';if(!pool.length){L.innerHTML='<p>ยังไม่มีรายชื่อให้เลือก · ระบบจะสุ่มให้เอง</p>';return;}
  for(const p of pool){const b=document.createElement('button');b.type='button';b.textContent=p.name;b.dataset.u=p.uid;b.onclick=()=>{if(sent)return;const i=sel.indexOf(p.uid);if(i>=0)sel.splice(i,1);else if(need===1)sel.splice(0,sel.length,p.uid);else if(sel.length<need)sel.push(p.uid);else return;for(const x of L.children)x.classList.toggle('on',sel.includes(x.dataset.u));paint();};L.appendChild(b);}}
 function done(html){clearInterval(timer);$('#rdxT').hidden=$('#rdxS').hidden=$('#rdxL').hidden=true;const R=$('#rdxR');R.hidden=false;R.innerHTML=html;const b=$('#rdxB');b.disabled=false;b.className='x';b.textContent='ปิด';b.onclick=close;setTimeout(close,8000);}
 async function send(){if(sent)return;sent=true;clearInterval(timer);const b=$('#rdxB');b.disabled=true;b.textContent='กำลังตัด…';$('#rdxS').textContent='';for(const x of $('#rdxL').children)x.disabled=true;
  const uids=sel.slice(0,n);let o=null,err=null;
  for(let i=0;i<3&&alive;i++){try{o=await Host.cloud('reindeer',{type:'cutPick',uids});err=null;break;}catch(e){err=e;if(/ไม่มีสิทธิ์ตัดคะแนน/.test(String(e&&e.message||'')))break;await new Promise(r=>setTimeout(r,1500));}}
  if(!alive)return;const c=o&&o.cutDone;
  if(c&&c.names&&c.names.length)done('✂️ ตัดแล้ว '+(c.names.length>1?'คนละ ':'')+'<b>'+c.amt+' คะแนน</b><br>'+c.names.map(esc).join(' · ')+(c.random?'<br><small>🎲 ระบบสุ่มให้ '+c.random+' คน</small>':'')+(c.x2?'<br><small>🏚️ '+c.x2+' คนไม่มีกวาง โดน ×2</small>':''));
  else if(c)done('ตอนนี้ยังไม่มีเพื่อนให้ตัดคะแนนค่ะ');
  else if(err&&/ไม่มีสิทธิ์ตัดคะแนน/.test(String(err.message||'')))done('✂️ ตัดคะแนนเรียบร้อยแล้วค่ะ');
  else done('📶 เชื่อมต่อไม่ได้<br><small>ระบบจะสุ่มตัดให้เองตอนเปิดคอกกวางครั้งถัดไป</small>');}
 $('#rdxB').onclick=()=>{if((loaded&&!pool.length)||(sel.length===need&&need>0))send();};
 timer=setInterval(()=>{if(!alive||sent)return;paint();if(left()<=0)send();},250);paint();
 (async()=>{let rows=[];try{rows=await Promise.race([Host.roster(),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),12000))]);}catch(e){}if(!alive||sent)return;const me=Host.uid||'';
  pool=(Array.isArray(rows)?rows:[]).filter(p=>p&&p.uid&&p.uid!==me&&!p.admin).map(p=>({uid:String(p.uid),name:String(p.name||'ผู้เล่น').slice(0,24)})).sort((a,b)=>a.name.localeCompare(b.name,'th'));need=Math.min(n,pool.length);loaded=true;list();paint();})();
 el.__rdx={get sel(){return sel.slice();},get sent(){return sent;},left};return true;}
