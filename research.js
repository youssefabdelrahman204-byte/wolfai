(function(){
function start(){
 if(!window.db||!document.getElementById('fLive'))return setTimeout(start,500);
 var bar=document.querySelector('.folders');
 var b=document.createElement('button');b.id='fResearch';b.textContent='🔬 الأبحاث';
 bar.appendChild(b);
 var sec=document.createElement('div');sec.id='secResearch';sec.style.display='none';
 sec.innerHTML='<div class="box" style="border-color:#7c3aed"><h3>🔬 الأبحاث</h3>'+
 '<div id="researchList">بيحمل...</div>'+
 '<div id="researchAdmin" style="display:none"><input id="rTitle" placeholder="اسم البحث">'+
 '<input id="rPrice" type="number" placeholder="السعر، صفر لو مجاني">'+
 '<p>اختار ملف PDF البحث من موبايلك، مهما كان حجمه:</p>'+
 '<input id="rPdf" type="file" accept="application/pdf">'+
 '<button id="rAdd" style="background:#7c3aed">➕ ارفع البحث</button></div></div>';
 document.getElementById('secBooks').after(sec);
 var old=window.showSec;
 window.showSec=function(s){
  sec.style.display=s=='research'?'block':'none';
  b.className=s=='research'?'on':'';
  if(s=='research'){secBooks.style.display=secExams.style.display=secLive.style.display='none';
   fBooks.className=fExams.className=fLive.className='';draw()}
  else old(s)};
 b.onclick=function(){showSec('research')};
 setInterval(function(){document.getElementById('researchAdmin').style.display=window.admin?'block':'none'},1000);
 document.getElementById('rAdd').onclick=async function(){
  var btn=this,file=rPdf.files[0];
  if(!rTitle.value.trim())return alert('اكتب اسم البحث');
  if(!file)return alert('اختار ملف PDF البحث');
  btn.disabled=true;
  try{
   btn.textContent='بيقرا الملف...';
   var data=await new Promise(function(r){var f=new FileReader();
    f.onload=function(){r(f.result)};f.readAsDataURL(file)});
   var size=500000,total=Math.ceil(data.length/size);
   var ref=await db.collection('books').add({t:rTitle.value,l:'',c:'',
    price:+rPrice.value||0,grade:grade,subject:subject,type:'research',
    chunks:total,time:Date.now()});
   for(var i=0;i<total;i++){
    btn.textContent='بيرفع حتة '+(i+1)+' من '+total+'، استنى وما تقفلش';
    await db.collection('chunks').add({book:ref.id,i:i,d:data.substring(i*size,(i+1)*size)})}
   rTitle.value=rPrice.value=rPdf.value='';
   alert('البحث اترفع وظهر لكل الناس ✅');
  }catch(e){alert('حصلت مشكلة: '+e.message)}
  btn.disabled=false;btn.textContent='➕ ارفع البحث'};
 var lastSnap=null,lastKey='';
 function draw(){
  if(!lastSnap)return;
  var list=document.getElementById('researchList');
  list.innerHTML=lastSnap.empty?'مفيش أبحاث لسه هنا':'';
  lastSnap.forEach(function(d){var r=d.data();
   if(r.grade&&r.grade!=grade)return;
   var div=document.createElement('div');div.className='person';
   div.innerHTML='<b>🔬 '+r.t+'</b><br>'+(r.price?r.price+' جنيه':'مجاني');
   var btn=document.createElement('button');
   if(!r.price||window.admin||(window.myBooks||[]).includes(d.id)){
    btn.textContent='افتح البحث';
    btn.onclick=async function(){
     if(r.chunks){btn.textContent='بيجمع البحث، استنى...';
      var cs=await db.collection('chunks').where('book','==',d.id).get(),parts=[];
      cs.forEach(function(x){parts.push(x.data())});
      parts.sort(function(x,y){return x.i-y.i});
      var blob=await(await fetch(parts.map(function(p){return p.d}).join(''))).blob();
      window.open(URL.createObjectURL(blob),'_blank');btn.textContent='افتح البحث'}
     else window.open(r.l,'_blank')}}
   else{btn.textContent='🛒 اشتري بـ '+r.price+' جنيه';btn.style.background='#16a34a';
    btn.onclick=function(){buyBook({id:d.id,t:r.t,price:r.price})}}
   div.appendChild(btn);
   if(window.admin){
    var ed=document.createElement('button');
    ed.textContent='✏️ عدل';ed.style.background='#f59e0b';
    ed.onclick=async function(){
     var nt=prompt('اسم البحث',r.t);if(nt===null)return;
     var np=prompt('السعر',r.price);if(np===null)return;
     await db.collection('books').doc(d.id).update({t:nt,price:+np||0});
     alert('اتعدل خلاص ✅')};
    div.appendChild(ed);
    var del=document.createElement('button');
    del.textContent='امسح';del.style.background='red';
    del.onclick=async function(){
     if(!confirm('تمسح البحث ده؟'))return;
     var cs=await db.collection('chunks').where('book','==',d.id).get();
     cs.forEach(function(x){x.ref.delete()});
     db.collection('books').doc(d.id).delete()};
    div.appendChild(del);
   }
   list.appendChild(div)})}
 db.collection('books').where('type','==','research').onSnapshot(function(s){
  lastSnap=s;draw()});
 setInterval(function(){
  var key=(window.admin?'1':'0')+'|'+grade+'|'+(window.myBooks||[]).join(',');
  if(key!=lastKey){lastKey=key;draw()}
 },1000);
}
start();
})();
