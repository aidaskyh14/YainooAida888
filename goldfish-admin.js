/* fix150 🐟🏆 สรุปปลาทองรายวัน — หน้าในศูนย์แอดมิน (เห็นเฉพาะยัยหนู)
   วันนี้ + ย้อนหลัง 3 วัน (รีเซ็ตเองทุกเที่ยงคืนเวลาไทย) · แยกหมวด + โดยรวม · ดึงข้อมูลเองทุก 1 นาทีตอนเปิดหน้า · แตะชื่อ = ดูรายละเอียด */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>(Math.round((Number(n)||0)*10)/10).toLocaleString('en-US');
const HMS=3600e3;
export const gfaDayLabel=d=>{const t=new Date(d*864e5);return String(t.getUTCDate()).padStart(2,'0')+'/'+String(t.getUTCMonth()+1).padStart(2,'0');};
const hhmm=at=>at?new Date(at+7*HMS).toISOString().slice(11,16):'—';
export const GFA_CATS=[['h','😊','ความสุข','แต้ม'],['ok','🧂','น้ำพอดี','ชม.'],['care','🍚','ขยันดูแล','ครั้ง'],['kn','🐠','พันธุ์ในตู้','พันธุ์']];
/** จัดอันดับแบบเสมอกันได้อันดับเดียวกัน (1,2,2,4) เฉพาะคนที่มีค่ามากกว่า 0 */
function ranked(list,cmp){const a=[...list].sort(cmp);let rk=0;a.forEach((p,i)=>{if(i===0||cmp(a[i-1],p)!==0)rk=i+1;p.__rk=rk;});return a;}
/** สรุปของวันที่เลือก (sel = เลขวัน หรือ 'all' = รวมทุกวันที่เก็บ) จากข้อมูลที่เซิร์ฟเวอร์ส่งมา */
export function gfaCompute(V,sel){const days=sel==='all'?(V.days||[]):[sel],K=V.kinds||{},ppl=[];
 for(const r of V.rows||[]){let h=0,ok=0,feed=0,pet=0,any=false,t=0;const ks=new Set();for(const d of days){const c=r.d&&r.d[d];if(!Array.isArray(c))continue;any=true;h+=Number(c[0])||0;if(days.length===1)t=Number(c[5])||0;/* fix157 */ok+=Number(c[1])||0;feed+=Number(c[2])||0;pet+=Number(c[3])||0;for(const k of c[4]||[])if(K[k])ks.add(k);}
  if(!any)continue;const kl=[...ks],cl=[0,0,0,0];for(const k of kl)cl[K[k][1]]++;
  ppl.push({u:r.u,n:r.n||'ผู้เล่น',nb:r.nb||'',nbn:r.nbn||'',h,ok:Math.round(ok/HMS*10)/10,feed,pet,care:feed+pet,kn:kl.length,cl,ks:kl,rk:{},pts:0,t});}
 const byName=(a,b)=>a.n.localeCompare(b.n,'th')||(a.u<b.u?-1:a.u>b.u?1:0);
 const CMP={h:(a,b)=>b.h-a.h||((a.t||9e15)-(b.t||9e15)),ok:(a,b)=>b.ok-a.ok,care:(a,b)=>b.care-a.care,kn:(a,b)=>b.kn-a.kn||b.cl[3]-a.cl[3]||b.cl[2]-a.cl[2]||b.cl[1]-a.cl[1]};
 const sec={};for(const [k] of GFA_CATS){const list=ranked(ppl.filter(p=>k==='h'?p.h!==0:p[k]>0),CMP[k]);for(const p of list){p.rk[k]=p.__rk;if(p.__rk<=10)p.pts+=11-p.__rk;}sec[k]=list.map(p=>({p,rk:p.__rk})).sort((a,b)=>a.rk-b.rk||byName(a.p,b.p));}
 /* โดยรวม: ที่ 1 ของแต่ละหมวดได้ 10 คะแนน … ที่ 10 ได้ 1 คะแนน รวม 4 หมวด · คะแนนเท่ากันดูความสุข */
 const all=ranked(ppl.filter(p=>p.h!==0),CMP.h);/* fix157 ตัดสินด้วยความสุขอย่างเดียว · เท่ากัน = ใครถึงก่อน */sec.all=all.map(p=>({p,rk:p.__rk})).sort((a,b)=>a.rk-b.rk||byName(a.p,b.p));
 const G={};for(const p of ppl){if(!p.nb)continue;const g=G[p.nb]||(G[p.nb]={id:p.nb,n:p.nbn||'ชุมชน',h:0,by:[]});g.h+=p.h;g.by.push(p);}
 const nbs=ranked(Object.values(G).filter(g=>g.h!==0)/* fix157 ชุมชนที่ติดลบก็ต้องขึ้นอันดับ */,(a,b)=>b.h-a.h);for(const g of nbs)g.by.sort((a,b)=>b.h-a.h||byName(a,b));sec.nb=nbs.map(g=>({g,rk:g.__rk})).sort((a,b)=>a.rk-b.rk||(a.g.id<b.g.id?-1:1));
 for(const p of ppl)delete p.__rk;for(const g of nbs)delete g.__rk;
 return {ppl,sec,tot:{n:ppl.length,h:ppl.reduce((a,p)=>a+p.h,0),nb:Object.keys(G).length}};}
