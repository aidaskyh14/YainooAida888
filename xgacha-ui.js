/* fix144 🎰 กาชาปองวันเด็กที่ตลาดในสวน — ปุ่มเข้า (มุมซ้ายล่างของหน้าตลาด) + หน้าตู้เต็มจอ
   · กติกาทั้งหมดอยู่ที่เซิร์ฟเวอร์ หน้านี้แสดงแค่ผลที่เซิร์ฟเวอร์ส่งมา
   · ไม่มีอะไรวิ่งค้างตอนไม่ได้หมุน (ภาพนิ่ง) · ขยับเฉพาะช่วงหมุน ~2 วิ · แตะระหว่างหมุน = ข้ามไปดูผล
   · รูปตกแต่ง (พื้นหลัง/กรอบรางวัล/แสงแจ็คพอต/ป้าย/ตุ๊กตาหิมะหลับ) มีก็ใช้ ไม่มีก็วาดด้วย CSS */
import {CATALOG} from './catalog.js?h=11b55ea5';
const D=document,P='images/gx6-'/* s6gx: รูปชุดวันเด็ก (ชื่อไฟล์ใหม่ กันเครื่องผู้เล่นจำรูปเก่า) */,IMG=n=>/^(data:|https?:|\.\.\/)/.test(String(n||''))?n:'images/'+n;
const CAT=Object.fromEntries(CATALOG.map(c=>[c.p,c]));
const nf=n=>Number(n||0).toLocaleString('en-US'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ตำแหน่งบนรูปตู้ (% ของกว้าง/สูง) */
const G={/* s6gx: ตู้ชุดวันเด็ก (รูป gx6-*) วัดตำแหน่งใหม่ทั้งชุด */ratio:0.53162,knob:[50.1,71.28,30.65],chute:[50.6,87.03],ball:18,
 pile:[[25.3,51.75],[37.8,52.09],[50.3,52.43],[62.8,51.92],[75.3,52.26],[19.05,46.26],[31.55,45.74],[44.05,46.09],[56.55,46.43],[69.05,45.92],[81.55,46.26],[22.88,39.91],[36.59,40.26],[50.3,39.74],[64.01,40.09],[77.72,40.43],[37.8,34.64],[51.11,34.13],[64.42,34.47]],
 kinds:[1,2,3,4,5,6,7,1,2,3,4,6,5,2,8,3,1,4,6]};
const CSS=`
.gx-fab{position:fixed;left:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:11;width:70px;height:70px;border-radius:50%;border:0;padding:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,#FFF6E6,#FFD9E4);box-shadow:0 0 0 3px #E7B43A,0 6px 14px rgba(60,10,40,.35);display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
.gx-fab img{width:58px;height:58px;object-fit:contain;pointer-events:none}
.gx-fab:active{transform:scale(.94)}
.gx-page{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;overflow:hidden;font-family:Mali,'Noto Sans Thai',system-ui,sans-serif;color:#5b2a2a;touch-action:manipulation;-webkit-user-select:none;user-select:none;background:#1c1a44}
.gx-bg{position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 105%,#FFE9C9 0,#F7B9C9 22%,rgba(247,185,201,0) 55%),radial-gradient(2px 2px at 12% 18%,#fff 50%,transparent 51%),radial-gradient(2px 2px at 82% 12%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 64% 26%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 30% 9%,#fff 50%,transparent 51%),radial-gradient(2px 2px at 46% 21%,#FFE9A8 50%,transparent 51%),linear-gradient(180deg,#1c1a44 0,#3b2a6b 45%,#7a3f7d 100%);background-size:cover;background-position:center}
.gx-page.has-bg .gx-bg{background:#2a2a6a center/cover no-repeat}
.gx-top{position:relative;z-index:2;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 0}
.gx-back{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,250,243,.95);box-shadow:0 0 0 2px #E7B43A,0 3px 8px rgba(0,0,0,.25);font:700 24px/1 system-ui;color:#B0463C;cursor:pointer;padding:0 0 3px}
.gx-title{flex:1;min-width:0;height:48px;display:grid;place-items:center;font-weight:700;font-size:18px;color:#fff;text-shadow:0 2px 0 rgba(120,20,30,.55);background:linear-gradient(180deg,#E5484D,#C22B3A);border-radius:999px;box-shadow:inset 0 0 0 2px #F6D37A,0 3px 8px rgba(0,0,0,.25);white-space:nowrap;overflow:hidden}
.gx-page.has-ribbon .gx-title{flex:0 1 290px;margin:0 auto;aspect-ratio:3.358;height:auto;background:center/100% 100% no-repeat;box-shadow:none;border-radius:0;box-sizing:border-box;padding:0 15% 1%;font-size:clamp(12px,4vw,17px);text-shadow:0 2px 0 rgba(110,10,20,.65)}
.gx-sp{flex:none;width:44px}
.gx-coin{position:absolute;right:10px;top:4px;z-index:5;display:flex;align-items:center;gap:5px;height:38px;padding:0 12px 0 6px;border-radius:999px;background:rgba(255,250,243,.96);box-shadow:0 0 0 2px #E7B43A,0 3px 8px rgba(0,0,0,.25);font-weight:700;font-size:16px;color:#8A5A12}
.gx-coin img{width:28px;height:28px;object-fit:contain}
.gx-stage{position:relative;z-index:1;flex:1;min-height:0;display:grid;place-items:center;padding:4px 12px}
.gx-m{position:relative;height:min(100%,calc((100vw - 40px)/${G.ratio}));aspect-ratio:${G.ratio};transform-origin:50% 96%;will-change:transform}
.gx-m>img.gx-mi{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.gx-balls{position:absolute;inset:0;z-index:1}
/* s6gx: ท่าขยับของตู้ (ชีตของยัยหนู) — ใช้เฉพาะส่วนที่ขยับ (ฝา ดาว ลูกโป่ง ประกาย กระดาษสี) วางบนตัวตู้ · เล่นเป็นช่วงสั้น ๆ ไม่วนค้าง (กันเครื่องร้อน) */
.gx-mb{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;visibility:hidden}
.gx-an{position:absolute;z-index:2;pointer-events:none;display:none;background-repeat:no-repeat;background-size:400% 400%}
.gx-m.an-a .gx-mi,.gx-m.an-b .gx-mi{visibility:hidden}.gx-m.an-a .gx-mb,.gx-m.an-b .gx-mb{visibility:visible}
.gx-m.an-a .gx-an{display:block;left:-15.77%;top:-10.07%;width:131.98%;height:85.13%;animation:gxAn 1.6s step-end 1 both}
.gx-m.an-b .gx-an{display:block;left:-62.16%;top:-31.41%;width:231.08%;height:106.47%;animation:gxAn 1.05s step-end infinite}
@keyframes gxAn{0%{background-position:0% 0%}6.25%{background-position:33.333% 0%}12.5%{background-position:66.667% 0%}18.75%{background-position:100% 0%}25%{background-position:0% 33.333%}31.25%{background-position:33.333% 33.333%}37.5%{background-position:66.667% 33.333%}43.75%{background-position:100% 33.333%}50%{background-position:0% 66.667%}56.25%{background-position:33.333% 66.667%}62.5%{background-position:66.667% 66.667%}68.75%{background-position:100% 66.667%}75%{background-position:0% 100%}81.25%{background-position:33.333% 100%}87.5%{background-position:66.667% 100%}93.75%{background-position:100% 100%}}
.gx-b{position:absolute;width:${G.ball}%;aspect-ratio:1;margin:-${G.ball/2}% 0 0 -${G.ball/2}%;pointer-events:none}
.gx-b img,.gx-out img{width:100%;height:100%;display:block}
.gx-knob{position:absolute;z-index:3;left:${G.knob[0]}%;top:${G.knob[1]}%;width:${G.knob[2]}%;aspect-ratio:1;margin:-${G.knob[2]/2}% 0 0 -${G.knob[2]/2}%;pointer-events:none}
.gx-out{position:absolute;z-index:4;left:${G.chute[0]}%;top:${G.chute[1]}%;width:22%;aspect-ratio:1;margin:-11% 0 0 -11%;pointer-events:none;opacity:0}
.gx-foot{position:relative;z-index:2;padding:6px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px;align-items:center}
.gx-row{display:flex;gap:10px;width:100%;max-width:440px}
.gx-go{flex:1;min-height:64px;border:0;border-radius:20px;cursor:pointer;font:inherit;font-weight:700;font-size:18px;color:#fff;background:linear-gradient(180deg,#F26A6A,#D43A4B);box-shadow:inset 0 0 0 2px #FFD98A,0 5px 0 #9B2230,0 9px 16px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:6px 4px;-webkit-tap-highlight-color:transparent}
.gx-go.g10{background:linear-gradient(180deg,#3FBF8A,#1F8F63);box-shadow:inset 0 0 0 2px #FFD98A,0 5px 0 #136B49,0 9px 16px rgba(0,0,0,.3)}
.gx-go small{display:flex;align-items:center;gap:3px;font-size:13px;font-weight:700;opacity:.95}.gx-go small img{width:18px;height:18px}
.gx-go:active{transform:translateY(3px)}.gx-go.off{filter:grayscale(.75) brightness(.92)}
.gx-info{border:0;background:rgba(255,250,243,.92);border-radius:999px;padding:7px 16px;font:inherit;font-weight:700;font-size:14px;color:#8A4B2A;box-shadow:0 0 0 2px #EBC98F;cursor:pointer}
.gx-sleep{display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:700;font-size:16px;text-align:center}
.gx-sleep img{width:116px;height:116px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(40,20,60,.35))}.gx-sleep i{font-style:normal;font-size:56px;line-height:1.1}
.gx-sleep span{background:rgba(255,250,243,.94);color:#8A4B2A;border-radius:999px;padding:6px 16px;box-shadow:0 0 0 2px #EBC98F,0 3px 8px rgba(0,0,0,.2)}
.gx-veil{position:absolute;inset:0;z-index:20;background:rgba(30,12,40,.55);display:flex;align-items:center;justify-content:center;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 14px;box-sizing:border-box;animation:gxFade .16s ease-out}
@keyframes gxFade{from{opacity:0}}
.gx-pan{position:relative;box-sizing:border-box;width:min(100%,360px);max-height:min(calc(100% - 64px),620px);min-height:0;display:flex;flex-direction:column;background:#FFF8EE;border-radius:26px;padding:20px 16px 14px;box-shadow:0 0 0 4px #fff,0 0 0 9px #E5484D,0 0 0 12px #F6D37A,0 16px 34px rgba(0,0,0,.4);animation:gxPop .34s cubic-bezier(.3,1.5,.5,1)}
@keyframes gxPop{from{transform:scale(.6);opacity:0}}
.gx-col{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;height:100%;min-height:0}
.gx-col>.gx-btns{flex:none;width:min(100%,340px);margin:0}
.gx-in{display:flex;flex-direction:column;min-height:0;flex:1}
.gx-pan.img{background:center/100% 100% no-repeat;box-shadow:none;border-radius:0;padding:0;aspect-ratio:.7261;width:auto;height:min(calc(100% - 64px),calc((100vw - 20px)/.7261),640px);max-height:none;flex:none}
.gx-pan.img .gx-in{position:absolute;left:14%;right:14%;top:28.5%;bottom:12.5%;justify-content:center}
.gx-veil.dark{background:rgba(18,6,28,.8)}
.gx-pan.jack{background:none;box-shadow:none;padding:0;width:min(100%,400px);max-height:calc(100% - 64px);animation-name:gxPop}
.gx-pan.jack .gx-in{align-items:center}
.gx-burst{position:relative;flex:none;width:min(100%,calc(var(--gxh,600px) - 190px));aspect-ratio:1;background:center/contain no-repeat}
.gx-burst img{position:absolute;left:50%;top:50%;width:36%;height:36%;margin:-18% 0 0 -18%;object-fit:contain;animation:gxBob 1.5s ease-in-out 3}
@keyframes gxBob{50%{transform:translateY(-5%) scale(1.06)}}
.gx-pan.jack .gx-big{color:#FFE27A;text-shadow:0 2px 0 #9B2230,0 0 14px rgba(255,190,60,.85)}.gx-pan.jack .gx-big.jack{color:#fff}
.gx-pan.jack .gx-sub{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.gx-pan h3{margin:0 0 6px;text-align:center;font-size:20px;color:#C22B3A}
.gx-hero{position:relative;flex:none;display:grid;place-items:center;margin:0 auto 4px;width:min(120px,27vw);height:min(120px,27vw)}.gx-hero.s{width:min(76px,19vw);height:min(76px,19vw)}
.gx-hero img{width:100%;height:100%;object-fit:contain;position:relative}
.gx-ray{position:absolute;inset:-70%;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,214,90,.85) 0 9deg,rgba(255,214,90,0) 9deg 18deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%);animation:gxTurn 6s linear infinite}
.gx-ray.img{background:center/contain no-repeat;-webkit-mask:none;mask:none;mix-blend-mode:screen;animation:none;inset:-85%}
@keyframes gxTurn{to{transform:rotate(360deg)}}
.gx-big{text-align:center;font-weight:700;font-size:30px;color:#E08A00;line-height:1.15}.gx-big.jack{font-size:38px;color:#D43A4B}
.gx-sub{text-align:center;font-weight:700;font-size:14px;color:#8A5A12;margin-top:2px}
.gx-list{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:6px;margin:6px 0 2px;padding:2px}
.gx-it{flex:none;display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:5px 10px;box-shadow:0 0 0 1.5px #F1DFC8;font-weight:700;font-size:15px}
.gx-it img{flex:none;width:38px;height:38px;object-fit:contain}.gx-it span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gx-it b{flex:none;color:#C22B3A}
.gx-r{flex:none;display:flex;align-items:center;gap:7px;background:#fff;border-radius:13px;padding:2px 8px;box-shadow:0 0 0 1.5px #F1DFC8;font-weight:700;font-size:13px;line-height:1.25}
.gx-r>img{flex:none;width:31px;height:31px}.gx-r div{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center}.gx-r div span{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}.gx-r div img{width:20px;height:20px;object-fit:contain}
.gx-r.jack{background:linear-gradient(90deg,#FFF3B8,#FFE0EC);box-shadow:0 0 0 2px #F2B33A}
.gx-btns{display:flex;gap:10px;margin-top:8px}
.gx-btn{flex:1;min-height:52px;border:0;border-radius:16px;font:inherit;font-weight:700;font-size:17px;cursor:pointer;color:#fff;background:linear-gradient(180deg,#F26A6A,#D43A4B);box-shadow:0 4px 0 #9B2230,0 0 0 2px rgba(255,255,255,.9);-webkit-tap-highlight-color:transparent}
.gx-btn.y{background:linear-gradient(180deg,#FFE9A8,#F7C65A);color:#7A4A0A;box-shadow:0 4px 0 #C4902B,0 0 0 2px rgba(255,255,255,.9)}.gx-btn:active{transform:translateY(2px)}.gx-btn:disabled{filter:grayscale(.8);opacity:.6}
.gx-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6px 0}
.gx-grid img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:12px;box-shadow:0 0 0 1.5px #F1DFC8;padding:3px;box-sizing:border-box}
.gx-msg{position:absolute;left:50%;top:calc(74px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:30;max-width:86%;background:#fff;border-radius:999px;padding:8px 16px;font-weight:700;font-size:15px;color:#B0463C;box-shadow:0 0 0 2px #F6A9BD,0 6px 14px rgba(0,0,0,.3);pointer-events:none;animation:gxMsg 2.2s ease forwards;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes gxMsg{0%{opacity:0;transform:translate(-50%,-8px)}10%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-8px)}}
.gx-flash{position:absolute;inset:0;z-index:15;background:radial-gradient(circle,#fff 0,rgba(255,255,255,0) 60%);pointer-events:none;animation:gxFlash .45s ease-out forwards}
@keyframes gxFlash{from{opacity:.95;transform:scale(.3)}to{opacity:0;transform:scale(1.6)}}
.gx-cf{position:absolute;z-index:25;top:-20px;font-size:20px;pointer-events:none;animation:gxFall linear forwards}
@keyframes gxFall{to{transform:translateY(105vh) rotate(540deg);opacity:.9}}`;
let H=null,S={open:false,busy:false,view:null,guard:0,skip:null,last:1,tapAt:0,calm:false},page=null,opt={};
const CALM=320,hush=ms=>{S.guard=Date.now()+ms;},quiet=()=>Date.now()<S.guard,calm=()=>{S.calm=true;if(!S.tapAt)S.tapAt=Date.now();};
const $=s=>page&&page.querySelector(s);
const ball=i=>P+'ball-'+i+'.webp';
function css(){if(D.getElementById('gxCss'))return;const st=D.createElement('style');st.id='gxCss';st.textContent=CSS;D.head.appendChild(st);}
/* รูปตกแต่ง: โหลดได้ก็ใช้ โหลดไม่ได้ก็ใช้แบบวาดเอง · พื้นหลัง+ป้ายโหลดล่วงหน้าเบา ๆ หลังหน้าตลาดนิ่งแล้ว ที่เหลือโหลดตอนเปิดตู้ครั้งแรก */
const asked={};function decor(ks){for(const k of ks){if(asked[k])continue;asked[k]=1;const im=new Image();im.onload=()=>{if(im.naturalWidth>8){opt[k]=im.src;if(k==='ribbon')opt.ribbonAR=im.naturalWidth/im.naturalHeight;apply();}};im.src=P+k+'.webp';}}
function apply(){if(!page)return;page.classList.toggle('has-bg',!!opt.bg);page.classList.toggle('has-ribbon',!!opt.ribbon);if(opt.bg)$('.gx-bg').style.backgroundImage='url("'+opt.bg+'")';if(opt.ribbon){const t=$('#gxTitle');t.style.backgroundImage='url("'+opt.ribbon+'")';if(opt.ribbonAR)t.style.aspectRatio=String(opt.ribbonAR);/* s6gx: ป้ายชุดวันเด็กมีตัวหนังสืออยู่ในรูปแล้ว (ยัยหนูทำเอง) → ไม่วางตัวหนังสือทับ */t.textContent='';t.ariaLabel='กาชาปองวันเด็ก';}if(opt.sleep&&S.view&&S.view.done&&!$('#gxSleep img'))paintFoot();fit();}
/* จัดรูปพื้นหลังให้ "เวทีไม้" อยู่ใต้ฐานตู้พอดี ไม่ว่าจอสูง/เตี้ยแค่ไหน (รูปพื้นหลังสัดส่วน 9:16 · เวทีอยู่ราว 72.5% จากบน) */
function fit(){if(!page||!S.open||!opt.bg)return;const b=$('.gx-bg'),m=$('#gxM');if(!b||!m)return;const P=page.getBoundingClientRect(),M=m.getBoundingClientRect();if(!(P.height>50)||!(M.height>50))return;
 const A=.5625,PY=.69/* s6gx: กลางเวทีของพื้นหลังชุดวันเด็ก */,W=P.width,Hh=P.height,t=Math.min(.95,Math.max(.3,(M.bottom-P.top-M.height*.035)/Hh)),k=Math.max(1,W/(A*Hh),t/PY,(1-t)/(1-PY)),bh=k*Hh,off=PY*bh-t*Hh;
 b.style.backgroundSize=(A*bh).toFixed(1)+'px '+bh.toFixed(1)+'px';b.style.backgroundPosition='50% '+(-off).toFixed(1)+'px';}
function msg(t){if(!page)return;page.querySelectorAll('.gx-msg').forEach(e=>e.remove());const d=D.createElement('div');d.className='gx-msg';d.textContent=t;page.appendChild(d);setTimeout(()=>d.remove(),2300);}
const coins=()=>{const v=S.view;let c=v?Number(v.coins)||0:0;/* s6duck 🪙 ยอดเหรียญกาชาปองเป็ดมาจากเซิร์ฟเวอร์เท่านั้น (ไม่ใช่ยอดในกระเป๋าเงิน) */return c;};
async function call(input){try{return await H.cloud('xgacha',input);}catch(e){msg(String(e&&e.message||'ลองใหม่อีกครั้งน้า').replace(/^.*?:\s*(?=[ก-๙])/,''));return null;}}
function paintFoot(){const f=$('#gxFoot');if(!f)return;const v=S.view,c=coins();$('#gxCoin').textContent=nf(c);
 if(!v){f.innerHTML='<div class="gx-sleep"><span>⏳</span></div>';fit();return;}
 if(v.done){f.innerHTML='<div class="gx-sleep" id="gxSleep">'+(opt.sleep?'<img src="'+opt.sleep+'" alt="">':'<i>😴🧸</i>')+'<span>วันนี้หมุนครบแล้ว พรุ่งนี้มาใหม่น้า 💤</span></div><button class="gx-info" id="gxInfo">🎁 ในตู้มีอะไรบ้าง</button>';$('#gxInfo').onclick=info;fit();return;}
 const cost=Number(v.cost)||0,coin='<img src="images/s6duck-coin.webp" alt="">';
 f.innerHTML='<div class="gx-row"><button class="gx-go'+(c<cost?' off':'')+'" id="gxGo1">หมุน 1 ครั้ง<small>'+coin+nf(cost)+'</small></button><button class="gx-go g10'+(c<cost*10?' off':'')+'" id="gxGo10">หมุน 10 ครั้ง<small>'+coin+nf(cost*10)+'</small></button></div><button class="gx-info" id="gxInfo">🎁 ในตู้มีอะไรบ้าง</button>';
 $('#gxGo1').onclick=()=>spin(1);$('#gxGo10').onclick=()=>spin(10);$('#gxInfo').onclick=info;fit();}
function build(){page=D.createElement('div');page.className='gx-page';page.id='gxPage';
 page.innerHTML='<div class="gx-bg"></div><div class="gx-top"><button class="gx-back" id="gxBack" aria-label="กลับ">‹</button><div class="gx-title" id="gxTitle">🎈 กาชาปองวันเด็ก 🎈</div><div class="gx-sp"></div></div>'
  +'<div class="gx-stage" id="gxStage"><div class="gx-coin"><img src="images/s6duck-coin.webp" alt="เหรียญกาชาปองเป็ด"><b id="gxCoin">…</b></div><div class="gx-m" id="gxM"><div class="gx-balls" id="gxBalls">'+G.pile.map((p,i)=>'<div class="gx-b" style="left:'+p[0]+'%;top:'+p[1]+'%;transform:rotate('+((i*47)%50-25)+'deg)"><img src="'+ball(G.kinds[i])+'" alt=""></div>').join('')+'</div><img class="gx-mi" src="'+P+'machine.webp" alt="ตู้กาชาปอง"><img class="gx-mb" src="'+P+'body.webp" alt=""><i class="gx-an" id="gxAn"></i><img class="gx-knob" id="gxKnob" src="'+P+'knob.webp" alt=""><div class="gx-out" id="gxOut"></div></div></div><div class="gx-foot" id="gxFoot"></div>';
 D.body.appendChild(page);apply();if(!S.rz){S.rz=true;window.addEventListener('resize',()=>{if(S.open)fit();});}
 $('#gxBack').onclick=()=>{if(S.busy||quiet())return;close();};
 /* กันนิ้วรัวทะลุ: หลังเปิดหน้า/ปิดหน้าต่าง ปุ่มหมุนจะติดก็ต่อเมื่อหยุดแตะสักแป๊บก่อน (นิ้วที่ยังรัวอยู่จะไม่เผลอหมุนเสียเหรียญ) · แตะระหว่างหมุน = ข้ามไปดูผล */
 page.addEventListener('pointerdown',e=>{const n=Date.now(),dt=n-S.tapAt;S.tapAt=n;if(S.calm&&dt>=CALM)S.calm=false;if(S.skip&&!e.target.closest('.gx-veil'))S.skip();},true);}
async function open(){if(S.open)return;css();decor(['bg','ribbon','panel','jackpot','sleep','body','anim-a','anim-b']);S.open=true;S.anFirst=0;anIdle();S.view=null;if(!page)build();else D.body.appendChild(page);hush(350);S.tapAt=Date.now();S.calm=true;paintFoot();
 const o=await call({type:'status'});if(!S.open)return;if(o&&o.gx)S.view=o.gx;else S.view={cost:30/* s6duck 🪙 */,coins:coins(),done:false};paintFoot();}
function close(){if(!S.open)return;S.open=false;S.skip=null;clearTimeout(S.anT);anStop();if(page){page.querySelectorAll('.gx-veil,.gx-msg,.gx-flash,.gx-cf').forEach(e=>e.remove());page.remove();}}
/* s6gx: ท่าขยับของตู้ — a = ตอนรอ (เล่น 1 รอบ 1.6 วิ เป็นระยะ) · b = ตอนหมุน (วนตลอดช่วงหมุน ~5 วิ หยุดเมื่อผลขึ้น) · รูปยังโหลดไม่ครบ/เครื่องตั้งลดการเคลื่อนไหว = ไม่เล่น ตู้นิ่งตามเดิม */
const anRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
function anStop(){const m=page&&$('#gxM');if(m)m.classList.remove('an-a','an-b');}
function anPlay(k,ms){const m=page&&$('#gxM'),e=page&&$('#gxAn');if(!m||!e||!opt.body||!opt['anim-'+k]||anRM())return false;m.classList.remove('an-a','an-b');e.style.backgroundImage='url("'+opt['anim-'+k]+'")';void e.offsetWidth;m.classList.add('an-'+k);const id=S.anN=(S.anN||0)+1;setTimeout(()=>{if(S.anN===id)anStop();},ms);return true;}
function anSpin(){anPlay('b',5600);}
function anIdle(){clearTimeout(S.anT);S.anT=setTimeout(()=>{if(!S.open)return;if(!S.busy&&!D.hidden&&page&&!page.querySelector('.gx-veil')&&!$('#gxM').classList.contains('an-b'))anPlay('a',1650);anIdle();},S.anFirst?7000:2600);S.anFirst=1;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* ── ท่าหมุน: ลูกบิดหมุน 3 รอบ + ตู้โยกแรงขึ้นเรื่อย ๆ + ลูกบอลกลิ้ง 2 ยก (ราว 2.3 วิ · s6gx: ยืดให้ลุ้น) ── */
function crank(){const A=[];anSpin();try{A.push($('#gxKnob').animate([{transform:'rotate(0)'},{transform:'rotate(1080deg)'}],{duration:2250,easing:'cubic-bezier(.5,0,.25,1)'}));
  A.push($('#gxM').animate([{transform:'rotate(0)'},{transform:'rotate(-2.6deg)'},{transform:'rotate(2.6deg)'},{transform:'rotate(-2deg)'},{transform:'rotate(1.6deg)'},{transform:'rotate(-2.2deg)'},{transform:'rotate(2.6deg)'},{transform:'rotate(-3deg)'},{transform:'rotate(3.2deg)'},{transform:'rotate(-3.2deg)'},{transform:'rotate(2.4deg)'},{transform:'rotate(-1.2deg)'},{transform:'rotate(0)'}],{duration:2300,easing:'ease-in-out'}));
  page.querySelectorAll('.gx-b').forEach((b,i)=>{const r=(i*47)%50-25,k=x=>((i*31+x*17)%23-11);A.push(b.animate([{transform:'translate(0,0) rotate('+r+'deg)'},{transform:'translate('+k(1)*4+'%,'+(-30-Math.abs(k(2))*5)+'%) rotate('+(r+140)+'deg)'},{transform:'translate('+k(3)*5+'%,'+(-8-Math.abs(k(4))*4)+'%) rotate('+(r+250)+'deg)'},{transform:'translate('+k(5)*3+'%,'+(-22-Math.abs(k(6))*3)+'%) rotate('+(r+320)+'deg)'},{transform:'translate(0,0) rotate('+(r+360)+'deg)'}],{duration:1080+((i*53)%120),easing:'ease-in-out',iterations:2}));});}catch(e){}return A;}
/* ลูกบอลตกลงช่อง แล้วลอยขึ้นมากลางจอ */
async function drop(n,skipped){const o=$('#gxOut');if(!o)return;o.innerHTML='<img src="'+ball(n)+'" alt="">';o.style.opacity='1';if(skipped()){return;}
 try{await o.animate([{transform:'translateY(-70%) scale(.35)',opacity:0},{transform:'translateY(0) scale(1.05)',opacity:1,offset:.6},{transform:'translateY(-9%) scale(1)',offset:.8},{transform:'translateY(0) scale(1)'}],{duration:520,easing:'ease-out'}).finished;}catch(e){}
 /* s6gx: ลูกบอลค้างส่ายอยู่ที่ช่องก่อน (ลุ้น) */if(skipped())return;try{await o.animate([{transform:'rotate(0)'},{transform:'rotate(-15deg)'},{transform:'rotate(13deg)'},{transform:'rotate(-10deg)'},{transform:'rotate(7deg)'},{transform:'rotate(0)'}],{duration:720,easing:'ease-in-out'}).finished;}catch(e){}
 if(skipped())return;const m=$('#gxM').getBoundingClientRect(),st=page.getBoundingClientRect(),r=o.getBoundingClientRect(),dx=(st.left+st.width/2)-(r.left+r.width/2),dy=(st.top+st.height*.42)-(r.top+r.height/2);
 try{await o.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale(2.3) rotate(360deg)'}],{duration:560,easing:'cubic-bezier(.3,.9,.4,1)',fill:'forwards'}).finished;}catch(e){}
 /* s6gx: ลอยค้างกลางจอ สั่นลุ้นก่อนเปิดผล */if(skipped())return;try{const T='translate('+dx+'px,'+dy+'px) ';await o.animate([{transform:T+'scale(2.3) rotate(0)'},{transform:T+'scale(2.18) rotate(-11deg)'},{transform:T+'scale(2.36) rotate(11deg)'},{transform:T+'scale(2.18) rotate(-13deg)'},{transform:T+'scale(2.42) rotate(13deg)'},{transform:T+'scale(2.24) rotate(-8deg)'},{transform:T+'scale(2.3) rotate(0)'}],{duration:920,easing:'ease-in-out',fill:'forwards'}).finished;}catch(e){}
 if(skipped())return;try{await o.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(2.3) rotate(-7deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(2.45) rotate(7deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(2.3) rotate(-5deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(2.6) rotate(0)'}],{duration:300,fill:'forwards'}).finished;}catch(e){}}
function clearOut(){const o=$('#gxOut');if(o){o.getAnimations().forEach(a=>a.cancel());o.style.opacity='0';o.innerHTML='';}}
async function spin(n,sure){if(!S.open||S.busy||quiet()||(S.calm&&!sure)||page.querySelector('.gx-veil'))return;S.calm=false;const v=S.view;if(!v||v.done)return;
 if(coins()<(Number(v.cost)||0)*n){msg('เหรียญกาชาปองเป็ดไม่พอน้า 🦆 ทำเมนูเป็ดที่โรงงานอัลปาก้าจะได้เหรียญ');hush(250);return;}
 S.busy=true;S.last=n;let skip=false,gate=null;const skipped=()=>skip;page.querySelectorAll('.gx-go').forEach(b=>b.classList.add('off'));
 const anims=crank(),req=call({type:'spin',n}),t0=Date.now();
 S.skip=()=>{if(Date.now()-t0<250)return;skip=true;if(gate)gate();};
 const o=await req;
 if(!o||!Array.isArray(o.results)||!o.results.length){S.skip=null;anims.forEach(a=>{try{a.cancel();}catch(e){}});S.busy=false;const s2=await call({type:'status'});if(s2&&s2.gx)S.view=s2.gx;if(S.open)paintFoot();return;}
 S.view=o.gx||S.view;const best=o.results.find(r=>r.t==='jack')||o.results[0];
 if(!skip){const rest=2300/* s6gx: ยืดช่วงเขย่าให้ลุ้น */-(Date.now()-t0);if(rest>0)await Promise.race([wait(rest),new Promise(r=>{gate=r;})]);}
 anims.forEach(a=>{try{a.finish();}catch(e){}});
 if(S.open)await Promise.race([drop(best.b,skipped),new Promise(r=>{gate=r;if(skip)r();})]);
 S.skip=null;if(!S.open){S.busy=false;return;}
 const fl=D.createElement('div');fl.className='gx-flash';page.appendChild(fl);setTimeout(()=>fl.remove(),500);clearOut();anStop();S.busy=false;paintFoot();result(o);}
const row=([p,q])=>{const c=CAT[p]||{n:p,i:''};return '<div class="gx-it"><img src="'+esc(IMG(c.i))+'" alt=""><span>'+esc(c.n.replace(/\s*\(.*\)$/,''))+'</span><b>×'+nf(q)+'</b></div>';};
const mini=([p,q])=>{const c=CAT[p]||{n:p,i:''};return '<span><img src="'+esc(IMG(c.i))+'" alt="">×'+nf(q)+'</span>';};
/* หน้าต่างลอยอยู่เหนือแถบปุ่มหมุนเสมอ → ใต้ปุ่มปิดไม่มีปุ่มหมุนซ้อนอยู่ */const lift=veil=>{const f=$('#gxFoot'),pb=Math.max(14,f?f.offsetHeight:0);veil.style.paddingBottom=pb+'px';veil.style.setProperty('--gxh',Math.max(200,page.clientHeight-pb-24)+'px');};
const pan=(inner,cls)=>'<div class="gx-pan'+(cls||'')+(opt.panel&&!cls?' img" style="background-image:url(&quot;'+opt.panel+'&quot;)':'')+'"><div class="gx-in">'+inner+'</div></div>';
function confetti(){for(let i=0;i<26;i++){const d=D.createElement('div');d.className='gx-cf';d.textContent=['🎉','✨','⭐','🎊','💛','🎈','👑'][i%7];d.style.left=(3+Math.random()*94)+'%';d.style.animationDuration=(1.6+Math.random()*1.6)+'s';d.style.animationDelay=(Math.random()*.5)+'s';page.appendChild(d);setTimeout(()=>d.remove(),3900);}}
function result(o){hush(420);const R=o.results,one=R.length===1,jack=R.some(r=>r.t==='jack'),burst=one&&jack&&!!opt.jackpot;let body='';
 if(one){const r=R[0];
  if(burst)body='<div class="gx-burst" style="background-image:url(&quot;'+opt.jackpot+'&quot;)"><img src="'+ball(r.b)+'" alt=""></div>';
  else body='<div class="gx-hero'+(r.t==='item'?' s':'')+'">'+(r.t==='jack'?'<div class="gx-ray"></div>':'')+'<img src="'+ball(r.b)+'" alt=""></div>';
  if(r.t==='jack')body+='<div class="gx-big jack">🎉 แจ็คพอต! 🎉</div><div class="gx-big">💛 +'+nf(r.m)+'</div><div class="gx-sub">📬 ส่งเข้าไปรษณีย์แล้ว</div>';
  else if(r.t==='merit')body+='<div class="gx-big">💛 +'+nf(r.m)+'</div><div class="gx-sub">'+(o.mail>0?'📬 ส่งเข้าไปรษณีย์แล้ว':'กุศลเข้าตัวแล้ว')+'</div>';
  else body+='<div class="gx-list">'+r.it.map(row).join('')+'</div>';}
 else{const mer=R.filter(r=>r.t==='merit').reduce((t,r)=>t+r.m,0),jk=R.filter(r=>r.t==='jack').reduce((t,r)=>t+r.m,0);
  body='<h3>'+(jack?'🎉 แจ็คพอต! 🎉':'🎁 ได้ '+R.length+' ลูก')+'</h3>'+(mer||jk?'<div class="gx-sub" id="gxSum">'+(o.direct>0?'💛 +'+nf(o.direct):'')+(o.direct>0&&o.mail>0?' · ':'')+(o.mail>0?'📬 💛 +'+nf(o.mail)+' ส่งเข้าไปรษณีย์แล้ว':'')+'</div>':'')
   +'<div class="gx-list">'+R.map(r=>'<div class="gx-r'+(r.t==='jack'?' jack':'')+'"><img src="'+ball(r.b)+'" alt=""><div>'+(r.t==='jack'?'<span>👑 แจ็คพอต 💛 +'+nf(r.m)+'</span>':r.t==='merit'?'<span>💛 +'+nf(r.m)+'</span>':r.it.map(mini).join(''))+'</div></div>').join('')+'</div>';}
 if(Array.isArray(o.boom)&&o.boom.length)body+='<div class="gx-sub" id="gxBoom">💥 จอมแสบเก่าที่ถือนานเกินไประเบิดคาตัว</div>';
 const v=S.view||{},can=!v.done&&coins()>=(Number(v.cost)||0)*1;
 const veil=D.createElement('div');veil.className='gx-veil'+(burst?' dark':'');veil.id='gxRes';
 veil.innerHTML='<div class="gx-col">'+pan(body,burst?' jack':'')+'<div class="gx-btns">'+(one?'<button class="gx-btn" id="gxAgain"'+(can?'':' disabled')+'>🎰 อีกครั้ง</button><button class="gx-btn y" id="gxOk">💖 เก็บของ</button>':'<button class="gx-btn y" id="gxOk">💖 เก็บของ</button>')+'</div></div>';
 lift(veil);page.appendChild(veil);if(jack)confetti();
 const shut=()=>{veil.remove();hush(300);calm();paintFoot();};
 veil.querySelector('#gxOk').onclick=()=>{if(quiet())return;shut();};
 const ag=veil.querySelector('#gxAgain');if(ag)ag.onclick=()=>{if(quiet()||ag.disabled)return;veil.remove();S.guard=0;spin(1,true);};}
function info(){if(S.busy||quiet()||page.querySelector('.gx-veil'))return;hush(350);
 const paths=[/* s6deer: ไม่มีก้อนหิมะ ผ้าห่มขนกวาง เนื้อกวางในตู้แล้ว */'wine.moon','wine.rose','wine.blood','wine.eclipse','item.hat','item.angel','item.democure','product.cheese','product.cream','product.truffle',...CATALOG.filter(c=>c.p.startsWith('flower.')).map(c=>c.p),'demon.music','demon.hour','demon.coffin','demon.heart'].filter(p=>CAT[p]);
 const veil=D.createElement('div');veil.className='gx-veil';veil.id='gxInfoBox';
 veil.innerHTML='<div class="gx-col">'+pan('<h3>🎁 ในตู้มีอะไรบ้าง</h3><div class="gx-list"><div class="gx-r"><img src="'+ball(5)+'" alt=""><div><span>💛 กุศล</span></div></div><div class="gx-r"><img src="'+ball(1)+'" alt=""><div><span>🎁 ไอเทม 2 อย่าง + 🌸 ดอกไม้</span></div></div><div class="gx-r"><img src="'+ball(7)+'" alt=""><div><span>😈 ไอเทมจอมแสบ</span></div></div><div class="gx-r jack"><img src="'+ball(8)+'" alt=""><div><span>👑 แจ็คพอต 💛</span></div></div><div class="gx-grid">'+paths.map(p=>'<img src="'+esc(IMG(CAT[p].i))+'" alt="'+esc(CAT[p].n)+'">').join('')+'</div></div>')+'<div class="gx-btns"><button class="gx-btn y" id="gxOk">💖 โอเค</button></div></div>';
 lift(veil);page.appendChild(veil);veil.querySelector('#gxOk').onclick=()=>{if(quiet())return;veil.remove();hush(300);calm();};}
/** เรียกจากหน้าตลาดในสวน: สร้างปุ่มเข้าตู้ */
export function gachaButton(Host){if(!Host||D.getElementById('gxBtn'))return;H=Host;css();setTimeout(()=>decor(['bg','ribbon']),1800);
 const b=D.createElement('button');b.className='gx-fab';b.id='gxBtn';b.setAttribute('aria-label','กาชาปองวันเด็ก');b.innerHTML='<img src="'+P+'ball-8.webp" alt="">';D.body.appendChild(b);
 let t=0;b.onclick=()=>{const n=Date.now();if(n-t<500)return;t=n;open();};
 window.__gx={state:()=>({open:S.open,busy:S.busy,view:S.view,last:S.last,decor:Object.keys(opt)}),open,close};}
