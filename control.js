(function(){
function start(){
 if(!window.db)return setTimeout(start,500);
 var sup=document.querySelector('.support');
 if(sup)sup.href='https://wa.me/201044031068?text='+encodeURIComponent('السلام عليكم، أنا من منصة الفكرة وعايز أسأل عن حاجة');
 var box=document.createElement('div');
 box.className='box';box.id='controlBox';box.style.display='none';
 box.style.borderColor='red';
 box.innerHTML='<h3>🎛️ جهاز التحكم</h3><div id="controlList">بيحمل...</div>';
 document.getElementById('sensorBox').after(box);
 var del=document.createElement('button');
 del.id='deleteMyAccount';del.textContent='🗑️ احذف حسابي نهائيًا';
 del.style.background='#fff';del.style.color='red';del.style.display='none';
 document.getElementById('logoutBtn').after(del);
 del.onclick=async function(){
  if(!confirm('متأكد؟ حسابك هيتمسح نهائيًا ومش هتعرف ترجعه'))return;
  try{
   await db.collection('users').doc(user.uid).delete();
   await db.collection('presence').doc(myPhone()).delete();
   await user.delete();
   alert('حسابك اتحذف');
  }catch(e){
   alert('لازم تسجل دخول من جديد الأول وبعدين تحذف، عشان الأمان');
   firebase.auth().signOut()}};
 setInterval(function(){
  box.style.display=window.admin?'block':'none';
  del.style.display=(window.user&&myPhone()!=OWNER)?'block':'none'},1000);
 var banned={};
 db.collection('bans').onSnapshot(function(s){
  banned={};s.forEach(function(d){banned[d.id]=true});
  if(window.user&&banned[myPhone()]&&myPhone()!=OWNER){
   alert('تم طردك من المنصة');
   firebase.auth().signOut()}
  draw()});
 var users=[];
 db.collection('users').orderBy('time','desc').limit(200).onSnapshot(function(s){
  users=[];s.forEach(function(d){var u=d.data();u.docId=d.id;users.push(u)});draw()});
 function draw(){
  var list=document.getElementById('controlList');
  if(!list)return;
  list.innerHTML=users.length?'':'مفيش حد سجل لسه';
  users.forEach(function(u){
   if(u.phone==OWNER)return;
   var div=document.createElement('div');div.className='person';
   div.innerHTML='<b>👤 '+(u.name||'من غير اسم')+'</b><br>📱 '+u.phone+
    '<br>'+(banned[u.phone]?'🚫 مطرود':'✅ يقدر يدخل');
   var btn=document.createElement('button');
   if(banned[u.phone]){
    btn.textContent='✅ فك الطرد';btn.style.background='#16a34a';
    btn.onclick=async function(){
     await db.collection('bans').doc(u.phone).delete();
     alert('اتفتحله الدخول تاني')}}
   else{
    btn.textContent='🚪 اطرده بره';btn.style.background='red';
    btn.onclick=async function(){
     if(!confirm('تطرد '+u.phone+'؟ هيخرج على طول'))return;
     await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()});
     alert('اتطرد وهيخرج دلوقتي')}}
   div.appendChild(btn);
   var x=document.createElement('button');
   x.textContent='🗑️ احذف حسابه نهائيًا';x.style.background='#7f1d1d';
   x.onclick=async function(){
    if(!confirm('تحذف حساب '+u.phone+' نهائيًا؟ مش هيظهر عندك تاني ومش هيعرف يدخل'))return;
    await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()});
    await db.collection('users').doc(u.docId).delete();
    await db.collection('presence').doc(u.phone).delete();
    alert('الحساب اتحذف من المنصة')};
   div.appendChild(x);list.appendChild(div)})}
}
start();
})();

(function(){
var LOGO='IMG-20261229-WA0007.jpg';
var man=document.querySelector('link[rel="manifest"]');
if(!man){man=document.createElement('link');man.rel='manifest';document.head.appendChild(man)}
man.href='manifest.json';
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('sw.js').catch(function(){});
}
function fix(){
 document.title='منصة الفكرة';
 var icon=document.querySelector('link[rel="icon"]');
 if(!icon){icon=document.createElement('link');icon.rel='icon';document.head.appendChild(icon)}
 icon.href=LOGO;
 document.querySelectorAll('img').forEach(function(im){
  if(im.src.includes('postimg')||im.closest('.book')){
   if(!im.src.endsWith(LOGO))im.src=LOGO;
  }
 });
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 var n;
 while(n=walker.nextNode()){
  if(n.nodeValue.includes('Wolf Books')||n.nodeValue.includes('Youssef Academy')){
   n.nodeValue=n.nodeValue
    .replaceAll('منصة Wolf Books التعليمية','منصة الفكرة')
    .replaceAll('Wolf Books','منصة الفكرة')
    .replaceAll('Youssef Academy','منصة الفكرة')
    .replaceAll('🐺','💡');
  }
 }
}
fix();
new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
setInterval(fix,1000);
})();