const MED=['🥇','🥈','🥉'];const medal=rk=>rk<=3?MED[rk-1]:String(rk);
const valOf=(k,p)=>k==='h'?nf(p.h):k==='ok'?nf(p.ok)+' ชม.':k==='care'?'🍚'+nf(p.feed)+' 🤚'+nf(p.pet):k==='kn'?nf(p.kn)+' พันธุ์'+(p.cl[3]?' · ตำนาน '+p.cl[3]:''):'💗 '+nf(p.h);
/** ข้อความสรุปสำหรับคัดลอกไปประกาศ (5 อันดับแรกของแต่ละหมวด) */
export function gfaText(V,sel,R){const L=['🐟 สรุปปลาทอง '+(sel==='all'?'รวม '+(V.days||[]).length+' วัน ('+gfaDayLabel(V.days[V.days.length-1])+'–'+gfaDayLabel(V.days[0])+')':'วันที่ '+gfaDayLabel(sel))];
 const blk=(title,rows,f)=>{if(!rows.length)return;L.push('',title);rows.slice(0,5).forEach(x=>L.push(f(x)));};
 blk('🏆 อันดับตัดสิน (ความสุขของวัน)',R.sec.all,x=>x.rk+'. '+x.p.n+' — '+nf(x.p.h)+' แต้ม');
 for(const [k,ic,nm] of GFA_CATS)blk(ic+' '+nm,R.sec[k],x=>x.rk+'. '+x.p.n+' — '+valOf(k,x.p));
 blk('🏘️ ชุมชน',R.sec.nb,x=>x.rk+'. '+x.g.n+' — '+nf(x.g.h)+' แต้ม');return L.join('\n');}
