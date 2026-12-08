/* fix140 🎅 ครัวซานต้าชุมชน — หน้าในศูนย์แอดมิน (เห็นเฉพาะยัยหนู)
   เปิด/ปิดครัว · อันดับบ้าน (คะแนนรวมของชุมชน) · แตะบ้าน = ดูคะแนนรายคนในบ้านนั้น */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('en-US');
function css(D){if(D.getElementById('saCss'))return;const s=D.createElement('style');s.id='saCss';s.textContent=`
.sa{display:flex;flex-direction:column;gap:10px;font-family:Mali,system-ui,sans-serif;color:#4A2A1E}.sa *{box-sizing:border-box}
.sa-hd{display:flex;align-items:center;gap:10px}.sa-hd h3{margin:0;font-size:1.05rem;line-height:1.3}.sa-hd .sa-s{font-size:.82rem;font-weight:700}
.sa-sw{all:unset;box-sizing:border-box;flex:none;width:72px;height:44px;border-radius:22px;background:#B9A79B;position:relative;cursor:pointer;transition:background .15s}
.sa-sw::after{content:'';position:absolute;left:4px;top:4px;width:36px;height:36px;border-radius:50%;background:#fff;transition:transform .15s}
.sa-sw[aria-checked=true]{background:#23875F}.sa-sw[aria-checked=true]::after{transform:translateX(28px)}.sa-sw[disabled]{opacity:.5;cursor:default}
.sa-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;text-align:center}
.sa-k div{background:#fff;border-radius:12px;padding:6px 2px;box-shadow:0 0 0 2px #EAD9C2}.sa-k b{display:block;font-size:1.05rem;font-variant-numeric:tabular-nums}.sa-k span{font-size:.72rem;color:#5E4436}
.sa-bar{display:flex;align-items:center;gap:8px}.sa-bar b{flex:1 1 0;font-size:.9rem;color:#5E4436}
.sa-rf{all:unset;box-sizing:border-box;min-height:40px;padding:0 14px;border-radius:20px;background:#fff;box-shadow:0 0 0 2px #EAD9C2;font:700 .82rem Mali,sans-serif;cursor:pointer}.sa-rf[disabled]{opacity:.5}
.sa-list{display:flex;flex-direction:column;gap:6px}
.sa-nb{background:#fff;border-radius:14px;box-shadow:0 0 0 2px #EAD9C2;overflow:hidden}
.sa-nb.sa-top{box-shadow:0 0 0 2.5px #E7B43A}
.sa-r{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:4px 10px;font:700 .9rem Mali,sans-serif;cursor:pointer}
.sa-r .sa-i{flex:none;width:30px;text-align:center;font-variant-numeric:tabular-nums;color:#5E4436}.sa-r .sa-a{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sa-r .sa-p{flex:none;color:#17603F;font-variant-numeric:tabular-nums;white-space:nowrap}.sa-r .sa-t{flex:none;min-width:58px;text-align:right;font-weight:500;color:#5E4436;font-variant-numeric:tabular-nums;white-space:nowrap}.sa-r .sa-c{flex:none;width:16px;text-align:center;color:#9A7A68}
.sa-m{border-top:2px solid #F3E7D6;padding:6px 10px 8px 12px;background:#FFF8EF;display:flex;flex-direction:column;gap:2px}
.sa-m .sa-h{font-size:.76rem;color:#5E4436;display:flex;gap:8px;flex-wrap:wrap;padding-bottom:4px}
.sa-u{display:flex;align-items:center;gap:8px;min-height:32px;font-size:.84rem;font-weight:700;border-top:1px dashed #EAD9C2}
.sa-u .sa-i{flex:none;width:22px;text-align:center;font-variant-numeric:tabular-nums;color:#9A7A68;font-weight:500}.sa-u .sa-a{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sa-u .sa-p{flex:none;color:#17603F;font-variant-numeric:tabular-nums;white-space:nowrap}.sa-u .sa-t{flex:none;min-width:58px;text-align:right;font-weight:500;color:#5E4436;font-variant-numeric:tabular-nums;white-space:nowrap}
.sa-e{font-size:.86rem;text-align:center;padding:12px;color:#5E4436;background:#fff;border-radius:12px;box-shadow:0 0 0 2px #EAD9C2}
.sa-msg{font-size:.8rem;font-weight:700;color:#B3261E;min-height:1.1em}`;D.head.appendChild(s);}
export function santaAdminBox(el,{call}){const D=el.ownerDocument;css(D);let V=null,busy=false,msg='',open=new Set();
 const rows=()=>{const nb=(V&&V.nb)||{},dt=(V&&V.detail)||{};return Object.entries(nb).map(([id,v])=>({id,n:String((v&&v.n)||id),t:Number(v&&v.t)||0,p:Number(v&&v.p)||0,d:dt[id]||{q:0,f:0,u:{}}})).sort((a,b)=>b.p-a.p||b.t-a.t||(a.id<b.id?-1:1));};
 const members=d=>Object.entries(d.u||{}).map(([uid,u])=>({uid,n:String((u&&u.n)||'ผู้เล่น'),t:Number(u&&u.t)||0,p:Number(u&&u.p)||0,q:Number(u&&u.q)||0})).sort((a,b)=>b.p-a.p||b.t-a.t||b.q-a.q||(a.uid<b.uid?-1:1));
 function draw(){if(!V){el.innerHTML='<div class="sa"><div class="sa-e">'+(msg?esc(msg)+' <button class="sa-rf" data-a="rf">ลองอีกครั้ง</button>':'กำลังโหลด… 🎅')+'</div></div>';return;}
  const rs=rows(),tot=rs.reduce((a,r)=>a+r.t,0),bad=rs.reduce((a,r)=>a+(Number(r.d.f)||0),0),ppl=rs.reduce((a,r)=>a+Object.keys(r.d.u||{}).length,0);
  el.innerHTML='<div class="sa"><div class="sa-hd"><div style="flex:1 1 0;min-width:0"><h3>🎅 ครัวซานต้าชุมชน</h3><div class="sa-s" style="color:'+(V.on?'#17603F':'#B3261E')+'">'+(V.on?'เปิดอยู่ · ผู้เล่นเห็นปุ่มและทำอาหารได้':'ปิดอยู่ · ผู้เล่นไม่เห็นปุ่ม ทำไม่ได้')+'</div></div><button class="sa-sw" role="switch" data-a="sw" aria-checked="'+(V.on?'true':'false')+'" aria-label="เปิดหรือปิดครัวซานต้า"'+(busy?' disabled':'')+'></button></div>'
   +'<div class="sa-msg" role="status">'+esc(msg)+'</div>'
   +'<div class="sa-k"><div><b>'+fmt(tot)+'</b><span>ถาดสำเร็จ</span></div><div><b>'+fmt(bad)+'</b><span>ถาดที่พลาด</span></div><div><b>'+fmt(ppl)+'</b><span>คนที่ลงมือทำ</span></div></div>'
   +'<div class="sa-bar"><b>🏆 อันดับบ้าน · แตะเพื่อดูรายคน</b><button class="sa-rf" data-a="rf"'+(busy?' disabled':'')+'>🔄 รีเฟรช</button></div>'
   +'<div class="sa-list">'+(rs.length?rs.map((r,i)=>{const on=open.has(r.id),ms=on?members(r.d):[];return '<div class="sa-nb'+(i<3?' sa-top':'')+'"><button class="sa-r" data-nb="'+esc(r.id)+'" aria-expanded="'+(on?'true':'false')+'"><span class="sa-i">'+(i<3?['🥇','🥈','🥉'][i]:i+1)+'</span><span class="sa-a">'+esc(r.n)+'</span><span class="sa-p">🪷 '+fmt(r.p)+'</span><span class="sa-t">🍽️ '+fmt(r.t)+'</span><span class="sa-c">'+(on?'▾':'▸')+'</span></button>'
     +(on?'<div class="sa-m"><div class="sa-h"><span>คะแนนรวมบ้านนี้ 🪷 '+fmt(r.p)+'</span><span>สำเร็จ '+fmt(r.t)+' ถาด</span><span>พลาด '+fmt(r.d.f)+' ถาด</span><span>'+ms.length+' คน</span></div>'+(ms.length?ms.map((u,j)=>'<div class="sa-u"><span class="sa-i">'+(j+1)+'</span><span class="sa-a">'+esc(u.n)+'</span><span class="sa-p">🪷 '+fmt(u.p)+'</span><span class="sa-t">🍽️ '+fmt(u.t)+'</span></div>').join(''):'<div class="sa-u"><span class="sa-a">ยังไม่มีข้อมูลรายคน</span></div>')+'</div>':'')+'</div>';}).join(''):'<div class="sa-e">ยังไม่มีบ้านไหนทำอาหารเลย</div>')+'</div></div>';}
 async function go(input){if(busy)return;busy=true;msg='';if(V)draw();try{const r=await call(input);if(r&&typeof r==='object'&&'on' in r)V=r;}catch(e){msg=(e&&e.message)||'ทำรายการไม่สำเร็จ ลองใหม่';}busy=false;if(el.isConnected)draw();}
 el.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-nb]');if(!b||b.disabled)return;if(b.dataset.nb){const id=b.dataset.nb;open.has(id)?open.delete(id):open.add(id);draw();return;}if(busy)return;if(b.dataset.a==='rf')go({type:'list'});else if(b.dataset.a==='sw'&&V)go({type:'switch',on:!V.on});});
 draw();go({type:'list'});return {refresh:()=>go({type:'list'}),state:()=>({on:V&&V.on,busy,rows:V?rows().length:0,open:[...open]})};}
