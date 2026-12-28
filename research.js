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
 '<input id="rLink" placeholder="لينك البحث"><input id="rPrice" type="number" placeholder="السعر، صفر لو مجاني">'+
 '<button id="rAdd" style="background:#7c3aed">➕ ضيف البحث</button></div></div>';
 document.getElementById('secBooks').after(sec);
 var old=window.showSec;
 window.showSec=function(s){
  sec.style.display=s=='research'?'block':'none';
  b.className=s=='research'?'on':'';
  if(s=='research'){secBooks.style.display=secExams.style.display=secLive.style.display='none';
   fBooks.className=fExams.className=fLive.className=''}
  else old(s)};
 b.onclick=function(){showSec('research')};
 setInterval(function(){document.getElementById('researchAdmin').style.display=window.admin?'block':'none'},1000);
 document.getElementById('rAdd').onclick=async function(){
  if(!rTitle.value.trim()||!rLink.value.trim())return alert('اكتب الاسم واللينك');
  await db.collection('books').add({t:rTitle.value,l:rLink.value,c:'',price:+rPrice.value||0,
   grade:grade,subject:subject,type:'research',time:Date.now()});
  rTitle.value=rLink.value=rPrice.value='';alert('البحث اتضاف ✅')};
 db.collection('books').where('type','==','research').onSnapshot(function(s){
  var list=document.getElementById('researchList');list.innerHTML=s.empty?'مفيش أبحاث لسه هنا':'';
  s.forEach(function(d){var r=d.data();
   if(r.grade&&r.grade!=grade)return;
   var div=document.createElement('div');div.className='person';
   div.innerHTML='<b>🔬 '+r.t+'</b><br>'+(r.price?r.price+' جنيه':'مجاني');
   var btn=document.createElement('button');
   if(!r.price||window.admin||(window.myBooks||[]).includes(d.id)){
    btn.textContent='افتح البحث';btn.onclick=function(){window.open(r.l,'_blank')}}
   else{btn.textContent='🛒 اشتري بـ '+r.price+' جنيه';btn.style.background='#16a34a';
    btn.onclick=function(){buyBook({id:d.id,t:r.t,price:r.price})}}
   div.appendChild(btn);list.appendChild(div)})});
}
start();
})();