function css(D){if(D.getElementById('gfaCss'))return;const s=D.createElement('style');s.id='gfaCss';s.textContent=`
.gfa{display:flex;flex-direction:column;gap:10px;font-family:Mali,system-ui,sans-serif;color:#4A2A1E}.gfa *{box-sizing:border-box}
.gfa-hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.gfa-hd h3{margin:0;font-size:1.02rem;line-height:1.3;flex:1 1 100%;min-width:0}.gfa-hd small{font-size:.74rem;color:#8a6a58;font-weight:600;white-space:nowrap;flex:1 1 auto}
.gfa-b{all:unset;box-sizing:border-box;min-height:40px;padding:0 13px;border-radius:20px;background:#fff;box-shadow:0 0 0 2px #EAD9C2;font:700 .8rem Mali,sans-serif;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center}.gfa-b[disabled]{opacity:.5;cursor:default}
.gfa-dy{display:flex;gap:6px;flex-wrap:wrap}.gfa-dy button{all:unset;box-sizing:border-box;min-height:38px;padding:0 13px;border-radius:19px;background:#F3E9DE;color:#7a5a48;font:800 .8rem Mali,sans-serif;cursor:pointer;display:inline-flex;align-items:center}.gfa-dy button[aria-pressed=true]{background:#ff7fae;color:#fff}
.gfa-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.gfa-k div{background:#fff;border-radius:12px;box-shadow:0 0 0 2px #EAD9C2;padding:6px 4px;text-align:center;min-width:0}.gfa-k b{display:block;font-size:1.05rem;color:#c2345e;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}.gfa-k span{font-size:.7rem;color:#6b4d3d}
.gfa-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:8px;align-items:start}
.gfa-c{background:#fff;border-radius:14px;box-shadow:0 0 0 2px #EAD9C2;padding:8px 8px 6px;min-width:0}.gfa-c.gfa-top{box-shadow:0 0 0 2.5px #E7B43A;background:#FFFBF0}
.gfa-c h4{margin:0 0 4px;font:800 .9rem Mali,sans-serif;color:#7a2148;display:flex;align-items:baseline;gap:6px}.gfa-c h4 small{font-weight:600;font-size:.68rem;color:#8a6a58}
.gfa-r{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-height:40px;padding:2px 2px;font:700 .84rem Mali,sans-serif;cursor:pointer;border-top:1px dashed #EAD9C2}.gfa-c h4+.gfa-r{border-top:0}
.gfa-r .gfa-i{flex:none;width:26px;text-align:center;font-variant-numeric:tabular-nums;color:#8a6a58}.gfa-r .gfa-a{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gfa-r .gfa-a small{font-weight:500;color:#8a6a58;font-size:.7rem}
.gfa-r .gfa-v{flex:none;color:#c2345e;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:.82rem}
.gfa-x{background:#FFF8EF;border-radius:10px;padding:6px 8px;margin:0 0 4px 26px;font-size:.76rem;line-height:1.55;color:#5E4436;overflow-wrap:anywhere}.gfa-x b{color:#7a2148}
.gfa-m{all:unset;box-sizing:border-box;display:block;width:100%;min-height:36px;text-align:center;font:700 .76rem Mali,sans-serif;color:#8a5a70;cursor:pointer;border-top:1px dashed #EAD9C2}
.gfa-no{color:#a89080;font-size:.8rem;text-align:center;padding:8px 0}
.gfa-e{font-size:.86rem;text-align:center;padding:14px;color:#5E4436;background:#fff;border-radius:12px;box-shadow:0 0 0 2px #EAD9C2}
.gfa-msg{font-size:.8rem;font-weight:700;color:#B3261E;min-height:1.1em}.gfa-msg.ok{color:#17603F}
.gfa-n{font-size:.72rem;line-height:1.6;color:#6b4d3d;background:#fff;border-radius:12px;box-shadow:0 0 0 2px #EAD9C2;padding:8px 10px}.gfa-n b{color:#7a2148}`;D.head.appendChild(s);}
export function gfAdminBox(el,{call,alive=()=>el.isConnected,every=60000}){const D=el.ownerDocument,W=D.defaultView;css(D);let V=null,busy=false,msg='',msgOk=false,sel=null,timer=0;const more=new Set(),open=new Set();
 const cur=()=>sel==='all'||(V&&V.days.includes(sel))?sel:(V?V.days[0]:null);
 function detail(p){const K=V.kinds||{},C=V.cls||[];const ks=[...p.ks].sort((a,b)=>K[b][1]-K[a][1]||(a<b?-1:1)).map(k=>esc(K[k][0])+(K[k][1]?' <b>('+esc(C[K[k][1]]||'')+')</b>':'')).join(' · ');
  return '<div class="gfa-x">'+(p.nbn?'🏘️ '+esc(p.nbn)+'<br>':'')+'😊 ความสุข <b>'+nf(p.h)+'</b> · 🧂 น้ำพอดี <b>'+nf(p.ok)+' ชม.</b><br>🍚 ให้อาหาร <b>'+nf(p.feed)+'</b> · 🤚 ลูบ <b>'+nf(p.pet)+'</b> · ⭐ คะแนนรวม <b>'+nf(p.pts)+'</b><br>อันดับ: '+GFA_CATS.map(([k,ic])=>ic+(p.rk[k]||'–')).join(' ')+'<br>🐠 '+(ks||'ไม่มีปลาในตู้')+'</div>';}
 function card(key,ic,nm,unit,rows,top){const lim=more.has(key)?50:5,show=rows.slice(0,lim);
  return '<div class="gfa-c'+(top?' gfa-top':'')+'" data-sec="'+key+'"><h4>'+ic+' '+esc(nm)+' <small>'+esc(unit)+'</small></h4>'+(show.length?show.map(x=>{if(key==='nb'){const id='nb|'+x.g.id,on=open.has(id);return '<button class="gfa-r" data-o="'+esc(id)+'" aria-expanded="'+on+'"><span class="gfa-i">'+medal(x.rk)+'</span><span class="gfa-a">'+esc(x.g.n)+' <small>'+x.g.by.length+' คน</small></span><span class="gfa-v">'+nf(x.g.h)+'</span></button>'+(on?'<div class="gfa-x">'+x.g.by.map((p,j)=>(j+1)+'. '+esc(p.n)+' <b>'+nf(p.h)+'</b>').join('<br>')+'</div>':'');}
    const id=key+'|'+x.p.u,on=open.has(id);return '<button class="gfa-r" data-o="'+esc(id)+'" aria-expanded="'+on+'"><span class="gfa-i">'+medal(x.rk)+'</span><span class="gfa-a">'+esc(x.p.n)+(x.p.nbn?' <small>'+esc(x.p.nbn)+'</small>':'')+'</span><span class="gfa-v">'+esc(valOf(key,x.p))+'</span></button>'+(on?detail(x.p):'');}).join(''):'<div class="gfa-no">— ยังไม่มีข้อมูล —</div>')
   +(rows.length>5?'<button class="gfa-m" data-more="'+key+'">'+(more.has(key)?'▴ ย่อเหลือ 5 อันดับ':'▾ ดูทั้งหมด ('+Math.min(50,rows.length)+')')+'</button>':'')+'</div>';}
 function draw(){if(!V){el.innerHTML='<div class="gfa"><div class="gfa-e">'+(msg?esc(msg)+' <button class="gfa-b" data-a="rf">ลองอีกครั้ง</button>':'กำลังโหลด… 🐟')+'</div></div>';return;}
  const s=cur(),R=gfaCompute(V,s),today=V.days[0];
  el.innerHTML='<div class="gfa"><div class="gfa-hd"><h3>🐟 สรุปปลาทองรายวัน</h3><small>อัปเดตล่าสุด '+hhmm(V.at)+' น.</small><button class="gfa-b" data-a="rf"'+(busy?' disabled':'')+'>🔄 รีเฟรช</button><button class="gfa-b" data-a="cp">📋 คัดลอก</button></div>'
   +'<div class="gfa-msg'+(msgOk?' ok':'')+'" role="status">'+esc(msg)+'</div>'
   +'<div class="gfa-dy">'+V.days.map(d=>'<button data-d="'+d+'" aria-pressed="'+(s===d)+'">'+(d===today?'📅 วันนี้':gfaDayLabel(d))+'</button>').join('')+'<button data-d="all" aria-pressed="'+(s==='all')+'">Σ รวม '+V.days.length+' วัน</button></div>'
   +'<div class="gfa-k"><div><b>'+nf(R.tot.n)+'</b><span>คนเลี้ยงปลา</span></div><div><b>'+nf(R.tot.h)+'</b><span>ความสุขรวม</span></div><div><b>'+nf(R.tot.nb)+'</b><span>ชุมชน</span></div></div>'
   +'<div class="gfa-g">'+card('all','🏆','อันดับตัดสิน','ความสุขของวัน',R.sec.all,true)+GFA_CATS.map(([k,ic,nm,u])=>card(k,ic,nm,u,R.sec[k],false)).join('')+card('nb','🏘️','ชุมชน','ความสุขรวมของสมาชิก',R.sec.nb,false)+'</div>'
   +'<div class="gfa-n"><b>วิธีนับ</b> · รีเซ็ตทุกเที่ยงคืน เก็บย้อนหลัง 3 วัน · ไม่นับบัญชีแอดมิน<br>😊 ความสุขสุทธิของวัน (หักตอนปล่อยปลาหิว/น้ำไม่พอดีแล้ว) · 🧂 ชั่วโมงที่น้ำพอดีต่อเนื่องนานสุดของวัน · 🍚 จำนวนครั้งให้อาหาร + ลูบ · 🐠 จำนวนพันธุ์ที่อยู่ในตู้ (เท่ากันดูชั้นสูงกว่า)<br>🏆 อันดับตัดสิน: ความสุขของวันอย่างเดียว (ติดลบได้) · แต้มเท่ากัน = ใครถึงแต้มนั้นก่อนอยู่เหนือกว่า</div></div>';}
 async function go(type,quiet){if(busy)return;busy=true;if(!quiet){msg='';msgOk=false;if(V)draw();}try{const r=await call({type});if(r&&Array.isArray(r.rows)&&Array.isArray(r.days)){V=r;if(!quiet)msg='';}}catch(e){if(!quiet||!V){msg=(e&&e.message)||'โหลดไม่สำเร็จ ลองใหม่';msgOk=false;}}busy=false;if(el.isConnected)draw();}
 async function copy(){if(!V)return;const t=gfaText(V,cur(),gfaCompute(V,cur()));let done=false;try{await W.navigator.clipboard.writeText(t);done=true;}catch(e){try{const ta=D.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-999px;top:0';D.body.appendChild(ta);ta.select();done=D.execCommand('copy');ta.remove();}catch(_){}}
  msg=done?'คัดลอกสรุปแล้ว วางในแชต/ประกาศได้เลย':'คัดลอกไม่สำเร็จ ลองกดอีกครั้ง';msgOk=done;draw();}
 el.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-d],[data-o],[data-more]');if(!b||b.disabled||!el.contains(b))return;
  if(b.dataset.d){sel=b.dataset.d==='all'?'all':Number(b.dataset.d);open.clear();more.clear();msg='';draw();return;}
  if(b.dataset.o){const id=b.dataset.o;open.has(id)?open.delete(id):open.add(id);draw();return;}
  if(b.dataset.more){const k=b.dataset.more;more.has(k)?more.delete(k):more.add(k);draw();return;}
  if(b.dataset.a==='rf')go('scan');else if(b.dataset.a==='cp')copy();});
 timer=W.setInterval(()=>{if(!alive()){W.clearInterval(timer);return;}if(!D.hidden&&!busy)go('view',true);},every);
 draw();go('view');return {refresh:()=>go('scan'),stop:()=>W.clearInterval(timer),state:()=>({busy,sel:cur(),rows:V?V.rows.length:0,at:V?V.at:0,msg})};}
