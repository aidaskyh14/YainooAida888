/* fix35 🔋 โหมดประหยัด — ตัดสินใจก่อนโหลดฉาก 3D (ไฟล์นี้ต้องมาก่อน module)
   window.S4LITE = true/false · S4LITE_SET(true|false|null) ตั้งค่าเอง (null = อัตโนมัติ) แล้วโหลดหน้าใหม่ */
(function(){
 const LS=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
 const user=LS('s4lite');/* '1' เปิด · '0' ปิด · ไม่มี = อัตโนมัติ */
 const ua=navigator.userAgent||'';const mem=navigator.deviceMemory||0,cpu=navigator.hardwareConcurrency||0;
 const smallIphone=/iPhone/.test(ua)&&Math.max(screen.width,screen.height)<=736;/* iPhone 8/8+/SE และเก่ากว่า */
 /* fix175 📱 เครื่องที่เขียน localStorage ไม่ได้: จำ "ภาพ 3 มิติเคยหลุด" ไว้ในหน้าหลักของเกม (อยู่จนปิดเกม) + คุกกี้สำรอง · lost = นับครั้งที่หลุดในช่วง 15 นาที (ใช้ตัดวงจรโหลดวน) */
 const GM=(()=>{let m=null;try{m=window.top.__s4gfx=window.top.__s4gfx||{lost:0,at:0,ever:0};}catch(e){}return m||(window.__s4gfxSelf=window.__s4gfxSelf||{lost:0,at:0,ever:0});})();
 if(GM.at&&Date.now()-GM.at>9e5)GM.lost=0;window.S4GFX=GM;
 const CK=()=>{try{return /(?:^|; )s4liteauto=1/.test(document.cookie);}catch(e){return false;}};
 const crashed=LS('s4lite-auto')==='1'||CK()||GM.ever>0;/* เคย WebGL หลุด/หน้าพัง */
 const auto=(mem>0&&mem<=3)||(cpu>0&&cpu<=2)||smallIphone||crashed;
 window.S4LITE=user==='1'?true:GM.lost>=2?true:user==='0'?false:auto;/* fix175: หลุด 2 ครั้งติด = ประหยัดแน่นอน แม้เคยตั้งปิดเอง */
 window.S4LITE_WHY=user!=null?'ตั้งเอง':crashed?'เคยค้าง':mem&&mem<=3?'แรมน้อย':smallIphone?'มือถือรุ่นเล็ก':cpu&&cpu<=2?'ซีพียูน้อย':'';
 window.S4LITE_SET=v=>{try{if(v===null)localStorage.removeItem('s4lite');else localStorage.setItem('s4lite',v?'1':'0');}catch(e){}};
 /* WebGL หลุด (แรมเต็ม) → ครั้งหน้าเปิดโหมดประหยัดให้เอง */
 addEventListener('webglcontextlost',()=>{GM.lost=(GM.lost|0)+1;GM.at=Date.now();GM.ever=1;try{localStorage.setItem('s4lite-auto','1');}catch(e){}try{document.cookie='s4liteauto=1;path=/;max-age=2592000;SameSite=Lax';}catch(e){}},true);
 /* ปรับตัวคุมเฟรม: โหมดประหยัดวาดไม่เกิน 30 เฟรม/วิ */
 if(window.S4LITE)window.__s4fullFps=30;
 try{if(window.S4LITE)document.documentElement.classList.add('s4lite');}catch(e){}
})();